import { EntryStatus } from '../models/dictionary-entry.model';

export interface SeedEntry {
  term: string;
  meaning: string;
  example: string;
  category: string;
  status: EntryStatus;
}

/** بيانات الحساب التجريبي التي تُزرع عند أول تشغيل محلي. */
export const SEED_ENTRIES: SeedEntry[] = [
  {
    term: 'سَمْت',
    meaning: 'الطريق أو الاتجاه، ويُستخدم مجازًا للدلالة على الهيئة والوقار وحسن السيرة.',
    example: 'عرفتُ في سَمْتِه أنه رجلٌ لا يُغيّره المدح ولا يهزّه الذم.',
    category: 'لغة عربية',
    status: 'saved',
  },
  {
    term: 'الوَجازة',
    meaning: 'الإيجاز والاختصار في الكلام مع المحافظة على المعنى والمقصود.',
    example: 'كان خطابُه آيةً في الوَجازة؛ أوصل الفكرة في جملتين.',
    category: 'لغة عربية',
    status: 'review',
  },
  {
    term: 'Resilience',
    meaning: 'المرونة النفسية أو القدرة على التعافي والعودة إلى التوازن بعد الصعوبات والأزمات.',
    example: 'Her resilience helped the team recover after a major setback.',
    category: 'إنجليزي',
    status: 'saved',
  },
  {
    term: 'Serendipity',
    meaning: 'اكتشاف شيء جميل أو نافع من غير قصد أو بحث، ويُقابلها «الصدفة السعيدة».',
    example: 'Meeting my future business partner on that train was pure serendipity.',
    category: 'إنجليزي',
    status: 'review',
  },
  {
    term: 'Dépaysement',
    meaning: 'شعور غريب وممتع في الوقت نفسه حين تكون بعيدًا عن بلدك وعاداتك المألوفة.',
    example: 'Après un mois au Japon, j’ai ressenti un doux dépaysement.',
    category: 'فرنسي',
    status: 'review',
  },
  {
    term: 'Debounce',
    meaning:
      'تقنية تُؤجّل تنفيذ دالة حتى يتوقف الحدث عن التكرار لمدة محددة، وتُستخدم لتحسين البحث الفوري.',
    example: 'أضفنا debounce إلى حقل البحث حتى لا يُطلق طلبًا مع كل حرف.',
    category: 'تقني',
    status: 'saved',
  },
  {
    term: 'Race condition',
    meaning:
      'خلل يحدث عندما تعتمد نتيجة العملية على ترتيب تنفيذ مهام متزامنة، فينتج سلوك غير متوقع.',
    example: 'أدى تحديث الرصيد من خيطين في الوقت نفسه إلى race condition.',
    category: 'تقني',
    status: 'saved',
  },
  {
    term: 'Idempotent',
    meaning:
      'خاصية العملية التي تعطي النتيجة نفسها مهما كُرّرت؛ إعادة إرسال الطلب لا تُغيّر الحالة النهائية.',
    example: 'طلب PUT يجب أن يكون idempotent حتى يعالج انقطاع الشبكة بأمان.',
    category: 'تقني',
    status: 'review',
  },
  {
    term: 'Paradigm',
    meaning: 'نموذج فكري أو إطار مرجعي يوجّه طريقة فهم الظواهر وحلّ المشكلات.',
    example: 'The shift to remote work created a new paradigm for collaboration.',
    category: 'إنجليزي',
    status: 'saved',
  },
  {
    term: 'العَتَمة',
    meaning: 'شدة الظلام أو أول الليل، ويُستعار للدلالة على الغموض وعدم الوضوح.',
    example: 'انكشف الطريق بعد أن بدّد الفجرُ عَتَمةَ الليل.',
    category: 'لغة عربية',
    status: 'review',
  },
  {
    term: 'الحدس',
    meaning: 'معرفة مباشرة تنشأ دون استدلال منطقي كامل، وغالبًا ما تُبنى على خبرة متراكمة.',
    example: 'حدسُ الطبيب أنقذ المريض قبل ظهور النتائج المخبرية.',
    category: 'أخرى',
    status: 'saved',
  },
  {
    term: 'Technical debt',
    meaning: 'كلفة مستقبلية تنتج عن اختيار حلول سريعة في البرمجة بدلًا من حلول نظيفة ومستدامة.',
    example: 'خصصنا يومًا كل أسبوع لسداد technical debt وتنظيف الكود.',
    category: 'تقني',
    status: 'review',
  },
];
