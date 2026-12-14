import { describe, expect, it } from 'vitest';
import { rawErrorMessage } from './error';
import { createSessionToken, hashPassword, hashSessionToken, verifyPassword } from './password';

describe('hashPassword', () => {
  it('يشتق hash مختلفًا لكل ملح ويقبل كلمة المرور الصحيحة فقط', async () => {
    const credentials = await hashPassword('password123');

    expect(credentials.passwordHash).not.toContain('password123');
    expect(credentials.passwordSalt.length).toBeGreaterThan(10);
    expect(
      await verifyPassword(
        'password123',
        credentials.passwordSalt,
        credentials.passwordHash,
        credentials.passwordIterations,
      ),
    ).toBe(true);
    expect(
      await verifyPassword(
        'wrong-password',
        credentials.passwordSalt,
        credentials.passwordHash,
        credentials.passwordIterations,
      ),
    ).toBe(false);
  });

  it('ينتج ملحًا مختلفًا في كل مرة', async () => {
    const first = await hashPassword('password123');
    const second = await hashPassword('password123');
    expect(first.passwordSalt).not.toBe(second.passwordSalt);
    expect(first.passwordHash).not.toBe(second.passwordHash);
  });
});

describe('session tokens', () => {
  it('يولّد رمزًا عشوائيًا ويجزّئه بطول ثابت', async () => {
    const first = createSessionToken();
    const second = createSessionToken();
    expect(first).not.toBe(second);

    const hash = await hashSessionToken(first);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(await hashSessionToken(first)).toBe(hash);
    expect(await hashSessionToken(second)).not.toBe(hash);
  });
});

describe('rawErrorMessage', () => {
  it('يعرض رسالة الخطأ المحلية أو نصًا فارغًا', () => {
    expect(rawErrorMessage(new Error('رسالة محلية'))).toBe('رسالة محلية');
    expect(rawErrorMessage(null)).toBe('');
  });
});
