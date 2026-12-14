import { Injectable, inject } from '@angular/core';
import { DictionaryEntry, EntryInput, EntryStatus } from '../models/dictionary-entry.model';
import { UiError } from '../utils/error';
import { LocalDatabaseService } from './local-database.service';

interface EntryRow {
  id: number;
  term: string;
  meaning: string;
  example: string;
  category: string;
  status: EntryStatus;
  created_at: string;
  updated_at: string;
}

function mapEntry(row: EntryRow): DictionaryEntry {
  return {
    id: Number(row.id),
    term: row.term,
    meaning: row.meaning,
    example: row.example,
    category: row.category,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * مستودع قاموس المستخدم داخل SQLite المحلية.
 * كل استعلام مقيّد بـ user_id، ولا توجد أي طلبات شبكة.
 */
@Injectable({ providedIn: 'root' })
export class DictionaryService {
  private readonly db = inject(LocalDatabaseService);

  async getAll(userId: number): Promise<DictionaryEntry[]> {
    const rows = this.db.queryAll<EntryRow>(
      `SELECT id, term, meaning, example, category, status, created_at, updated_at
       FROM entries
       WHERE user_id = ?
       ORDER BY datetime(created_at) DESC, id DESC`,
      [userId],
    );
    return rows.map(mapEntry);
  }

  async create(userId: number, input: EntryInput): Promise<DictionaryEntry> {
    const result = this.db.run(
      `INSERT INTO entries (user_id, term, meaning, example, category, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, input.term, input.meaning, input.example, input.category, input.status],
    );
    await this.db.persist();
    const entry = this.getById(userId, result.lastInsertRowid);
    if (!entry) {
      throw new UiError('errors.entrySave');
    }
    return entry;
  }

  async update(userId: number, id: number, input: EntryInput): Promise<DictionaryEntry> {
    const result = this.db.run(
      `UPDATE entries
       SET term = ?, meaning = ?, example = ?, category = ?, status = ?,
           updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
       WHERE id = ? AND user_id = ?`,
      [input.term, input.meaning, input.example, input.category, input.status, id, userId],
    );
    if (result.changes === 0) {
      throw new UiError('errors.entryMissing');
    }
    await this.db.persist();
    const entry = this.getById(userId, id);
    if (!entry) {
      throw new UiError('errors.entryUpdate');
    }
    return entry;
  }

  async updateStatus(userId: number, id: number, status: EntryStatus): Promise<DictionaryEntry> {
    const result = this.db.run(
      `UPDATE entries
       SET status = ?,
           updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
       WHERE id = ? AND user_id = ?`,
      [status, id, userId],
    );
    if (result.changes === 0) {
      throw new UiError('errors.entryMissing');
    }
    await this.db.persist();
    const entry = this.getById(userId, id);
    if (!entry) {
      throw new UiError('errors.entryStatus');
    }
    return entry;
  }

  async delete(userId: number, id: number): Promise<void> {
    const result = this.db.run('DELETE FROM entries WHERE id = ? AND user_id = ?', [id, userId]);
    if (result.changes === 0) {
      throw new UiError('errors.entryMissing');
    }
    await this.db.persist();
  }

  private getById(userId: number, id: number): DictionaryEntry | null {
    const row = this.db.queryOne<EntryRow>(
      `SELECT id, term, meaning, example, category, status, created_at, updated_at
       FROM entries
       WHERE id = ? AND user_id = ?`,
      [id, userId],
    );
    return row ? mapEntry(row) : null;
  }
}
