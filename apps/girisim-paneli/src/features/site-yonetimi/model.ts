/** Pure helpers of Site yönetimi (task 6.8), tested without a browser. */

export const ROLE_LABEL = { admin: 'Yönetici', startup: 'Girişim', member: 'Üye' } as const;
export type Role = keyof typeof ROLE_LABEL;

const ADMIN_ERRORS: Record<string, string> = {
  mfa_required: 'Bu işlem için iki adımlı doğrulama gerekiyor.',
  own_role: 'Kendi rolünü değiştiremezsin.',
  own_account: 'Kendi hesabında bu işlemi yapamazsın.',
  startup_role_by_invite: 'Girişim rolü yalnız Yönetim’deki davetle verilir.',
  member_not_found: 'Üye bulunamadı; sayfayı yenile.',
  confirm_required: 'Silmek için kutuya SİL yaz.',
  admin_account: 'Yönetici hesabı silinemez; önce rolünü Üye yap.',
  admin_only: 'Bu ekran yalnız yöneticiler içindir.',
};

export function adminMessage(message: string): string {
  const key = Object.keys(ADMIN_ERRORS).find((k) => message.includes(k));
  return key ? ADMIN_ERRORS[key]! : message;
}

/** Verification code typed by the admin: six digits, spaces allowed. */
export function cleanCode(raw: string): string | null {
  const code = raw.replace(/\s+/g, '');
  return /^\d{6}$/.test(code) ? code : null;
}

/** Columns of an audit row as a short Turkish sentence part. */
export function auditSummary(action: string, table: string, columns: string[]): string {
  const verb = action === 'insert' ? 'eklendi' : action === 'delete' ? 'silindi' : 'değişti';
  const what = TABLE_LABEL[table] ?? table;
  return action === 'update' && columns.length > 0
    ? `${what} ${verb}: ${columns.join(', ')}`
    : `${what} ${verb}`;
}

const TABLE_LABEL: Record<string, string> = {
  profiles: 'Üye',
  startups: 'Girişim',
  startup_invites: 'Panel daveti',
  milestone_templates: 'Yol haritası şablonu',
  kpi_definitions: 'KPI',
  achievements: 'Başarı',
};
