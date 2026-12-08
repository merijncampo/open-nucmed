/**
 * Radiolabelling maths for the teaching simulator.
 *
 * Everything here is deliberately closed-form and inspectable: a technologist
 * learning the numbers should be able to check them by hand.
 *
 *  • In-growth/decay of a generator: A(t) = A0 · λe/(λe − λg) · (e^(−λg t) − e^(−λe t))
 *  • Decay-corrected activity: A_corr = A_meas / e^(−λ t)
 *  • Radiochemical yield and impurity follow from the two activities.
 *
 * The nuclides and half-lives are the real ones (NUBASE); the numbers for a
 * labelling run are typical textbook values, not a protocol — the UI says so.
 */

/** Elution efficiency of a 99Mo/99mTc generator at the time of milking. */
export const ELUTION_EFFICIENCY = { min: 0.6, max: 0.8, typical: 0.7 } as const;

/** Tracer-bound fraction after a well-run labelling (RCP > 95 % is the target). */
export const LABELLING_YIELD = { min: 0.9, max: 0.99, typical: 0.96 } as const;

/** Time between elution and use, in minutes, that the simulator assumes. */
export const BENCH_MINUTES = { min: 0, max: 120, typical: 30 } as const;

export interface RunInput {
  /** 99Mo activity on the generator column at calibration, in MBq. */
  generatorMBq: number;
  /** Hours since the previous elution (the generator needs time to re-build). */
  grewHours: number;
  /** Fraction of the available 99mTc that this elution takes off. */
  elutionEfficiency: number;
  /** Fraction that ends up bound to the tracer. */
  labellingYield: number;
  /** Minutes on the bench before the product is used. */
  benchMinutes: number;
}

export interface RunResult {
  /**
   * Activity that goes into the syringe for one patient — a unit dose, not the
   * whole batch. Dosing the full eluate at once is not a thing a department does,
   * and computing the extra dose from a 14 GBq batch would produce nonsense.
   */
  patientMBq: number;
  /** 99mTc activity eluted, at the moment of elution. */
  elutedMBq: number;
  /** Fraction of the generator's equilibrium 99mTc that is available. */
  availableFraction: number;
  /** Tracer-bound activity at the moment of elution. */
  boundMBq: number;
  /** Activity still in the syringe when the patient is injected. */
  injectedMBq: number;
  /** Unbound (free pertechnetate) activity in the syringe. */
  freeMBq: number;
  /** Radiochemical purity in the syringe, 0–1. */
  purity: number;
  /** Free pertechnetate in the patient dose, in MBq. */
  freeInDoseMBq: number;
  /** Extra effective dose from that free pertechnetate, in mSv. */
  extraDoseMSv: number;
  /** Fraction of the eluate that is actually used (the rest waits or decays). */
  usedFraction: number;
  /** Which check (if any) fails, as the technologist would phrase it. */
  findings: Finding[];
}

export type FindingLevel = 'ok' | 'warn' | 'fail';

export interface Finding {
  id: 'generator' | 'purity' | 'bench';
  level: FindingLevel;
  text: string;
}

/** Half-lives in seconds, kept here so the maths has no hidden dependency. */
const T_MO99 = 65.94 * 3600;
const T_TC99M = 6.0067 * 3600;

/**
 * Available 99mTc on the column after `hours` since the last elution, as a
 * fraction of the activity that a fully grown generator would give. 99mTc
 * reaches transient equilibrium with its 99Mo parent after ~24 h (≈ 0.95 of the
 * maximum); milking earlier gives less, milking a nearly-dry generator gives
 * the plateau value.
 */
export function availableFraction(hours: number): number {
  if (!Number.isFinite(hours) || hours <= 0) return 0;
  const lMo = Math.LN2 / T_MO99;
  const lTc = Math.LN2 / T_TC99M;
  // Activity of the 99mTc daughter while it grows in from its parent.
  const growth = (seconds: number) =>
    (lTc / (lTc - lMo)) * (Math.exp(-lMo * seconds) - Math.exp(-lTc * seconds));
  // The maximum is reached at transient equilibrium (ln(lTc/lMo)/(lTc−lMo), ≈ 24 h);
  // normalising against that peak makes 24 h = 100 % and keeps every shorter
  // elution honest without hard-coding a table.
  const peakSeconds = Math.log(lTc / lMo) / (lTc - lMo);
  return Math.min(1, growth(hours * 3600) / growth(peakSeconds));
}

/** Fraction left after `minutes` for a 6,0067 h half-life. */
export const tcDecayFraction = (minutes: number) => Math.pow(0.5, (minutes * 60) / T_TC99M);

/** Effective dose per MBq of free pertechnetate for an adult, in mSv/MBq. */
const FREE_PERTECHNETATE_DOSE = 0.013;

/** Activity in a routine adult unit dose of 99mTc-pertechnetate, in MBq. */
export const UNIT_DOSE_MBq = 500;

export function runLabelling(input: RunInput): RunResult {
  const { generatorMBq, grewHours, elutionEfficiency, labellingYield, benchMinutes } = input;

  const fraction = availableFraction(grewHours);
  // A fresh generator reaches ~0.9 of its plateau on day one; the training run
  // assumes a generator in routine use, so the plateau is the reference activity.
  const elutedMBq = generatorMBq * 0.9 * fraction * elutionEfficiency;
  const boundMBq = elutedMBq * labellingYield;
  const freeAtElution = elutedMBq - boundMBq;

  const decay = tcDecayFraction(benchMinutes);
  const injectedMBq = boundMBq * decay;
  const freeMBq = freeAtElution * decay;
  const purity = elutedMBq === 0 ? 0 : boundMBq / elutedMBq;

  // One unit dose is drawn from what is left in the vial; the rest is not
  // injected. The free fraction of *that* dose is what reaches the patient.
  const patientMBq = Math.min(UNIT_DOSE_MBq, injectedMBq + freeMBq);
  const freeInDoseMBq = purity > 0 ? patientMBq * (1 - purity) : 0;

  const findings: Finding[] = [];

  if (grewHours < 4) {
    findings.push({
      id: 'generator',
      level: 'fail',
      text: `Na ${grewHours} uur is de generator nog niet uitgegroeid: u oogst weinig 99mTc en veel 99Mo-dochter. Wacht bij voorkeur 24 uur.`,
    });
  } else if (grewHours < 20) {
    findings.push({
      id: 'generator',
      level: 'warn',
      text: `Na ${grewHours} uur is ${Math.round(fraction * 100)}% van de evenwichtsactiviteit beschikbaar. Een volle groei (24 uur) geeft meer rendement.`,
    });
  } else {
    findings.push({
      id: 'generator',
      level: 'ok',
      text: `Generator volgroeid: ${Math.round(fraction * 100)}% van de evenwichtsactiviteit beschikbaar.`,
    });
  }

  if (purity >= 0.95) {
    findings.push({
      id: 'purity',
      level: 'ok',
      text: `Radiochemische zuiverheid ${(purity * 100).toFixed(1).replace('.', ',')}% — boven de norm van 95%.`,
    });
  } else if (purity >= 0.9) {
    findings.push({
      id: 'purity',
      level: 'warn',
      text: `Radiochemische zuiverheid ${(purity * 100).toFixed(1).replace('.', ',')}% — onder de norm van 95%. Controleer de labelling en herhaal zo nodig.`,
    });
  } else {
    findings.push({
      id: 'purity',
      level: 'fail',
      text: `Radiochemische zuiverheid ${(purity * 100).toFixed(1).replace('.', ',')}% — onbruikbaar. Vrij pertechnetaat geeft maag-, schildklier- en speekselklieropname en een hogere dosis.`,
    });
  }

  if (benchMinutes > 60) {
    findings.push({
      id: 'bench',
      level: 'warn',
      text: `Na ${benchMinutes} minuten op de bank is ${Math.round(decay * 100)}% van de activiteit over. Plan de toediening binnen het uur.`,
    });
  } else {
    findings.push({
      id: 'bench',
      level: 'ok',
      text: `Binnen ${benchMinutes} minuten gebruikt: ${Math.round(decay * 100)}% van de activiteit nog beschikbaar.`,
    });
  }

  return {
    patientMBq,
    elutedMBq,
    availableFraction: fraction,
    boundMBq,
    injectedMBq,
    freeMBq,
    purity,
    freeInDoseMBq,
    extraDoseMSv: freeInDoseMBq * FREE_PERTECHNETATE_DOSE,
    usedFraction: elutedMBq > 0 ? testedActivity(patientMBq, injectedMBq + freeMBq) : 0,
    findings,
  };
}

/** Dose that a badly labelled syringe adds, used for the "waarom dit telt" line. */
export const freeDosePerMBq = FREE_PERTECHNETATE_DOSE;

/** Share of the batch that one unit dose uses, clamped to 0–1. */
const testedActivity = (dose: number, available: number) =>
  available > 0 ? Math.min(1, dose / available) : 0;
