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
| Lettertypen | `scripts/lib/truetype.mjs` | Leest `glyf`-outlines uit de TTF-subsetten in `scripts/assets/fonts/` (dezelfde Plus Jakarta Sans en Inter als de site, op 400/600/700/800). |
| Tekenen | `scripts/lib/canvas.mjs` | RGBA-buffer, anti-aliased polygon fill met 4×4 supersampling en de non-zero winding-regel (even-odd sloeg witte spleten in de zware gewichten), tekst met echte advances. Geen native lib, dus overal gelijk. |
| Pagina's | `scripts/lib/site-render.mjs` | De lay-out per pagina, in de tokens van het designsysteem. |
| Data | `scripts/render-readme.mjs` | Leest `PROCEDURES`, `CASES`, `QUIZ_QUESTIONS`, `RADIONUCLIDES`, `HOSPITALS`, `HEADER_COUNTS` en `dayPlan()` — dezelfde modules als de pagina's. |

Alles wordt op **2×** getekend (2560×1600 voor de liggende pagina's), zodat de
README het beeld verkleint vanaf scherpe randen in plaats van vanaf al zachte. Dat
is hetzelfde idee als de `deviceScaleFactor: 2` die de oude Playwright-opname gebruikte.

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

## De tour

`docs/media/tour.gif` is geen opname van een sessie maar een reeks uitsneden van de
beelden hierboven: per pagina vier frames die pannen, samengevoegd door
`scripts/lib/gif.mjs` (eigen quantizer + LZW, geen ImageMagick en geen libwebp).

Dat is ook de reden dat het een GIF is en geen WebP: een animated WebP zou kleiner
zijn, maar vereist libwebp of een VP8-encoder. De eerste versie van dit script
gebruikte ImageMagick, werkte hier, en liet de refresh-job op `main` falen — een
externe binary is precies de afhankelijkheid die je op de runner niet wilt.

```bash
node scripts/render-tour.mjs     # ~3 s, ±470 kB
```

Dat is bewust: de oude tour was een Playwright-opname van een ouder ontwerp (met
een header die niet meer bestaat) en kon alleen op een machine met Chromium worden
gemaakt — precies de reden waarom de README verouderde. Wil je echte interacties
laten zien (een antwoord aanklikken, de kalender verschuiven), dan doet
`scripts/capture-tour.mjs` dat nog steeds met een browser.

## In CI

`.github/workflows/screenshots.yml` doet twee dingen:

1. **check** — bij elke PR die content, pagina's of de renderer raakt: `--check`.
   Verouderd beeld = rode build, met de bestandsnamen erbij.
2. **refresh** — op `main` of met de hand: tekent opnieuw en opent een PR op
   `chore/refresh-screenshots` als er iets veranderd is. Nooit automatisch mergen:
   een foto is een claim over het product, en iemand moet ernaar kijken.

`tests/readme-images.test.ts` controleert daarnaast dat elk beeld dat de README
noemt bestaat, dat de genoemde aantallen kloppen, en dat de lettersubset elk teken
bevat dat de copy gebruikt. De renderer zelf weigert ook: een teken dat het font
mist gooit een fout in plaats van stil niets te tekenen. Dat is geen luxe — de
subset is Latijns, dus `→`, `γ` en `β⁺` bestaan er niet in. Pijlen worden als
geometrie getekend en stralingssoorten worden voluit geschreven.

Twee dingen die er bewust **niet** op staan: een testaantal en de a11y-check-teller.
Die veranderen bij elke commit, en een foto die een testaantal belooft is binnen een
week onwaar. Op de statuskaart staan daarom alleen cijfers die uit een bestand in
deze repo komen (voorgerenderde pagina's uit de README-metrics, sitemap-URL's uit
`public/sitemap.xml`) plus de eigenschappen die de poorten afdwingen.

## Waarom geen Chromium in CI

De Docker-image en de runners zijn klein gehouden en `npm ci` mag geen 150 MB
browserdownload triggeren. De vorige opzet leunde op een handmatige capture, en dat
is precies waarom de beelden verouderden. Tekenen uit de content is sneller (8
pagina's in ongeveer een seconde), deterministisch en werkt op elke runner.
