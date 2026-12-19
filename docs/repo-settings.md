# GitHub-instellingen en controlepunten

Dit document is een **leidraad**, geen live overzicht. Repositorybestanden tonen de
geconfigureerde workflows; instellingen, rulesets, rechten en facturatie kunnen alleen
op GitHub worden gecontroleerd en zijn soms alleen zichtbaar voor beheerders. Wijzig
instellingen pas na beoordeling van de gevolgen.

## Vind de juiste plek

| Onderwerp | Waar controleren | Aandachtspunt |
| --- | --- | --- |
| Beschrijving, website, topics, issues, wiki en discussions | Settings → General | Projectdocumentatie staat in `docs/`. Een wiki is een aparte onderhoudstaak; de instelling kan aan of uit staan. |
| Social preview | Settings → General → Social preview | `docs/social-preview.png` is een gegenereerde kaart, geen browserscreenshot. |
| Branchregels en uitzonderingen | Settings → Rules → Rulesets; ook klassieke branch protection controleren | Bekijk doelbranch, actieve regels, verplichte checks en bypass-actoren. Namen of aanwezigheid van rulesets bewijzen hun inhoud niet. |
| Beveiligingsmeldingen en Dependabot | Settings → Security | `SECURITY.md` beschrijft de meldroute; `.github/dependabot.yml` configureert updates, maar bevestigt geen accountinstellingen. |
| Actions en workflowrechten | Settings → Actions → General | Beperk rechten; de refresh-workflow heeft rechten nodig om een PR voor afgeleide bestanden voor te stellen. |
| Verbruik en kosten | Account/organisatie → Billing; [GitHub-documentatie](https://docs.github.com/en/billing/concepts/product-billing/github-actions) | Een historische optelsom van jobminuten is geen factuur. Kosten hangen af van runner, opslag, repository en actuele voorwaarden. |

## Controles op pull requests

De workflowbestanden zijn de bron voor triggers en checknamen. Als je checks verplicht
maakt, kies controles die op **elke** relevante PR verschijnen en beoordeel expliciet
hoe overgeslagen of ontbrekende checks zich gedragen. Filters op paden, schedules en
voorwaarden kunnen een vereiste check anders laten ontbreken.

De vaste checks `build · a11y · budget · copy · verify · security · content · smoke`
en `images match the content` zijn bedoeld als algemene PR-controles. Controleer
of ze nog steeds op alle relevante PR's draaien vóór je ze verplicht stelt. Workflows
zoals `actionlint`, `zizmor`, `links` en `lighthouse` hebben beperktere triggers.
Controleer ook de bypasslijst: een ruleset geeft geen absolute garantie tegen alle
wijzigingen en rechten van beheerders kunnen veranderen.

## Beveiliging en releases

- Verwijzingen naar externe Actions zijn op een volledige commit-SHA vastgezet.
  Dat beperkt het risico van verplaatste tags, maar maakt de code of transitieve
  afhankelijkheden niet automatisch veilig.
- De workflows gebruiken geen `pull_request_target`. Die trigger kan veilig worden
  ingezet voor beperkte taken, maar onbetrouwbare PR-code uitvoeren in een
  geprivilegieerde context is gevaarlijk.
- De Docker-workflow schrijft zijn buildcache niet vanuit een pull request. Houd
  vertrouwde releasecaches gescheiden van onbetrouwbare invoer.
- Controleer vóór een release de actuele tagregels, release-instellingen en
  [GitHub-documentatie](https://docs.github.com/en/repositories/releasing-projects-on-github).
  Een versie-tag kan volgens `docker.yml` publicatie en attestatie starten; controleer
  de daadwerkelijke run en gepubliceerde artefacten afzonderlijk.
- Medische teksten worden niet autonoom aangepast of goedgekeurd door de
  onderhoudsautomatisering. Een mens beoordeelt inhoudelijke wijzigingen.

De leesbare projectafwegingen staan op `/over/github` en in `src/content/github.ts`.
