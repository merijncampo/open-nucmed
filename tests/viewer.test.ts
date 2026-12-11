import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

/**
 * The viewport grid is the closest thing the site has to a PACS. What it must not
 * become is a viewer that looks clinical without saying what it is, so the
 * invariants here are about honesty as much as about features.
 */

describe('the viewport grid', () => {
  const grid = readFileSync('src/components/visual/ViewportGrid.tsx', 'utf8');
  const scintigram = readFileSync('src/components/visual/Scintigram.tsx', 'utf8');

  it('offers fusion and a projection, not just a window', () => {
    // Window/level alone teaches one thing; fusion teaches where a hot spot is,
    // and a MIP teaches that a slice is not the whole body.
    expect(grid).toContain('CT-fusie');
    expect(grid).toContain('MIP');
    expect(grid).toContain('fuse={fusion.fuse}');
    expect(grid).toContain('mip={fusion.mip}');
    expect(scintigram).toContain('fuse = false,');
    expect(scintigram).toContain('mip = false,');
  });

  it('calls the CT underlay a schematic instead of implying it is a scan', () => {
    // A fused PET/CT screenshot that does not say "schematic" is a claim about
    // anatomy the renderer cannot back up.
    expect(grid).toMatch(/schematische onderlaag/);
    expect(grid).not.toMatch(/een echte CT/);
  });

  it('keeps every control reachable by keyboard and labelled', () => {
    // Every range input needs a name: a slider with no label is unusable with a
    // screen reader and ambiguous with a mouse.
    const sliders = [...grid.matchAll(/<input\s+type="range"[\s\S]*?\/>/g)].map((m) => m[0]);
    expect(sliders.length).toBeGreaterThanOrEqual(4);
    for (const slider of sliders) {
      expect(slider, 'a range input without aria-label').toMatch(/aria-label=/);
    }
  });

  it('never claims a patient image', () => {
    expect(grid).toMatch(/patiëntmateriaal/);
    expect(scintigram).toContain('Synthetisch');
  });
});

describe('the scintigram renderer', () => {
  const source = readFileSync('src/components/visual/Scintigram.tsx', 'utf8');

  it('only draws the CT underlay when asked', () => {
    // The underlay costs a lot of elements; drawing it for every thumbnail on a
    // listing page is why `anatomy` exists as a switch.
    expect(source).toMatch(/\{fuse &&/);
    expect(source).toMatch(/id=\{`uptake-\$\{uid\}`\}/);
  });

  it('keeps the window as a transfer function, not a gradient', () => {
    // Regression guard for the bug that made the same uptake two colours: a
    // gradient colours by position, a transfer curve colours by intensity.
    expect(source).toContain('feComponentTransfer');
    expect(source).toContain('tableValues={transfer.r}');
    expect(source).toMatch(/slope=\{slope\} intercept=\{intercept\}/);
  });
});
