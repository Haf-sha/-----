import type { TranslationKey, TranslationParams } from '../i18n/translations';

/** خطأ يحمل مفتاح ترجمة بدل نص ثابت، ليُعرض بلغة الواجهة الحالية. */
export class UiError extends Error {
  constructor(
    readonly key: TranslationKey,
    readonly params?: TranslationParams,
  ) {
    super(key);
    this.name = 'UiError';
  }
}

/** استخراج رسالة خطأ محلية من أي خطأ غير متوقع. */
export function rawErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }
  if (typeof error === 'string' && error.trim()) {
    return error;
  }
  return '';
}
