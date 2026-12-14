import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { DictionaryEntry } from '../../../../core/models/dictionary-entry.model';
import { SettingsService } from '../../../../core/services/settings.service';
import { PronunciationService } from '../../../../core/services/pronunciation.service';

/**
 * بطاقة المراجعة العشوائية: تخفي المعنى حتى يضغط المستخدم «إظهار المعنى»،
 * وتتيح التنقل والتبديل السريع لحالة الحفظ.
 */
@Component({
  selector: 'app-flashcard',
  templateUrl: './flashcard.component.html',
  styleUrl: './flashcard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FlashcardComponent {
  readonly settings = inject(SettingsService);
  private readonly pronunciation = inject(PronunciationService);
  readonly entries = input.required<DictionaryEntry[]>();
  readonly busyId = input<number | null>(null);

  readonly markSaved = output<DictionaryEntry>();
  readonly reviewed = output<DictionaryEntry>();

  readonly index = signal(0);
  readonly revealed = signal(false);

  /** بصمة معرّفات البطاقات: تتغيّر عند البحث/التصفية أو الإضافة/الحذف فقط. */
  private readonly entryIds = computed(() =>
    this.entries()
      .map((entry) => entry.id)
      .join(','),
  );

  readonly current = computed(() => {
    const list = this.entries();
    if (list.length === 0) {
      return null;
    }
    return list[Math.min(this.index(), list.length - 1)];
  });

  readonly position = computed(() => {
    const list = this.entries();
    if (list.length === 0) {
      return 0;
    }
    return Math.min(this.index(), list.length - 1) + 1;
  });

  readonly totalLabel = computed(() => this.settings.formatNumber(this.entries().length));
  readonly positionLabel = computed(() => this.settings.formatNumber(this.position()));
  readonly statusLabel = computed(() =>
    this.current() ? this.settings.statusLabel(this.current()!.status) : '',
  );
  readonly isSaved = computed(() => this.current()?.status === 'saved');
  readonly isBusy = computed(() => this.current() !== null && this.busyId() === this.current()!.id);
  readonly addedLabel = computed(() => {
    const current = this.current();
    return current ? this.settings.formatDate(current.createdAt) : '';
  });

  constructor() {
    // عند تغيّر مجموعة البطاقات (بحث/تصفية/إضافة/حذف) نعود للبطاقة الأولى ونخفي المعنى.
    // لا نعتمد على مصفوفة الإدخالات نفسها حتى لا تُعاد البطاقة عند تغيير حالة الحفظ فقط.
    effect(() => {
      this.entryIds();
      this.index.set(0);
      this.revealed.set(false);
    });
  }

  shuffle(): void {
    const list = this.entries();
    if (list.length <= 1) {
      this.revealed.set(false);
      return;
    }
    let next = this.index();
    while (next === this.index()) {
      next = Math.floor(Math.random() * list.length);
    }
    this.index.set(next);
    this.revealed.set(false);
  }

  next(): void {
    const length = this.entries().length;
    if (!length) {
      return;
    }
    this.index.update((index) => (index + 1) % length);
    this.revealed.set(false);
  }

  previous(): void {
    const length = this.entries().length;
    if (!length) {
      return;
    }
    this.index.update((index) => (index - 1 + length) % length);
    this.revealed.set(false);
  }

  speak(): void {
    const card = this.current();
    if (card) {
      this.pronunciation.speak(card.term, card.category);
    }
  }

  reveal(): void {
    this.revealed.set(true);
    const current = this.current();
    if (current) {
      this.reviewed.emit(current);
    }
  }

  hide(): void {
    this.revealed.set(false);
  }
}
