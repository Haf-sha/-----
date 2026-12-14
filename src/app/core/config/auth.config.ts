/** إعدادات الحساب التجريبي والجلسة المحلية. */
export const DEMO_ACCOUNT = {
  name: 'ضيف معجمي',
  email: 'demo@mojami.app',
  password: 'demo1234',
} as const;

export const SESSION_STORAGE_KEY = 'mojami.local.session.v1';
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
export const PASSWORD_MIN_LENGTH = 8;
