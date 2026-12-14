import { Injectable, signal } from '@angular/core';
import type { Database, SqlJsStatic } from 'sql.js';
import { DEMO_ACCOUNT } from '../config/auth.config';
import { SEED_ENTRIES } from '../data/seed-data';
import { hashPassword } from '../utils/password';
import { loadDatabaseBytes, saveDatabaseBytes } from '../utils/local-db-storage';

export type SqlParams = Array<string | number | null | Uint8Array>;

export interface RunResult {
  changes: number;
  lastInsertRowid: number;
}

/**
 * قاعدة SQLite المحلية (sql.js/WASM + IndexedDB).
 *
 * - كل البيانات تُقرأ وتُكتب داخل المتصفح؛ لا توجد طلبات API ولا خادم بيانات.
 * - ملف SQLite يُصدَّر كبايتات ويُحفظ في IndexedDB، فيبقى بعد إغلاق المتصفح.
 * - كل عمليات المستخدمين والجلسات والإدخالات تتم هنا.
 */
@Injectable({ providedIn: 'root' })
export class LocalDatabaseService {
  private sql: SqlJsStatic | null = null;
  private database: Database | null = null;
  private initPromise: Promise<void> | null = null;
  private persistChain: Promise<void> = Promise.resolve();

  readonly ready = signal(false);
  readonly initError = signal<string | null>(null);

  /** تحميل SQLite (WASM) وفتح آخر نسخة محفوظة أو إنشاء قاعدة جديدة. */
  initialize(): Promise<void> {
    if (this.ready()) {
      return Promise.resolve();
    }
    if (!this.initPromise) {
      this.initPromise = this.loadAndPrepare().finally(() => {
        this.initPromise = null;
      });
    }
    return this.initPromise;
  }

  private async loadAndPrepare(): Promise<void> {
    this.initError.set(null);
    try {
      const { default: initSqlJs } = await import('sql.js');
      this.sql = await initSqlJs({
        locateFile: (file) => new URL(file, document.baseURI).toString(),
      });

      const saved = await loadDatabaseBytes();
      this.database = saved ? new this.sql.Database(saved) : new this.sql.Database();
      this.database.run('PRAGMA foreign_keys = ON;');
      this.createSchema();
      await this.seedDemoAccountIfNeeded();
      this.removeExpiredSessions();
      await this.persist();

      this.ready.set(true);
      // نطلب من المتصفح عدم إخلاء التخزين المحلي تلقائيًا عند نقص المساحة.
      if (navigator.storage?.persist) {
        void navigator.storage.persist().catch(() => undefined);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'تعذّر تشغيل قاعدة البيانات المحلية.';
      this.initError.set(message);
      throw error;
    }
  }

  private createSchema(): void {
    this.requireDatabase().run(`
      CREATE TABLE IF NOT EXISTS users (
        id                   INTEGER PRIMARY KEY AUTOINCREMENT,
        name                 TEXT    NOT NULL,
        email                TEXT    NOT NULL COLLATE NOCASE UNIQUE,
        password_hash        TEXT    NOT NULL,
        password_salt        TEXT    NOT NULL,
        password_iterations  INTEGER NOT NULL DEFAULT 150000,
        created_at           TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
      );

      CREATE TABLE IF NOT EXISTS sessions (
        token_hash  TEXT    PRIMARY KEY,
        user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
        expires_at  TEXT    NOT NULL
      );

      CREATE TABLE IF NOT EXISTS review_events (
        user_id     INTEGER NOT NULL,
        entry_id    INTEGER NOT NULL,
        day         TEXT    NOT NULL,
        created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
        PRIMARY KEY (user_id, entry_id, day)
      );

      CREATE TABLE IF NOT EXISTS entries (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        term        TEXT    NOT NULL CHECK (length(trim(term)) > 0),
        meaning     TEXT    NOT NULL CHECK (length(trim(meaning)) > 0),
        example     TEXT    NOT NULL DEFAULT '',
        category    TEXT    NOT NULL DEFAULT 'أخرى',
        status      TEXT    NOT NULL DEFAULT 'review'
                            CHECK (status IN ('review', 'saved')),
        created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
        updated_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
      );

      CREATE INDEX IF NOT EXISTS idx_sessions_user
        ON sessions(user_id);
      CREATE INDEX IF NOT EXISTS idx_sessions_expires
        ON sessions(expires_at);
      CREATE INDEX IF NOT EXISTS idx_entries_user_status
        ON entries(user_id, status);
      CREATE INDEX IF NOT EXISTS idx_entries_user_category
        ON entries(user_id, category);
      CREATE INDEX IF NOT EXISTS idx_entries_user_created
        ON entries(user_id, created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_review_events_user_day
        ON review_events(user_id, day);

      PRAGMA user_version = 2;
    `);
  }

  private async seedDemoAccountIfNeeded(): Promise<void> {
    const count = this.queryOne<{ count: number }>('SELECT COUNT(*) AS count FROM users');
    if (Number(count?.count ?? 0) > 0) {
      return;
    }

    const { passwordHash, passwordSalt, passwordIterations } = await hashPassword(
      DEMO_ACCOUNT.password,
    );
    const database = this.requireDatabase();

    database.run('BEGIN');
    try {
      database.run(
        `INSERT INTO users
           (name, email, password_hash, password_salt, password_iterations)
         VALUES (?, ?, ?, ?, ?)`,
        [DEMO_ACCOUNT.name, DEMO_ACCOUNT.email, passwordHash, passwordSalt, passwordIterations],
      );
      const inserted = database.exec('SELECT last_insert_rowid() AS id');
      const userId = Number(inserted[0]?.values[0]?.[0]);

      for (const entry of SEED_ENTRIES) {
        database.run(
          `INSERT INTO entries
             (user_id, term, meaning, example, category, status)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [userId, entry.term, entry.meaning, entry.example, entry.category, entry.status],
        );
      }

      database.run('COMMIT');
    } catch (error) {
      database.run('ROLLBACK');
      throw error;
    }
  }

  private removeExpiredSessions(): void {
    this.requireDatabase().run(
      "DELETE FROM sessions WHERE datetime(expires_at) <= datetime('now')",
    );
  }

  private requireDatabase(): Database {
    if (!this.database) {
      throw new Error('قاعدة البيانات المحلية غير جاهزة بعد.');
    }
    return this.database;
  }

  /** جلب عدة صفوف مع ربط آمن للمعاملات. */
  queryAll<T>(sql: string, params: SqlParams = []): T[] {
    const statement = this.requireDatabase().prepare(sql);
    try {
      if (params.length > 0) {
        statement.bind(params);
      }
      const rows: T[] = [];
      while (statement.step()) {
        rows.push(statement.getAsObject() as T);
      }
      return rows;
    } finally {
      statement.free();
    }
  }

  queryOne<T>(sql: string, params: SqlParams = []): T | null {
    return this.queryAll<T>(sql, params)[0] ?? null;
  }

  /** تنفيذ INSERT/UPDATE/DELETE وإرجاع معرّف آخر إضافة إن وُجد. */
  run(sql: string, params: SqlParams = []): RunResult {
    const database = this.requireDatabase();
    database.run(sql, params);
    const changes = database.getRowsModified();
    const result = database.exec('SELECT last_insert_rowid() AS id');
    const lastInsertRowid = Number(result[0]?.values[0]?.[0] ?? 0);
    return { changes, lastInsertRowid };
  }

  /** حفظ نسخة SQLite الحالية في IndexedDB. */
  persist(): Promise<void> {
    const database = this.requireDatabase();
    const bytes = database.export();
    // ننسخ البايتات فورًا حتى لا تتأثر بأي تعديل لاحق أثناء الحفظ.
    const snapshot = new Uint8Array(bytes);
    this.persistChain = this.persistChain
      .catch(() => undefined)
      .then(() => saveDatabaseBytes(snapshot));
    return this.persistChain;
  }

  /** نسخة من ملف SQLite الحالي (مفيدة للتصدير/النسخ الاحتياطي). */
  exportBytes(): Uint8Array {
    return this.requireDatabase().export();
  }
}
