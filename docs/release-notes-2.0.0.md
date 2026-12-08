# OpenNucMed 2.0.0

Tweede publieke versie van het platform: van één lange `App.tsx` naar een getypeerde,
voorgerenderde en geteste statische site.

## Wat er in zit

- **Patiëntinformatie** — 18 onderzoeken met tracer, activiteit, wachttijd, indicatieve dosis,
  voorbereiding en nazorg; 8 radionuclidetherapieën met leefregels en bijwerkingen; een
  interactieve voorbereidingschecklist en een printbare one-pager per onderzoek.
- **Academie** — synthetische casusbibliotheek (PET/CT, SPECT), isotopenlab met vervalcurve,
  kennisquiz met uitleg per antwoord, en zes curriculummodules met lokale voortgang.
- **Kennisbank** — 12 nucliden met halveringstijd, emissie, energie en productie, plus een
  begrippenlijst en 14 FAQ-antwoorden.
- **Locaties** — eigen SVG-kaart van Nederland met 24 afdelingen, zonder tile-provider.

## Technisch

- Elke route wordt **voorgerenderd** (`react-dom/server`): 47 pagina's plus een echte
  `404.html` met status 404.
- **Elf poorten** per commit: `format:check`, 72 unit tests, `build`, `check:a11y` (axe-core,
  WCAG 2.2 A/AA over elke pagina), `check:budget` (eerste lading), `check:copy` (typografie in
  de gerenderde tekst), `verify` (structuur/ARIA/ankers), `check:css`, `check:security`
  (CSP, secrets), `check:content` (klinische inhoud) en `smoke`.
- **Geen backend, geen cookies, geen trackers, geen externe requests.** CSP zonder
  `unsafe-inline` voor scripts en stijlen.
- **WCAG 2.2 AA**: contrast per kleurtoken gemeten én axe-core over alle 47 pagina's
  (1.139 checks, nul schendingen), zichtbare focus, skip-link, focus-trap in dialogs,
  `prefers-reduced-motion` gerespecteerd.
- **Eerste lading 103 kB gzip**, waarvan React 73 kB met een jaar cache; routes, zoekindex,
  kaart en quiz laden pas bij gebruik. Boven 120 kB faalt de build.
- OpenSSF Scorecard en Dependabot draaien automatisch; de onderhoudsbot opent één PR als
  afgeleide bestanden (icons, OG-kaart, kaart, sitemap, README-cijfers) verouderd zijn.

## Licentie

Code MIT. Klinische teksten CC BY 4.0 met bronvermelding en behoud van de medische disclaimer.

**Let op:** alle inhoud is educatief. Volg altijd het protocol van uw eigen afdeling.
