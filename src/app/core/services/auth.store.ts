import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { User } from '../models/user.model';
import { AuthService } from './auth.service';

/**
 * حالة المصادقة العامة: المستخدم الحالي، تحميل الجلسة، وتسجيل الدخول/الخروج.
 * كل شيء محلي: الجلسة والتحقق داخل المتصفح وقاعدة SQLite المحلية.
 */
@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly service = inject(AuthService);
  private readonly router = inject(Router);

  readonly user = signal<User | null>(null);
  readonly initialized = signal(false);
  private restorePromise: Promise<void> | null = null;

  /** استعادة الجلسة المحفوظة محليًا عند إقلاع التطبيق أو دخول مسار محمي. */
  restoreSession(force = false): Promise<void> {
    if (this.initialized() && !force) {
      return Promise.resolve();
    }
    if (this.restorePromise) {
      return this.restorePromise;
    }

    this.restorePromise = (async () => {
      try {
        this.user.set(await this.service.me());
      } catch {
        this.user.set(null);
      } finally {
        this.initialized.set(true);
        this.restorePromise = null;
      }
    })();

    return this.restorePromise;
  }

  async login(email: string, password: string): Promise<User> {
    const user = await this.service.login(email, password);
    this.user.set(user);
    this.initialized.set(true);
    return user;
  }

  async register(name: string, email: string, password: string): Promise<User> {
    const user = await this.service.register(name, email, password);
    this.user.set(user);
    this.initialized.set(true);
    return user;
  }

  async logout(): Promise<void> {
    try {
      await this.service.logout();
    } catch {
      // حتى لو تعذّر تحديث القاعدة نُنهي الجلسة محليًا ونعيد المستخدم لصفحة الدخول.
    } finally {
      this.user.set(null);
      this.initialized.set(true);
      await this.router.navigateByUrl('/login');
    }
  }
}
