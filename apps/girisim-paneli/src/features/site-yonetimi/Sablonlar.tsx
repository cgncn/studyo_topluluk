import { Badge, Button, EmptyState, Skeleton } from '@topluluk/ui';
import { useState, type FormEvent } from 'react';
import { Field, INPUT, PageTitle } from '../../components/Controls';
import { supabase } from '../../lib/supabase';
import { useAdminWrite, useTemplates } from './api';

const UNIT = { count: 'Adet', currency: 'TL', people: 'Kişi', percent: '%' } as Record<
  string,
  string
>;

/**
 * Şablonlar (task 6.8): the roadmap steps a new Stüdyo member starts with, and the KPIs every
 * startup sees. A change applies to new startups; existing roadmaps stay as they are.
 */
export function Sablonlar() {
  const data = useTemplates();
  const [title, setTitle] = useState('');
  const [kpi, setKpi] = useState('');
  const [unit, setUnit] = useState('count');
  const keys = ['admin-templates'];
  const addStep = useAdminWrite<string>((t) => {
    const sort = Math.max(0, ...(data.data?.templates ?? []).map((x) => x.sort)) + 10;
    return supabase.from('milestone_templates').insert({ title: t, sort });
  }, keys);
  const removeStep = useAdminWrite<string>(
    (id) => supabase.from('milestone_templates').delete().eq('id', id),
    keys,
  );
  const addKpi = useAdminWrite<{ name: string; unit: string }>(
    ({ name, unit: u }) =>
      supabase.from('kpi_definitions').insert({ name, unit: u, startup_id: null }),
    keys,
  );
  const archiveKpi = useAdminWrite<{ id: string; on: boolean }>(
    ({ id, on }) => supabase.from('kpi_definitions').update({ archived: on }).eq('id', id),
    keys,
  );
  const error = addStep.error ?? removeStep.error ?? addKpi.error ?? archiveKpi.error;

  function submitStep(e: FormEvent) {
    e.preventDefault();
    if (title.trim()) addStep.mutate(title.trim(), { onSuccess: () => setTitle('') });
  }
  function submitKpi(e: FormEvent) {
    e.preventDefault();
    if (kpi.trim()) addKpi.mutate({ name: kpi.trim(), unit }, { onSuccess: () => setKpi('') });
  }

  if (data.isPending) return <Skeleton label="Şablonlar yükleniyor" lines={6} />;
  if (data.isError)
    return <EmptyState title="Şablonlar yüklenemedi">{data.error.message}</EmptyState>;
  const { templates, kpis } = data.data;

  return (
    <section className="grid gap-32">
      <PageTitle
        title="Şablonlar"
        lead="Yeni bir Stüdyo üyesi girişim bu adımlarla başlar; ortak KPI’lar her girişimin panelinde görünür. Değişiklik mevcut yol haritalarını değiştirmez."
      />
      {error && (
        <p role="alert" className="m-0 text-body-s text-error">
          {error.message}
        </p>
      )}
      <div className="grid gap-16">
        <h2 className="m-0 font-display text-h4 text-ink">Yol haritası adımları</h2>
        <ol className="m-0 grid gap-8 pl-24">
          {templates.map((t) => (
            <li key={t.id} className="text-body-m text-ink">
              <span className="flex flex-wrap items-center justify-between gap-12">
                <span>
                  {t.title}
                  {t.description && (
                    <span className="block text-body-s text-ink-muted">{t.description}</span>
                  )}
                </span>
                <Button variant="tertiary" onClick={() => removeStep.mutate(t.id)}>
                  Kaldır
                </Button>
              </span>
            </li>
          ))}
        </ol>
        <form onSubmit={submitStep} className="flex flex-wrap items-end gap-12">
          <div className="min-w-[280px] flex-1">
            <Field id="sablon-adim" label="Yeni adım">
              <input
                id="sablon-adim"
                className={INPUT}
                value={title}
                maxLength={200}
                onChange={(e) => setTitle(e.target.value)}
              />
            </Field>
          </div>
          <Button type="submit" variant="secondary" loading={addStep.isPending}>
            Ekle
          </Button>
        </form>
      </div>
      <div className="grid gap-16">
        <h2 className="m-0 font-display text-h4 text-ink">Ortak KPI’lar</h2>
        <ul className="m-0 grid list-none gap-8 p-0">
          {kpis.map((k) => (
            <li
              key={k.id}
              className="flex flex-wrap items-center justify-between gap-12 rounded-md border border-line p-12"
            >
              <span className="flex items-center gap-8 text-body-m text-ink">
                {k.name}{' '}
                <span className="text-body-s text-ink-muted">{UNIT[k.unit] ?? k.unit}</span>
                {k.archived && <Badge tone="neutral">Arşivde</Badge>}
              </span>
              <Button
                variant="tertiary"
                onClick={() => archiveKpi.mutate({ id: k.id, on: !k.archived })}
              >
                {k.archived ? 'Geri al' : 'Arşivle'}
              </Button>
            </li>
          ))}
        </ul>
        <form onSubmit={submitKpi} className="flex flex-wrap items-end gap-12">
          <div className="min-w-[240px] flex-1">
            <Field id="sablon-kpi" label="Yeni ortak KPI">
              <input
                id="sablon-kpi"
                className={INPUT}
                value={kpi}
                maxLength={80}
                onChange={(e) => setKpi(e.target.value)}
              />
            </Field>
          </div>
          <Field id="sablon-birim" label="Birim">
            <select
              id="sablon-birim"
              className={INPUT}
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
            >
              <option value="count">Adet</option>
              <option value="currency">TL</option>
              <option value="people">Kişi</option>
              <option value="percent">%</option>
            </select>
          </Field>
          <Button type="submit" variant="secondary" loading={addKpi.isPending}>
            Ekle
          </Button>
        </form>
      </div>
    </section>
  );
}
