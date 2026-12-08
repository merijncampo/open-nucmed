# GitHub-instellingen die de API hier niet kan zetten

Het token in deze omgeving heeft geen rechten op de repo-instellingen (`gh repo edit` geeft 403),
dus dit zijn de velden die je met de hand instelt. Het zijn precies de dingen die een bezoeker
als eerste ziet.

## About (rechterkolom op de repo-pagina)

**Description** (plakken in *Settings → General → Description*):

```text
Open-source, vendor-neutral knowledge platform for nuclear medicine: 18 procedure explainers,
8 radionuclide therapies, 12 isotopes, synthetic PET/CT cases. Static React + Vite, WCAG 2.2 AA,
no cookies, no trackers, no backend.
```

**Website:** `https://open-nucmed.org`

**Topics** (Settings → General → Topics, of `gh repo edit --add-topic`):

```text
nuclear-medicine, nuclear-medicine-education, patient-information, patient-education,
medical-education, radiology, pet-ct, spect-ct, radionuclide-therapy, theranostics,
medical-physics, healthcare, static-site, react, typescript, vite, tailwindcss,
accessibility, wcag, dutch
```

## Social preview

*Settings → General → Social preview → Upload an image* → `docs/social-preview.png`
(1200 × 630, gegenereerd door `npm run assets`). Zonder upload kiest GitHub een willekeurig
stuk pagina-html als kaart; met deze afbeelding ziet elke gedeelde link er hetzelfde uit als de
site.

## Overige schakelaars

| Instelling | Waar | Waarde | Waarom |
| --- | --- | --- | --- |
| Issues | Settings → General → Features | aan | de issue-formulieren zijn de intake voor medische correcties |
| Discussions | idem | optioneel | pas zinvol vanaf een paar actieve bijdragers |
| Wiki | idem | uit | één bron van waarheid: de repo |
| Automatically delete head branches | idem → Pull requests | aan | houdt de branchlijst schoon na een merge |
| Private vulnerability reporting | Settings → Security | aan | `SECURITY.md` verwijst ernaar |
| Dependabot alerts + security updates | Settings → Security | aan | `dependabot.yml` bestaat al |
| Dependabot *grouped security updates* | Settings → Security → Dependabot | aan | bundelt securityfixes per ecosysteem in één PR |
| Branch protection op `main` | Settings → Branches | vereis de checks `build · verify · …`, `lighthouse · …` en `audit workflows` | dan kan er geen niet-groene commit landen |
| Actions → *Allow all actions* | Settings → Actions → General | standaard | alle workflows zijn gepind op een commit-hash, dus een tag-hijack levert niets op |
| Actions → *Allow GitHub Actions to create and approve pull requests* | Settings → Actions → General → Workflow permissions | **aan** | zonder dit vinkje pusht de refresh-bot zijn branch wél, maar kan hij geen PR openen; de job meldt dat dan als waarschuwing in plaats van te falen |

## Workflows die na de eerste push verschijnen

Vijf workflows draaien op `main`: `build` (de kwaliteitspoort), `lighthouse` (a11y- en
performancebudget), `zizmor` (audit van de workflows zelf), `scorecard` (OpenSSF, wekelijks) en
`maintenance` (dependency-audit + het verversen van afgeleide bestanden). De eerste drie hebben een
check met een vaste naam; die namen gebruik je bij *Require status checks to pass*:

```text
build · a11y · budget · copy · verify · security · content · smoke
lighthouse · accessibility · budgets
audit workflows
```

`scorecard` schrijft alleen naar de Security-tab en hoeft niet verplicht te zijn.

## Release

Een release is zichtbaar op de repo-pagina en telt als publieke activiteit:

```bash
gh release create v2.0.0 --title "OpenNucMed 2.0.0" --notes-file docs/release-notes-2.0.0.md
```
