import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { AuthStore } from './auth.store';
import { SettingsService } from './settings.service';
import { DailyProgress, ReviewActivityService } from './review-activity.service';

/** حالة تحدي المراجعة اليومي وسلسلة الأيام للمستخدم الحالي. */
@Injectable({ providedIn: 'root' })
export class ActivityStore {
  private readonly service = inject(ReviewActivityService);
  private readonly auth = inject(AuthStore);
  private readonly settings = inject(SettingsService);

  readonly todayCount = signal(0);
  readonly reviewedTodayIds = signal<ReadonlySet<number>>(new Set());
  readonly streak = signal(0);
  readonly goal = computed(() => this.settings.dailyGoal());
  readonly loading = signal(false);
  readonly completed = computed(() => this.todayCount() >= this.goal());
  readonly progress = computed(() =>
    Math.min(100, Math.round((this.todayCount() / this.goal()) * 100)),
  );

  private activeUserId: number | null = null;

  constructor() {
    effect(() => {
      const userId = this.auth.user()?.id ?? null;
      if (userId === this.activeUserId) {
        return;
      }
      this.activeUserId = userId;
      if (userId) {
        void this.load(userId);
      } else {
        this.reset();
      }
    });
  }

  async load(userId: number): Promise<void> {
    this.loading.set(true);
    try {
      this.apply(this.service.getProgress(userId));
    } finally {
      this.loading.set(false);
    }
  }

  /**
   * تحتسب البطاقة مرة واحدة يوميًا، وتعرض إشعار الإنجاز عند اكتمال الهدف.
   * @returns هل اكتمل الهدف بهذه المراجعة؟
   */
  async record(entryId: number): Promise<boolean> {
    const user = this.auth.user();
    if (!user) {
      return false;
    }
    const wasCompleted = this.completed();
    const isNew = await this.service.recordReview(user.id, entryId);
    if (!isNew) {
      return false;
    }
    this.apply(this.service.getProgress(user.id));
    return !wasCompleted && this.completed();
  }

  private apply(progress: DailyProgress): void {
    this.todayCount.set(progress.todayCount);
    this.streak.set(progress.streak);
    this.reviewedTodayIds.set(new Set(progress.reviewedIds));
  }

  private reset(): void {
    this.todayCount.set(0);
    this.streak.set(0);
    this.reviewedTodayIds.set(new Set());
    this.loading.set(false);
  }
}
