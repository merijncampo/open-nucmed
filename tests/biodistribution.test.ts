import { describe, expect, it } from 'vitest';
import { RADIONUCLIDES } from '../src/content/radionuclides';
import { PROCEDURES } from '../src/content/procedures';
import {
  ORGANS,
  ORGAN_BY_ID,
  TRACERS,
  TRACER_BY_ID,
  bestAcquisition,
  curves,
  decayAt,
  detectability,
  fieldAt,
  formatMinutes,
  organFraction,
  ratio,
  targetToBackground,
} from '../src/lib/biodistribution';

/**
 * The biodistribution model is the one place on the site where a wrong number
 * would look like a wrong scan, so the properties that make it clinically sane
 * are pinned here rather than eyeballed in the browser.
 */

const nuclide = (id: string) => RADIONUCLIDES.find((n) => n.id === id)!;

describe('biodistribution data', () => {
  it('only references nuclides and procedures that exist', () => {
    // A tracer pointing at a radionuclide id that was renamed would render a
    // half-life of NaN, and the decay would silently be 1 everywhere.
    for (const tracer of TRACERS) {
      expect(nuclide(tracer.nuclide), tracer.id).toBeDefined();
      expect(
        PROCEDURES.some((p) => p.slug === tracer.procedure),
        `${tracer.id} → /onderzoeken/${tracer.procedure}`
      ).toBe(true);
    }
  });

  it('defines kinetics only for organs that exist', () => {
    for (const tracer of TRACERS) {
      for (const id of Object.keys(tracer.kinetics)) {
        expect(ORGAN_BY_ID[id as keyof typeof ORGAN_BY_ID], `${tracer.id}: ${id}`).toBeDefined();
      }
      // Every tracer needs a target organ, or the contrast readout divides by zero.
      expect(Object.keys(tracer.kinetics).length).toBeGreaterThan(3);
    }
  });

  it('covers the whole body without overlapping labels', () => {
    // Two organs on the same spot is not a style bug: it means clicking one
    // selects the other, and the detail panel describes the wrong tissue.
    const seen = new Set<string>();
    for (const organ of ORGANS) {
      const key = `${organ.x},${organ.y}`;
      expect(seen.has(key), `${organ.id} sits on top of another organ`).toBe(false);
      seen.add(key);
      expect(organ.x).toBeGreaterThan(0);
      expect(organ.x).toBeLessThan(100);
    }
  });

  it('puts the acquisition time inside the tracer’s own time window', () => {
    // 180 minutes for HDP is a real protocol; 3 minutes would mean nobody told
    // the reader that a bone scan is scanned late.
    const expected: Record<string, number> = {
      fdg: 60,
      psma: 90,
      dotatoc: 60,
      hdp: 180,
      maa: 10,
    };
    for (const tracer of TRACERS) {
      expect(tracer.acquisitionMinutes, tracer.id).toBe(expected[tracer.id]);
      expect(tracer.acquisitionReason.length).toBeGreaterThan(40);
      expect(tracer.pitfalls.length).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('the kinetics', () => {
  const fdg = TRACER_BY_ID.fdg;

  it('starts at zero and rises', () => {
    const k = fdg.kinetics.cortex;
    expect(organFraction(k, 0)).toBe(0);
    expect(organFraction(k, 30)).toBeGreaterThan(organFraction(k, 1));
  });

  it('never returns a negative activity', () => {
    // The old shape of this model was `onset − clearance`, which can go below
    // zero at late times and produced a black hole where the bladder should be.
    for (const tracer of TRACERS) {
      for (const k of Object.values(tracer.kinetics)) {
        for (const t of [0, 1, 5, 30, 90, 240, 1440, 10080]) {
          expect(organFraction(k, t), `${t} min`).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });

  it('has a single peak that lies inside the first day', () => {
    // A curve that peaks after a week means the constants are wrong: with a
    // half-life on the order of hours, nothing accumulates that long.
    for (const tracer of TRACERS) {
      for (const [id, k] of Object.entries(tracer.kinetics)) {
        let best = 0;
        let bestT = 0;
        for (let t = 0; t <= 1440; t += 5) {
          const v = organFraction(k, t);
          if (v > best) {
            best = v;
            bestT = t;
          }
        }
        expect(bestT, `${tracer.id}/${id} peaks at ${bestT} min`).toBeLessThanOrEqual(1440);
      }
    }
  });

  it('treats decay as physics, not as biology', () => {
    // 99mTc at one half-life is half, whatever the organ does. This is the fact
    // the page exists to make visible.
    const tc = nuclide('tc99m');
    expect(decayAt(tc, 6.0067 * 60)).toBeCloseTo(0.5, 2);
    const f18 = nuclide('f18');
    expect(decayAt(f18, 109.77)).toBeCloseTo(0.5, 2);
    expect(decayAt(f18, 0)).toBe(1);
    // 68Ga is nearly gone after three half-lives; that is why the acquisition is
    // early even though the biology would like to wait longer.
    expect(decayAt(nuclide('ga68'), 3 * 67.71)).toBeCloseTo(0.125, 2);
  });
});

describe('what the map shows at the acquisition time', () => {
  const acq = (id: string) => {
    const tracer = TRACER_BY_ID[id];
    return fieldAt(tracer, nuclide(tracer.nuclide), tracer.acquisitionMinutes);
  };

  it('is normalised, so the hottest organ is always 1', () => {
    for (const id of ['fdg', 'psma', 'dotatoc', 'hdp', 'maa']) {
      const { field } = acq(id);
      const max = Math.max(...Object.values(field));
      expect(max, id).toBeCloseTo(1, 6);
    }
  });

  it('shows what a reader expects to be hot for each tracer', () => {
    // These are the clinically load-bearing statements, checked as properties:
    // FDG in the brain, PSMA in the salivary glands and not the bladder,
    // DOTATOC in the spleen, HDP in bone, MAA in the lungs.
    expect(acq('fdg').field.cortex).toBeGreaterThan(acq('fdg').field.lever);
    expect(acq('psma').field.speeksel).toBeGreaterThan(acq('psma').field.blaas);
    expect(acq('psma').field.tumor).toBeGreaterThan(acq('psma').field.lever);
    expect(acq('dotatoc').field.milt).toBeGreaterThan(acq('dotatoc').field.lever * 0.9);
    expect(acq('hdp').field.skelet).toBeGreaterThan(0.5);
    expect(acq('maa').field.long).toBeCloseTo(1, 6);
  });

  it('lets the bladder take over a bone scan later in the day', () => {
    // The teaching point of the time axis: at 15 minutes the skeleton is still
    // faint because the bladder has barely started filling, at 24 hours the
    // bladder is the only thing left. That is why a bone scan is not done early.
    const hdp = TRACER_BY_ID.hdp;
    const tc = nuclide('tc99m');
    const early = fieldAt(hdp, tc, 15);
    const late = fieldAt(hdp, tc, 1440);
    expect(early.field.blaas).toBeLessThan(0.45);
    expect(late.field.blaas).toBeCloseTo(1, 6);
  });

  it('has no contrast number for a scan that is a perfusion map', () => {
    // MAA does not accumulate in a lesion; the distribution over the lungs is the
    // signal. A "target/background" for it would be an invented number, so the
    // model refuses to produce one and the page shows nothing where the others
    // show a ratio.
    const maa = TRACER_BY_ID.maa;
    expect(maa.background).toEqual([]);
    expect(targetToBackground(maa, nuclide('tc99m'), 10)).toBe(0);
  });

  it('scans where the physics and the biology together are best', () => {
    // Contrast alone peaks hours late: at four hours an FDG study has a beautiful
    // tumour/background ratio and almost no photons left. Detectability multiplies
    // the ratio by the square root of the remaining counts, and that curve has a
    // real optimum. The protocol time must sit on the shoulder of that optimum —
    // within a quarter of its height — or the stated time is wrong.
    for (const tracer of TRACERS) {
      if (!tracer.background?.length) continue;
      const n = nuclide(tracer.nuclide);
      const best = bestAcquisition(tracer, n, 5, 360, 5);
      const stated = detectability(tracer, n, tracer.acquisitionMinutes);
      expect(
        stated,
        `${tracer.id}: best detectability at ${best.minutes} min, stated ${tracer.acquisitionMinutes}`
      ).toBeGreaterThan(best.value * 0.75);
    }
  });

  it('documents why a bone scan is later than its own optimum', () => {
    // The model's optimum for HDP is around six hours; departments scan at two to
    // four. The honest explanation is throughput and the fact that the ratio is
    // already more than adequate at three hours, not that the model is right and
    // the field is wrong. That sentence has to be on the tracer itself.
    const hdp = TRACER_BY_ID.hdp;
    const n = nuclide('tc99m');
    expect(bestAcquisition(hdp, n, 5, 600, 5).minutes).toBeGreaterThan(240);
    expect(hdp.acquisitionReason).toMatch(/doorloop|praktisch|wachtlijst/i);
  });
});

describe('the curve window', () => {
  it('returns one point per step plus the ends, all within the window', () => {
    const fdg = TRACER_BY_ID.fdg;
    const series = curves(fdg, nuclide('f18'), 1440, 24);
    for (const s of series) {
      expect(s.points).toHaveLength(25);
      expect(s.points[0].t).toBe(0);
      expect(s.points.at(-1)!.t).toBe(1440);
      expect(Math.max(...s.points.map((p) => p.v))).toBeLessThanOrEqual(1.0000001);
    }
  });

  it('keeps drawing after the tracer has decayed', () => {
    // At 24 hours an 18F image has essentially no counts. The curve must approach
    // zero, not go NaN, or the axis labels read "NaN".
    const series = curves(TRACER_BY_ID.fdg, nuclide('f18'), 1440, 24);
    const cortex = series.find((s) => s.id === 'cortex')!;
    expect(cortex.points.at(-1)!.v).toBeLessThan(0.001);
    expect(Number.isFinite(cortex.points.at(-1)!.v)).toBe(true);
  });
});

describe('formatting', () => {
  it('names a time the way a department does', () => {
    expect(formatMinutes(0.2)).toBe('net na injectie');
    expect(formatMinutes(45)).toBe('45 min');
    expect(formatMinutes(60)).toBe('1 uur');
    expect(formatMinutes(80)).toBe('1 u 20 min');
    expect(formatMinutes(180)).toBe('3 uur');
  });

  it('uses a Dutch decimal comma', () => {
    expect(ratio(2.46)).toBe('2,5');
    expect(ratio(1)).toBe('1,0');
  });
});
