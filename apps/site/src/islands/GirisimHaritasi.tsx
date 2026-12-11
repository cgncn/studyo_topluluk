import {
  BadgeCheck,
  Factory,
  Globe,
  GraduationCap,
  Mail,
  MapPin,
  Plane,
  TrainFront,
  X,
} from 'lucide-react';
import { useMemo, useState, type KeyboardEvent } from 'react';
import type { StartupListing } from '../lib/data';
import { MAP_LAYERS, MAP_PLACES, MAP_VIEW } from '../lib/eskisehirMap';
import {
  bySector,
  hostOf,
  inMapView,
  listingHref,
  mapPoint,
  safeUrl,
  sectorsOf,
  ventureHref,
} from '../lib/startups';
import { INPUT } from './fields';
import { withErrorBoundary } from './ErrorBoundary';

interface Props {
  startups: StartupListing[];
  /** a small map without filters or list, e.g. one venture's location on its page */
  compact?: boolean;
  /** shown on the map while no venture is listed yet; the map itself still shows */
  emptyText?: string;
  /** the "add your startup" button on the map's lower edge (Girişimler page) */
  add?: { label: string; href: string };
}

/*
 * Our own drawing of Eskişehir (Çağan, 11/12/2026): no tiles, no Leaflet, nothing to pan or zoom.
 * The base map is an SVG made from the OpenStreetMap extract (scripts/eskisehir-map/build.py);
 * on it only the main places and, in the mark colour, the ventures.
 */

type Icon = typeof Factory;
interface Place {
  x: number;
  y: number;
  icon: Icon;
  name: string;
  sub?: string;
  /** label side */
  side: 'left' | 'right';
}

const PLACES: Place[] = [
  {
    ...MAP_PLACES.osb,
    icon: Factory,
    name: 'Eskişehir OSB',
    sub: 'Teknopark merkez kampüsü',
    side: 'left',
  },
  {
    ...MAP_PLACES.anadolu,
    icon: GraduationCap,
    name: 'Anadolu Üniversitesi',
    sub: 'Teknopark',
    side: 'right',
  },
  {
    ...MAP_PLACES.esogu,
    icon: GraduationCap,
    name: 'Osmangazi Üniversitesi',
    sub: 'Teknopark',
    side: 'right',
  },
  {
    ...MAP_PLACES.estu,
    icon: GraduationCap,
    name: 'Eskişehir Teknik Üniversitesi',
    sub: 'Teknopark',
    side: 'right',
  },
  { ...MAP_PLACES.airport, icon: Plane, name: 'Havalimanı', sub: 'Hasan Polatkan', side: 'left' },
  {
    ...MAP_PLACES.station,
    icon: TrainFront,
    name: 'Eskişehir Garı',
    sub: 'Hızlı tren',
    side: 'right',
  },
];

const LABEL_GAP = 30;

function PlaceMark({ p }: { p: Place }) {
  const Icon = p.icon;
  const anchor = p.side === 'right' ? 'start' : 'end';
  const dx = p.side === 'right' ? LABEL_GAP : -LABEL_GAP;
  return (
    <g transform={`translate(${p.x} ${p.y})`}>
      <g className="st-smap__scale">
        <circle r="17" className="st-smap__place" />
        <Icon x={-10} y={-10} width={20} height={20} strokeWidth={2} className="st-smap__icon" />
        <text x={dx} y={p.sub ? -2 : 6} textAnchor={anchor} className="st-smap__label">
          {p.name}
        </text>
        {p.sub && (
          <text x={dx} y={20} textAnchor={anchor} className="st-smap__label st-smap__label--sub">
            {p.sub}
          </text>
        )}
      </g>
    </g>
  );
}

/** The view box: the whole city, or in compact mode around a single venture. */
function viewBox(focus?: { x: number; y: number }) {
  if (!focus) return `0 0 ${MAP_VIEW.width} ${MAP_VIEW.height}`;
  const w = 900;
  const h = 450;
  const x = Math.min(Math.max(focus.x - w / 2, 0), MAP_VIEW.width - w);
  const y = Math.min(Math.max(focus.y - h / 2, 0), MAP_VIEW.height - h);
  return `${Math.round(x)} ${Math.round(y)} ${w} ${h}`;
}

function GirisimHaritasi({ startups, compact = false, emptyText, add }: Props) {
  const [sector, setSector] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const sectors = useMemo(() => sectorsOf(startups), [startups]);
  const shown = useMemo(() => bySector(startups, sector), [startups, sector]);
  const onMap = useMemo(
    () =>
      shown.flatMap((s) => {
        const pt = mapPoint(s);
        return pt && inMapView(pt) ? [{ s, pt }] : [];
      }),
    [shown],
  );
  const selected = onMap.find((m) => m.s.id === open)?.s;
  const focus = compact && startups.length === 1 ? onMap[0]?.pt : undefined;

  const toggle = (id: string) => setOpen((cur) => (cur === id ? null : id));
  const onKey = (id: string) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggle(id);
    }
  };

  const map = (
    <div
      className={`st-smap relative ${compact ? 'st-smap--compact' : ''} ${focus ? 'st-smap--zoomed' : ''}`}
    >
      <svg
        viewBox={viewBox(focus)}
        preserveAspectRatio="xMidYMid slice"
        className="block h-full w-full"
        role="group"
        aria-label={
          compact
            ? 'Konum haritası'
            : 'Eskişehir girişim haritası. Aynı bilgiler haritanın altındaki listede de var.'
        }
      >
        <rect width={MAP_VIEW.width} height={MAP_VIEW.height} className="st-smap__land" />
        <g aria-hidden="true">
          <path d={MAP_LAYERS.park} className="st-smap__park" />
          <path d={MAP_LAYERS.osb} className="st-smap__area" />
          <path d={MAP_LAYERS.campus} className="st-smap__area" />
          <path d={MAP_LAYERS.street} className="st-smap__street" />
          <path d={MAP_LAYERS.roadMinor} className="st-smap__road" />
          <path d={MAP_LAYERS.roadMajor} className="st-smap__road st-smap__road--major" />
          <path d={MAP_LAYERS.rail} className="st-smap__rail" />
          <path d={MAP_LAYERS.water} className="st-smap__water" />
          <path d={MAP_LAYERS.river} className="st-smap__river" />
          <text
            transform={`translate(${MAP_PLACES.porsuk.x} ${MAP_PLACES.porsuk.y}) rotate(${MAP_PLACES.porsuk.angle})`}
            textAnchor="middle"
            className="st-smap__label st-smap__label--water"
          >
            Porsuk Çayı
          </text>
          {PLACES.map((p) => (
            <PlaceMark key={p.name} p={p} />
          ))}
        </g>
        {onMap.map(({ s, pt }) => (
          <g
            key={s.id}
            transform={`translate(${pt.x} ${pt.y})`}
            role="button"
            tabIndex={0}
            aria-label={`${s.name}${s.studio_member ? ', Stüdyo üyesi' : ''}`}
            aria-expanded={open === s.id}
            onClick={() => toggle(s.id)}
            onKeyDown={onKey(s.id)}
            className="st-smap__venture"
          >
            <g className="st-smap__scale">
              <circle r="24" className="st-smap__hit" />
              <circle
                r="10"
                className={`st-smap__dot ${s.studio_member ? 'st-smap__dot--member' : ''}`}
              />
            </g>
          </g>
        ))}
      </svg>

      {!compact && startups.length === 0 && emptyText && (
        <p className="glass glass-caption absolute top-12 left-12 m-0">{emptyText}</p>
      )}
      {!compact && startups.length > 0 && (
        <p className="glass glass-caption absolute top-12 left-12 m-0 gap-16">
          <span className="flex items-center gap-8">
            <span aria-hidden="true" className="st-map__dot st-map__dot--member" />
            Stüdyo üyesi
          </span>
          <span className="flex items-center gap-8">
            <span aria-hidden="true" className="st-map__dot" />
            Diğer girişimler
          </span>
        </p>
      )}

      {selected && (
        <div
          role="dialog"
          aria-label={selected.name}
          className="glass glass--dark absolute top-12 right-12 left-12 grid gap-8 rounded-md p-16 tablet:left-auto tablet:w-[320px]"
        >
          <div className="flex items-start justify-between gap-8">
            <p className="m-0 font-display text-h4">{selected.name}</p>
            <button
              type="button"
              onClick={() => setOpen(null)}
              aria-label="Kartı kapat"
              className="-m-8 inline-flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-sm"
            >
              <X aria-hidden="true" size={18} strokeWidth={1.75} />
            </button>
          </div>
          {selected.studio_member && (
            <p className="m-0 flex items-center gap-4 text-label">
              <BadgeCheck aria-hidden="true" size={16} strokeWidth={1.75} /> Stüdyo üyesi
            </p>
          )}
          {selected.sector && <p className="m-0 text-body-s text-ink-muted">{selected.sector}</p>}
          {selected.address && (
            <p className="m-0 flex items-start gap-8 text-body-s">
              <MapPin aria-hidden="true" size={16} strokeWidth={1.75} className="mt-4 shrink-0" />
              {selected.address}
            </p>
          )}
          <p className="m-0">
            <a href={ventureHref(selected)} className="text-label">
              Girişimin sayfası
            </a>
          </p>
        </div>
      )}

      <p
        className={`glass glass-caption absolute right-12 m-0 text-caption ${add ? 'bottom-48 tablet:bottom-12' : 'bottom-12'}`}
      >
        <span>
          Çizim: Stüdyo · Harita verisi:{' '}
          <a href="https://www.openstreetmap.org/copyright" rel="noopener noreferrer">
            © OpenStreetMap katkıcıları
          </a>
        </span>
      </p>

      {add && (
        <div className="st-smap__cta absolute inset-x-0 bottom-0 flex justify-center px-24">
          <div className="glass rounded-lg p-12">
            <a
              href={add.href}
              className="inline-flex min-h-[48px] items-center rounded-sm bg-[var(--st-porsuk-500)] px-24 font-text text-[15px] font-semibold text-[var(--st-neutral-0)] no-underline hover:bg-[var(--st-porsuk-600)]"
            >
              {add.label}
            </a>
          </div>
        </div>
      )}
    </div>
  );

  if (compact) return map;

  return (
    <div className="grid">
      {map}
      {startups.length > 0 && (
        <div className="mx-auto grid w-full max-w-[1440px] gap-24 px-24 pt-64 tablet:px-40 desktop:px-64">
          <div className="flex flex-wrap items-end gap-16">
            <div className="grid gap-8">
              <label htmlFor="sector-filter" className="text-label text-ink">
                Sektör
              </label>
              <select
                id="sector-filter"
                className={`${INPUT} w-auto min-w-[220px]`}
                value={sector}
                onChange={(e) => {
                  setSector(e.target.value);
                  setOpen(null);
                }}
              >
                <option value="">Tüm sektörler</option>
                {sectors.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <p className="m-0 text-body-s text-ink-muted" aria-live="polite">
              {shown.length} girişim
              {onMap.length < shown.length ? `, ${onMap.length} tanesi haritada` : ''}
            </p>
          </div>

          {shown.length === 0 ? (
            <div className="grid gap-16 rounded-md border border-dashed border-line-strong p-24">
              <p className="m-0 font-display text-h4 text-ink">Bu sektörde girişim yok.</p>
              <p className="m-0">
                <button
                  type="button"
                  onClick={() => setSector('')}
                  className="inline-flex min-h-[48px] items-center rounded-sm border border-ink bg-surface px-20 font-text text-[15px] font-semibold text-ink hover:bg-surface-subtle"
                >
                  Tüm sektörler
                </button>
              </p>
            </div>
          ) : (
            <ul className="m-0 grid list-none gap-16 p-0 tablet:grid-cols-2">
              {shown.map((s) => {
                const web = safeUrl(s.website);
                return (
                  <li
                    key={s.id}
                    className="grid gap-8 rounded-md border border-line bg-surface p-20"
                  >
                    <h2 className="m-0 font-display text-h4">
                      <a href={ventureHref(s)}>{s.name}</a>
                    </h2>
                    {s.studio_member && (
                      <p className="m-0 flex items-center gap-4 text-label text-brand">
                        <BadgeCheck aria-hidden="true" size={16} strokeWidth={1.75} /> Stüdyo üyesi
                      </p>
                    )}
                    {s.sector && <p className="m-0 text-body-s text-ink-muted">{s.sector}</p>}
                    {s.address && (
                      <p className="m-0 flex items-start gap-8 text-body-s">
                        <MapPin aria-hidden="true" size={16} strokeWidth={1.75} className="mt-4" />
                        {s.address}
                      </p>
                    )}
                    {web && (
                      <p className="m-0 flex items-center gap-8 text-body-s">
                        <Globe aria-hidden="true" size={16} strokeWidth={1.75} />
                        <a href={web} rel="noopener noreferrer">
                          {hostOf(web)}
                        </a>
                      </p>
                    )}
                    {s.contact_email && (
                      <p className="m-0 flex items-center gap-8 text-body-s">
                        <Mail aria-hidden="true" size={16} strokeWidth={1.75} />
                        <a href={`mailto:${s.contact_email}`}>{s.contact_email}</a>
                      </p>
                    )}
                    <p className="m-0 flex flex-wrap gap-16 text-caption">
                      <a href={listingHref('update', s.id)}>
                        Bilgimi güncelle<span className="sr-only">: {s.name}</span>
                      </a>
                      <a href={listingHref('remove', s.id)}>
                        Kaydımı kaldır<span className="sr-only">: {s.name}</span>
                      </a>
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default withErrorBoundary(GirisimHaritasi);
