/**
 * أدوات نصية صغيرة: تطبيع البحث العربي والإنجليزية،
 * وتنسيق التواريخ والأرقام بالعربية.
 */

/** إزالة التشكيل وتوحيد الألف/الياء/التاء المربوطة لبحث أكثر تسامحًا. */
export function normalizeText(value: string): string {
  return value
    .toLocaleLowerCase('ar')
    .normalize('NFKD')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
}

/** تاريخ قصير مثل: 8 ديسمبر 2026 */
export function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return new Intl.DateTimeFormat('ar-EG-u-nu-arab', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/** تحويل الأرقام إلى صيغة عربية-هندية (٠١٢…) لعرض أكثر دفئًا. */
export function toArabicDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);
}
