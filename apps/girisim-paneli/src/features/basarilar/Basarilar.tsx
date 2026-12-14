import { Badge, Button, EmptyState, Modal, Skeleton, formatDate } from '@topluluk/ui';
import { useState, type FormEvent } from 'react';
import { usePanel } from '../../auth/panel';
import { Field, INPUT, PageTitle } from '../../components/Controls';
import { useAchievements, usePanelWrite, type Achievement } from '../../lib/api';
import { supabase } from '../../lib/supabase';

/**
 * Başarılar (task 6.3). Nothing reaches the site without the startup's own "Sitede göster"
 * approval; an accepted opportunity arrives here as a draft.
 */
export function Basarilar() {
  const { readOnly } = usePanel();
  const list = useAchievements();
  const [editing, setEditing] = useState<Achievement | 'new' | null>(null);
  const approve = usePanelWrite<{ id: string; on: boolean }>(
    async ({ id, on }) =>
      await supabase.from('achievements').update({ startup_approved: on }).eq('id', id),
    ['achievements'],
  );

  return (
    <section className="grid gap-24">
      <div className="flex flex-wrap items-end justify-between gap-16">
        <PageTitle
          title="Başarılar"
          lead="Ödül, program kabulü, önemli bir anlaşma... Sitede yalnız “Sitede göster” dediklerin görünür; onayı istediğin an geri alabilirsin."
        />
        <Button disabled={readOnly} onClick={() => setEditing('new')}>
          Başarı ekle
        </Button>
      </div>
      {approve.error && (
        <p role="alert" className="m-0 text-body-s text-error">
          {approve.error.message}
        </p>
      )}
      {list.isPending ? (
        <Skeleton label="Başarılar yükleniyor" lines={4} />
      ) : list.isError ? (
        <EmptyState title="Başarılar yüklenemedi">{list.error.message}</EmptyState>
      ) : (list.data ?? []).length === 0 ? (
        <EmptyState title="Henüz başarı yok">
          İlk başarını ekle. Fırsatlar'da “Kabul” işaretlediğin bir program da buraya taslak olarak
          düşer.
        </EmptyState>
      ) : (
        <ul className="m-0 grid list-none gap-12 p-0">
          {(list.data ?? []).map((a) => (
            <li key={a.id} className="grid gap-8 rounded-md border border-line p-16">
              <div className="flex flex-wrap items-center justify-between gap-12">
                <div className="grid gap-4">
                  <span className="text-body-m text-ink">{a.title}</span>
                  <span className="text-body-s text-ink-muted">
                    {a.achieved_on ? formatDate(a.achieved_on) : 'Tarih yok'}
                    {a.referral_id ? ' · Fırsattan' : ''}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-8">
                  {a.startup_approved ? (
                    <Badge tone="success">Sitede</Badge>
                  ) : (
                    <Badge tone="neutral">Taslak</Badge>
                  )}
                  <Button
                    variant="secondary"
                    disabled={readOnly || approve.isPending}
                    onClick={() => approve.mutate({ id: a.id, on: !a.startup_approved })}
                  >
                    {a.startup_approved ? 'Siteden kaldır' : 'Sitede göster'}
                  </Button>
                  <Button variant="tertiary" disabled={readOnly} onClick={() => setEditing(a)}>
                    Düzenle
                  </Button>
                </div>
              </div>
              {a.description && <p className="m-0 text-body-s text-ink-muted">{a.description}</p>}
            </li>
          ))}
        </ul>
      )}
      <BasariFormu achievement={editing} onClose={() => setEditing(null)} />
    </section>
  );
}

function BasariFormu({
  achievement,
  onClose,
}: {
  achievement: Achievement | 'new' | null;
  onClose: () => void;
}) {
  const current = achievement === 'new' ? null : achievement;
  const [errors, setErrors] = useState<Record<string, string>>({});
  type Input = {
    title: string;
    description: string | null;
    achieved_on: string | null;
    link_url: string | null;
  };
  const save = usePanelWrite<Input>(
    async (input, startupId) =>
      current
        ? await supabase.from('achievements').update(input).eq('id', current.id)
        : await supabase.from('achievements').insert({ ...input, startup_id: startupId }),
    ['achievements'],
  );
  const remove = usePanelWrite<string>(
    async (id) => await supabase.from('achievements').delete().eq('id', id),
    ['achievements'],
  );

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    const title = String(f.get('title') ?? '').trim();
    const link = String(f.get('link_url') ?? '').trim();
    const next: Record<string, string> = {};
    if (!title) next.title = 'Başarının adını yaz.';
    if (link && !/^https?:\/\/[^\s/]+\.[^\s]+$/i.test(link))
      next.link = 'Adres http:// ya da https:// ile başlamalı.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    save.mutate(
      {
        title,
        description: String(f.get('description') ?? '').trim() || null,
        achieved_on: String(f.get('achieved_on') ?? '') || null,
        link_url: link || null,
      },
      { onSuccess: onClose },
    );
  }

  return (
    <Modal
      open={achievement !== null}
      title={current ? 'Başarıyı düzenle' : 'Başarı ekle'}
      onClose={onClose}
    >
      {achievement !== null && (
        <form noValidate onSubmit={submit} className="grid gap-16 p-4" aria-label="Başarı">
          <Field id="basari-ad" label="Başarı" error={errors.title}>
            <input
              id="basari-ad"
              name="title"
              maxLength={200}
              defaultValue={current?.title ?? ''}
              className={INPUT}
            />
          </Field>
          <Field id="basari-tarih" label="Tarih (isteğe bağlı)">
            <input
              id="basari-tarih"
              name="achieved_on"
              type="date"
              defaultValue={current?.achieved_on ?? ''}
              className={INPUT}
            />
          </Field>
          <Field id="basari-link" label="Bağlantı (isteğe bağlı)" error={errors.link}>
            <input
              id="basari-link"
              name="link_url"
              type="url"
              defaultValue={current?.link_url ?? ''}
              className={INPUT}
            />
          </Field>
          <Field id="basari-aciklama" label="Kısa açıklama (isteğe bağlı)">
            <textarea
              id="basari-aciklama"
              name="description"
              maxLength={2000}
              defaultValue={current?.description ?? ''}
              className={`${INPUT} min-h-[96px] resize-y py-12`}
            />
          </Field>
          <p className="m-0 text-body-s text-ink-muted">
            Kaydetmek sitede yayınlamaz; yayın için listede “Sitede göster”e bas.
          </p>
          {(save.error ?? remove.error) && (
            <p role="alert" className="m-0 text-body-s text-error">
              {(save.error ?? remove.error)!.message}
            </p>
          )}
          <div className="flex flex-wrap gap-12">
            <Button type="submit" loading={save.isPending}>
              Kaydet
            </Button>
            <Button type="button" variant="secondary" onClick={onClose}>
              Vazgeç
            </Button>
            {current && (
              <Button
                type="button"
                variant="tertiary"
                loading={remove.isPending}
                onClick={() => remove.mutate(current.id, { onSuccess: onClose })}
              >
                Sil
              </Button>
            )}
          </div>
        </form>
      )}
    </Modal>
  );
}
