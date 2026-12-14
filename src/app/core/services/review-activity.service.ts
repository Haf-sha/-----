import { Injectable, inject } from '@angular/core';
import { localDateKey, shiftLocalDate } from '../utils/local-date';
import { LocalDatabaseService } from './local-database.service';

export interface DailyProgress {
  todayCount: number;
  streak: number;
  goal: number;
  reviewedIds: number[];
}

export const DAILY_REVIEW_GOAL = 3;

/**
 * يسجل البطاقات التي كشف المستخدم معناها اليوم، ويحسب سلسلة الأيام.
 * البطاقة تُحتسب مرة واحدة فقط في اليوم لكل مستخدم.
 */
@Injectable({ providedIn: 'root' })
export class ReviewActivityService {
  private readonly db = inject(LocalDatabaseService);

  async recordReview(userId: number, entryId: number): Promise<boolean> {
    const day = localDateKey();
    const result = this.db.run(
      `INSERT OR IGNORE INTO review_events (user_id, entry_id, day)
       VALUES (?, ?, ?)`,
      [userId, entryId, day],
    );
    if (result.changes > 0) {
      await this.db.persist();
      return true;
    }
    return false;
  }

  getProgress(userId: number): DailyProgress {
    const today = localDateKey();
    const reviewedIds = this.db
      .queryAll<{ entry_id: number }>(
        'SELECT entry_id FROM review_events WHERE user_id = ? AND day = ?',
        [userId, today],
      )
      .map((row) => Number(row.entry_id));
    const todayCount = reviewedIds.length;

    const days = this.db.queryAll<{ day: string }>(
      `SELECT DISTINCT day
       FROM review_events
       WHERE user_id = ?
       ORDER BY day DESC
       LIMIT 400`,
      [userId],
    );
    const activeDays = new Set(days.map((row) => row.day));
    let cursor = new Date();
    if (!activeDays.has(today)) {
      cursor = shiftLocalDate(cursor, -1);
    }

    let streak = 0;
    while (activeDays.has(localDateKey(cursor))) {
      streak += 1;
      cursor = shiftLocalDate(cursor, -1);
    }

    return { todayCount, streak, goal: DAILY_REVIEW_GOAL, reviewedIds };
  }
}
