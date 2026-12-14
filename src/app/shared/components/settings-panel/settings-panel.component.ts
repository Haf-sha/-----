import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  effect,
  inject,
  input,
  output,
} from '@angular/core';
import { AppLanguage, LANGUAGE_NAMES } from '../../../core/i18n/translations';
import {
  AppTheme,
  DailyGoal,
  FontScale,
  SettingsService,
} from '../../../core/services/settings.service';

interface LanguageOption {
  code: AppLanguage;
  name: string;
  short: string;
}

/** لوحة إعدادات مشتركة: المظهر واللغة، متاحة قبل وبعد تسجيل الدخول. */
@Component({
  selector: 'app-settings-panel',
  imports: [],
  templateUrl: './settings-panel.component.html',
  styleUrl: './settings-panel.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPanelComponent {
  readonly settings = inject(SettingsService);
  readonly open = input(false);
  readonly centered = input(false);
  readonly closed = output<void>();

  readonly languages: LanguageOption[] = [
    { code: 'ar', name: LANGUAGE_NAMES.ar, short: 'AR' },
    { code: 'en', name: LANGUAGE_NAMES.en, short: 'EN' },
    { code: 'fr', name: LANGUAGE_NAMES.fr, short: 'FR' },
  ];

  constructor() {
    effect(() => {
      const isOpen = this.open();
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open()) {
      this.closed.emit();
    }
  }

  onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closed.emit();
    }
  }

  setTheme(theme: AppTheme): void {
    this.settings.setTheme(theme);
  }

  setLanguage(language: AppLanguage): void {
    this.settings.setLanguage(language);
  }

  setFontScale(scale: FontScale): void {
    this.settings.setFontScale(scale);
  }

  setDailyGoal(goal: DailyGoal): void {
    this.settings.setDailyGoal(goal);
  }

  textSizeLabel(scale: FontScale): string {
    if (scale === 1.12) {
      return this.settings.t('settings.textLarge');
    }
    if (scale === 1.25) {
      return this.settings.t('settings.textLarger');
    }
    return this.settings.t('settings.textNormal');
  }
}
