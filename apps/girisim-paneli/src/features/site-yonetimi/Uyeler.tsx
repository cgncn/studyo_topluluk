import { Badge, Button, DataTable, EmptyState, Modal, Skeleton, formatDate } from '@topluluk/ui';
import { useId, useState } from 'react';
import { useAuth } from '../../auth/AuthProvider';
import { Field, INPUT, PageTitle } from '../../components/Controls';
import { supabase } from '../../lib/supabase';
import { useAdminWrite, useMembers, type AdminMember } from './api';
import { Mfa } from './Mfa';
import { ROLE_LABEL } from './model';

/** Üyeler (task 6.8): role, suspension and KVKK deletion; all need aal2. */
export function Uyeler() {
  const auth = useAuth();
  const aal2 = auth.status === 'ready' && auth.aal === 'aal2';
  const searchId = useId();
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const list = useMembers(query, aal2);
  const [deleting, setDeleting] = useState<AdminMember | null>(null);
  const [confirm, setConfirm] = useState('');
  const keys = ['admin-members', 'admin-startups'];
  const setRole = useAdminWrite<{ id: string; role: 'admin' | 'member' }>(
    ({ id, role }) => supabase.rpc('admin_set_role', { p_user: id, p_role: role }),
    keys,
  );
  const suspend = useAdminWrite<{ id: string; on: boolean }>(
    ({ id, on }) => supabase.rpc('admin_set_suspended', { p_user: id, p_suspended: on }),
    keys,
  );
  const remove = useAdminWrite<{ id: string; confirm: string }>(
    ({ id, confirm: typed }) =>
      supabase.rpc('admin_delete_member', { p_user: id, p_confirm: typed }),
    keys,
  );
  const error = setRole.error ?? suspend.error;

  if (!aal2)
    return (
      <section className="grid gap-24">
        <PageTitle title="Üyeler" />
        <Mfa />
      </section>
    );

  return (
    <section className="grid gap-24">
      <PageTitle
        title="Üyeler"
        lead="Rol ve askıya alma değişiklikleri işlem kaydına yazılır. Girişim rolü yalnız Yönetim’deki panel davetiyle verilir."
      />
      <form
        className="flex flex-wrap items-end gap-12"
        onSubmit={(e) => {
          e.preventDefault();
          setQuery(search.trim());
        }}
      >
        <div className="min-w-[280px] flex-1">
          <Field id={searchId} label="Ad ya da e-posta">
            <input
              id={searchId}
              className={INPUT}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Field>
        </div>
        <Button type="submit" variant="secondary">
          Ara
        </Button>
      </form>
      {error && (
        <p role="alert" className="m-0 text-body-s text-error">
          {error.message}
        </p>
      )}
      {list.isPending ? (
        <Skeleton label="Üyeler yükleniyor" lines={6} />
      ) : list.isError ? (
        <EmptyState title="Üyeler yüklenemedi">{list.error.message}</EmptyState>
      ) : (list.data ?? []).length === 0 ? (
        <EmptyState title="Üye bulunamadı">Aramayı değiştir.</EmptyState>
      ) : (
        <DataTable
          caption="Üyeler"
          columns={[
            {
              key: 'full_name',
              label: 'Ad',
              render: (v, r) => (v as string | null) ?? (r.email as string),
            },
            { key: 'email', label: 'E-posta' },
            {
              key: 'role',
              label: 'Rol',
              render: (v, r) => (
                <span className="flex flex-wrap gap-8">
                  <Badge tone={v === 'admin' ? 'brand' : 'neutral'}>
                    {ROLE_LABEL[v as AdminMember['role']]}
                  </Badge>
                  {r.startup_name ? (
                    <span className="text-body-s text-ink-muted">{r.startup_name as string}</span>
                  ) : null}
                  {r.suspended_at ? <Badge tone="error">Askıda</Badge> : null}
                </span>
              ),
            },
            { key: 'created_at', label: 'Kayıt', render: (v) => formatDate(v as string) },
            {
              key: 'last_sign_in_at',
              label: 'Son giriş',
              render: (v) => (v ? formatDate(v as string) : 'Yok'),
            },
            {
              key: 'id',
              label: 'İşlemler',
              render: (_v, r) => {
                const m = r as unknown as AdminMember;
                const self = auth.status === 'ready' && auth.userId === m.id;
                if (self) return <span className="text-body-s text-ink-muted">Sen</span>;
                return (
                  <span className="flex flex-wrap gap-8">
                    {m.role !== 'startup' && (
                      <Button
                        variant="tertiary"
                        onClick={() =>
                          setRole.mutate({
                            id: m.id,
                            role: m.role === 'admin' ? 'member' : 'admin',
                          })
                        }
                      >
                        {m.role === 'admin' ? 'Üye yap' : 'Yönetici yap'}
                      </Button>
                    )}
                    <Button
                      variant="tertiary"
                      onClick={() => suspend.mutate({ id: m.id, on: !m.suspended_at })}
                    >
                      {m.suspended_at ? 'Askıyı kaldır' : 'Askıya al'}
                    </Button>
                    {m.role !== 'admin' && (
                      <Button
                        variant="tertiary"
                        onClick={() => {
                          setConfirm('');
                          remove.reset();
                          setDeleting(m);
                        }}
                      >
                        Sil
                      </Button>
                    )}
                  </span>
                );
              },
            },
          ]}
          rows={(list.data ?? []) as unknown as Record<string, unknown>[]}
        />
      )}
      <Modal
        open={deleting !== null}
        title="Üyeyi sil"
        onClose={() => setDeleting(null)}
        actions={
          <>
            <Button variant="tertiary" onClick={() => setDeleting(null)}>
              Vazgeç
            </Button>
            <Button
              loading={remove.isPending}
              disabled={confirm !== 'SİL'}
              onClick={() =>
                deleting &&
                remove.mutate({ id: deleting.id, confirm }, { onSuccess: () => setDeleting(null) })
              }
            >
              Kalıcı olarak sil
            </Button>
          </>
        }
      >
        <div className="grid gap-16">
          <p className="m-0 text-body-m text-ink">
            {deleting?.full_name ?? deleting?.email} hesabı ve profili kalıcı olarak silinir. Bu
            işlem KVKK silme talepleri içindir ve geri alınamaz.
          </p>
          <Field id="sil-onay" label="Onaylamak için SİL yaz" error={remove.error?.message}>
            <input
              id="sil-onay"
              className={INPUT}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </Field>
        </div>
      </Modal>
    </section>
  );
}
