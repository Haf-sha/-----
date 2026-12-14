import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  computed,
  inject,
  signal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SettingsPanelComponent } from '../../shared/components/settings-panel/settings-panel.component';
import { Router } from '@angular/router';
import { DEMO_ACCOUNT } from '../../core/config/auth.config';
import { AuthStore } from '../../core/services/auth.store';
import { LocalDatabaseService } from '../../core/services/local-database.service';
import { SettingsService } from '../../core/services/settings.service';

type AuthMode = 'login' | 'register';

/**
 * صفحة الدخول/إنشاء الحساب: نموذج واحد يتبدّل بين الوضعين،
 * مع تحقق فوري ورسائل عربية واضحة وحساب تجريبي بضغطة واحدة.
 */
@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, SettingsPanelComponent],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPageComponent implements OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthStore);
  private readonly db = inject(LocalDatabaseService);
  readonly settings = inject(SettingsService);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  readonly mode = signal<AuthMode>('login');
  readonly isRegister = computed(() => this.mode() === 'register');
  readonly submitting = signal(false);
  readonly formError = signal<string | null>(null);
  readonly mismatch = signal(false);
  readonly showPassword = signal(false);
  readonly dbBusy = signal(false);
  readonly settingsOpen = signal(false);

  readonly dbError = this.db.initError;
  readonly demoEmail = DEMO_ACCOUNT.email;
  readonly demoPassword = DEMO_ACCOUNT.password;

  readonly form = this.fb.nonNullable.group({
    name: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirm: [''],
  });

  constructor() {
    // صفحة الدخول لا تستعمل حشوة الجسم الآمنة: نضبطها داخل الصفحة نفسها
    // حتى لا يظهر تمرير إضافي فوق شريط الحالة أو مع لوحة المفاتيح.
    this.document.body.classList.add('auth-route');
  }

  ngOnDestroy(): void {
    this.document.body.classList.remove('auth-route');
  }

  setMode(mode: AuthMode): void {
    if (mode === this.mode()) {
      return;
    }
    this.mode.set(mode);
    this.formError.set(null);
    this.mismatch.set(false);

    const name = this.form.controls.name;
    const confirm = this.form.controls.confirm;

    if (mode === 'register') {
      name.setValidators([Validators.required, Validators.minLength(2), Validators.maxLength(60)]);
      confirm.setValidators([Validators.required]);
    } else {
      name.clearValidators();
      confirm.clearValidators();
      confirm.setValue('');
    }

    name.updateValueAndValidity();
    confirm.updateValueAndValidity();
  }

  togglePassword(): void {
    this.showPassword.update((visible) => !visible);
  }

  onPasswordInput(): void {
    this.mismatch.set(false);
  }

  /** تعبئة بيانات الحساب التجريبي وتسجيل الدخول مباشرة. */
  async demoLogin(): Promise<void> {
    if (this.submitting()) {
      return;
    }
    this.setMode('login');
    this.form.patchValue({
      email: this.demoEmail,
      password: this.demoPassword,
    });
    await this.submit();
  }

  async submit(): Promise<void> {
    if (this.submitting()) {
      return;
    }

    this.formError.set(null);
    this.mismatch.set(false);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();

    if (this.isRegister() && value.password !== value.confirm) {
      this.mismatch.set(true);
      this.form.controls.confirm.markAsTouched();
      return;
    }

    this.submitting.set(true);
    try {
      if (this.isRegister()) {
        await this.auth.register(
          value.name.trim(),
          value.email.trim().toLowerCase(),
          value.password,
        );
      } else {
        await this.auth.login(value.email.trim().toLowerCase(), value.password);
      }
      await this.router.navigateByUrl('/app');
    } catch (error) {
      this.formError.set(this.settings.errorMessage(error));
    } finally {
      this.submitting.set(false);
    }
  }

  /** إعادة محاولة تحميل SQLite المحلية إذا فشل تحميل WASM في البداية. */
  openSettings(): void {
    this.settingsOpen.set(true);
  }

  closeSettings(): void {
    this.settingsOpen.set(false);
  }

  async retryDatabase(): Promise<void> {
    if (this.dbBusy()) {
      return;
    }
    this.dbBusy.set(true);
    this.formError.set(null);
    try {
      await this.db.initialize();
      await this.auth.restoreSession(true);
      if (this.auth.user()) {
        await this.router.navigateByUrl('/app');
      }
    } catch (error) {
      this.formError.set(this.settings.errorMessage(error));
    } finally {
      this.dbBusy.set(false);
    }
  }
}
