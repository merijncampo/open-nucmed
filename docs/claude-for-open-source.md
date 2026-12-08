# Claude for Open Source — aanvraag voor OpenNucMed

Werkdocument voor de aanvraag van *Claude for Open Source* (6 maanden Claude Ultra).
Het formulier staat op <https://claude.com/open-source-max> en vraagt om GitHub-login,
het e-mailadres van je GitHub-account, de repo-URL, "reach and impact" en "hoe ga je het
gebruiken". Er is geen apart uploadveld, dus de tekst hieronder is bedoeld om te plakken.

> **Eerst eerlijk zijn over de kansen.** OpenNucMed is een jong project (aangemaakt
> 19 november 2026, 1 contributor, 0 sterren, geen forks, geen npm-package) en haalt
> **geen van de vijf harde drempels**. De aanvraag valt dus onder de *Ecosystem Impact
> Track*: de discretionaire route voor projecten waar het ecosysteem stil op leunt. Dat is
> een lange kans, geen automatisme. De aanvraag kost tien minuten en er staat niets op het
> spel; de tekst is bewust concreet en niet opgeblazen, want Anthropic zegt opgeblazen cijfers
> te doorzien en te weigeren.

## Wat de vijf routes zijn, en waar dit project staat

| Route | Drempel | OpenNucMed |
| --- | --- | --- |
| Maintainers/library authors | 500+ dependent repo's, 100+ packages of 200.000+ downloads/maand | ❌ geen geregistreerd package, geen dependents |
| Core contributors | committer bij CPython, Rust, Node.js TSC, Apache, CNCF, … | ❌ |
| Active contributors | 100+ gemergede PR's in repo's van anderen (12 mnd) | ❌ |
| Community builders | 20+ externe contributors met gemergede PR's (12 mnd) | ❌ 1 contributor |
| Critical infrastructure | OpenSSF criticality score ≥ 0,4 | ❌ niet gehaald (te jong, te weinig dependents) |
| **Ecosystem Impact Track** | project waar het ecosysteem op leunt, ter beoordeling | ⚠️ hier valt dit onder |

## Wat je vóór het insturen op GitHub instelt

Deze repo heeft nog geen beschrijving, homepage en topics: het token in deze omgeving mag de
repo-instellingen niet wijzigen (403), dus dat zijn twee minuten handwerk in de webinterface. Het
is het eerste wat een reviewer ziet. De volledige lijst staat in
[`repo-settings.md`](repo-settings.md); hieronder dezelfde commando's.

```bash
gh repo edit merijncampo/open-nucmed \
  --description "Open-source patient education and training platform for nuclear medicine: 18 procedures, 8 radionuclide therapies, 12 isotopes, synthetic PET/SPECT cases. Static React + Vite, WCAG 2.2 AA, no trackers, no cookies, no backend." \
  --homepage "https://open-nucmed.org" \
  --add-topic nuclear-medicine,nuclear-medicine-education,patient-information,patient-education,medical-education,radiology,pet-ct,spect-ct,radionuclide-therapy,theranostics,medical-physics,healthcare,static-site,react,typescript,vite,tailwindcss,accessibility,wcag,dutch
```

Zet daarna in *Settings → General* de repo-beschrijving zichtbaar (staat aan bij `gh repo edit`)
en overweeg een release (`v2.0.0`) — een release-tag laat publieke activiteit zien, wat een
voorwaarde is ("publieke OSS-activiteit in de 90 dagen vóór de aanvraag").

## Tekst voor het veld "Tell us about the project's reach and impact"

> OpenNucMed (<https://github.com/merijncampo/open-nucmed>) is an open-source, Dutch-language
> patient-education and training platform for nuclear medicine. It covers 18 diagnostic
> procedures (bone scan, PSMA PET/CT, FDG PET/CT, V/Q, DAT scan, thyroid uptake…), 8
> radionuclide therapies (131I, 177Lu-PSMA, PRRT, 223Ra, SIRT…), 12 isotopes with half-lives
> and emissions, 24 hospital departments on a map, 14 FAQ answers, a 12-term glossary and a
> synthetic teaching-case library with a knowledge quiz.
>
> The gap it fills: patient information in nuclear medicine is usually a hospital-specific PDF
> full of jargon, and training material is tied to vendor viewers that students cannot access.
> OpenNucMed is vendor- and institution-neutral, cited as educational material, MIT-licensed
> (content CC BY 4.0), and every dose is explicitly marked as indicative so local protocols stay
> authoritative.
>
> Engineering: 47 prerendered pages plus a real 404, zero backend, zero cookies, zero
> third-party requests (CSP without `unsafe-inline` for scripts or styles), WCAG 2.2 AA contrast
> measured per colour token *and* axe-core over every prerendered page, first load 103 kB gzip
> (React 73 kB with a year-long cache, our code 15,5 kB, CSS 12,3 kB, shared content 2,3 kB) with
> a CI budget. Every commit passes eleven gates that type-check three TypeScript projects, run 62
> unit tests on the pure logic, prerender, structurally verify the HTML (headings, ARIA
> references, every internal link and anchor), audit accessibility with axe, enforce the weight
> budget, check that every Tailwind class exists in the compiled CSS, run a CSP/secret scan, and
> validate the clinical content itself: unique slugs, known isotopes, plausible effective doses,
> annotated therapeutic doses, quiz answers in range, ISO dates. The workflows themselves are
> pinned to commit hashes and audited by zizmor on every change.
>
> Honest position: this is a young project (created November 2026) with a single maintainer, no
> registry package and no downstream dependents, so it does not meet the download, dependent-repo
> or contributor thresholds. I am applying under the Ecosystem Impact track: clinical education
> code is usually either closed or vendor-locked, and a self-hostable, auditable, bilingual-ready
> alternative is useful to hospital physics departments, MBRT programmes and AIOS training.

## Tekst voor het veld "How will you use the subscription for your project?"

> Keep the clinical content and the codebase in step: triage incoming corrections from
> technologists and physicians, review PRs, extend the automated content gate (dose plausibility,
> isotope references, guideline citations), add `reviewedBy`/`lastReviewed` metadata and JSON-LD
> for medical trust signals, and build the remaining academy modules (hotlab simulator, more
> teaching cases). Claude Code is the main lever: this repo is 100% TypeScript content plus build
> scripts, so most of the work is careful, verifiable edits — exactly what is slow to do by hand
> and easy to check with the existing test gate.

## Als je wordt afgewezen

De aanvraag is gratis en een afwijzing krijgt geen bericht; je hoort alleen iets bij goedkeuring
(mail op het adres van je GitHub-account, activeer binnen 90 dagen). Er is geen sluitingsdatum
gepubliceerd. Groeit de repo door (derde partijen die de content hergebruiken, een npm-package
met de contentlayer, externe contributors), dan wordt een nieuwe aanvraag kansrijker — de
drempels zijn dan objectief aantoonbaar.

## Bronnen

- Programmapagina en formulier: <https://claude.com/open-source-max>
- Voorwaarden: <https://www.anthropic.com/claude-for-oss-terms>
