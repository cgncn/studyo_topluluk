import { Badge, DataTable, EmptyState, Skeleton, formatDate } from '@topluluk/ui';
import { useAuth } from '../../auth/AuthProvider';
import { PageTitle } from '../../components/Controls';
import { useAudit, useReminders } from './api';
import { Mfa } from './Mfa';
import { auditSummary } from './model';

const STATUS = {
  sent: <Badge tone="success">Gönderildi</Badge>,
  failed: <Badge tone="error">Gönderilemedi</Badge>,
  logged: <Badge tone="neutral">Kaydedildi</Badge>,
};

/** Hatırlatmalar (task 6.8): the last 100 reminder e-mails and failures. */
export function Hatirlatmalar() {
  const list = useReminders();
  return (
    <section className="grid gap-24">
      <PageTitle
        title="Hatırlatmalar"
        lead="Ayın 1’inde KPI, kilometre taşına 7 ve 1 gün kala hatırlatma gider. “Kaydedildi”: e-posta ayarı yokken yalnız kayda yazıldı."
      />
      {list.isPending ? (
        <Skeleton label="Hatırlatmalar yükleniyor" lines={6} />
      ) : list.isError ? (
        <EmptyState title="Hatırlatmalar yüklenemedi">{list.error.message}</EmptyState>
      ) : (list.data ?? []).length === 0 ? (
        <EmptyState title="Henüz hatırlatma yok">İlk hatırlatmalar ayın 1’inde gider.</EmptyState>
      ) : (
        <DataTable
          caption="Hatırlatmalar"
          columns={[
            { key: 'created_at', label: 'Tarih', render: (v) => formatDate(v as string) },
            { key: 'kind', label: 'Tür', render: (v) => (v === 'kpi' ? 'KPI' : 'Kilometre taşı') },
            { key: 'email', label: 'E-posta' },
            { key: 'status', label: 'Durum', render: (v) => STATUS[v as keyof typeof STATUS] },
            { key: 'error', label: 'Hata', render: (v) => (v as string | null) ?? '' },
          ]}
          rows={(list.data ?? []) as unknown as Record<string, unknown>[]}
        />
      )}
    </section>
  );
}

/** İşlem kaydı (task 6.8): who changed what; values of personal fields are never stored. */
export function IslemKaydi() {
  const auth = useAuth();
  const aal2 = auth.status === 'ready' && auth.aal === 'aal2';
  const list = useAudit(aal2);
  if (!aal2)
    return (
      <section className="grid gap-24">
        <PageTitle title="İşlem kaydı" />
        <Mfa />
      </section>
    );
  return (
    <section className="grid gap-24">
      <PageTitle
        title="İşlem kaydı"
        lead="Son 100 değişiklik. Kişisel alanların değerleri kayda yazılmaz, yalnız adları görünür."
      />
      {list.isPending ? (
        <Skeleton label="İşlem kaydı yükleniyor" lines={6} />
      ) : list.isError ? (
        <EmptyState title="İşlem kaydı yüklenemedi">{list.error.message}</EmptyState>
      ) : (list.data ?? []).length === 0 ? (
        <EmptyState title="Kayıt yok">Değişiklikler burada görünür.</EmptyState>
      ) : (
        <DataTable
          caption="İşlem kaydı"
          columns={[
            { key: 'created_at', label: 'Tarih', render: (v) => formatDate(v as string) },
            {
              key: 'action',
              label: 'Değişiklik',
              render: (v, r) =>
                auditSummary(v as string, r.table_name as string, r.columns as string[]),
            },
            { key: 'actor', label: 'Yapan', render: (v) => (v ? 'Kullanıcı' : 'Sistem') },
          ]}
          rows={(list.data ?? []) as unknown as Record<string, unknown>[]}
        />
      )}
    </section>
  );
}
