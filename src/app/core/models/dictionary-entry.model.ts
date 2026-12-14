/** حالة مراجعة الكلمة. */
export type EntryStatus = 'review' | 'saved';

/** تصفية الحالة في الواجهة: الكل أو إحدى الحالتين. */
export type EntryStatusFilter = 'all' | EntryStatus;

/** الشكل الكامل للإدخال كما يُخزَّن في SQLite المحلية. */
export interface DictionaryEntry {
  id: number;
  term: string;
  meaning: string;
  example: string;
  category: string;
  status: EntryStatus;
  createdAt: string;
  updatedAt: string;
}

/** البيانات التي يرسلها نموذج الإضافة/التعديل. */
export interface EntryInput {
  term: string;
  meaning: string;
  example: string;
  category: string;
  status: EntryStatus;
}

/** إحصاءات مشتقة تُستخدم في البطاقات الجانبية. */
export interface DictionaryStats {
  total: number;
  review: number;
  saved: number;
  categories: Array<{ name: string; count: number }>;
}

export interface CategoryCount {
  name: string;
  count: number;
}

export interface ApiEnvelope<T> {
  data: T;
}

export interface ApiErrorBody {
  error?: {
    message?: string;
    fields?: Record<string, string>;
  };
}

/** التصنيفات المقترحة في النموذج والتصفية؛ يمكن للمستخدم إضافة غيرها. */
export const SUGGESTED_CATEGORIES = [
  'لغة عربية',
  'إنجليزي',
  'فرنسي',
  'تقني',
  'علوم',
  'أدب',
  'أعمال',
  'البيت',
  'المدرسة',
  'السفر',
  'العمل',
  'الصحة',
  'الطعام',
  'الطبيعة',
  'الرياضة',
  'أخرى',
] as const;

/** ألوان/رموز بصرية لكل تصنيف معروف، مع لون محايد لغير المعروف. */
export const CATEGORY_META: Record<string, { initial: string; tone: string }> = {
  'لغة عربية': { initial: 'ع', tone: 'olive' },
  إنجليزي: { initial: 'EN', tone: 'blue' },
  فرنسي: { initial: 'FR', tone: 'rose' },
  تقني: { initial: '</>', tone: 'teal' },
  علوم: { initial: 'عل', tone: 'teal' },
  أدب: { initial: 'أد', tone: 'rose' },
  أعمال: { initial: 'أع', tone: 'sand' },
  البيت: { initial: 'بي', tone: 'sand' },
  المدرسة: { initial: 'مد', tone: 'blue' },
  السفر: { initial: 'سف', tone: 'teal' },
  العمل: { initial: 'عم', tone: 'olive' },
  الصحة: { initial: 'صح', tone: 'rose' },
  الطعام: { initial: 'طع', tone: 'sand' },
  الطبيعة: { initial: 'طب', tone: 'teal' },
  الرياضة: { initial: 'ري', tone: 'blue' },
  أخرى: { initial: '…', tone: 'sand' },
};
