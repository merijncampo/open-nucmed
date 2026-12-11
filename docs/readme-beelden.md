# De beelden in de README: waarom ze getekend worden en hoe ze actueel blijven

De README toont schermafbeeldingen van deze site. Die beelden liepen achter: de
tekst beloofde achttien onderzoeken toen de catalogus er 35 had, en "negen
casussen" toen er achttien waren. Dat is niet een vergetelheid maar een
structureel probleem — een schermafbeelding die met de hand op iemands laptop wordt
gemaakt, veroudert bij de eerstvolgende commit, en niemand ziet het.

Daarom worden ze nu **getekend uit de content**, zonder browser.

```bash
node scripts/render-readme.mjs           # schrijf docs/assets/*.png
node scripts/render-readme.mjs --check   # exit 1 als een beeld verouderd is
```

## Hoe dat werkt

| Laag | Bestand | Wat het doet |
| --- | --- | --- |
| Lettertypen | `scripts/lib/truetype.mjs` | Leest `glyf`-outlines uit de twee TTF-subsetten in `scripts/assets/fonts/` (dezelfde Plus Jakarta Sans en Inter als de site, ingesteld op 400/600/700/800). |
| Tekenen | `scripts/lib/canvas.mjs` | RGBA-buffer, anti-aliased polygon fill met 4×4 supersampling, tekst met echte advances. Geen native lib, dus overal gelijk. |
| Pagina's | `scripts/lib/site-render.mjs` | De lay-out per pagina, in de tokens van het designsysteem. |
| Data | `scripts/render-readme.mjs` | Leest `PROCEDURES`, `CASES`, `QUIZ_QUESTIONS`, `RADIONUCLIDES`, `HOSPITALS`, `HEADER_COUNTS` en `dayPlan()` — dezelfde modules als de pagina's. |

De regel die het eerlijk houdt: **elk getal en elke zin op de foto komt uit de
contentlaag**, nooit uit een literal in de renderer. Staat er "35 onderzoeken" op
het beeld, dan komt die 35 uit `PROCEDURES.length`. De *plaatsing* is met de hand
gedaan, want een schermafbeelding is een foto van een ontwerp, geen tweede
implementatie van de app.

## Wat er niet in zit

Vijf beelden blijven van een browser komen, en staan in `BROWSER_ONLY`:

`case-detail.png`, `preparation.png`, `preparation-day.png`, `partners.png`,
`partners-funding.png`.

Hun lay-out is een echte componentenboom (de tijdlijn met kloktijden, de
scroll-stage). Ze met de hand namaaken zou een foto opleveren die iets belooft wat
de pagina niet doet — precies de fout die dit mechanisme moet voorkomen. Wie die
wil vernieuwen, gebruikt `scripts/screenshots.mjs` op een machine met Chromium; dat
script staat er nog en is niet vervangen.

## In CI

`.github/workflows/screenshots.yml` doet twee dingen:

1. **check** — bij elke PR die content, pagina's of de renderer raakt: `--check`.
   Verouderd beeld = rode build, met de bestandsnamen erbij.
2. **refresh** — op `main` of met de hand: tekent opnieuw en opent een PR op
   `chore/refresh-screenshots` als er iets veranderd is. Nooit automatisch mergen:
   een foto is een claim over het product, en iemand moet ernaar kijken.

`tests/readme-images.test.ts` controleert daarnaast dat elk beeld dat de README
noemt bestaat, dat de genoemde aantallen kloppen, en dat de lettersubset elk
teken bevat dat de copy gebruikt (een ontbrekende `ë` wordt anders stil een gat).

## Waarom geen Chromium in CI

De Docker-image en de runners zijn klein gehouden en `npm ci` mag geen 150 MB
browserdownload triggeren. De vorige opzet leunde op een handmatige capture, en dat
is precies waarom de beelden verouderden. Tekenen uit de content is sneller (8
pagina's in ongeveer een seconde), deterministisch en werkt op elke runner.
