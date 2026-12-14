import { Injectable, inject } from '@angular/core';
import { PASSWORD_MIN_LENGTH, SESSION_STORAGE_KEY, SESSION_TTL_MS } from '../config/auth.config';
import { User } from '../models/user.model';
import {
  createSessionToken,
  hashPassword,
  hashSessionToken,
  verifyPassword,
} from '../utils/password';
import { UiError } from '../utils/error';
import { LocalDatabaseService } from './local-database.service';

interface UserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  password_salt: string;
  password_iterations: number;
  created_at: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function mapUser(row: UserRow): User {
  return {
    id: Number(row.id),
    name: row.name,
    email: row.email,
    createdAt: row.created_at,
  };
}

function getStoredToken(): string | null {
  try {
    return localStorage.getItem(SESSION_STORAGE_KEY);
  } catch {
    return null;
  }
}

function storeToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(SESSION_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // قد يكون التخزين معطلًا في وضع خاص؛ الجلسة تبقى صالحة لهذه الصفحة فقط.
  }
}

/**
 * مصادقة محلية بالكامل: كلمات المرور تُجزّأ في المتصفح بواسطة PBKDF2،
 * والجلسة تُسجّل في SQLite المحلية مع رمز عشوائي في localStorage.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly db = inject(LocalDatabaseService);

  async login(email: string, password: string): Promise<User> {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      throw new UiError('errors.authRequired');
    }

    const user = this.db.queryOne<UserRow>('SELECT * FROM users WHERE email = ? COLLATE NOCASE', [
      normalizedEmail,
    ]);

    if (
      !user ||
      !(await verifyPassword(
        password,
        user.password_salt,
        user.password_hash,
        Number(user.password_iterations),
      ))
    ) {
      throw new UiError('errors.invalidCredentials');
    }

    await this.startSession(user.id);
    return mapUser(user);
  }

  async register(name: string, email: string, password: string): Promise<User> {
    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (normalizedName.length < 2) {
      throw new UiError('errors.nameMin');
    }
    if (normalizedName.length > 60) {
      throw new UiError('errors.nameLong');
    }
    if (!EMAIL_PATTERN.test(normalizedEmail) || normalizedEmail.length > 254) {
      throw new UiError('errors.emailInvalid');
    }
    if (password.length < PASSWORD_MIN_LENGTH) {
      throw new UiError('errors.passwordMin');
    }
    if (password.length > 128) {
      throw new UiError('errors.passwordLong');
    }

    const existing = this.db.queryOne<{ id: number }>(
      'SELECT id FROM users WHERE email = ? COLLATE NOCASE',
      [normalizedEmail],
    );
    if (existing) {
      throw new UiError('errors.emailTaken');
    }

    const credentials = await hashPassword(password);
    const token = createSessionToken();
    const tokenHash = await hashSessionToken(token);
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
    const database = this.db;

    // نستخدم معاملة حتى لا يُنشأ مستخدم بلا جلسة إن فشل أحد الإدخالين.
    database.run('BEGIN');
    let userId: number;
    try {
      const result = database.run(
        `INSERT INTO users
           (name, email, password_hash, password_salt, password_iterations)
         VALUES (?, ?, ?, ?, ?)`,
        [
          normalizedName,
          normalizedEmail,
          credentials.passwordHash,
          credentials.passwordSalt,
          credentials.passwordIterations,
        ],
      );
      userId = result.lastInsertRowid;
      database.run(
        `INSERT INTO sessions (token_hash, user_id, expires_at)
         VALUES (?, ?, ?)`,
        [tokenHash, userId, expiresAt],
      );
      database.run('COMMIT');
    } catch (error) {
      database.run('ROLLBACK');
      throw error;
    }

    await database.persist();
    storeToken(token);
    const user = this.db.queryOne<UserRow>('SELECT * FROM users WHERE id = ?', [userId]);
    if (!user) {
      throw new UiError('errors.accountCreate');
    }
    return mapUser(user);
  }

  /** استعادة المستخدم من رمز الجلسة المحفوظ محليًا. */
  async me(): Promise<User> {
    const token = getStoredToken();
    if (!token) {
      throw new UiError('errors.noSession');
    }

    const tokenHash = await hashSessionToken(token);
    const user = this.db.queryOne<UserRow>(
      `SELECT u.*
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?
         AND datetime(s.expires_at) > datetime('now')`,
      [tokenHash],
    );

    if (!user) {
      storeToken(null);
      throw new UiError('errors.sessionExpired');
    }

    return mapUser(user);
  }

  async logout(): Promise<void> {
    const token = getStoredToken();
    if (token) {
      const tokenHash = await hashSessionToken(token);
      this.db.run('DELETE FROM sessions WHERE token_hash = ?', [tokenHash]);
      storeToken(null);
      await this.db.persist();
    }
  }

  private async startSession(userId: number): Promise<void> {
    const token = createSessionToken();
    const tokenHash = await hashSessionToken(token);
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();

    this.db.run(
      `INSERT INTO sessions (token_hash, user_id, expires_at)
       VALUES (?, ?, ?)`,
      [tokenHash, userId, expiresAt],
    );
    await this.db.persist();
    storeToken(token);
  }
}
