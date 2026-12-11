/**
 * Eén rAF-loop voor de hele pagina.
 *
 * De scroll-gedreven sectie op /biodistributie verandert honderden keren per seconde
 * van waarde. Als elke verandering door React-state ging, zou de pagina tijdens het
 * scrollen continu opnieuw renderen — dat is de klassieke oorzaak van een pagina die
 * "zwaar" aanvoelt zonder dat er iets meetbaar zwaars gebeurt.
 *
 * Daarom: de loop leest de scrollpositie, rekent de progress uit, en geeft die door
 * aan abonnees die zelf hun DOM schrijven. React rendert alleen de tekst die een
 * mens leest, en alleen als die echt verandert.
 *
 * Geen Lenis, geen GSAP, geen bibliotheek: smoother scrolling is hier niet de winst.
 * De waarde is dat de tijdas de camera is, en dat werkt met de scroll die de
 * bezoeker al heeft.
 */

/** Waar `v` tussen `a` en `b` ligt, begrensd op 0–1. */
export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

/** Lineaire interpolatie. */
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const smoothstep = (t: number) => t * t * (3 - 2 * t);

export const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

/**
 * Progress van een hoge sectie met een `sticky` kind erin.
 *
 * 0 wanneer de bovenkant van de sectie de bovenkant van het viewport raakt, 1
 * wanneer het plakkende kind op het punt staat los te laten. Dat is precies de
 * afstand die de bezoeker moet scrollen, dus de verdeling is eerlijk: één pixel
 * scroll is één pixel vooruitgang.
 */
export function pinProgress(el: HTMLElement): number {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight;
  return clamp(-rect.top / Math.max(1, rect.height - vh));
}

/** Hoeveel de bezoeker van reduced motion wil weten. */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

type Subscriber = () => void;

const subscribers = new Set<Subscriber>();
let frame = 0;
let started = false;

function tick() {
  for (const fn of subscribers) fn();
  frame = requestAnimationFrame(tick);
}

function start() {
  if (started) return;
  started = true;
  frame = requestAnimationFrame(tick);
}

function stop() {
  started = false;
  cancelAnimationFrame(frame);
  frame = 0;
}

/**
 * Abonneer een functie op de loop. Geeft een opruimfunctie terug.
 *
 * De loop stopt vanzelf als er niets meer te doen is, zodat een pagina die geen
 * scroll-sectie meer heeft geen frame-loop laat draaien.
 */
export function onFrame(fn: Subscriber): () => void {
  subscribers.add(fn);
  start();
  return () => {
    subscribers.delete(fn);
    if (subscribers.size === 0) stop();
  };
}

/**
 * Laat `render(progress)` lopen voor één plakkende sectie, maar alleen als:
 *  - de sectie in beeld is,
 *  - de progress echt is veranderd.
 *
 * Die tweede voorwaarde is wat een lange pagina goedkoop houdt: een pagina met
 * tien secties rekent per frame alleen voor de sectie die beweegt.
 */
export function drive(el: HTMLElement, render: (progress: number) => void): () => void {
  let last = Number.NaN;
  return onFrame(() => {
    const rect = el.getBoundingClientRect();
    if (rect.bottom < -200 || rect.top > window.innerHeight + 200) return;
    const progress = pinProgress(el);
    if (Math.abs(progress - last) < 0.00005) return;
    last = progress;
    render(progress);
  });
}
