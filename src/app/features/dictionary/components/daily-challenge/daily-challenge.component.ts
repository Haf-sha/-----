import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { DictionaryEntry } from '../../../../core/models/dictionary-entry.model';
import { ActivityStore } from '../../../../core/services/activity.store';
import { SettingsService } from '../../../../core/services/settings.service';

/** تحدي المراجعة اليومي: هدف 3 بطاقات وسلسلة أيام، لتشجيع الاستخدام المستمر. */
@Component({
  selector: 'app-daily-challenge',
  imports: [],
  templateUrl: './daily-challenge.component.html',
  styleUrl: './daily-challenge.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DailyChallengeComponent {
  readonly activity = inject(ActivityStore);
  readonly settings = inject(SettingsService);
  readonly start = output<void>();
  readonly dueEntries = input<DictionaryEntry[]>([]);
  readonly dueCount = input(0);
  readonly dueLabel = computed(() => this.settings.formatNumber(this.dueCount()));

  private readonly circumference = 2 * Math.PI * 26;

  readonly dashOffset = computed(() => {
    const ratio = Math.min(1, this.activity.todayCount() / this.activity.goal());
    return this.circumference * (1 - ratio);
  });

  readonly countLabel = computed(() => this.settings.formatNumber(this.activity.todayCount()));
  readonly goalLabel = computed(() => this.settings.formatNumber(this.activity.goal()));
  readonly streakLabel = computed(() => this.settings.formatNumber(this.activity.streak()));
}
