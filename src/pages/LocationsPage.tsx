import { useMemo, useState } from 'react';
import { Building2, MapPin, Navigation, Search, SlidersHorizontal, X } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { EmptyState } from '../components/ui/Feedback';
import { Tabs } from '../components/ui/Overlay';
import { HOSPITALS } from '../content/library';
import { NL_GEO, NL_PATH } from '../data/nl-geo';
import { PALETTE, PIN_COLORS } from '../lib/palette';
import type { Hospital } from '../lib/types';
import { useSeo } from '../lib/seo';
import { cn } from '../lib/utils';

const project = (lat: number, lng: number) => {
  const { scale, tx, ty } = NL_GEO.projection;
  return {
    x: scale * ((lng * Math.PI) / 180) + tx,
    y: ty - scale * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 180 / 2)),
  };
};

type TypeFilter = 'alle' | Hospital['type'];

export function LocationsPage() {
  const [active, setActive] = useState<string>(HOSPITALS[0].id);
  const [hover, setHover] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [type, setType] = useState<TypeFilter>('alle');
  const [province, setProvince] = useState<string>('alle');

  useSeo({
    title: 'Afdelingen nucleaire geneeskunde in Nederland',
    description:
      'Interactieve kaart met 24 nucleair geneeskundige afdelingen in Nederland: academisch, perifeer en gespecialiseerd, met aandachtsgebieden.',
    path: '/locaties',
  });

  const provinces = useMemo(
    () => [
      'alle',
      ...Array.from(new Set(HOSPITALS.map((h) => h.province))).sort((a, b) =>
        a.localeCompare(b, 'nl')
      ),
    ],
    []
  );

  const filtered = HOSPITALS.filter((h) => {
    const matchType = type === 'alle' || h.type === type;
    const matchProvince = province === 'alle' || h.province === province;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q || [h.name, h.city, h.province, h.profile].join(' ').toLowerCase().includes(q);
    return matchType && matchProvince && matchQuery;
  });

  const activeHospital = HOSPITALS.find((h) => h.id === active);

  return (
    <>
      <PageHeader
        eyebrow="Locaties"
        title="Afdelingen in"
        accent="Nederland"
        breadcrumbs={[{ label: 'Locaties' }]}
        description="Vind een nucleair geneeskundige afdeling bij u in de buurt. Filter op provincie of type ziekenhuis en bekijk het aandachtsgebied."
        meta={
          <>
            <span className="chip-jade">{HOSPITALS.length} afdelingen</span>
            <span className="chip">academisch & perifeer</span>
            <span className="chip">educatief overzicht</span>
          </>
        }
      />

      <div className="wrap py-10 sm:py-14">
        <div className="grid gap-6 lg:grid-cols-[1fr_23rem] lg:items-start">
          {/* Map */}
          <div className="relative overflow-hidden rounded-3xl border border-ink-100 bg-gradient-to-b from-global-wash to-white shadow-soft">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 px-5 py-3">
              <div className="flex items-center gap-2 font-mono text-2xs uppercase tracking-[0.14em] text-ink-500">
                <Navigation size={12} /> Nederland
              </div>
              <div className="flex items-center gap-3 text-2xs text-ink-400">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-ink-950" /> academisch
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-jade-600" /> perifeer
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-cobalt-600" /> gespecialiseerd
                </span>
              </div>
            </div>

            <div className="relative bg-[radial-gradient(circle_at_50%_30%,rgba(111,174,247,0.06),transparent_60%)] p-3">
              <svg
                viewBox={`0 0 ${NL_GEO.width} ${NL_GEO.height}`}
                className="mx-auto h-auto max-h-[34rem] w-full"
                role="group"
                aria-label="Kaart van Nederland met nucleair geneeskundige afdelingen. Elke afdeling is met Tab te bereiken; de lijst ernaast bevat dezelfde afdelingen."
              >
                <defs>
                  <linearGradient id="landFill" x1="0" y1="0" x2="0.4" y2="1">
                    <stop offset="0%" stopColor={PALETTE.wash} />
                    <stop offset="100%" stopColor={PALETTE.mist} />
                  </linearGradient>
                  <filter id="pinShadow" x="-80%" y="-80%" width="260%" height="260%">
                    <feDropShadow
                      dx="0"
                      dy="1.2"
                      stdDeviation="1.2"
                      floodColor={PALETTE.ink[900]}
                      floodOpacity="0.25"
                    />
                  </filter>
                </defs>

                {/* Waterline / land */}
                <path
                  d={NL_PATH}
                  fill="url(#landFill)"
                  stroke={PALETTE.ink[200]}
                  strokeWidth="0.7"
                  strokeLinejoin="round"
                />

                {/* Wadden islands are included in the path already; add subtle texture */}
                <path
                  d={NL_PATH}
                  fill="none"
                  stroke={PALETTE.ink[200]}
                  strokeWidth="0.25"
                  opacity="0.7"
                />

                {/* Province guide lines (lat/lon grid) */}
                <g opacity="0.25" stroke={PALETTE.ink[300]} strokeWidth="0.4" strokeDasharray="2 4">
                  {[0.25, 0.5, 0.75].map((f) => (
                    <line
                      key={`h${f}`}
                      x1="0"
                      y1={NL_GEO.height * f}
                      x2={NL_GEO.width}
                      y2={NL_GEO.height * f}
                    />
                  ))}
                  {[0.25, 0.5, 0.75].map((f) => (
                    <line
                      key={`v${f}`}
                      x1={NL_GEO.width * f}
                      y1="0"
                      x2={NL_GEO.width * f}
                      y2={NL_GEO.height}
                    />
                  ))}
                </g>

                {filtered.map((h) => {
                  const { x, y } = project(h.lat, h.lng);
                  const isActive = active === h.id;
                  const isHover = hover === h.id;
                  const color = PIN_COLORS[h.type];
                  return (
                    <g
                      key={h.id}
                      transform={`translate(${x} ${y})`}
                      onMouseEnter={() => setHover(h.id)}
                      onMouseLeave={() => setHover(null)}
                      className="cursor-pointer"
                      onClick={() => setActive(h.id)}
                      role="button"
                      tabIndex={0}
                      aria-label={`${h.name}, ${h.city}`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setActive(h.id);
                        }
                      }}
                    >
                      {(isActive || isHover) && (
                        <circle r="14" fill={color} opacity="0.12" className="animate-pulse-ring" />
                      )}
                      <circle
                        r={isActive ? 6 : isHover ? 5.2 : 4}
                        fill={color}
                        stroke={PALETTE.paper}
                        strokeWidth={isActive ? 2 : 1.6}
                        filter="url(#pinShadow)"
                        className="transition-all duration-200"
                      />
                      {isActive && <circle r="2" fill={PALETTE.paper} />}
                      {(isActive || isHover) && (
                        <g transform="translate(0 -14)" pointerEvents="none">
                          <rect
                            x={-Math.min(90, h.name.length * 3.4) / 2}
                            y="-11"
                            width={Math.min(90, h.name.length * 3.4)}
                            height="16"
                            rx="4"
                            fill={PALETTE.ink[900]}
                            opacity="0.93"
                          />
                          <text
                            textAnchor="middle"
                            y="0.5"
                            fill={PALETTE.paper}
                            fontSize="7.5"
                            fontFamily="Inter, sans-serif"
                            fontWeight="600"
                          >
                            {h.city}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>

              {filtered.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-sm">
                  <EmptyState
                    title="Geen afdelingen in deze selectie"
                    description="Pas het filter of de zoekopdracht aan."
                    className="border-none bg-transparent"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Sidebar list */}
          <div className="space-y-3 lg:sticky lg:top-24">
            <div className="rounded-3xl border border-ink-100 bg-white p-4 shadow-soft">
              <div className="relative">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-350"
                  aria-hidden="true"
                />
                <label htmlFor="loc-search" className="sr-only">
                  Zoek een afdeling
                </label>
                <input
                  id="loc-search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Zoek op ziekenhuis of stad"
                  className="field pl-9 pr-8"
                />
                {query && (
                  <button
                    onClick={() => setQuery('')}
                    aria-label="Wissen"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-350 hover:text-ink-700"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              <div className="mt-3">
                <Tabs
                  size="sm"
                  items={[
                    { id: 'alle' as TypeFilter, label: 'Alle', count: HOSPITALS.length },
                    { id: 'Academisch' as TypeFilter, label: 'Academisch' },
                    { id: 'Perifeer' as TypeFilter, label: 'Perifeer' },
                    { id: 'Gespecialiseerd' as TypeFilter, label: 'Speciaal' },
                  ]}
                  value={type}
                  onChange={setType}
                />
              </div>

              <div className="mt-2 flex items-center gap-2">
                <SlidersHorizontal size={13} className="shrink-0 text-ink-350" aria-hidden="true" />
                <label htmlFor="province" className="sr-only">
                  Filter op provincie
                </label>
                <select
                  id="province"
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full rounded-lg border border-ink-150 bg-white py-1.5 pl-2.5 pr-7 text-xs text-ink-700 focus:border-jade-500 focus:outline-none"
                >
                  {provinces.map((p) => (
                    <option key={p} value={p}>
                      {p === 'alle' ? 'Alle provincies' : p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {activeHospital && (
              <div className="rounded-3xl border border-ink-200 bg-white p-5 shadow-soft">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="chip">{activeHospital.type}</span>
                    <h2 className="mt-2 text-base font-semibold tracking-tight text-ink-950">
                      {activeHospital.name}
                    </h2>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-400">
                      <MapPin size={11} /> {activeHospital.city} · {activeHospital.province}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-ink-600">
                  {activeHospital.profile}
                </p>
              </div>
            )}

            <div className="max-h-[26rem] space-y-1 overflow-y-auto rounded-3xl border border-ink-100 bg-white p-2 shadow-soft">
              <p className="px-3 py-2 font-mono text-2xs uppercase tracking-[0.14em] text-ink-400">
                {filtered.length} afdelingen
              </p>
              {filtered.map((h) => (
                <button
                  key={h.id}
                  onClick={() => setActive(h.id)}
                  onMouseEnter={() => setHover(h.id)}
                  onMouseLeave={() => setHover(null)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
                    active === h.id ? 'bg-ink-950 text-global-paper' : 'hover:bg-global-wash'
                  )}
                >
                  <Building2
                    size={14}
                    className={cn('shrink-0', active === h.id ? 'text-jade-300' : 'text-ink-350')}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium">{h.name}</span>
                    <span
                      className={cn(
                        'block truncate text-xs',
                        active === h.id ? 'text-global-paper/70' : 'text-ink-400'
                      )}
                    >
                      {h.city}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-8 max-w-3xl text-xs leading-relaxed text-ink-400">
          Dit overzicht is bedoeld als educatieve oriëntatie en is niet uitputtend. Controleer
          beschikbaarheid en openingstijden altijd bij het ziekenhuis zelf. Mist u een afdeling?
          Laat het ons weten via de contactpagina.
        </p>
      </div>
    </>
  );
}
