/**
 * Clinical content integrity check — the part TypeScript cannot see.
 *
 *   npm run check:content
 *
 * Guards: unique identifiers, radionuclide references that actually exist,
 * plausible effective doses, numeric half-lives, quiz answers inside range,
 * FAQ formatting, and dosing metadata. Exits non-zero so CI blocks a bad edit.
 */
import { PROCEDURES } from '../src/content/procedures';
import { validateProcedureEditorial } from '../src/lib/procedure-editorial';
import { THERAPIES } from '../src/content/therapies';
import { RADIONUCLIDES } from '../src/content/radionuclides';
import {
  CASES,
  QUIZ_QUESTIONS,
  ACADEMY_MODULES,
  QUIZ_SESSION_LENGTH,
} from '../src/content/academy';
import { FAQS, HOSPITALS, UPDATES, VACANCIES, GLOSSARY } from '../src/content/library';

const issues: string[] = [];

const assertUnique = (label: string, ids: string[]) => {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) issues.push(`${label}: dubbele id "${id}"`);
    seen.add(id);
  }
};

assertUnique(
  'onderzoeken',
  PROCEDURES.map((p) => p.slug)
);
assertUnique(
  'therapieën',
  THERAPIES.map((t) => t.slug)
);
assertUnique(
  'nucliden',
  RADIONUCLIDES.map((r) => r.id)
);
assertUnique(
  'casussen',
  CASES.map((c) => c.id)
);
assertUnique(
  'vragen',
  QUIZ_QUESTIONS.map((q) => q.question)
);
assertUnique(
  'faq',
  FAQS.map((f) => f.id)
);
assertUnique(
  'afdelingen',
  HOSPITALS.map((h) => h.id)
);
assertUnique(
  'updates',
  UPDATES.map((u) => u.id)
);
assertUnique(
  'vacatures',
  VACANCIES.map((v) => v.id)
);
assertUnique(
  'begrippen',
  GLOSSARY.map((g) => g.term)
);

// --- radionuclide references ------------------------------------------------
const knownNuclides = RADIONUCLIDES.flatMap((r) => [
  r.name.toLowerCase(),
  r.symbol.toLowerCase(),
  r.id.toLowerCase(),
]);
const referencesNuclide = (value: string) => {
  const needle = value.toLowerCase();
  return knownNuclides.some(
    (known) => needle.includes(known) || known.includes(needle.split(' ')[0])
  );
};

for (const procedure of PROCEDURES) {
  for (const error of validateProcedureEditorial(procedure.editorial))
    issues.push(`onderzoek ${procedure.slug}: ${error}`);
  if (!procedure.radionuclide) {
    issues.push(`onderzoek ${procedure.slug}: geen radionuclide`);
    continue;
  }
  // "n.v.t." is legitimate for non-nuclear modalities such as DXA.
  if (/^n\.?v\.?t\.?$/i.test(procedure.radionuclide.trim())) continue;
  if (!referencesNuclide(procedure.radionuclide)) {
    issues.push(
      `onderzoek ${procedure.slug}: radionuclide "${procedure.radionuclide}" staat niet in de referentie`
    );
  }
}

for (const therapy of THERAPIES) {
  if (!therapy.radionuclide) issues.push(`therapie ${therapy.slug}: geen radionuclide`);
}

// --- doses ------------------------------------------------------------------
const isTherapy = (modality: string) => modality === 'Therapie';
for (const procedure of PROCEDURES) {
  const dose = Number(procedure.dose?.mSv);
  if (!Number.isFinite(dose) || dose <= 0) {
    issues.push(`onderzoek ${procedure.slug}: ongeldige dosis "${procedure.dose?.mSv}"`);
    continue;
  }
  // Diagnostic studies sit roughly between 0,001 and 25 mSv; therapy is far higher
  // by design and must be marked as such.
  if (!isTherapy(procedure.modality) && dose > 25) {
    issues.push(
      `onderzoek ${procedure.slug}: diagnostische dosis ${dose} mSv is onwaarschijnlijk hoog`
    );
  }
  if (isTherapy(procedure.modality) && !procedure.dose?.note) {
    issues.push(`onderzoek ${procedure.slug}: therapeutische dosis zonder toelichting (dose.note)`);
  }
}

// --- nuclides ----------------------------------------------------------------
for (const nuclide of RADIONUCLIDES) {
  if (!(nuclide.halfLifeSeconds > 0))
    issues.push(`nuclide ${nuclide.id}: halfLifeSeconds ongeldig`);
  if (!nuclide.halfLifeLabel) issues.push(`nuclide ${nuclide.id}: geen leesbaar halfwaardelabel`);
  if (!nuclide.clinicalUse) issues.push(`nuclide ${nuclide.id}: geen klinisch gebruik`);
}

// --- academy -----------------------------------------------------------------
if (!(QUIZ_SESSION_LENGTH >= 5)) {
  issues.push(`quiz: sessielengte ${QUIZ_SESSION_LENGTH} is erg kort`);
}
if (QUIZ_SESSION_LENGTH > QUIZ_QUESTIONS.length) {
  issues.push(
    `quiz: sessielengte ${QUIZ_SESSION_LENGTH} is groter dan de pool van ${QUIZ_QUESTIONS.length} vragen`
  );
}

QUIZ_QUESTIONS.forEach((question, index) => {
  if (
    !Number.isInteger(question.answer) ||
    question.answer < 0 ||
    question.answer >= question.options.length
  ) {
    issues.push(`quizvraag ${index + 1}: correct-index valt buiten de antwoorden`);
  }
  if ((question.explanation ?? '').length < 30)
    issues.push(`quizvraag ${index + 1}: uitleg ontbreekt of is te kort`);
});

for (const teachingCase of CASES) {
  if (!teachingCase.teachingPoints?.length)
    issues.push(`casus ${teachingCase.id}: geen leerpunten`);
  if (!teachingCase.modality) issues.push(`casus ${teachingCase.id}: geen modaliteit`);
  if (!teachingCase.images?.length) issues.push(`casus ${teachingCase.id}: geen beeld`);
  // Hotspots are normalised: a coordinate outside 0–1 renders outside the frame,
  // and a radius above 0.5 swallows the whole silhouette.
  for (const image of teachingCase.images ?? []) {
    for (const spot of [...image.hotspots, ...(image.defects ?? [])]) {
      if (spot.x < 0 || spot.x > 1 || spot.y < 0 || spot.y > 1) {
        issues.push(`casus ${teachingCase.id}: hotspot buiten het beeld (${spot.x}, ${spot.y})`);
      }
    }
    for (const spot of image.hotspots) {
      if (!(spot.r > 0) || spot.r > 0.4)
        issues.push(`casus ${teachingCase.id}: onwaarschijnlijke hotspot-straal ${spot.r}`);
    }
  }
  if (teachingCase.differential) {
    const { options, answer } = teachingCase.differential;
    if (options.length < 3) issues.push(`casus ${teachingCase.id}: te weinig differentiaalopties`);
    if (new Set(options).size !== options.length) {
      issues.push(`casus ${teachingCase.id}: dubbele differentiaaloptie`);
    }
    if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) {
      issues.push(`casus ${teachingCase.id}: differentiaal-antwoord valt buiten de opties`);
    }
    // The correct option must be recognisable in the diagnosis the case reveals,
    // or the reader is taught one thing and graded on another. Compared on any
    // shared word of six letters or more, not on the first word: "Ossale
    // metastasen van prostaatcarcinoom" and "Ossaal gemetastaseerd
    // prostaatcarcinoom" are the same diagnosis in different words.
    const words = (text: string) =>
      text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .split(/[^a-z0-9]+/)
        .filter((word) => word.length >= 6);
    const diagnosisWords = new Set(words(teachingCase.diagnosis));
    const chosen = options[answer] ?? '';
    if (chosen && !words(chosen).some((word) => diagnosisWords.has(word))) {
      issues.push(
        `casus ${teachingCase.id}: differentiaal-antwoord past niet bij de diagnose "${teachingCase.diagnosis}"`
      );
    }
  }
}

// --- academy: modules and the lessons that make them up ----------------------
const moduleSlugs = new Set<string>();
const lessonUrls = new Set<string>();
for (const academyModule of ACADEMY_MODULES) {
  if (!academyModule.description)
    issues.push(`academiemodule ${academyModule.id}: geen omschrijving`);
  if (!/^[a-z0-9-]+$/.test(academyModule.slug))
    issues.push(`academiemodule ${academyModule.id}: slug is geen url-segment`);
  if (moduleSlugs.has(academyModule.slug))
    issues.push(`academiemodule ${academyModule.id}: dubbele slug "${academyModule.slug}"`);
  moduleSlugs.add(academyModule.slug);

  if (academyModule.lessons.length === 0) {
    issues.push(`academiemodule ${academyModule.id}: geen lessen`);
  }
  // The module's duration is the sum of its lessons; a mismatch means the table
  // promises a reading time nobody can spend.
  const sum = academyModule.lessons.reduce((n, l) => n + l.minutes, 0);
  if (sum !== academyModule.minutes) {
    issues.push(
      `academiemodule ${academyModule.id}: ${academyModule.minutes} min, maar de lessen tellen ${sum}`
    );
  }

  for (const lesson of academyModule.lessons) {
    const where = `${academyModule.slug}/${lesson.slug}`;
    if (!/^[a-z0-9-]+$/.test(lesson.slug)) issues.push(`les ${where}: slug is geen url-segment`);
    if (lessonUrls.has(where)) issues.push(`les ${where}: dubbel`);
    lessonUrls.add(where);

    if (!lesson.title || lesson.title.length < 10) issues.push(`les ${where}: titel te kort`);
    if (!lesson.goal || lesson.goal.length < 40)
      issues.push(`les ${where}: leerdoel ontbreekt of is te kort`);
    if (!(lesson.minutes >= 3 && lesson.minutes <= 20))
      issues.push(`les ${where}: onwaarschijnlijke leestijd (${lesson.minutes} min)`);
    if (lesson.paragraphs.length < 3)
      issues.push(`les ${where}: minder dan drie alinea's is geen les`);
    if (lesson.paragraphs.some((p) => p.length < 120))
      issues.push(`les ${where}: alinea te kort om iets uit te leggen`);
    if (!lesson.keyPoint && !lesson.check)
      issues.push(`les ${where}: geen kernpunt en geen oefening — wat moet de lezer onthouden?`);

    if (lesson.check) {
      const { options, answer, explanation, question } = lesson.check;
      if (options.length < 2) issues.push(`les ${where}: oefening met minder dan twee opties`);
      if (new Set(options).size !== options.length)
        issues.push(`les ${where}: dubbele optie in de oefening`);
      if (!Number.isInteger(answer) || answer < 0 || answer >= options.length)
        issues.push(`les ${where}: antwoord buiten bereik`);
      if (!question.trim().endsWith('?'))
        issues.push(`les ${where}: oefenvraag eindigt niet op "?"`);
      if (explanation.length < 60) issues.push(`les ${where}: uitleg te kort`);
    }

    // A gloss that points at a term that does not exist is a dead reference in
    // the lesson body; the page filters it out, which hides the typo.
    for (const term of lesson.terms ?? []) {
      if (!GLOSSARY.some((g) => g.term === term)) {
        issues.push(`les ${where}: begrip "${term}" staat niet in de begrippenlijst`);
      }
    }
  }
}

// --- library -----------------------------------------------------------------
for (const faq of FAQS) {
  if (!faq.question.trim().endsWith('?')) issues.push(`faq ${faq.id}: vraag eindigt niet op "?"`);
  if (faq.answer.length < 80)
    issues.push(`faq ${faq.id}: antwoord is te kort (${faq.answer.length} tekens)`);
  if (!faq.topic) issues.push(`faq ${faq.id}: geen onderwerp`);
}

for (const hospital of HOSPITALS) {
  if (!hospital.province) issues.push(`afdeling ${hospital.id}: geen provincie`);
  if (!hospital.city) issues.push(`afdeling ${hospital.id}: geen plaats`);
}

for (const update of UPDATES) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(update.date))
    issues.push(`update ${update.id}: datum niet ISO (${update.date})`);
  if (!update.summary) issues.push(`update ${update.id}: geen samenvatting`);
}

for (const vacancy of VACANCIES) {
  if (!vacancy.hospital) issues.push(`vacature ${vacancy.id}: geen afdeling`);
}

// --- output ------------------------------------------------------------------
const counts = [
  `${PROCEDURES.length} onderzoeken`,
  `${THERAPIES.length} therapieën`,
  `${RADIONUCLIDES.length} nucliden`,
  `${CASES.length} casussen`,
  `${QUIZ_QUESTIONS.length} quizvragen`,
  `${FAQS.length} FAQ`,
  `${HOSPITALS.length} afdelingen`,
  `${GLOSSARY.length} begrippen`,
].join(' · ');
console.log(`content: ${counts}`);

if (issues.length) {
  console.log(`\n## contentproblemen (${issues.length})`);
  issues.forEach((issue) => console.log('   ' + issue));
  process.exitCode = 1;
} else {
  console.log('✓ content is consistent en plausibel');
}
