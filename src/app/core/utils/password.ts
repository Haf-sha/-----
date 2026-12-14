/**
 * أدوات كلمات المرور والجلسات — تعمل بالكامل داخل المتصفح باستخدام Web Crypto.
 * لا تُرسل كلمات المرور إلى أي خادم، ولا تُخزّن كنص صريح في SQLite.
 */

const PASSWORD_ITERATIONS = 150_000;
const PASSWORD_HASH_BITS = 256;
const encoder = new TextEncoder();

function requireCrypto(): SubtleCrypto {
  if (!globalThis.crypto?.subtle) {
    throw new Error('متصفحك لا يدعم التشفير المحلي المطلوب. افتح التطبيق عبر localhost أو HTTPS.');
  }
  return globalThis.crypto.subtle;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function base64ToBytes(value: string): Uint8Array {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function randomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  return bytesToBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** اشتقاق مفتاح من كلمة المرور عبر PBKDF2-SHA-256 مع ملح عشوائي. */
export async function hashPassword(
  password: string,
  salt: Uint8Array = randomBytes(16),
  iterations = PASSWORD_ITERATIONS,
): Promise<{ passwordHash: string; passwordSalt: string; passwordIterations: number }> {
  const subtle = requireCrypto();
  const keyMaterial = await subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    PASSWORD_HASH_BITS,
  );

  return {
    passwordHash: bytesToBase64(new Uint8Array(bits)),
    passwordSalt: bytesToBase64(salt),
    passwordIterations: iterations,
  };
}

/** مقارنة ثابتة الزمن تقريبًا بين كلمة المرور المخزّنة والمدخلة. */
export async function verifyPassword(
  password: string,
  passwordSalt: string,
  expectedHash: string,
  iterations = PASSWORD_ITERATIONS,
): Promise<boolean> {
  const result = await hashPassword(password, base64ToBytes(passwordSalt), iterations);
  const actual = base64ToBytes(result.passwordHash);
  const expected = base64ToBytes(expectedHash);
  if (actual.length !== expected.length) {
    return false;
  }

  let difference = 0;
  for (let index = 0; index < actual.length; index += 1) {
    difference |= actual[index] ^ expected[index];
  }
  return difference === 0;
}

/** رمز جلسة عشوائي يُحفظ في التخزين المحلي للمتصفح. */
export function createSessionToken(): string {
  return bytesToBase64Url(randomBytes(32));
}

/** نخزّن في SQLite تجزئة الرمز فقط، لا الرمز نفسه. */
export async function hashSessionToken(token: string): Promise<string> {
  const digest = await requireCrypto().digest('SHA-256', encoder.encode(token));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}
