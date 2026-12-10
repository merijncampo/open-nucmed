# OpenNucMed in Docker — ook op je eigen NAS

Deze site is **volledig statisch**: 48 voorgerenderde HTML-pagina's, een paar
hashed JS/CSS-bestanden, fonts en afbeeldingen. Er is geen database, geen
server-side code, geen cookie, geen externe API en geen account. Dat maakt hem
ideaal voor een NAS: één klein image, geen data om te back-uppen, en hij blijft
werken als je internet er even uit ligt.

Er zijn twee manieren om hem te draaien:

| Manier | Wanneer | Wat je nodig hebt |
| --- | --- | --- |
| **A. Image bouwen** (aanbevolen voor Ugreen) | Je wilt niets van een registry afhankelijk maken | Docker op de NAS, dit project op de NAS |
| **B. Kant-en-klaar image** | Je wilt alleen een compose-bestand plakken | Docker + internet (GitHub Container Registry) |

---

## A. Op een Ugreen NAS (UGOS Pro, Docker → Project)

UGOS Pro heeft een **Project**-functie waarmee je een `docker-compose.yml` plakt en
op *Deploy* drukt — geen SSH nodig. (Docker werkt op de DXP-modellen en de
DH4300 Plus; de DH2300 ondersteunt het niet officieel.)

1. **App Center → Docker** installeren en openen (het heet in de UI ook wel
   *Container Manager*).
2. Zet dit project in een gedeelde map, bijvoorbeeld
   `/volume1/docker/open-nucmed` — via **File Station** een map aanmaken en de
   repo uitpakken, of vanaf je laptop:
   `scp -r open-nucmed/ admin@nas:/volume1/docker/`.
   > Alleen een git-clone kan ook, maar dan moet je op de NAS `git` hebben en
   > `npm` om te bouwen. Het image bouwt zichzelf, dus dat is niet nodig: de
   > Dockerfile doet `npm ci` + de volledige kwaliteitspoort in de builder-stage.
3. **Docker → Project → Create** → naam `open-nucmed` → projectpad
   `/volume1/docker/open-nucmed` → plak de inhoud van `docker-compose.yml` uit
   deze repo → **Deploy**.
   De eerste build duurt een paar minuten (dependencies + 48 pagina's
   prerenderen + de poorten); daarna is een rebuild seconden dankzij de cache.
4. Open `http://<nas-ip>:8080`. Klaar.
5. Wil je een eigen poort? Zet `OPEN_NUCMED_PORT=8090` in een `.env` naast het
   compose-bestand (zie `.env.example`), of pas de linkerkant van `ports:` aan.
   > UGOS Pro gebruikt zelf 9999 en 9443. Nginx Proxy Manager wil 80/443/81.
   > Kies dus iets anders dan die poorten.

### Je eigen domein in de canonical URLs

De build schrijft absolute URL's: canonical links, `og:url`, `og:image`, de
sitemap, `robots.txt` en de JSON-LD. Standaard is dat `https://open-nucmed.org`.
Draai je de site op je eigen hostname, zet dan `SITE_URL` — anders claimt jouw
kopie de canonical URL van iemand anders, en dat is precies het signaal waarmee
Google je pagina's uit de index houdt.

```yaml
# docker-compose.yml
services:
  web:
    build:
      args:
        SITE_URL: https://nucmed.ziekenhuis.nl
```

Of, zonder het bestand aan te passen:

```bash
SITE_URL=https://nucmed.ziekenhuis.nl docker compose up -d --build
```

Daarna bevat élke pagina jouw origin:

```
<link rel="canonical" href="https://nucmed.ziekenhuis.nl/status">
<meta property="og:image" content="https://nucmed.ziekenhuis.nl/og-image.png">
<loc>https://nucmed.ziekenhuis.nl/onderzoeken/botscan</loc>
```

De waarde moet een **origin** zijn: `https://host` of `https://host:8080`, zonder
pad en zonder slash aan het eind. Een pad erin gooit elke URL die eraan wordt
geplakt stilletjes om zeep, dus de build weigert het met een duidelijke fout.
Laat je `SITE_URL` leeg, dan verandert er niets en blijft het de publieke site.

> Dit is geen belofte: de `docker`-workflow bouwt het image een tweede keer met
> `SITE_URL=https://nucmed.example.nl` en controleert met `grep` dat de canonical,
> `og:image`, de sitemap en `robots.txt` allemaal dat domein gebruiken en dat
> `open-nucmed.org` nergens meer opduikt.

### HTTPS en een eigen domeinnaam

De container spreekt **alleen HTTP op 8080** en gaat ervan uit dat TLS ervoor
wordt afgehandeld. Twee routes:

- **Nginx Proxy Manager** (aanbevolen, ook als Docker-app op de NAS): proxy host
  → forward naar `http://<nas-ip>:8080` (of `http://open-nucmed:8080` als je de
  netwerk-regel onderaan `docker-compose.yml` aanzet), SSL → *Request a new
  certificate*, *Force SSL* aan. NPM zet HSTS al; de container zet het ook, dus
  je krijgt geen dubbele waarde maar wel de strengste.
- **Alleen intern** (VPN/Tailscale): dan hoef je niets te forwarden en is
  `http://<nas-ip>:8080` binnen je netwerk genoeg. Dit is de veiligste opzet:
  geen enkele poort open naar buiten.

### Wat het image bewust niet heeft

| Niet aanwezig | Waarom |
| --- | --- |
| Poorten 80/443 | TLS hoort bij de proxy ervoor, niet bij de app |
| Een database of volume | Er is niets om te bewaren; de container is `read_only` |
| Een shell-tools-set | Runtime is `nginx-unprivileged`; alleen `wget` voor de healthcheck |
| Node.js | De builder-stage heeft Node, het runtime-image niet |
| Analytics of externe requests | De CSP staat alleen `'self'` toe |

---

## B. Kant-en-klaar image van GHCR

Bij een versie-tag (`v2.0.0`) publiceert de `docker`-workflow een multi-arch
image (amd64 + arm64) met SBOM en provenance:

```yaml
services:
  web:
    image: ghcr.io/merijncampo/open-nucmed:latest   # of :2.0.0, of een sha
    container_name: open-nucmed
    restart: unless-stopped
    ports: ['8080:8080']
    read_only: true
    tmpfs: [/tmp, /var/cache/nginx, /var/run]
    cap_drop: [ALL]
    security_opt: ['no-new-privileges:true']
```

`docker compose pull && docker compose up -d` om te updaten. Het image is
publiek; een login is niet nodig.

> **Architectuur.** DXP-modellen zijn x86-64 (amd64), de DH4300 Plus is ARM64.
> Het image is multi-arch, dus Docker kiest automatisch de juiste. Controleer bij
> twijfel met `uname -m` op de NAS (`x86_64` of `aarch64`).
>
> **Beide architecturen draaien de volledige poort.** Elke leg van de
> `docker`-workflow bouwt op een runner van zijn eigen architectuur:
> `ubuntu-latest` voor amd64, `ubuntu-24.04-arm` voor arm64. GitHub host die
> ARM-runners gratis voor publieke repo's, dus er is geen reden om te emuleren.
> Dat is niet voor de symmetrie: de NAS waar dit image voor bedoeld is, is de
> ARM-variant.
>
> Tot voor kort ging arm64 via QEMU op een x86-runner, en dat was de duurste
> fout in deze workflow. Het is ruwweg vijftien keer trager, dus de job liep
> tegen zijn tijdslimiet aan terwijl hij nog de toolchain testte — en toen kreeg
> hij een schakelaar (`GATE=none`) om die controle over te slaan. Een build die
> de tests overslaat ziet er in het log hetzelfde uit als een groene build. Met
> een native runner is die schakelaar weg en draaien de tests, de a11y-check,
> het budget, de contentcheck en de smoke-test op beide architecturen.

---

## C. Wat al is aangetoond, en wat niet

Eerlijk over de grenzen: dit is **niet** op een fysieke NAS getest. Wat wél is
gebeurd, in GitHub Actions op de commits van deze repo:

| Gecontroleerd | Resultaat |
| --- | --- |
| Image bouwt voor `linux/amd64` (DXP) | ✅ de volledige poort (typecheck, tests, build, a11y, budget, copy, security, css, content, smoke) draait ín de builder |
| Image bouwt voor `linux/arm64` (DH4300 Plus) | ✅ op een native ARM-runner, met dezelfde volledige poort — niet geëmuleerd, zie hierboven |
| Container start en beantwoordt requests | ✅ job *run the image* |
| Routing, statuscodes, headers, UID 101 | ✅ per assertie een annotation; nu allemaal groen |
| `SITE_URL` bereikt canonical, `og:image`, sitemap en `robots.txt` | ✅ tweede build in dezelfde job, gecontroleerd met `grep` |
| Een self-hosted build laat de repo ongemoeid | ✅ `public/sitemap.xml`, `robots.txt` en `updates.xml` worden alleen herschreven bij de publieke origin; een andere origin schrijft alleen `dist/client`. Anders zette de CI-testorigin een diff in een gecommit bestand |

Wat dat **niet** dekt: UGOS Pro's eigen Project-UI, jouw netwerk, je reverse
proxy en je certificaten. Die stappen hieronder zijn de documentatie van UGREEN
zelf, geen gemeten resultaat.

De `docker`-workflow bouwt het image op **beide architecturen**, start het, en
controleert daarna met `curl` dat:

- `/`, `/academie/hotlab`, `/academie/hotlab/`, `/onderzoeken/botscan` → **200**
- `/bestaatniet` → **404** (geen 200-met-SPA-shell, wat een stock nginx doet)
- `/sitemap.xml` en `/robots.txt` → **200**
- elke securityheader aanwezig is, **ook op de 404**
- `/assets/*` `immutable` cachet en HTML `must-revalidate`
- de container als **UID 101** draait, niet als root

Dezelfde eigenschappen worden lokaal bewaakt door `npm run check:security` (dat
de nginx-config met `public/_headers` vergelijkt en faalt zodra een header
verdwijnt) en door `tests/deploy.test.ts` (33 tests over routing, headers,
`npm ci`, UID 101 en de read-only compose-instellingen).

> Waarom dit zo streng is: de eerste versie van deze config gaf voor
> `/academie/hotlab` een **301** naar de slash-vorm, terwijl elke static host er
> **200** geeft. Dat is precies het soort verschil dat je nooit met de hand
> ontdekt en dat wél je deel-links en je SEO raakt. De smoke-job ving het, en de
> config resolveert nu `$uri/index.html` direct.

### Zelf proberen zonder NAS

```bash
docker compose up -d --build
curl -sI http://localhost:8080/ | grep -i content-security-policy
curl -s -o /dev/null -w '%{http_code}\n' http://localhost:8080/bestaatniet   # 404
docker compose down
```

---

## D. Back-up en onderhoud

- **Back-up:** niet nodig voor de site zelf (het image is reproduceerbaar uit
  deze repo). Bewaar wel je `.env` en je proxy-configuratie.
- **Updaten:** `git pull && docker compose up -d --build`, of bij GHCR
  `docker compose pull && docker compose up -d`.
- **Logs:** `docker compose logs -f web` (begrensd op 3 × 10 MB).
- **Schijfruimte:** het runtime-image is enkele tientallen MB's; de builder-stage
  staat niet in het uiteindelijke image.
- **Offline:** de site doet nul externe requests, dus hij werkt ook zonder
  internet — handig in een onderwijsruimte of een klinische setting met een
  geïsoleerd netwerk. Dat is precies waarom er geen CDN, geen analytics en geen
  fonts van derden in zitten.
