import {
  Button,
  EmptyState,
  LineChart,
  Skeleton,
  Toast,
  formatDate,
  formatNumber,
} from '@topluluk/ui';
import { useMemo, useState, type FormEvent } from 'react';
import { usePanel } from '../../auth/panel';
import { Field, INPUT, PageTitle } from '../../components/Controls';
import { useKpis, usePanelWrite, type KpiDefinition, type KpiMeasurement } from '../../lib/api';
import {
  UNIT_LABEL,
  defaultPeriod,
  istanbulToday,
  parseAmount,
  periodLabel,
  periodShort,
  recentPeriods,
  type Unit,
} from '../../lib/model';
import { supabase } from '../../lib/supabase';

/** KPI'lar (task 6.3): one monthly form for every KPI, and a trend chart per KPI. */
export function Kpi() {
  const { readOnly } = usePanel();
  const kpis = useKpis();
  const today = istanbulToday();
  const periods = useMemo(() => recentPeriods(today, 12), [today]);
  const [period, setPeriod] = useState(() => defaultPeriod(today));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState<string>();
  const active = (kpis.data?.definitions ?? []).filter((d) => !d.archived);
  const byKey = useMemo(() => {
    const map = new Map<string, KpiMeasurement>();
    for (const m of kpis.data?.measurements ?? []) map.set(`${m.kpi_id}|${m.period}`, m);
    return map;
  }, [kpis.data]);

  const save = usePanelWrite<{ rows: { kpi_id: string; value: number }[]; period: string }>(
    async ({ rows, period: p }, startupId) =>
      await supabase.from('kpi_measurements').upsert(
        rows.map((r) => ({ ...r, period: p, startup_id: startupId })),
        { onConflict: 'startup_id,kpi_id,period' },
      ),
    ['kpis'],
  );

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const f = new FormData(event.currentTarget);
    const next: Record<string, string> = {};
    const rows: { kpi_id: string; value: number }[] = [];
    for (const d of active) {
      const raw = String(f.get(`kpi-${d.id}`) ?? '').trim();
      if (raw === '') continue;
      const value = parseAmount(raw);
      if (value === null) next[d.id] = 'Sayı yaz (ör. 18,810,000 ya da 12.5).';
      else rows.push({ kpi_id: d.id, value });
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    if (rows.length === 0) {
      setErrors({ form: 'En az bir değer yaz.' });
      return;
    }
    save.mutate(
      { rows, period },
      { onSuccess: () => setNotice(`${periodLabel(period)} kaydedildi.`) },
    );
  }

  const lastEntry = (kpis.data?.measurements ?? []).reduce<string | null>(
    (latest, m) => (!latest || m.updated_at > latest ? m.updated_at : latest),
    null,
  );

  return (
    <section className="grid gap-32">
      <PageTitle
        title="KPI'lar"
        lead="Her ay sonunda değerlerini gir; her ayın 1'inde e-posta ile hatırlatırız. Değerleri yalnız sen ve Stüdyo ekibi görür; sitede yayınlanmaz."
      />
      {notice && (
        <Toast tone="success" onClose={() => setNotice(undefined)}>
          {notice}
        </Toast>
      )}
      {kpis.isPending ? (
        <Skeleton label="KPI'lar yükleniyor" lines={5} />
      ) : kpis.isError ? (
        <EmptyState title="KPI'lar yüklenemedi">{kpis.error.message}</EmptyState>
      ) : (
        <>
          <form
            noValidate
            onSubmit={submit}
            aria-label="Aylık KPI girişi"
            className="grid max-w-[640px] gap-16"
          >
            <h2 className="m-0 text-h3 text-ink">Aylık giriş</h2>
            {lastEntry && (
              <p className="m-0 text-body-s text-ink-muted">Son giriş: {formatDate(lastEntry)}</p>
            )}
            <Field id="kpi-donem" label="Ay">
              <select
                id="kpi-donem"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className={INPUT}
              >
                {periods.map((p) => (
                  <option key={p} value={p}>
                    {periodLabel(p)}
                  </option>
                ))}
              </select>
            </Field>
            {active.map((d) => {
              const existing = byKey.get(`${d.id}|${period}`);
              return (
                <Field
                  key={`${d.id}-${period}-${existing?.value ?? ''}`}
                  id={`kpi-${d.id}`}
                  label={`${d.name} (${UNIT_LABEL[d.unit]})`}
                  error={errors[d.id]}
                >
                  <input
                    id={`kpi-${d.id}`}
                    name={`kpi-${d.id}`}
                    inputMode="decimal"
                    disabled={readOnly}
                    defaultValue={
                      existing
                        ? formatNumber(existing.value, {
                            fractionDigits: Number.isInteger(existing.value) ? 0 : 2,
                          })
                        : ''
                    }
                    className={INPUT}
                  />
                </Field>
              );
            })}
            {(errors.form ?? save.error) && (
              <p role="alert" className="m-0 text-body-s text-error">
                {errors.form ?? save.error!.message}
              </p>
            )}
            <div>
              <Button type="submit" disabled={readOnly} loading={save.isPending}>
                Kaydet
              </Button>
            </div>
          </form>

          <div className="grid gap-24">
            <h2 className="m-0 text-h3 text-ink">Gidişat</h2>
            <div className="grid gap-32 lg:grid-cols-2">
              {active.map((d) => (
                <Trend
                  key={d.id}
                  definition={d}
                  measurements={kpis.data!.measurements}
                  periods={periods}
                />
              ))}
            </div>
          </div>
          <OzelKpi definitions={kpis.data!.definitions} />
        </>
      )}
    </section>
  );
}

function Trend({
  definition,
  measurements,
  periods,
}: {
  definition: KpiDefinition;
  measurements: KpiMeasurement[];
  periods: string[];
}) {
  const points = measurements
    .filter((m) => m.kpi_id === definition.id && periods.includes(m.period))
    .sort((a, b) => a.period.localeCompare(b.period))
    .map((m) => ({ x: periodShort(m.period), y: m.value }));
  if (points.length === 0)
    return (
      <div className="grid gap-8">
        <p className="m-0 text-label text-ink">{definition.name}</p>
        <p className="m-0 text-body-s text-ink-muted">Henüz değer yok.</p>
      </div>
    );
  const oldest = periods[periods.length - 1]!;
  return (
    <LineChart
      title={definition.name}
      unit={UNIT_LABEL[definition.unit]}
      period={`${periodLabel(oldest)} - ${periodLabel(periods[0]!)}`}
      source="Girişimin aylık girişleri"
      series={[{ label: definition.name, points, highlight: true }]}
    />
  );
}

/** The startup's own KPIs: add one, or hide one it no longer tracks (values are kept). */
function OzelKpi({ definitions }: { definitions: KpiDefinition[] }) {
  const { readOnly } = usePanel();
  const own = definitions.filter((d) => d.startup_id !== null);
  const [error, setError] = useState<string>();
  const add = usePanelWrite<{ name: string; unit: Unit }>(
    async (input, startupId) =>
      await supabase.from('kpi_definitions').insert({ ...input, startup_id: startupId, sort: 100 }),
    ['kpis'],
  );
  const archive = usePanelWrite<{ id: string; archived: boolean }>(
    async ({ id, archived }) =>
      await supabase.from('kpi_definitions').update({ archived }).eq('id', id),
    ['kpis'],
  );

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const f = new FormData(form);
    const name = String(f.get('name') ?? '').trim();
    if (!name) {
      setError('KPI adını yaz.');
      return;
    }
    setError(undefined);
    add.mutate({ name, unit: String(f.get('unit')) as Unit }, { onSuccess: () => form.reset() });
  }

  return (
    <div className="grid max-w-[640px] gap-16">
      <h2 className="m-0 text-h3 text-ink">Kendi KPI'ların</h2>
      <p className="m-0 text-body-s text-ink-muted">
        Ortak dört KPI herkes için aynı. İzlemek istediğin başka bir değer varsa ekle.
      </p>
      {own.length > 0 && (
        <ul className="m-0 grid list-none gap-8 p-0">
          {own.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center justify-between gap-12">
              <span className={`text-body-m ${d.archived ? 'text-ink-muted' : 'text-ink'}`}>
                {d.name} ({UNIT_LABEL[d.unit]}){d.archived ? ', gizli' : ''}
              </span>
              <Button
                variant="tertiary"
                disabled={readOnly}
                onClick={() => archive.mutate({ id: d.id, archived: !d.archived })}
              >
                {d.archived ? 'Geri getir' : 'Gizle'}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <form
        noValidate
        onSubmit={submit}
        aria-label="KPI ekle"
        className="grid gap-12 sm:grid-cols-[1fr_160px_auto] sm:items-end"
      >
        <Field id="ozel-kpi-ad" label="KPI adı" error={error}>
          <input
            id="ozel-kpi-ad"
            name="name"
            maxLength={80}
            disabled={readOnly}
            className={INPUT}
          />
        </Field>
        <Field id="ozel-kpi-birim" label="Birim">
          <select
            id="ozel-kpi-birim"
            name="unit"
            disabled={readOnly}
            className={INPUT}
            defaultValue="count"
          >
            {(Object.keys(UNIT_LABEL) as Unit[]).map((u) => (
              <option key={u} value={u}>
                {UNIT_LABEL[u]}
              </option>
            ))}
          </select>
        </Field>
        <Button type="submit" disabled={readOnly} loading={add.isPending}>
          Ekle
        </Button>
      </form>
      {(add.error ?? archive.error) && (
        <p role="alert" className="m-0 text-body-s text-error">
          {(add.error ?? archive.error)!.message}
        </p>
      )}
    </div>
  );
}
