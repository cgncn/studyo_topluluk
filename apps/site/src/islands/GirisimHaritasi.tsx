import 'leaflet/dist/leaflet.css';
import { BadgeCheck, Globe, Mail, MapPin } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { StartupListing } from '../lib/data';
import { bySector, hostOf, listingHref, safeUrl, sectorsOf, ventureHref } from '../lib/startups';
import { INPUT } from './fields';
import { withErrorBoundary } from './ErrorBoundary';

interface Props {
  startups: StartupListing[];
  /** a small map without filters or list, e.g. one venture's location on its page */
  compact?: boolean;
  /** shown on the map while no venture is listed yet; the map itself still loads */
  emptyText?: string;
}

const ESKISEHIR: [number, number] = [39.7767, 30.5206];

/** Reads a design token at runtime, so the map uses the same brand colour as the rest of the site. */
const token = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

function GirisimHaritasi({ startups, compact = false, emptyText }: Props) {
  const [sector, setSector] = useState('');
  const [view, setView] = useState<'map' | 'list'>('map');
  const sectors = useMemo(() => sectorsOf(startups), [startups]);
  const shown = useMemo(() => bySector(startups, sector), [startups, sector]);
  const mapEl = useRef<HTMLDivElement>(null);
  const layer = useRef<import('leaflet').LayerGroup | null>(null);
  const leaflet = useRef<typeof import('leaflet') | null>(null);

  useEffect(() => {
    let map: import('leaflet').Map | undefined;
    let cancelled = false;
    void import('leaflet').then((L) => {
      if (cancelled || !mapEl.current) return;
      leaflet.current = L;
      const only = compact && startups.length === 1 ? startups[0] : undefined;
      const center: [number, number] =
        only?.lat != null && only.lng != null ? [only.lat, only.lng] : ESKISEHIR;
      map = L.map(mapEl.current, { scrollWheelZoom: false }).setView(center, only ? 15 : 12);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap katkıcıları',
      }).addTo(map);
      layer.current = L.layerGroup().addTo(map);
      setTick((t) => t + 1);
    });
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, []);

  const [tick, setTick] = useState(0);
  useEffect(() => {
    const L = leaflet.current;
    const group = layer.current;
    if (!L || !group) return;
    group.clearLayers();
    // Fixed Porsuk and white, whatever the page theme, so the legend always matches.
    const green = token('--st-porsuk-500');
    const white = token('--st-neutral-0');
    for (const s of shown) {
      if (s.lat == null || s.lng == null) continue;
      // Studio members filled green, others white with a green ring (never the mark colour).
      L.circleMarker([s.lat, s.lng], {
        radius: 9,
        color: s.studio_member ? white : green,
        weight: 2,
        fillColor: s.studio_member ? green : white,
        fillOpacity: 1,
      })
        .bindTooltip(s.name)
        // A marker opens the venture's own page (task 4B.10).
        .on('click', () => window.location.assign(ventureHref(s)))
        .addTo(group);
    }
  }, [shown, tick]);

  const located = shown.filter((s) => s.lat != null && s.lng != null).length;

  if (compact)
    return (
      <div
        ref={mapEl}
        role="region"
        aria-label="Konum haritası"
        className="st-map h-[360px] w-full"
      />
    );

  // No venture listed yet: the plain Eskişehir map with a short note, no filters or list.
  if (startups.length === 0)
    return (
      <div className="relative">
        <div
          ref={mapEl}
          role="region"
          aria-label="Harita: henüz girişim yok"
          className="st-map h-[520px] w-full"
        />
        {emptyText && (
          <p className="glass glass-caption absolute bottom-12 left-12 z-[500] m-0">{emptyText}</p>
        )}
      </div>
    );

  return (
    <div className="grid gap-24">
      <div className="flex flex-wrap items-end gap-16">
        <div className="grid gap-8">
          <label htmlFor="sector-filter" className="text-label text-ink">
            Sektör
          </label>
          <select
            id="sector-filter"
            className={`${INPUT} w-auto min-w-[220px]`}
            value={sector}
            onChange={(e) => setSector(e.target.value)}
          >
            <option value="">Tüm sektörler</option>
            {sectors.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div role="group" aria-label="Görünüm" className="flex">
          {(['map', 'list'] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={`min-h-[48px] border border-line-strong px-16 text-label first:rounded-l-sm last:rounded-r-sm ${
                view === v ? 'bg-brand text-on-brand' : 'bg-surface text-ink'
              }`}
            >
              {v === 'map' ? 'Harita' : 'Liste'}
            </button>
          ))}
        </div>
        <p className="m-0 text-body-s text-ink-muted" aria-live="polite">
          {shown.length} girişim
          {view === 'map' && located < shown.length ? `, ${located} tanesi haritada` : ''}
        </p>
      </div>

      <div hidden={view !== 'map'} className="relative">
        <div
          ref={mapEl}
          role="region"
          aria-label="Girişim haritası. Aynı bilgiler Liste görünümünde de var."
          className="st-map h-[520px] w-full"
        />
        <p className="glass glass-caption absolute bottom-12 left-12 z-[500] m-0 gap-16">
          <span className="flex items-center gap-8">
            <span aria-hidden="true" className="st-map__dot st-map__dot--member" />
            Stüdyo üyesi
          </span>
          <span className="flex items-center gap-8">
            <span aria-hidden="true" className="st-map__dot" />
            Diğer girişimler
          </span>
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
        <ul hidden={view !== 'list'} className="m-0 grid list-none gap-16 p-0 tablet:grid-cols-2">
          {shown.map((s) => {
            const web = safeUrl(s.website);
            return (
              <li key={s.id} className="grid gap-8 rounded-md border border-line bg-surface p-20">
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
  );
}

export default withErrorBoundary(GirisimHaritasi);
