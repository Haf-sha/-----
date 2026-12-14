import { Injectable, computed, effect, signal } from '@angular/core';
import {
  AppLanguage,
  LANGUAGE_NAMES,
  TRANSLATIONS,
  TranslationKey,
  TranslationParams,
} from '../i18n/translations';
import { EntryStatus } from '../models/dictionary-entry.model';
import { UiError, rawErrorMessage } from '../utils/error';

export type AppTheme = 'light' | 'dark';
export type FontScale = 1 | 1.12 | 1.25;
export type DailyGoal = 1 | 3 | 5;

const SETTINGS_KEY = 'mojami.settings.v1';
const LOCALES: Record<AppLanguage, string> = {
  ar: 'ar-EG-u-nu-arab',
  en: 'en-GB',
  fr: 'fr-FR',
};

interface StoredSettings {
  theme: AppTheme;
  language: AppLanguage;
  fontScale: FontScale;
  dailyGoal: DailyGoal;
}

const FONT_SCALES: readonly FontScale[] = [1, 1.12, 1.25];
const DAILY_GOALS: readonly DailyGoal[] = [1, 3, 5];

function readStoredSettings(): StoredSettings {
  const fallback: StoredSettings = {
    theme: 'light',
    language: 'ar',
    fontScale: 1,
    dailyGoal: 3,
  };
  try {
    const parsed = JSON.parse(
      localStorage.getItem(SETTINGS_KEY) ?? '{}',
    ) as Partial<StoredSettings>;
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      language:
        parsed.language === 'en' || parsed.language === 'fr' || parsed.language === 'ar'
          ? parsed.language
          : 'ar',
      fontScale: FONT_SCALES.includes(parsed.fontScale as FontScale)
        ? (parsed.fontScale as FontScale)
        : 1,
      dailyGoal: DAILY_GOALS.includes(parsed.dailyGoal as DailyGoal)
        ? (parsed.dailyGoal as DailyGoal)
        : 3,
    };
  } catch {
    return fallback;
  }
}

/**
 * إعدادات الواجهة: المظهر (فاتح/داكن) واللغة (عربية/إنجليزية/فرنسية).
 * تحفظ محليًا وتُطبّق على <html> مباشرة قبل رسم الصفحة.
 */
@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly stored = readStoredSettings();

  readonly theme = signal<AppTheme>(this.stored.theme);
  readonly language = signal<AppLanguage>(this.stored.language);
  readonly fontScale = signal<FontScale>(this.stored.fontScale);
  readonly dailyGoal = signal<DailyGoal>(this.stored.dailyGoal);
  readonly fontScales = FONT_SCALES;
  readonly dailyGoals = DAILY_GOALS;
  readonly isDark = computed(() => this.theme() === 'dark');
  readonly dir = computed(() => (this.language() === 'ar' ? 'rtl' : 'ltr'));
  readonly locale = computed(() => LOCALES[this.language()]);
  readonly languageNames = LANGUAGE_NAMES;

  constructor() {
    this.applyToDocument();
    effect(() => {
      const settings = {
        theme: this.theme(),
        language: this.language(),
        fontScale: this.fontScale(),
        dailyGoal: this.dailyGoal(),
      };
      this.applyToDocument();
      try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      } catch {
        // قد يكون التخزين المحلي معطلًا؛ تبقى الإعدادات مطبقة لهذه الجلسة.
      }
    });
  }

  setTheme(theme: AppTheme): void {
    this.theme.set(theme);
  }

  toggleTheme(): void {
    this.theme.update((theme) => (theme === 'dark' ? 'light' : 'dark'));
  }

  setLanguage(language: AppLanguage): void {
    this.language.set(language);
  }

  setFontScale(fontScale: FontScale): void {
    this.fontScale.set(fontScale);
  }

  setDailyGoal(goal: DailyGoal): void {
    this.dailyGoal.set(goal);
  }

  /** ترجمة مفتاح مع استبدال المتغيرات مثل {name}. */
  t(key: TranslationKey, params?: TranslationParams): string {
    const template = TRANSLATIONS[this.language()][key] ?? key;
    if (!params) {
      return template;
    }
    return template.replace(/\{(\w+)\}/g, (match, token: string) =>
      token in params ? String(params[token]) : match,
    );
  }

  statusLabel(status: EntryStatus): string {
    return this.t(status === 'saved' ? 'status.saved' : 'status.review');
  }

  /** تنسيق الأرقام حسب اللغة؛ العربية تستخدم الأرقام العربية-الهندية. */
  formatNumber(value: number): string {
    return new Intl.NumberFormat(this.locale()).format(value);
  }

  /** تاريخ مقروء باللغة الحالية. */
  formatDate(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return '';
    }
    return new Intl.DateTimeFormat(this.locale(), {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  }

  /** عرض رسالة خطأ مترجمة إن كان الخطأ من نوع UiError. */
  errorMessage(error: unknown): string {
    if (error instanceof UiError) {
      return this.t(error.key, error.params);
    }
    const raw = rawErrorMessage(error);
    return raw || this.t('errors.failed');
  }

  private applyToDocument(): void {
    if (typeof document === 'undefined') {
      return;
    }
    const root = document.documentElement;
    root.setAttribute('data-theme', this.theme());
    root.setAttribute('lang', this.language());
    root.setAttribute('dir', this.dir());
    root.style.colorScheme = this.theme();
    root.style.fontSize = `${16 * this.fontScale()}px`;
    document.title = this.t('app.documentTitle');

    const themeColor = document.querySelector('meta[name="theme-color"]');
    themeColor?.setAttribute('content', this.isDark() ? '#07101d' : '#13263f');
  }
}
