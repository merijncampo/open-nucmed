/**
 * De biodistributiekaart.
 *
 * De eerste versie tekende per orgaan een wazige ellips; dat leest als een
 * illustratie. Een gammacamera tekent geen vormen, hij telt fotonen. Daarom is dit
 * beeld in drie lagen opgebouwd, en alle drie zijn ze nodig:
 *
 *  1. **De romp** — spaarzame counts over een lichaamssilhouet met schouders, armen
 *     en benen, zacht geblurd tot een nevel. Zonder deze laag zweven de organen in
 *     het luchtledige; met een gladde ellips eromheen wordt het een cartoon.
 *  2. **De gereconstrueerde wolk** — per orgaan een *onregelmatig* silhouet, wijd
 *     geblurd. Dit is wat het oog als "een scan" leest: zachte wolken, geen vormen.
 *  3. **De counts** — duizenden kleine stippen, in drie dichtheidslagen, zodat een
 *     orgaan bij 20 % zichtbaar korreliger is dan bij 90 %.
 *
 * Botten zijn een speciaal geval: een skelet is geen vlak maar een verzameling
 * lijnen met een eigen dikte. Wie het skelet als ellips modelleert krijgt een groene
 * blob waar een wervelkolom, ribben en femurkoppen horen te staan. Daarom heeft
 * `skelet` zijn eigen geometrie, en de opname wordt langs die lijnen gesampled.
 */
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ORGAN_BY_ID, ORGANS, type OrganId } from '../../lib/biodistribution';

/** Deterministische ruis: dezelfde build geeft byte-identieke beelden. */
function jitter(n: number): number {
  let x = (n * 2654435761) >>> 0;
  x ^= x >>> 15;
  x = Math.imul(x, 2246822519) >>> 0;
  x ^= x >>> 13;
  x = Math.imul(x, 3266489917) >>> 0;
  x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}

interface Count {
  x: number;
  y: number;
  r: number;
  /** 0–1, welke kleur uit de schaal deze count krijgt. */
  t: number;
  /** 0–1, in welke van de drie dichtheidslagen hij valt. */
  tier: number;
}

/**
 * Een orgaansilhouet als onregelmatige gesloten vorm.
 *
 * Een ellips leest als een pictogram; weefsel heeft geen wiskundige rand. De straal
 * wordt per hoek gemoduleerd met drie sinussen van ongelijke frequentie, zodat de
 * vorm herkenbaar blijft als lever of nier maar geen gladde contour heeft.
 */
function silhouette(organ: (typeof ORGANS)[number]): string {
  const points: string[] = [];
  for (let i = 0; i < 44; i += 1) {
    const angle = (i / 44) * Math.PI * 2;
    const seed = organ.x + organ.y;
    const r =
      1 +
      Math.sin(angle * 3 + seed) * 0.14 +
      Math.sin(angle * 5 + seed * 2.3) * 0.07 +
      Math.sin(angle * 8 + seed * 4.1) * 0.03;
    const x = organ.x + Math.cos(angle) * organ.rx * r;
    const y = organ.y + Math.sin(angle) * organ.ry * r;
    points.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return `${points.join(' ')} Z`;
}

const SHAPES = new Map(ORGANS.map((organ) => [organ.id, silhouette(organ)]));

/** Een segment van het skelet: van A naar B, met een dikte in viewbox-eenheden. */
interface Bone {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  w: number;
  /** Extra gewicht, bijvoorbeeld voor wervels en gewrichten. */
  g?: number;
  /** Een kromming: het midden wijkt zoveel af van de rechte lijn. */
  bend?: number;
}

/**
 * Het skelet, opgebouwd uit wat een botscan laat zien.
 *
 * De verhoudingen zijn die van een volwassene in een whole-body-opname: schedel
 * bovenin, acht ribbenparen, bekken, femurkoppen en de lange pijpbeenderen. De
 * gewrichten (schouder, heup, knie) krijgen iets meer gewicht, want daar is de
 * botombouw het hoogst — dat is precies waarom een normale botscan er "gewrichtig"
 * uitziet.
 */
const SKELETON: Bone[] = (() => {
  const bones: Bone[] = [];
  // Skull: a circle, approximated by a short loop.
  for (let i = 0; i < 10; i += 1) {
    const a1 = (i / 10) * Math.PI * 2;
    const a2 = ((i + 1) / 10) * Math.PI * 2;
    bones.push({
      x1: 50 + Math.cos(a1) * 5.2,
      y1: 13 + Math.sin(a1) * 5.6,
      x2: 50 + Math.cos(a2) * 5.2,
      y2: 13 + Math.sin(a2) * 5.6,
      w: 1.5,
      g: 0.75,
    });
  }
  // Cervical spine down to the sacrum: one gently curved line.
  bones.push({ x1: 50, y1: 20, x2: 50, y2: 88, w: 1.9, g: 1.25 });
  // Sternum.
  bones.push({ x1: 50, y1: 33, x2: 50, y2: 47, w: 1.0, g: 0.6 });
  // Eight rib pairs, slanting down and out from the spine.
  for (let i = 0; i < 8; i += 1) {
    const y = 32 + i * 2.9;
    const spread = 15.5 - i * 0.5;
    for (const side of [-1, 1]) {
      bones.push({
        x1: 50,
        y1: y,
        x2: 50 + side * spread,
        y2: y + 4.4,
        w: 0.85,
        g: 0.55,
        bend: -3.2,
      });
    }
  }
  // Clavicles and shoulders.
  for (const side of [-1, 1]) {
    bones.push({ x1: 50, y1: 29, x2: 50 + side * 12, y2: 27.5, w: 1.1, g: 0.8 });
    bones.push({ x1: 50 + side * 12, y1: 27.5, x2: 50 + side * 13, y2: 40, w: 1.3, g: 1.1 });
    // Humerus, radius/ulna alongside the body.
    bones.push({ x1: 50 + side * 13, y1: 40, x2: 50 + side * 15.5, y2: 70, w: 1.0, g: 0.7 });
    bones.push({ x1: 50 + side * 15.5, y1: 70, x2: 50 + side * 17, y2: 91, w: 0.8, g: 0.6 });
  }
  // Pelvis: two arcs from the sacrum out to the hips.
  for (const side of [-1, 1]) {
    bones.push({ x1: 50, y1: 86, x2: 50 + side * 8.5, y2: 92, w: 1.5, g: 1.3, bend: -2 });
    bones.push({ x1: 50 + side * 8.5, y1: 92, x2: 50 + side * 6, y2: 98, w: 1.2, g: 1.0 });
  }
  // Femur, tibia: hips to the knees to the ankles.
  for (const side of [-1, 1]) {
    bones.push({ x1: 50 + side * 6, y1: 98, x2: 50 + side * 7.5, y2: 122, w: 1.15, g: 0.9 });
    bones.push({ x1: 50 + side * 7.5, y1: 122, x2: 50 + side * 7, y2: 142, w: 0.95, g: 0.7 });
  }
  return bones;
})();

/**
 * Counts langs het skelet.
 *
 * Elke bot heeft een lengte en een dikte; het aantal counts langs de lijn schaalt
 * daarmee, en de spreiding loodrecht erop maakt de lijn korrelig in plaats van een
 * penseelstreek. De dichtheid is wat een botscan laat zien: een wervelkolom met
 * iets meer gewicht dan de ribben, en de gewrichten als lichte knopen.
 */
function buildBoneCounts(): Count[] {
  const out: Count[] = [];
  let seed = 101;
  for (const bone of SKELETON) {
    const dx = bone.x2 - bone.x1;
    const dy = bone.y2 - bone.y1;
    const length = Math.hypot(dx, dy);
    const steps = Math.max(6, Math.round(length * 4.4));
    for (let i = 0; i <= steps; i += 1) {
      seed += 1;
      const t = i / steps;
      // Quadratic bend, so a rib is a curve and a spine can drift.
      const bend = (bone.bend ?? 0) * 4 * t * (1 - t);
      const nx = -dy / (length || 1);
      const ny = dx / (length || 1);
      const cx = bone.x1 + dx * t + nx * bend;
      const cy = bone.y1 + dy * t + ny * bend;
      out.push({
        x: Math.round((cx + (jitter(seed) - 0.5) * bone.w) * 20) / 20,
        y: Math.round((cy + (jitter(seed + 1) - 0.5) * bone.w) * 20) / 20,
        r: Math.round((0.11 + jitter(seed + 2) * 0.12) * 100) / 100,
        t: jitter(seed + 3),
        tier: Math.min(0.99, jitter(seed + 4) * (bone.g ?? 0.6)),
      });
    }
  }
  return out;
}

const BONE_COUNTS = buildBoneCounts();

/**
 * De counts per orgaan, binnen het eigen silhouet.
 *
 * De dichtheid neemt naar het midden toe (`radius^0.55`) en er spilt een klein
 * beetje over de rand: geen weefsel heeft een schone grens. Kleiner en talrijker dan
 * in de eerste versie, want op dit formaat moet een count een korrel zijn.
 */
function buildCounts(): Map<OrganId, Count[]> {
  const map = new Map<OrganId, Count[]>();
  let seed = 7;
  for (const organ of ORGANS) {
    if (organ.id === 'skelet') {
      map.set(organ.id, BONE_COUNTS);
      continue;
    }
    const area = Math.PI * organ.rx * organ.ry;
    const total = Math.round(Math.min(1100, 30 + area * 2.2));
    const list: Count[] = [];
    for (let i = 0; i < total; i += 1) {
      seed += 1;
      const angle = jitter(seed) * Math.PI * 2;
      const radius = Math.pow(jitter(seed * 7 + 3), 0.55) * 1.04;
      list.push({
        x: Math.round((organ.x + Math.cos(angle) * organ.rx * radius) * 20) / 20,
        y: Math.round((organ.y + Math.sin(angle) * organ.ry * radius) * 20) / 20,
        r: Math.round((0.1 + jitter(seed * 11 + 5) * 0.13) * 100) / 100,
        t: jitter(seed * 13 + 7),
        tier: jitter(seed * 19 + 11),
      });
    }
    map.set(organ.id, list);
  }
  return map;
}

const COUNTS = buildCounts();

/**
 * De romp: hoofd, hals, schouders, thorax, abdomen, bekken, armen en benen.
 *
 * Als losse delen in plaats van één pad, omdat de dichtheid per deel verschilt (het
 * abdomen is dikker dan een onderarm) en omdat een pad met een gat erin niet te
 * vullen is met counts zonder hit-test. Zacht geblurd vallen de delen samen tot één
 * lichaam.
 */
const BODY_PARTS: { x: number; y: number; rx: number; ry: number }[] = [
  { x: 50, y: 13, rx: 6.4, ry: 7 }, // head
  { x: 50, y: 22, rx: 3.6, ry: 4 }, // neck
  { x: 50, y: 30, rx: 15, ry: 5.5 }, // shoulders
  { x: 50, y: 44, rx: 15.5, ry: 13 }, // thorax
  { x: 50, y: 66, rx: 14, ry: 11 }, // abdomen
  { x: 50, y: 84, rx: 11.5, ry: 9 }, // pelvis
  { x: 33, y: 56, rx: 2.8, ry: 17 }, // arm
  { x: 67, y: 56, rx: 2.8, ry: 17 },
  { x: 37, y: 78, rx: 2.5, ry: 14 }, // forearm
  { x: 63, y: 78, rx: 2.5, ry: 14 },
  { x: 44.5, y: 108, rx: 5, ry: 18 }, // thigh
  { x: 55.5, y: 108, rx: 5, ry: 18 },
  { x: 45, y: 132, rx: 3.4, ry: 12 }, // lower leg
  { x: 55, y: 132, rx: 3.4, ry: 12 },
];

/**
 * De counts, buiten de React-render om.
 *
 * Twee problemen die dit oplost, allebei gemeten:
 *
 *  1. **Bytes.** De duizenden `<circle>`-elementen stonden in de geprerenderde HTML:
 *     852 kB ruw, 279 kB gzip voor één pagina. Een pagina die tien keer zo zwaar is
 *     als de rest van de site samen is geen ontwerpkeuze maar een bug. Daarom worden
 *     ze pas na de eerste render opgebouwd; in de statische HTML staat het zachte
 *     beeld (romp + wolken + skelet), wat zonder JavaScript al een scan oplevert.
 *  2. **Frames.** Bij elke scrollstap verandert de activiteit, en dus de dekking van
 *     elk orgaangroepje. Als React dat deed, zou het per frame duizenden elementen
 *     vergelijken. Nu worden de bollen één keer gemaakt (`useMemo`) en schrijft een
 *     effect alleen de `opacity` en `fill` van de groepen.
 */
function CountLayer({
  field,
  selected,
  grain,
}: {
  field: Record<string, number>;
  selected: OrganId | null;
  grain: string;
}) {
  const groups = useRef(new Map<string, SVGGElement>());

  const layer = useMemo(
    () => (
      <g filter={`url(#${grain})`}>
        {[0, 1, 2].map((tier) =>
          ORGANS.map((organ) => {
            const list = (COUNTS.get(organ.id) ?? []).filter(
              (c) => Math.min(2, Math.floor(c.tier * 3)) === tier
            );
            if (list.length === 0) return null;
            return (
              <g
                key={`${organ.id}-${tier}`}
                ref={(node) => {
                  if (node) groups.current.set(`${organ.id}-${tier}`, node);
                  else groups.current.delete(`${organ.id}-${tier}`);
                }}
                opacity={0}
              >
                {list.map((c, i) => (
                  <circle key={i} cx={c.x} cy={c.y} r={c.r} opacity={0.4 + c.t * 0.55} />
                ))}
              </g>
            );
          })
        )}
      </g>
    ),
    [grain]
  );

  useLayoutEffect(() => {
    for (const organ of ORGANS) {
      const value = field[organ.id] ?? 0;
      const isDim = selected !== null && selected !== organ.id;
      for (let tier = 0; tier < 3; tier += 1) {
        const node = groups.current.get(`${organ.id}-${tier}`);
        if (!node) continue;
        if (value <= TIER_FLOOR[tier]) {
          node.setAttribute('opacity', '0');
          continue;
        }
        node.setAttribute(
          'opacity',
          String(Math.min(1, (0.42 + value * 0.78) * (isDim ? 0.25 : 1) * (1 - tier * 0.1)))
        );
        node.setAttribute('fill', rampAt(Math.min(1, value * (0.85 + tier * 0.08))));
      }
    }
  }, [field, selected]);

  return layer;
}

export interface BiodistributionMapProps {
  /** 0–1 per orgaan, genormaliseerd op het heetste punt van dit tijdstip. */
  field: Record<string, number>;
  /** De bloedpool, voor de weefselvloer. */
  bloodPool?: number;
  selected?: OrganId | null;
  onSelect?: (organ: OrganId | null) => void;
  className?: string;
  labels?: boolean;
}

/**
 * Zwart → diep teal → groen → warm wit.
 *
 * Eén schaal, in de taal van de huisstijl. Een klassieke PET-ramp (rood/oranje) zou
 * een tweede, veel luidere kleurentaal binnenhalen en de pagina laten lezen als een
 * workstation-screenshot in plaats van als een ontworpen pagina.
 */
// The ramp has to climb fast enough that a 40% organ is clearly brighter than the
// body floor, or the floor swallows the physiology. Real PET scales do the same: the
// bottom fifth of the range is where everything looks like background.
const RAMP = ['#04080f', '#0a1b33', '#123a6b', '#2f6fc4', '#8db6f5', '#eaf3ff'] as const;

function rampAt(t: number): string {
  const x = Math.min(0.9999, Math.max(0, t)) * (RAMP.length - 1);
  return RAMP[Math.floor(x)];
}

/** De drie dichtheidslagen: onder deze waarde doet een laag niet mee. */
const TIER_FLOOR = [0.06, 0.2, 0.42] as const;

export function BiodistributionMap({
  field,
  bloodPool = 0,
  selected = null,
  onSelect,
  labels = true,
  className,
}: BiodistributionMapProps) {
  const uid = useId().replace(/:/g, '');
  const grain = `bio-grain-${uid}`;
  const cloud = `bio-cloud-${uid}`;
  const haze = `bio-haze-${uid}`;

  // Counts are built after mount: see CountLayer. Until then the prerendered HTML
  // carries the soft image, which is a complete picture without them.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const layers = mounted ? <CountLayer field={field} selected={selected} grain={grain} /> : null;

  const interactive = Boolean(onSelect);
  // The body floor is always a little visible: a scan with no scatter at all is
  // a drawing. It rises with the blood pool and fades as the tracer is taken up.
  const bodyOpacity = Math.min(0.72, 0.16 + bloodPool * 0.55);
  const skeleton = field.skelet ?? 0;

  return (
    <svg
      viewBox="0 0 100 146"
      className={className}
      // Interactive: a group with buttons, not an image. Nested interactive
      // controls inside `role="img"` is a serious axe violation, and it is also
      // simply untrue — the organs can be clicked.
      role={onSelect ? 'group' : 'img'}
      aria-label="Synthetische biodistributiekaart: relatieve opname per orgaan op het gekozen tijdstip."
      data-testid="biodistribution-map"
    >
      <defs>
        <filter id={cloud} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.1" />
        </filter>
        <filter id={grain} x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="0.26" />
        </filter>
        <filter id={haze} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="1.1" />
        </filter>
      </defs>

      <rect width="100" height="146" fill="#040807" />

      {/* 1. The body. Two things at once: a soft silhouette so the figure reads as
             a body, and sparse counts on top so its edge is ragged instead of drawn.
             The silhouette alone would be a cartoon; the counts alone are too fine to
             see at this size. Together they are what a low-count image looks like. */}
      <g filter={`url(#${haze})`} opacity={bodyOpacity} fill="#08211c">
        {BODY_PARTS.map((part, i) => (
          <ellipse key={i} cx={part.x} cy={part.y} rx={part.rx} ry={part.ry} />
        ))}
      </g>
      {/* 2. The reconstructed image: one blurred silhouette per organ. */}
      <g filter={`url(#${cloud})`}>
        {ORGANS.map((organ) => {
          const value = field[organ.id] ?? 0;
          // Below ~12% the cloud's own colour is the background colour, and a
          // near-black shape *darkens* the body floor underneath it. The result was
          // a soft dark window over the abdomen — the blood pool painting itself
          // over the torso. It does not get a cloud: the body floor is the blood
          // pool, drawn from `bloodPool` a layer below.
          if (value < 0.12) return null;
          if (organ.id === 'skelet' || organ.id === 'bloed') return null;
          const isDim = selected !== null && selected !== organ.id;
          return (
            <path
              key={organ.id}
              d={SHAPES.get(organ.id)}
              fill={rampAt(value * 0.88)}
              opacity={Math.min(1, (0.09 + value * 0.55) * (isDim ? 0.3 : 1))}
            />
          );
        })}
        {/* The skeleton is a line, not a field: a light haze under the counts. */}
        {skeleton > 0.05 ? (
          <g
            opacity={Math.min(
              1,
              skeleton * 0.5 * (selected !== null && selected !== 'skelet' ? 0.3 : 1)
            )}
            stroke={rampAt(skeleton * 0.9)}
            fill="none"
            strokeLinecap="round"
          >
            {SKELETON.map((bone, i) => (
              <line
                key={i}
                x1={bone.x1}
                y1={bone.y1}
                x2={bone.x2}
                y2={bone.y2}
                strokeWidth={bone.w * 2.3}
                opacity={0.62 * (bone.g ?? 0.6)}
              />
            ))}
          </g>
        ) : null}
      </g>

      {/* 3. The counts: individual events, denser where the activity is higher.
             Client-side only, and cached: see `CountLayer` below for why both. */}
      {layers}

      {/* The lesion: counts at the brightest end of the scale, sharper than
          physiology, so it reads as "different" rather than "more". */}
      {field.tumor !== undefined && field.tumor > 0.08 ? (
        <g opacity={selected !== null && selected !== 'tumor' ? 0.4 : 1}>
          <g filter={`url(#${cloud})`}>
            <path d={SHAPES.get('tumor')} fill={RAMP[5]} opacity={0.1 + field.tumor * 0.2} />
          </g>
          {Array.from({ length: 26 }).map((_, i) => {
            const n = i * 13 + 3;
            const angle = jitter(n) * Math.PI * 2;
            const radius = Math.pow(jitter(n + 1), 0.6) * 3.2;
            return (
              <circle
                key={i}
                cx={ORGAN_BY_ID.tumor.x + Math.cos(angle) * radius}
                cy={ORGAN_BY_ID.tumor.y + Math.sin(angle) * radius}
                r={0.1 + jitter(n + 2) * 0.11}
                fill="#ffffff"
                opacity={Math.min(1, 0.25 + field.tumor * 0.8)}
              />
            );
          })}
        </g>
      ) : null}

      {/* Clickable organ hotspots: real buttons in the accessibility tree, with an
          invisible hit area bigger than the drawing. */}
      {interactive
        ? ORGANS.map((organ) => (
            <circle
              key={organ.id}
              cx={organ.x}
              cy={organ.y}
              r={Math.max(organ.rx, organ.ry) + 2}
              fill="transparent"
              className="cursor-pointer outline-none focus-visible:stroke-jade-300"
              strokeWidth={0.6}
              role="button"
              tabIndex={0}
              aria-label={`${organ.label}: ${Math.round((field[organ.id] ?? 0) * 100)} procent van het maximum`}
              aria-pressed={selected === organ.id}
              onClick={() => onSelect?.(selected === organ.id ? null : organ.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onSelect?.(selected === organ.id ? null : organ.id);
                }
              }}
            />
          ))
        : null}

      {labels ? (
        <g fontFamily="ui-monospace, monospace" fontSize="2.3" fill="#f2fff9">
          {ORGANS.filter((organ) => (field[organ.id] ?? 0) > 0.55)
            .slice(0, 4)
            .map((organ) => (
              <text
                key={organ.id}
                x={Math.min(84, organ.x + organ.rx + 1.6)}
                y={organ.y + 0.7}
                opacity="0.5"
              >
                {organ.label}
              </text>
            ))}
        </g>
      ) : null}
    </svg>
  );
}
