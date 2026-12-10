/**
 * Types for scripts/lib/mark.mjs.
 *
 * The generators are plain ESM JavaScript (they run under `node` without a build
 * step, and the Docker context has no TypeScript). tests/assets.test.ts imports
 * them to prove the checked-in icons are current, so the shapes need types.
 */
export interface Geometry {
  radius: number;
  nucleus: number;
  core: number;
  orbitRx: number;
  orbitRy: number;
  stroke: number;
  angles: readonly number[];
  electron: number;
}

export interface Shape {
  test: (u: number, v: number) => boolean;
  color: readonly [number, number, number];
  alpha: number;
}

export interface MarkOptions {
  geometry?: Geometry;
  stroke?: number;
  orbitAlpha?: number;
}

export interface Preset {
  geometry: Geometry;
  orbitAlpha: number;
  scale: number;
}

export declare const INK: readonly [number, number, number];
export declare const PAPER: readonly [number, number, number];
export declare const JADE: readonly [number, number, number];
export declare const GEOMETRY: Geometry;
export declare const GEOMETRY_COMPACT: Geometry;
export declare function orbitPoint(t: number, angle: number, geometry?: Geometry): [number, number];
export declare function shapes(options?: MarkOptions): Shape[];
export declare function inTile(u: number, v: number, radius?: number): boolean;
export declare function preset(size: number): Preset;
