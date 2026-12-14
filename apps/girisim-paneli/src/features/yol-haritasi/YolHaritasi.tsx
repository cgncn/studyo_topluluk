import { Badge, Button, EmptyState, Modal, Skeleton, formatDate } from '@topluluk/ui';
import { useState, type FormEvent } from 'react';
import { usePanel } from '../../auth/panel';
import { Field, INPUT, PageTitle } from '../../components/Controls';
import { useMilestones, usePanelWrite } from '../../lib/api';
import {
  istanbulToday,
  milestoneState,
  type Milestone,
  type MilestoneState,
} from '../../lib/model';
import { supabase } from '../../lib/supabase';

const STATE: Record<
  MilestoneState,
  { label: string; tone: 'success' | 'error' | 'info' | 'neutral' }
> = {
  done: { label: 'Tamam', tone: 'success' },
  overdue: { label: 'Gecikti', tone: 'error' },
  soon: { label: 'Yaklaşıyor', tone: 'info' },
  open: { label: 'Açık', tone: 'neutral' },
};
const SOURCE_LABEL: Record<Milestone['source'], string | null> = {
  template: null,
  custom: null,
  referral: 'Fırsattan',
};

/** Yol haritası (task 6.3): the startup's milestones with dates; overdue ones in red. */
export function YolHaritasi() {
  const { startup, readOnly } = usePanel();
  const list = useMilestones();
  const [editing, setEditing] = useState<Milestone | 'new' | null>(null);
  const today = istanbulToday();
  const toggle = usePanelWrite<{ id: string; done: boolean }>(
    async ({ id, done }) =>
      await supabase
        .from('startup_milestones')
        .update({ done_at: done ? new Date().toISOString() : null })
        .eq('id', id),
    ['milestones'],
  );
  const template = usePanelWrite<void>(
    async (_v, startupId) => await supabase.rpc('add_milestone_template', { p_startup: startupId }),
    ['milestones'],
  );
  const hasTemplate = (list.data ?? []).some((m) => m.source === 'template');

  return (
    <section className="grid gap-24">
      <div className="flex flex-wrap items-end justify-between gap-16">
        <PageTitle
          title="Yol haritası"
          lead="Adımlarını, tarihlerini ve ilerlemeni buradan takip et. Tarihi geçen adım kırmızı görünür; tarihinden 7 gün ve 1 gün önce e-posta ile hatırlatırız."
        />
        <div className="flex flex-wrap gap-12">
          {!hasTemplate && (
            <Button
              variant="secondary"
              disabled={readOnly}
              loading={template.isPending}
              onClick={() => template.mutate()}
            >
              Örnek adımları ekle
            </Button>
          )}
          <Button disabled={readOnly} onClick={() => setEditing('new')}>
            Adım ekle
          </Button>
        </div>
      </div>
      {(toggle.error ?? template.error) && (
        <p role="alert" className="m-0 text-body-s text-error">
          {(toggle.error ?? template.error)!.message}
        </p>
      )}
      {list.isPending ? (
        <Skeleton label="Yol haritası yükleniyor" lines={5} />
      ) : list.isError ? (
        <EmptyState title="Yol haritası yüklenemedi">{list.error.message}</EmptyState>
      ) : (list.data ?? []).length === 0 ? (
        <EmptyState title="Henüz adım yok">
          “Örnek adımları ekle” ile fikir doğrulamadan yatırıma hazırlığa beş adımla başla ya da
          kendi adımını yaz.
        </EmptyState>
      ) : (
        <ol className="m-0 grid list-none gap-12 p-0" aria-label={`${startup.name} yol haritası`}>
          {(list.data ?? []).map((m) => {
            const state = milestoneState(m, today);
            const s = STATE[state];
            return (
              <li
                key={m.id}
                className={`grid gap-8 rounded-md border p-16 ${state === 'overdue' ? 'border-error' : 'border-line'}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-12">
                  <label className="flex min-h-[44px] cursor-pointer items-center gap-12 text-body-m text-ink">
                    <input
                      type="checkbox"
                      className="size-24 accent-brand"
                      checked={Boolean(m.done_at)}
                      disabled={readOnly || toggle.isPending}
                      onChange={(e) => toggle.mutate({ id: m.id, done: e.target.checked })}
                    />
                    <span className={m.done_at ? 'line-through' : undefined}>{m.title}</span>
                  </label>
                  <div className="flex flex-wrap items-center gap-8">
                    {SOURCE_LABEL[m.source] && (
                      <Badge tone="neutral">{SOURCE_LABEL[m.source]}</Badge>
                    )}
                    <Badge tone={s.tone}>{s.label}</Badge>
                    <span
                      className={`text-body-s ${state === 'overdue' ? 'text-error' : 'text-ink-muted'}`}
                    >
                      {m.due_date ? formatDate(m.due_date) : 'Tarih yok'}
                    </span>
                    <Button variant="tertiary" disabled={readOnly} onClick={() => setEditing(m)}>
                      Düzenle
                    </Button>
                  </div>
                </div>
                {m.description && <p className="m-0 text-body-s text-ink-muted">{m.description}</p>}
              </li>
            );
          })}
        </ol>
      )}
      <AdimFormu milestone={editing} onClose={() => setEditing(null)} />
    </section>
  );
}

function AdimFormu({
  milestone,
  onClose,
}: {
  milestone: Milestone | 'new' | null;
  onClose: () => void;
}) {
  const current = milestone === 'new' ? null : milestone;
  const [error, setError] = useState<string>();
  const save = usePanelWrite<{
    title: string;
    description: string | null;
    due_date: string | null;
  }>(
    async (input, startupId) =>
      current
        ? await supabase.from('startup_milestones').update(input).eq('id', current.id)
        : await supabase
            .from('startup_milestones')
            .insert({ ...input, startup_id: startupId, sort: 1000 }),
    ['milestones'],
  );
  const remove = usePanelWrite<string>(
    async (id) => await supabase.from('startup_milestones').delete().eq('id', id),
    ['milestones'],
  );

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    const title = String(f.get('title') ?? '').trim();
    if (!title) {
      setError('Adımın adını yaz.');
      return;
    }
    setError(undefined);
    save.mutate(
      {
        title,
        description: String(f.get('description') ?? '').trim() || null,
        due_date: String(f.get('due_date') ?? '') || null,
      },
      { onSuccess: onClose },
    );
  }

  return (
    <Modal
      open={milestone !== null}
      title={current ? 'Adımı düzenle' : 'Adım ekle'}
      onClose={onClose}
    >
      {milestone !== null && (
        <form noValidate onSubmit={submit} className="grid gap-16 p-4" aria-label="Adım">
          <Field id="adim-ad" label="Adım" error={error}>
            <input
              id="adim-ad"
              name="title"
              maxLength={200}
              defaultValue={current?.title ?? ''}
              className={INPUT}
            />
          </Field>
          <Field id="adim-tarih" label="Tarih (isteğe bağlı)">
            <input
              id="adim-tarih"
              name="due_date"
              type="date"
              defaultValue={current?.due_date ?? ''}
              className={INPUT}
            />
          </Field>
          <Field id="adim-aciklama" label="Açıklama (isteğe bağlı)">
            <textarea
              id="adim-aciklama"
              name="description"
              maxLength={2000}
              defaultValue={current?.description ?? ''}
              className={`${INPUT} min-h-[96px] resize-y py-12`}
            />
          </Field>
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
                Adımı sil
              </Button>
            )}
          </div>
        </form>
      )}
    </Modal>
  );
}
