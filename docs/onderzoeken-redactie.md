# Redactionele opvolging: onderzoekspagina’s

Alle 35 bestaande onderzoekspagina’s tonen de aanwezige voorbereiding, het verloop en de nazorg zonder verborgen tabbladen. Dit is een presentatieverbetering, geen medische inhoudelijke herbeoordeling en geen bewijs van B1-niveau. Een specifieke bron, beoordelaar en beoordelingsdatum zijn niet per onderzoek op de site vastgelegd. De onderstaande lijst is een werkvoorraad, niet een verklaring dat eerdere beoordeling wel of niet heeft plaatsgevonden.

## Per onderzoek vóór inhoudelijke uitbreiding

- Controleer de huidige uitleg, voorbereiding, wachttijden, activiteit en dosis met actuele, specifieke en toegankelijke publicaties en lokale protocollen; noteer document, versie, datum en relevante passage.
- Laat een bevoegde deskundige de teksten en veiligheidsinstructies beoordelen; noteer naam, rol en datum alleen na daadwerkelijke beoordeling.
- Laat patiënten en naasten de uitleg en taken toetsen; leg feedback en verbeteringen vast.
- Vermeld bij patiëntinformatie dat instructies van de eigen afdeling voorgaan. Maak onderscheid tussen algemene informatie, lokale variatie en professioneel onderwijs.
- Publiceer geen verzonnen referenties, beoordelaars, data of patiëntgegevens. Automatische tests controleren geen medische juistheid.

## Status vastleggen in de code

Per onderzoek kan in `src/content/procedures.ts` een optioneel `editorial`-object worden ingevuld, met `sources` (titel, versie en HTTPS-link) en, na echte beoordeling, `review` (naam, rol en ISO-datum). Laat gegevens ontbreken als ze niet aantoonbaar zijn. Een review vereist ten minste één specifieke bron. `npm run check:content` controleert de vorm, niet de medische juistheid of of een beoordeling daadwerkelijk heeft plaatsgevonden. Werk onderstaande lijst bij als een status verandert. De site toont ontbrekende gegevens expliciet; dat bewijst niet dat er nooit een beoordeling is geweest.

De sitebrede beoordelingsdatum staat bewust op `null`; de onderhoudstaak meldt die status in plaats van een recente controle te suggereren. Alleen een gedocumenteerde, daadwerkelijke sitebrede beoordeling kan die waarde vervangen.

## Te specificeren per pagina

| Onderzoek | Specifieke bron en beoordeling op pagina |
| --- | --- |
| [Botscan](/onderzoeken/botscan) | Nog niet vastgelegd |
| [PSMA PET/CT](/onderzoeken/psma-pet-ct) | Nog niet vastgelegd |
| [FDG PET/CT](/onderzoeken/fdg-pet-ct) | Nog niet vastgelegd |
| [Myocardperfusie](/onderzoeken/myocardperfusie) | Nog niet vastgelegd |
| [Ventilatie-perfusiescan](/onderzoeken/longembolie-vq) | Nog niet vastgelegd |
| [Schildklieropname](/onderzoeken/schildklier-opname) | Nog niet vastgelegd |
| [Radioactief jodium (131I)](/onderzoeken/schildklier-ablatie) | Nog niet vastgelegd |
| [Nierfunctiescan](/onderzoeken/nierfunctie) | Nog niet vastgelegd |
| [Hersenperfusie-SPECT](/onderzoeken/hersenperfusie) | Nog niet vastgelegd |
| [DAT-scan](/onderzoeken/datscan) | Nog niet vastgelegd |
| [Schildwachtklier](/onderzoeken/sentinel-node) | Nog niet vastgelegd |
| [Lever-miltscan](/onderzoeken/lever-milt-scan) | Nog niet vastgelegd |
| [Parathyreoïdscan](/onderzoeken/parathyreoid) | Nog niet vastgelegd |
| [Maagontledigingsscan](/onderzoeken/maagontlediging) | Nog niet vastgelegd |
| [Lymfoscintigrafie](/onderzoeken/lymfoscintigrafie) | Nog niet vastgelegd |
| [Tumor onbekend, primaire lokalisatie](/onderzoeken/tumor-onbekend) | Nog niet vastgelegd |
| [Botmassa en fractuurrisico](/onderzoeken/botmassa) | Nog niet vastgelegd |
| [Galblaasscan (HIDA)](/onderzoeken/galblaas) | Nog niet vastgelegd |
| [FAPI PET/CT](/onderzoeken/fapi-pet-ct) | Nog niet vastgelegd |
| [FES PET/CT](/onderzoeken/fes-pet-ct) | Nog niet vastgelegd |
| [123I-MIBG-scintigrafie](/onderzoeken/mibg-scintigrafie) | Nog niet vastgelegd |
| [18F-fluorocholine PET/CT](/onderzoeken/fluorocholine-pet-ct) | Nog niet vastgelegd |
| [18F-DOPA PET/CT](/onderzoeken/dopa-pet-ct) | Nog niet vastgelegd |
| [Amyloïd PET](/onderzoeken/amyloid-pet) | Nog niet vastgelegd |
| [18F-FET PET](/onderzoeken/fet-pet) | Nog niet vastgelegd |
| [18F-FDG PET hersenen](/onderzoeken/fdg-pet-hersenen) | Nog niet vastgelegd |
| [Hersenperfusie-SPECT](/onderzoeken/hersenperfusie-spect) | Nog niet vastgelegd |
| [Driefasen-skeletscintigrafie](/onderzoeken/driefasen-botscan) | Nog niet vastgelegd |
| [18F-NaF PET/CT](/onderzoeken/naf-pet-ct) | Nog niet vastgelegd |
| [DMSA-nierscintigrafie](/onderzoeken/dmsa-scan) | Nog niet vastgelegd |
| [GFR-bepaling](/onderzoeken/gfr-bepaling) | Nog niet vastgelegd |
| [SeHCAT-onderzoek](/onderzoeken/sehcat) | Nog niet vastgelegd |
| [Darmbloedingsonderzoek](/onderzoeken/darmbloeding) | Nog niet vastgelegd |
| [Schildklier-uptakemeting](/onderzoeken/schildklier-uptake) | Nog niet vastgelegd |
| [Bijschildklier-SPECT/CT](/onderzoeken/bijschildklier-spect-ct) | Nog niet vastgelegd |
