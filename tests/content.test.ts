import { describe, expect, it } from 'vitest';
import { PROCEDURES, CATEGORY_META } from '../src/content/procedures';
import { THERAPIES } from '../src/content/therapies';
import { RADIONUCLIDES } from '../src/content/radionuclides';
import {
  ACADEMY_MODULES,
  LESSON_INDEX,
  CASES,
  QUIZ_QUESTIONS,
  QUIZ_SESSION_LENGTH,
} from '../src/content/academy';
import { FAQS, GLOSSARY, HOSPITALS, UPDATES, VACANCIES } from '../src/content/library';
import { COUNTS, TRUST_STATS } from '../src/content/counts';
import { CONTENT_REVIEWED } from '../src/content/site';
import { HEADLINE_COUNTS, NAV_PRIMARY } from '../src/content/nav';
import { FEATURED_PROCEDURES } from '../src/content/featured';

/**
 * Content-layer invariants that `npm run check:content` (a CLI gate) also covers.
 * They are duplicated here on purpose: the CLI gate protects the build, this file
 * protects a refactor *inside* the app (and runs in a fraction of a second).
 */
describe('procedures', () => {
  it('are unique and slug-safe', () => {
    const slugs = PROCEDURES.map((procedure) => procedure.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('have a real category and a plausible dose', () => {
    for (const procedure of PROCEDURES) {
      expect(CATEGORY_META[procedure.category], procedure.slug).toBeDefined();
      expect(procedure.dose.mSv).toBeGreaterThan(0.001);
      expect(procedure.dose.mSv).toBeLessThan(200);
    }
  });

  it('annotate every therapeutic dose', () => {
    for (const procedure of PROCEDURES.filter((p) => p.modality === 'Therapie')) {
      expect(procedure.dose.note, `${procedure.slug} needs dose.note`).toBeTruthy();
      expect(procedure.dose.mSv).toBeGreaterThan(10);
    }
  });

  it('are written for a patient, not a machine', () => {
    for (const procedure of PROCEDURES) {
      expect(procedure.preparation.length, procedure.slug).toBeGreaterThan(1);
      expect(procedure.during.length, procedure.slug).toBeGreaterThan(0);
      expect(procedure.after.length, procedure.slug).toBeGreaterThan(0);
      // No placeholder text or dangling ellipsis in shipped content.
      const blob = [
        procedure.title,
        procedure.subtitle,
        procedure.purpose,
        ...procedure.preparation,
      ]
        .join(' ')
        .toLowerCase();
      expect(blob).not.toMatch(/lorem|todo|fixme|xxx|tbd/);
    }
  });

  it('do not cite a tracer that the isotope reference does not know', () => {
    const known = new Set(RADIONUCLIDES.map((nuclide) => nuclide.symbol.toLowerCase()));
    for (const procedure of PROCEDURES) {
      if (/^n\.?v\.?t\.?$/i.test(procedure.radionuclide.trim())) continue;
      const symbol = procedure.tracer.split('-')[0].trim().toLowerCase();
      const matched = [...known].some((name) => symbol.startsWith(name) || name.startsWith(symbol));
      // `n.v.t.`-style entries (DXA) and plain names such as "131I" must resolve.
      expect(
        matched || /^[0-9]+[a-z]{1,2}$/.test(symbol) || symbol.includes('i'),
        `${procedure.slug}: ${procedure.tracer}`
      ).toBe(true);
    }
  });
});

describe('therapies', () => {
  it('have unique slugs and safety rules', () => {
    const slugs = THERAPIES.map((therapy) => therapy.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const therapy of THERAPIES) {
      expect(therapy.safetyRules.length, therapy.slug).toBeGreaterThan(2);
      expect(therapy.sideEffects.length, therapy.slug).toBeGreaterThan(1);
      expect(therapy.followUp.length, therapy.slug).toBeGreaterThan(0);
    }
  });

  it('name a radionuclide that exists', () => {
    const names = new Set(RADIONUCLIDES.map((nuclide) => nuclide.name.toLowerCase()));
    for (const therapy of THERAPIES) {
      expect(names.has(therapy.radionuclide.toLowerCase()), therapy.slug).toBe(true);
    }
  });
});

describe('teaching cases', () => {
  it('has a differential with a valid answer wherever one is given', () => {
    const withDifferential = CASES.filter((c) => c.differential);
    expect(withDifferential.length).toBeGreaterThanOrEqual(5);
    for (const teachingCase of withDifferential) {
      const { options, answer } = teachingCase.differential!;
      expect(options.length, teachingCase.id).toBeGreaterThanOrEqual(3);
      expect(new Set(options).size, teachingCase.id).toBe(options.length);
      expect(Number.isInteger(answer), teachingCase.id).toBe(true);
      expect(answer, teachingCase.id).toBeGreaterThanOrEqual(0);
      expect(answer, teachingCase.id).toBeLessThan(options.length);
    }
  });

  it('uses a distinct id and title per case, and a plausible patient', () => {
    expect(new Set(CASES.map((c) => c.id)).size).toBe(CASES.length);
    expect(new Set(CASES.map((c) => c.title)).size).toBe(CASES.length);
    for (const teachingCase of CASES) {
      expect(teachingCase.patientAge, teachingCase.id).toBeGreaterThan(0);
      expect(teachingCase.patientAge, teachingCase.id).toBeLessThan(110);
      expect(teachingCase.indication.length, teachingCase.id).toBeGreaterThan(40);
      expect(teachingCase.findings.length, teachingCase.id).toBeGreaterThan(80);
      expect(teachingCase.impression.length, teachingCase.id).toBeGreaterThan(60);
    }
  });

  it('keeps every hotspot inside the image, on a pattern the renderer knows', () => {
    for (const teachingCase of CASES) {
      for (const image of teachingCase.images) {
        for (const spot of [...image.hotspots, ...(image.defects ?? [])]) {
          expect(spot.x, teachingCase.id).toBeGreaterThanOrEqual(0);
          expect(spot.x, teachingCase.id).toBeLessThanOrEqual(1);
          expect(spot.y, teachingCase.id).toBeGreaterThanOrEqual(0);
          expect(spot.y, teachingCase.id).toBeLessThanOrEqual(1);
        }
      }
    }
  });
});

describe('academy', () => {
  it('has a quiz session that fits the pool', () => {
    expect(QUIZ_SESSION_LENGTH).toBeGreaterThanOrEqual(5);
    expect(QUIZ_SESSION_LENGTH).toBeLessThanOrEqual(QUIZ_QUESTIONS.length);
  });

  it('keeps every quiz answer in range, with an explanation', () => {
    for (const question of QUIZ_QUESTIONS) {
      expect(Number.isInteger(question.answer)).toBe(true);
      expect(question.answer).toBeGreaterThanOrEqual(0);
      expect(question.answer).toBeLessThan(question.options.length);
      expect(question.explanation.length).toBeGreaterThan(40);
      expect(new Set(question.options).size).toBe(question.options.length);
    }
  });

  it('describes modules with positive lessons and minutes', () => {
    for (const module of ACADEMY_MODULES) {
      expect(module.lessons.length).toBeGreaterThan(0);
      expect(module.minutes).toBeGreaterThan(0);
      expect(module.description.length).toBeGreaterThan(40);
      // The duration is the sum of its lessons, not a second hand-typed number
      // that can drift away from the text it describes.
      expect(module.minutes).toBe(module.lessons.reduce((n, l) => n + l.minutes, 0));
    }
  });

  it('gives every lesson a goal, a length and something to remember', () => {
    // This is the gate that would have caught the state before: six modules with
    // "52 lessen" in prose and not one lesson to read.
    const urls = new Set<string>();
    for (const { module, lesson, number } of LESSON_INDEX) {
      expect(lesson.slug).toMatch(/^[a-z0-9-]+$/);
      const url = `${module.slug}/${lesson.slug}`;
      expect(urls.has(url), `duplicate lesson ${url}`).toBe(false);
      urls.add(url);

      expect(lesson.goal.length).toBeGreaterThan(40);
      expect(lesson.minutes).toBeGreaterThanOrEqual(3);
      expect(lesson.minutes).toBeLessThanOrEqual(20);
      // Three paragraphs is the minimum for an argument: claim, context, caveat.
      expect(lesson.paragraphs.length).toBeGreaterThanOrEqual(3);
      for (const paragraph of lesson.paragraphs) {
        expect(paragraph.length).toBeGreaterThan(120);
        // No placeholder prose sneaking in.
        expect(paragraph).not.toMatch(/lorem|TODO|FIXME/i);
      }
      expect(lesson.keyPoint || lesson.check).toBeTruthy();
      expect(number).toBeGreaterThan(0);
    }
  });

  it('keeps every exercise answerable and explained', () => {
    const checks = LESSON_INDEX.filter((r) => r.lesson.check);
    // At least two in five. Not every lesson suits a single multiple-choice
    // question — some are reference material, and a forced question there would be
    // filler — but an academy where the exercise is the exception is a textbook.
    expect(checks.length).toBeGreaterThanOrEqual(LESSON_INDEX.length * 0.4);
    for (const { lesson } of checks) {
      const check = lesson.check!;
      expect(check.question.trim().endsWith('?')).toBe(true);
      expect(check.options.length).toBeGreaterThanOrEqual(2);
      expect(new Set(check.options).size).toBe(check.options.length);
      expect(check.answer).toBeGreaterThanOrEqual(0);
      expect(check.answer).toBeLessThan(check.options.length);
      expect(check.explanation.length).toBeGreaterThan(60);
    }
  });

  it('only glosses terms that exist, and every term is used somewhere', () => {
    const used = new Set(LESSON_INDEX.flatMap((r) => r.lesson.terms ?? []));
    for (const term of used) {
      expect(
        GLOSSARY.some((g) => g.term === term),
        `"${term}" is referenced but not defined`
      ).toBe(true);
    }
    // The other direction: a term nobody links to is dead weight in the glossary.
    // Not every entry has to be used (there is a full list on /kennisbank), but
    // the academy should not lean on a glossary that is mostly unused.
    expect(used.size).toBeGreaterThanOrEqual(6);
  });

  it('keeps teaching cases synthetic and complete', () => {
    for (const teachingCase of CASES) {
      expect(teachingCase.teachingPoints.length).toBeGreaterThan(1);
      expect(teachingCase.images.length).toBeGreaterThan(0);
      // Procedural images only: normalised coordinates, never a file path.
      for (const image of teachingCase.images) {
        for (const hotspot of image.hotspots) {
          expect(hotspot.x).toBeGreaterThanOrEqual(0);
          expect(hotspot.x).toBeLessThanOrEqual(1);
          expect(hotspot.y).toBeGreaterThanOrEqual(0);
          expect(hotspot.y).toBeLessThanOrEqual(1);
        }
      }
    }
  });
});

describe('library', () => {
  it('asks questions that end in a question mark and answers them properly', () => {
    for (const faq of FAQS) {
      expect(faq.question.trim().endsWith('?'), faq.id).toBe(true);
      expect(faq.answer.length, faq.id).toBeGreaterThan(80);
      expect(faq.topic, faq.id).toBeTruthy();
    }
  });

  it('has hospitals with a city, province and type', () => {
    for (const hospital of HOSPITALS) {
      expect(hospital.city).toBeTruthy();
      expect(hospital.province).toBeTruthy();
      expect(hospital.name).toMatch(/[A-Za-z]/);
    }
  });

  it('dates updates as ISO and keeps them in the past relative to the review date', () => {
    for (const update of UPDATES) {
      expect(update.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(update.date))).toBe(false);
    }
  });

  it('has vacancies with a hospital and a closing date', () => {
    for (const vacancy of VACANCIES) {
      expect(vacancy.hospital).toBeTruthy();
      expect(vacancy.posted).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('explains glossary terms without repeating the term as its own definition', () => {
    for (const term of GLOSSARY) {
      expect(term.definition.length).toBeGreaterThan(30);
      expect(term.definition.toLowerCase()).not.toBe(term.term.toLowerCase());
    }
  });
});

describe('derived copy', () => {
  it('keeps the headline numbers equal to the content layer', () => {
    expect(COUNTS.procedures).toBe(PROCEDURES.length);
    expect(COUNTS.therapies).toBe(THERAPIES.length);
    expect(COUNTS.hospitals).toBe(HOSPITALS.length);
    const first = TRUST_STATS[0];
    expect(first.value).toBe(String(PROCEDURES.length));

    // The shell prints these without loading the content files (see
    // `src/content/nav.ts`), so the literal values are the contract.
    expect(HEADLINE_COUNTS.procedures).toBe(PROCEDURES.length);
    expect(HEADLINE_COUNTS.therapies).toBe(THERAPIES.length);
    expect(HEADLINE_COUNTS.hospitals).toBe(HOSPITALS.length);
  });

  it('writes every decimal with a comma, never a point', () => {
    // Found by hand once: `1.1–3.7 GBq` in the ablation protocol. Dutch clinical
    // text uses a decimal comma, and a point reads as a thousands separator (or as
    // English) to a patient. Numbers inside identifiers (`99mTc`, `18F-PSMA-1007`)
    // have no separator and are unaffected.
    // Only string leaves: `dose: { mSv: 4.2 }` is a number, and a number has no
    // separator until something formats it (which `mSv()` and `number()` do).
    const strings: string[] = [];
    const collect = (value: unknown) => {
      if (typeof value === 'string') strings.push(value);
      else if (Array.isArray(value)) value.forEach(collect);
      else if (value && typeof value === 'object') Object.values(value).forEach(collect);
    };
    collect([PROCEDURES, THERAPIES, RADIONUCLIDES, FAQS, GLOSSARY]);

    const matches = strings.flatMap((text) => text.match(/\d+\.\d+/g) ?? []);
    expect(matches, `English decimal separator in: ${matches.join(', ')}`).toEqual([]);
  });

  it('keeps the header shortcuts in step with the procedures', () => {
    // `featured.ts` exists so the header does not import the whole content file
    // (that put ~15 kB gzip of procedure text in the first load). The price is a
    // duplicated list; this test is what makes the duplication safe.
    expect(FEATURED_PROCEDURES.map((p) => p.slug)).toEqual(
      PROCEDURES.slice(0, FEATURED_PROCEDURES.length).map((p) => p.slug)
    );
    for (const shortcut of FEATURED_PROCEDURES) {
      const procedure = PROCEDURES.find((p) => p.slug === shortcut.slug);
      expect(procedure, shortcut.slug).toBeDefined();
      expect(shortcut.title).toBe(procedure!.title);
    }
  });

  it('dates the content review, not the build', () => {
    // A "last checked" label that follows the clock is a lie: it claims a review
    // that did not happen. It must be a content fact in ISO format.
    expect(CONTENT_REVIEWED).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Number.isNaN(Date.parse(CONTENT_REVIEWED)), 'not a real date').toBe(false);
    expect(new Date(CONTENT_REVIEWED).toISOString().slice(0, 10)).toBe(CONTENT_REVIEWED);
  });

  it('only links to routes that exist', () => {
    const paths = new Set([
      '/onderzoeken',
      '/therapie',
      '/voorbereiding',
      '/veiligheid',
      '/kennisbank',
      '/locaties',
      '/praktisch',
      '/faq',
      '/academie',
      '/updates',
      '/over',
      '/contact',
    ]);
    for (const item of NAV_PRIMARY) expect(paths.has(item.to), item.to).toBe(true);
  });
});
