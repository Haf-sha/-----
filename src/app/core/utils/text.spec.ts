import { describe, expect, it } from 'vitest';
import { formatDate, normalizeText, toArabicDigits } from './text';

describe('normalizeText', () => {
  it('يوحّد الألف والياء والتاء المربوطة ويحذف التشكيل', () => {
    expect(normalizeText('الوَجازة')).toBe('الوجازه');
    expect(normalizeText('إنجليزي')).toBe('انجليزي');
    expect(normalizeText('مستشفى')).toBe('مستشفي');
  });

  it('يتجاهل المسافات الزائدة وحالة الأحرف الإنجليزية', () => {
    expect(normalizeText('  Race   Condition  ')).toBe('race condition');
  });
});

describe('toArabicDigits', () => {
  it('يحوّل الأرقام إلى الصيغة العربية الهندية', () => {
    expect(toArabicDigits(2026)).toBe('٢٠٢٦');
    expect(toArabicDigits('12')).toBe('١٢');
  });
});

describe('formatDate', () => {
  it('ينسّق تاريخًا صالحًا بأرقام عربية', () => {
    const formatted = formatDate('2026-12-08T12:00:00.000Z');
    expect(formatted).toContain('٢٠٢٦');
    expect(formatted).toContain('ديسمبر');
  });

  it('يعيد نصًا فارغًا للتواريخ غير الصالحة', () => {
    expect(formatDate('not-a-date')).toBe('');
  });
});
