import { Badge, DataTable, EmptyState, Skeleton, formatDate } from '@topluluk/ui';
import { PageTitle } from '../../components/Controls';
import { useGo } from '../../routes/Shell';
import { useAdminStartups } from './api';

const MEMBERSHIP = { studio: 'Stüdyo üyesi', independent: 'Bağımsız', none: 'Üyelik yok' } as const;

/** Girişimler (task 6.8): panel state and progress; a row opens the startup's panel read-only. */
export function Girisimler() {
  const list = useAdminStartups();
  const go = useGo();
  return (
    <section className="grid gap-24">
      <PageTitle
        title="Girişimler"
        lead="Panel açma, kapama ve davetler Yönetim’den gelir. Bir girişimin paneline salt okunur bakmak için adına tıkla."
      />
      {list.isPending ? (
        <Skeleton label="Girişimler yükleniyor" lines={6} />
      ) : list.isError ? (
        <EmptyState title="Girişimler yüklenemedi">{list.error.message}</EmptyState>
      ) : (list.data ?? []).length === 0 ? (
        <EmptyState title="Henüz girişim yok">
          Yönetim’den yayınlanan girişimler burada görünür.
        </EmptyState>
      ) : (
        <DataTable
          caption="Girişimler"
          columns={[
            {
              key: 'name',
              label: 'Girişim',
              render: (v, r) => {
                const href = `/site/girisimler/${r.id as string}`;
                return (
                  <a href={href} onClick={go(href)} className="text-link underline">
                    {v as string}
                  </a>
                );
              },
            },
            {
              key: 'membership',
              label: 'Üyelik',
              render: (v) => MEMBERSHIP[v as keyof typeof MEMBERSHIP],
            },
            {
              key: 'panel_enabled',
              label: 'Panel',
              render: (v) =>
                v ? <Badge tone="success">Açık</Badge> : <Badge tone="neutral">Kapalı</Badge>,
            },
            { key: 'users', label: 'Kullanıcı', numeric: true },
            { key: 'invites', label: 'Davet', numeric: true },
            {
              key: 'milestones_done',
              label: 'Kilometre taşı',
              numeric: true,
              render: (v, r) => `${v as number}/${r.milestones_total as number}`,
            },
            {
              key: 'last_kpi_period',
              label: 'Son KPI',
              render: (v) => (v ? formatDate(v as string) : 'Yok'),
            },
          ]}
          rows={(list.data ?? []) as unknown as Record<string, unknown>[]}
        />
      )}
    </section>
  );
}
