import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { CATEGORY_META, DictionaryEntry } from '../../../../core/models/dictionary-entry.model';
import { SettingsService } from '../../../../core/services/settings.service';
import { PronunciationService } from '../../../../core/services/pronunciation.service';

/** بطاقة عرض واحدة: المعنى، المثال، التصنيف، وحالة المراجعة. */
@Component({
  selector: 'app-entry-card',
  templateUrl: './entry-card.component.html',
  styleUrl: './entry-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EntryCardComponent {
  readonly settings = inject(SettingsService);
  private readonly pronunciation = inject(PronunciationService);
  readonly entry = input.required<DictionaryEntry>();
  readonly busy = input(false);

  readonly edit = output<DictionaryEntry>();
  readonly remove = output<DictionaryEntry>();
  readonly markSaved = output<DictionaryEntry>();

  readonly isSaved = computed(() => this.entry().status === 'saved');
  readonly statusLabel = computed(() => this.settings.statusLabel(this.entry().status));
  readonly categoryMeta = computed(
    () =>
      CATEGORY_META[this.entry().category] ?? {
        initial: this.entry().category.slice(0, 1),
        tone: 'sand',
      },
  );
  readonly dateLabel = computed(() => this.settings.formatDate(this.entry().createdAt));
  readonly displayId = computed(() => this.settings.formatNumber(this.entry().id));

  speak(): void {
    const entry = this.entry();
    this.pronunciation.speak(entry.term, entry.category);
  }
}
