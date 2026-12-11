# Ontwerp: de vormgeving uit het AI Studio-ontwerp, toegepast op deze repo

De leidende bron voor kleur, typografie, vormen en beweging is het ontwerp in
`Website Ng → Website → nucleaire-geneeskunde-info-centrum-5.3`. Dat ontwerp is in
deze repo **niet** overgenomen als code (het is React + Vite + Tailwind met een
andere structuur, en het bevat fouten die we niet willen), maar als
**designsystem**: de tokens en de dragende componenten zijn vervangen, en de 102
pagina's die er al waren, erven dat.

Dit document is de afspraak. Wie iets toevoegt, leest hier eerst.

---

## 1. Kleur

Eén accent, geen tweede. Het ontwerp gebruikt `#6FAEF7` als enige kleur naast
inkt en wit; de huisstijl hiervoor was groen.

| Token | Waarde | Waar |
| --- | --- | --- |
| `jade-500` | `#6fAEF7` | het accent zelf: de punt in de hero, de `+` in het logo, grafieklijnen |
| `jade-600` | `#3b82f6` | knoppen en links die *actie* zijn (donkerder, haalt 4,95:1 op wit) |
| `jade-700` | `#2563eb` | tekstlinks; 5,17:1 op wit |
| `jade-50/100` | `#f2f7ff` / `#e3edff` | vlakken achter accenttekst |
| `jade-300` | `#8db6f5` | **alleen op donker** (9,0:1 op `ink-950`) |

Waarom de namen `jade-*` heten terwijl de kleur azuurblauw is: 50 bestanden en 295
klassengebruiken verwijzen ernaar. Een hernoeming levert alleen risico op. De
documentatie is de plek waar de naam wordt uitgelegd, niet de code.

**Inkt** is de blauwgrijze as van het ontwerp (`#111827` voor koppen, `#475569`
voor body op donker, `#3b4a5c` voor body op licht). De oude warme papierondergrond
(`#fbfaf7`) is vervangen door wit, met `global-wash` (`#f7f9fc`) voor secties.

**Contrast is niet onderhandelbaar.** Het ontwerp zet bodytekst op `#6B7280`
(4,83:1) — net genoeg voor grote tekst, te weinig voor 15 px. Hier is de lede
`ink-600` (7,87:1). Zelfde indruk, gemeten. `node scripts/contrast.mjs` is de
controle; `jade-300` staat daar bewust als "alleen op donker".

## 2. Typografie

| Rol | Font | Gewicht | Gebruik |
| --- | --- | --- | --- |
| Display | **Plus Jakarta Sans Variable** | 800 | koppen, hero, knoppen, labels, wordmark |
| Body | Inter Variable | 400–600 | lopende tekst |
| Mono | JetBrains Mono Variable | 400–600 | alleen cijfers die moeten uitlijnen: tabellen, meetwaarden, code |

Het ontwerp laadt Jakarta van `fonts.googleapis.com`. Dat mag hier niet: het font
komt via Fontsource uit de bundel (`plus-jakarta-sans-latin-wght-normal.woff2`,
~20 kB, latin-subset). De sierletter Instrument Serif is verwijderd — een zware
sans en een kalligrafisch serif zijn twee verschillende ontwerpen.

De typografische schaal:

- `.display` — `font-display`, `font-extrabold`, `tracking-tighter`,
  `line-height: 0.94`. Elke pagina die al `.display` gebruikte, verandert daarmee
  in één keer van stem.
- Hero: 3,25rem → 5,5rem → 7rem → 8rem, `leading-[0.9]`. Gestapelde regels, geen
  doorloop: "Nucleaire / Geneeskunde / Informatie".
- `.kicker` en `.eyebrow` — 800 gewicht, uppercase, `tracking-[0.18em]`. Dit was
  mono; dat leest als techniek, niet als ontwerp. Mono blijft voor getallen.
- Cursief is nergens meer gebruikt. Een schuingedrukte zware sans is geen expressie
  maar een fout.

## 3. Vorm

- **Kaarten**: `border` 1 px `ink-100`, `rounded-3xl`, `shadow-plate` (bijna geen
  schaduw). Het ontwerp noemt dit `nm-flat`; het vervangt de oude 24 px-blur die
  elk blok als een zwevend widget liet lezen.
- **Knoppen**: `rounded-full`, `font-display`, `font-extrabold`, 2 px rand voor de
  outline-variant, hover `-translate-y-0.5`. Actief: `scale-[0.97]`.
- **Asymmetrische pillen** in de hero: twee rijen van respectievelijk
  breed/smal en smal/breed. Dat is de hiërarchie van het ontwerp zonder pijl.
- **Het logo** is het `N`-teken met een azuurblauwe `+` ernaast. De letter is
  geometrie, geen font: één bron (`scripts/lib/wordmark.mjs`) voor de header, de
  favicon, de PWA-iconen, de README-logo en de social card. Op tabbladformaat
  (16–32 px) wordt de `+` iets dikker, anders verdwijnt hij.
- **Radius**: `rounded-3xl` (1,5rem) voor kaarten, `rounded-hero` (2rem) voor
  grote platen, `rounded-full` voor knoppen en chips.

## 4. Beweging

Eén curve en twee snelheden. Geen animatielibrary, geen tweede scrollloop.

| Wat | Waarde |
| --- | --- |
| Entree (scroll-reveal) | 700 ms, `cubic-bezier(0.16, 1, 0.3, 1)` → `ease-rise` |
| Hover | 200 ms, `ease-swift` |
| Iets dat verschijnt (chip, punt) | `ease-pop`, `cubic-bezier(0.34, 1.56, 0.64, 1)` |
| De azuurblauwe punt in de hero | `animate-dot-pulse`, 2,8 s, schaalt 1 → 0,82 |

`prefers-reduced-motion` zet alle beweging uit; `Reveal` toont de inhoud dan
meteen in plaats van te wachten op de scroll. De scroll-gedreven biodistributie
heeft zijn eigen rAF-loop (`src/lib/scroll.ts`) en is de enige uitzondering —
daar is de beweging de inhoud.

## 5. Wat uit het ontwerp is overgenomen, en wat niet

| Ontwerp | Hier | Waarom |
| --- | --- | --- |
| Mega-kop, gestapeld, 800 gewicht | ja | dat is de stem van het ontwerp |
| Azuurblauw accent, één kleur | ja | idem |
| Asymmetrische pill-knoppen in de hero | ja | hiërarchie zonder extra UI |
| Witte kaarten met hairline en weinig schaduw | ja | rustiger dan de oude blur |
| `N+`-mark | ja | herkenbaarder dan het atoom, en het is *hun* merk |
| Plus Jakarta Sans | ja, self-hosted | CDN mag niet |
| Neumorphic schaduwen (`6px 6px 12px #d1d9e6`) | nee | op een echte monitor met lagere gamma wordt dat een grijs vlekje; de hairline-plaat doet hetzelfde rustiger |
| Hoog-contrast-knop (`filter: grayscale`) | nee | dat is geen toegankelijkheidsvoorziening maar een filter over de hele pagina; de site haalt AA in de basis |
| Bodytekst op `#6B7280` | nee | 4,83:1 — te laag voor 15 px |
| Google Fonts, Leaflet, Cloudflare-scripts | nee | externe requests; de kaart is eigen SVG |
| `Info Centrum` in de titel | nee | de site heet OpenNucMed; de vorm is overgenomen, niet de naam |

## 6. Wat er nog openstaat

Dit is de eerste pas: tokens, logo, header, hero, knoppen, kaarten, page header,
reveal, en de kleuren van de grafiek. Nog niet aangepakt, in volgorde van opbrengst:

1. **De homepage verder dan de hero.** Het ontwerp heeft daar een filosofie-blok
   met vier tegels en een nieuwsraster. De huidige `Paths`- en
   `AcademyTeaser`-secties doen hetzelfde met een andere vorm; die kunnen naar het
   ontwerp worden getrokken.
2. **De footer.** Nog in de oude stijl (mono-labels, warme tinten).
3. **De `BiodistributionMap`-legenda en de instrumentbalk** op `/biodistributie`:
   de grafiek is nu azuur, de chrome eromheen nog niet.
4. **De donkere secties** (`TheranosticsFeature`, `ClosingCta`, `BiodistributionTeaser`):
   de achtergrond is `ink-950`, de accenten kloppen, maar de typografie erin is nog
   de oude.

## 7. Controleren

```bash
node scripts/contrast.mjs      # kleurcontrast per token
npm run check:a11y             # 102 pagina's, 2510 checks
npm run check:css              # elk klasse-token bestaat in de build
npm run check:budget           # eerste lading onder 120 kB gzip
npm run assets                 # favicon, PWA-iconen, README-logo, social card
```

Er is in deze omgeving **geen browser**: Playwright kan zijn Chromium niet
downloaden. Visuele controle gebeurt via `resvg` op de losse SVG's (logo, iconen,
kaart), niet op hele pagina's. Wie een schermafbeelding wil, moet dat lokaal doen —
`npm run dev` en dan kijken. Beweer hier geen visuele controle die niet is gedaan.
