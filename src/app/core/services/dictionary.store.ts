import { Injectable, computed, effect, inject, signal } from '@angular/core';
import {
  CategoryCount,
  DictionaryEntry,
  DictionaryStats,
  EntryInput,
  SUGGESTED_CATEGORIES,
} from '../models/dictionary-entry.model';
import { UiError } from '../utils/error';
import { AuthStore } from './auth.store';
import { DictionaryService } from './dictionary.service';
import { SettingsService } from './settings.service';

/**
 * مخزن الحالة المركزي (Signal Store) للقاموس.
 * الواجهة تقرأ الإشارات فقط، وكل التعديلات تمر من هنا إلى SQLite المحلية.
 * تُمسح البيانات فورًا عند تغيّر المستخدم حتى لا تظهر بيانات حساب آخر.
 */
@Injectable({ providedIn: 'root' })
export class DictionaryStore {
  private readonly service = inject(DictionaryService);
  private readonly auth = inject(AuthStore);
  private readonly settings = inject(SettingsService);

  readonly entries = signal<DictionaryEntry[]>([]);
  readonly loading = signal(false);
  readonly loaded = signal(false);
  readonly loadError = signal<string | null>(null);
  readonly saving = signal(false);
  readonly busyId = signal<number | null>(null);

  private activeUserId: number | null = null;

  readonly stats = computed<DictionaryStats>(() => {
    const entries = this.entries();
    return {
      total: entries.length,
      review: entries.filter((entry) => entry.status === 'review').length,
      saved: entries.filter((entry) => entry.status === 'saved').length,
      categories: this.categoriesWithCounts(),
    };
  });

  readonly categories = computed<CategoryCount[]>(() => this.categoriesWithCounts());

  /** التصنيفات المقترحة + أي تصنيفات أضافها المستخدم. */
  readonly categoryOptions = computed<string[]>(() => {
    const suggested = new Set<string>(SUGGESTED_CATEGORIES);
    const custom = this.entries()
      .map((entry) => entry.category)
      .filter((category) => !suggested.has(category));
    return [...SUGGESTED_CATEGORIES, ...new Set(custom)];
  });

  constructor() {
    effect(() => {
      const userId = this.auth.user()?.id ?? null;
      if (userId !== this.activeUserId) {
        this.activeUserId = userId;
        this.resetState();
      }
    });
  }

  private resetState(): void {
    this.entries.set([]);
    this.loaded.set(false);
    this.loading.set(false);
    this.loadError.set(null);
    this.saving.set(false);
    this.busyId.set(null);
  }

  private categoriesWithCounts(): CategoryCount[] {
    const counts = new Map<string, number>();
    for (const entry of this.entries()) {
      counts.set(entry.category, (counts.get(entry.category) ?? 0) + 1);
    }
    return [...counts.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'ar'));
  }

  /** يضمن أن الحالة المحلية تعود للمستخدم الحالي قبل أي قراءة/كتابة. */
  private syncCurrentUser(): void {
    const userId = this.auth.user()?.id ?? null;
    if (userId !== this.activeUserId) {
      this.activeUserId = userId;
      this.resetState();
    }
  }

  /** تحميل قاموس المستخدم الحالي (مرة واحدة عند فتح الصفحة). */
  async load(force = false): Promise<void> {
    this.syncCurrentUser();
    if (this.loading() || (this.loaded() && !force)) {
      return;
    }
    this.loading.set(true);
    this.loadError.set(null);
    const userId = this.auth.user()?.id;
    if (!userId) {
      this.resetState();
      this.loading.set(false);
      return;
    }

    try {
      const entries = await this.service.getAll(userId);
      this.entries.set(entries);
      this.loaded.set(true);
    } catch (error) {
      this.loadError.set(this.settings.errorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }

  async create(input: EntryInput): Promise<DictionaryEntry> {
    this.syncCurrentUser();
    const userId = this.requireUserId();
    this.saving.set(true);
    try {
      const entry = await this.service.create(userId, input);
      this.entries.update((entries) => [entry, ...entries]);
      return entry;
    } finally {
      this.saving.set(false);
    }
  }

  async update(id: number, input: EntryInput): Promise<DictionaryEntry> {
    this.syncCurrentUser();
    const userId = this.requireUserId();
    this.saving.set(true);
    try {
      const updated = await this.service.update(userId, id, input);
      this.entries.update((entries) => entries.map((entry) => (entry.id === id ? updated : entry)));
      return updated;
    } finally {
      this.saving.set(false);
    }
  }

  async delete(id: number): Promise<void> {
    this.syncCurrentUser();
    const userId = this.requireUserId();
    this.busyId.set(id);
    try {
      await this.service.delete(userId, id);
      this.entries.update((entries) => entries.filter((entry) => entry.id !== id));
    } finally {
      this.busyId.set(null);
    }
  }

  /**
   * يحفظ الكلمة. الحفظ أحادي الاتجاه: الكلمة المحفوظة تبقى محفوظة
   * ولا تُرجع تلقائيًا إلى المراجعة من البطاقة أو البطاقة العشوائية.
   */
  async markSaved(entry: DictionaryEntry): Promise<DictionaryEntry> {
    this.syncCurrentUser();
    const userId = this.requireUserId();
    if (entry.status === 'saved') {
      return entry;
    }
    this.busyId.set(entry.id);
    try {
      const updated = await this.service.updateStatus(userId, entry.id, 'saved');
      this.entries.update((entries) =>
        entries.map((item) => (item.id === entry.id ? updated : item)),
      );
      return updated;
    } finally {
      this.busyId.set(null);
    }
  }

  private requireUserId(): number {
    const userId = this.auth.user()?.id;
    if (!userId) {
      throw new UiError('errors.loginRequired');
    }
    return userId;
  }
}
