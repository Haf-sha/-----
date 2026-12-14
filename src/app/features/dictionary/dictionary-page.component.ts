import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  OnInit,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  DictionaryEntry,
  EntryInput,
  EntryStatusFilter,
} from '../../core/models/dictionary-entry.model';
import { ActivityStore } from '../../core/services/activity.store';
import { AuthStore } from '../../core/services/auth.store';
import { DictionaryStore } from '../../core/services/dictionary.store';
import { SettingsService } from '../../core/services/settings.service';
import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { normalizeText } from '../../core/utils/text';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { EntryCardComponent } from './components/entry-card/entry-card.component';
import { EntryFormComponent } from './components/entry-form/entry-form.component';
import { DailyChallengeComponent } from './components/daily-challenge/daily-challenge.component';
import { FlashcardComponent } from './components/flashcard/flashcard.component';
import { SettingsPanelComponent } from '../../shared/components/settings-panel/settings-panel.component';

interface StatusTab {
  value: EntryStatusFilter;
  label: string;
  count: number;
}

interface Toast {
  message: string;
  type: 'success' | 'error' | 'info';
}

/**
 * الصفحة الرئيسية للقاموس: تجمع البحث والتصفية والنموذج والبطاقات،
 * بينما تبقى بيانات SQLite وإدارة الحالة في DictionaryStore.
 */
@Component({
  selector: 'app-dictionary-page',
  imports: [
    EntryCardComponent,
    EntryFormComponent,
    FlashcardComponent,
    DailyChallengeComponent,
    ConfirmDialogComponent,
    SettingsPanelComponent,
  ],
  templateUrl: './dictionary-page.component.html',
  styleUrl: './dictionary-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DictionaryPageComponent implements OnInit {
  readonly store = inject(DictionaryStore);
  readonly auth = inject(AuthStore);
  readonly settings = inject(SettingsService);
  readonly activity = inject(ActivityStore);
  private readonly destroyRef = inject(DestroyRef);

  readonly searchTerm = signal('');
  readonly statusFilter = signal<EntryStatusFilter>('all');
  readonly categoryFilter = signal('all');

  readonly formOpen = signal(false);
  readonly settingsOpen = signal(false);
  readonly editing = signal<DictionaryEntry | null>(null);
  readonly entryToDelete = signal<DictionaryEntry | null>(null);
  readonly toast = signal<Toast | null>(null);

  readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  readonly accountMenu = viewChild<ElementRef<HTMLDetailsElement>>('accountMenu');
  private toastTimer?: number;

  readonly currentUser = this.auth.user;
  readonly isNative = Capacitor.isNativePlatform();
  readonly firstName = computed(() => {
    const name = this.auth.user()?.name?.trim() ?? '';
    return name.split(/\s+/)[0] ?? '';
  });
  readonly initials = computed(() => {
    const parts = (this.auth.user()?.name ?? '').trim().split(/\s+/).filter(Boolean);
    return parts
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase();
  });
  readonly memberSince = computed(() => {
    const createdAt = this.auth.user()?.createdAt;
    return createdAt ? this.settings.formatDate(createdAt) : '';
  });

  readonly statusTabs = computed<StatusTab[]>(() => {
    const stats = this.store.stats();
    return [
      { value: 'all', label: this.settings.t('filters.all'), count: stats.total },
      { value: 'review', label: this.settings.t('status.review'), count: stats.review },
      { value: 'saved', label: this.settings.t('status.saved'), count: stats.saved },
    ];
  });

  readonly categoryOptions = computed(() => this.store.categoryOptions());

  readonly dueEntries = computed(() => {
    const reviewed = this.activity.reviewedTodayIds();
    return this.store
      .entries()
      .filter((entry) => entry.status === 'review' && !reviewed.has(entry.id))
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  });

  readonly dueCount = computed(() => this.dueEntries().length);
  readonly categoriesWithCounts = computed(() => this.store.categories());
  readonly savedPercent = computed(() => {
    const stats = this.store.stats();
    return stats.total ? Math.round((stats.saved / stats.total) * 100) : 0;
  });

  /** التصفية والبحث يحدثان محليًا على الإشارات، لذا النتيجة فورية. */
  readonly filteredEntries = computed(() => {
    const query = normalizeText(this.searchTerm());
    const status = this.statusFilter();
    const category = this.categoryFilter();

    return this.store.entries().filter((entry) => {
      if (status !== 'all' && entry.status !== status) {
        return false;
      }
      if (category !== 'all' && entry.category !== category) {
        return false;
      }
      if (!query) {
        return true;
      }
      const haystack = normalizeText(
        `${entry.term} ${entry.meaning} ${entry.example} ${entry.category}`,
      );
      return haystack.includes(query);
    });
  });

  readonly isFiltering = computed(
    () =>
      this.searchTerm().trim().length > 0 ||
      this.statusFilter() !== 'all' ||
      this.categoryFilter() !== 'all',
  );

  readonly deleteBusy = computed(() => {
    const target = this.entryToDelete();
    return target !== null && this.store.busyId() === target.id;
  });

  readonly resultCount = computed(() => this.filteredEntries().length);
  readonly totalCount = computed(() => this.store.stats().total);

  constructor() {
    // إذا حُذف آخر إدخال في تصنيف مُصفّى، نعيد التصفية إلى «الكل».
    effect(() => {
      const available = this.store.categories().map((category) => category.name);
      const selected = this.categoryFilter();
      if (selected !== 'all' && !available.includes(selected)) {
        this.categoryFilter.set('all');
      }
    });

    // قفل تمرير الخلفية أثناء فتح إحدى النوافذ.
    effect(() => {
      const locked = this.formOpen() || this.settingsOpen() || this.entryToDelete() !== null;
      document.body.style.overflow = locked ? 'hidden' : '';
    });

    this.destroyRef.onDestroy(() => {
      window.clearTimeout(this.toastTimer);
      document.body.style.overflow = '';
    });
  }

  ngOnInit(): void {
    void this.store.load();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const menu = this.accountMenu()?.nativeElement;
    if (menu?.open && !menu.contains(event.target as Node)) {
      menu.open = false;
    }
  }

  @HostListener('document:keydown', ['$event'])
  onGlobalKeydown(event: KeyboardEvent): void {
    // إغلاق قائمة الحساب بمفتاح Escape.
    if (event.key === 'Escape') {
      const menu = this.accountMenu()?.nativeElement;
      if (menu?.open) {
        menu.open = false;
      }
    }

    // اختصار سريع للوصول إلى حقل البحث.
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.searchInput()?.nativeElement.focus();
    }
  }

  onSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  clearSearch(): void {
    this.searchTerm.set('');
    this.searchInput()?.nativeElement.focus();
  }

  setStatusFilter(value: EntryStatusFilter): void {
    this.statusFilter.set(value);
  }

  onCategoryChange(event: Event): void {
    this.categoryFilter.set((event.target as HTMLSelectElement).value);
  }

  clearFilters(): void {
    this.searchTerm.set('');
    this.statusFilter.set('all');
    this.categoryFilter.set('all');
  }

  openAdd(): void {
    this.editing.set(null);
    this.formOpen.set(true);
  }

  openEdit(entry: DictionaryEntry): void {
    this.editing.set(entry);
    this.formOpen.set(true);
  }

  closeForm(): void {
    if (this.store.saving()) {
      return;
    }
    this.formOpen.set(false);
    this.editing.set(null);
  }

  async onSave(input: EntryInput): Promise<void> {
    const editing = this.editing();
    try {
      if (editing) {
        const updated = await this.store.update(editing.id, input);
        this.showToast(this.settings.t('toast.updated', { term: updated.term }));
      } else {
        const created = await this.store.create(input);
        // نمسح التصفية حتى تظهر الكلمة الجديدة مباشرة للمستخدم.
        this.clearFilters();
        this.showToast(this.settings.t('toast.added', { term: created.term }));
      }
      this.formOpen.set(false);
      this.editing.set(null);
    } catch (error) {
      this.showToast(this.settings.errorMessage(error), 'error');
    }
  }

  openDelete(entry: DictionaryEntry): void {
    this.entryToDelete.set(entry);
  }

  closeDelete(): void {
    if (!this.deleteBusy()) {
      this.entryToDelete.set(null);
    }
  }

  async confirmDelete(): Promise<void> {
    const target = this.entryToDelete();
    if (!target) {
      return;
    }
    try {
      await this.store.delete(target.id);
      this.entryToDelete.set(null);
      this.showToast(this.settings.t('toast.deleted', { term: target.term }), 'info');
    } catch (error) {
      this.showToast(this.settings.errorMessage(error), 'error');
    }
  }

  scrollToFlashcard(event?: Event): void {
    this.scrollToId('flashcard', event);
  }

  startDailyReview(): void {
    this.searchTerm.set('');
    this.categoryFilter.set('all');
    this.statusFilter.set('review');
    this.scrollToFlashcard();
  }

  scrollToId(id: string, event?: Event): void {
    event?.preventDefault();
    const target = document.getElementById(id);
    if (!target) {
      return;
    }
    // نستخدم window.scrollTo بدل scrollIntoView: بعض WebView لا يمرّر
    // العنصر داخل الصفحة عند الضغط على رابط داخلي.
    const top = target.getBoundingClientRect().top + window.scrollY - 16;
    window.scrollTo({ top: Math.max(0, top) });
  }

  async onCardReviewed(entry: DictionaryEntry): Promise<void> {
    const completed = await this.activity.record(entry.id);
    if (completed) {
      this.showToast(this.settings.t('toast.goalComplete'));
    }
  }

  async markAsSaved(entry: DictionaryEntry): Promise<void> {
    try {
      const updated = await this.store.markSaved(entry);
      this.showToast(this.settings.t('toast.markedSaved', { term: updated.term }));
    } catch (error) {
      this.showToast(this.settings.errorMessage(error), 'error');
    }
  }

  showToast(message: string, type: Toast['type'] = 'success'): void {
    window.clearTimeout(this.toastTimer);
    this.toast.set({ message, type });
    this.toastTimer = window.setTimeout(() => this.toast.set(null), 4200);
  }

  dismissToast(): void {
    window.clearTimeout(this.toastTimer);
    this.toast.set(null);
  }

  async logout(): Promise<void> {
    if (this.accountMenu()?.nativeElement) {
      this.accountMenu()!.nativeElement.open = false;
    }
    await this.auth.logout();
  }

  readonly printDate = computed(() => this.settings.formatDate(new Date().toISOString()));

  printDictionary(): void {
    this.accountMenu()?.nativeElement.removeAttribute('open');
    setTimeout(() => window.print(), 120);
  }

  async exportCsv(): Promise<void> {
    this.accountMenu()?.nativeElement.removeAttribute('open');
    const headers = [
      this.settings.t('form.term'),
      this.settings.t('form.meaning'),
      this.settings.t('form.example'),
      this.settings.t('form.category'),
      this.settings.t('form.status'),
    ];
    const escape = (value: string): string => `"${value.replace(/"/g, '""')}"`;
    const rows = [
      headers.map(escape).join(','),
      ...this.store
        .entries()
        .map((entry) =>
          [
            entry.term,
            entry.meaning,
            entry.example,
            entry.category,
            this.settings.statusLabel(entry.status),
          ]
            .map(escape)
            .join(','),
        ),
    ];
    const csv = `\uFEFF${rows.join('\r\n')}`;
    const filename = `mojami-${new Date().toISOString().slice(0, 10)}.csv`;

    if (this.isNative) {
      try {
        const bytes = new TextEncoder().encode(csv);
        let binary = '';
        bytes.forEach((byte) => {
          binary += String.fromCharCode(byte);
        });
        const saved = await Filesystem.writeFile({
          path: filename,
          data: btoa(binary),
          directory: Directory.Cache,
        });
        await Share.share({
          title: this.settings.t('account.excel'),
          url: saved.uri,
          dialogTitle: this.settings.t('account.excel'),
        });
        this.showToast(this.settings.t('export.shared'));
      } catch {
        this.showToast(this.settings.t('export.failed'), 'error');
      }
      return;
    }

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  openSettings(): void {
    if (this.accountMenu()?.nativeElement) {
      this.accountMenu()!.nativeElement.open = false;
    }
    this.settingsOpen.set(true);
  }

  closeSettings(): void {
    this.settingsOpen.set(false);
  }
}
