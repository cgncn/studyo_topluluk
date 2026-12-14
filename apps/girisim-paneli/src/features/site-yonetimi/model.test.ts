import { describe, expect, it } from 'vitest';
import { adminMessage, auditSummary, cleanCode } from './model';

describe('site yönetimi model', () => {
  it('turns database errors into Turkish messages', () => {
    expect(adminMessage('ERROR: mfa_required')).toBe(
      'Bu işlem için iki adımlı doğrulama gerekiyor.',
    );
    expect(adminMessage('something else')).toBe('something else');
  });
  it('accepts only six digit codes', () => {
    expect(cleanCode('123 456')).toBe('123456');
    expect(cleanCode('12345')).toBeNull();
    expect(cleanCode('abcdef')).toBeNull();
  });
  it('summarises audit rows', () => {
    expect(auditSummary('update', 'profiles', ['role'])).toBe('Üye değişti: role');
    expect(auditSummary('insert', 'startup_invites', ['email'])).toBe('Panel daveti eklendi');
  });
});
