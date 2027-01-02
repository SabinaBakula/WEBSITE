# TechDocs — klasična angleška stran, AEO in GitHub Pages

To je vaša obstoječa angleška stran za tehnično dokumentacijo z znamko **TechDocs** in sloganom **Made by Humans for Humans**. Ohranjen je njen izvirni topel uredniški videz, tehnične storitve, osebni video Sabine Bakula, kontakt ter razdelka AI & Processes in Company Policies & Cybersecurity. To ni nova stran VIDNO. Stripovska različica Comics ni vključena.

## Vsebina paketa

`site/` vsebuje že zgrajeno statično stran. `editable-source/` vsebuje izvorni React/TypeScript/Vite projekt, zaklenjene odvisnosti in skrito mapo `.github/` za samodejno objavo. Strani so začetna stran, `company-policies/`, `thank-you/` in `404.html`. Slike, pisave in izvirni video so lokalni.

## Priporočena objava na GitHub Pages

1. Ustvarite repozitorij z vejo **main**.
2. Razširite ZIP in v **koren repozitorija** prenesite vso vsebino mape `editable-source/`, tudi skrito mapo `.github/`. V korenu mora biti `package.json`; ne naložite samo ZIP-datoteke ali nadrejene mape.
3. Odprite **Settings → Pages → Build and deployment → Source → GitHub Actions**.
4. V **Actions** zaženite »Objavi TechDocs na GitHub Pages« z **Run workflow** ali potisnite spremembo v `main`.
5. Po uspešni gradnji in objavi odprite naslov, naveden v **Settings → Pages**.

GitHubov spletni nalagalnik lahko izpusti skrite datoteke. Preverite, da v repozitoriju obstaja `.github/workflows/pages.yml`; po potrebi jo ustvarite z **Add file → Create new file** na tej poti ali vse datoteke prenesite z Gitom. Ne izberite hkrati objave iz veje in GitHub Actions.

Workflow uporablja dejanski javni URL, ki ga vrne GitHub Pages, in sam poskrbi za korenski naslov, projektno podpot ali pravilno nastavljeno lastno domeno. Ob gradnji se ustvarijo canonical, Open Graph/Twitter URL-ji, sitemap, pravilne povezave in `.nojekyll`. Naslova vašega računa ali domene ne ugibamo.

## Statična mapa `site/`

Priložena statika je brez določene produkcijske domene, z relativnimi sredstvi in povezavami. Lahko jo pregledate lokalno ali neposredno objavite kot začetni posnetek. Za končno objavo s pravilnimi canonical in sitemap URL-ji uporabite priporočeni workflow ali ponovno zgradite s svojim pravim naslovom. Zlasti 404 na globoko ugnezdenih naslovih naj uporablja produkcijsko gradnjo z nastavljenim javnim URL-jem.

Za objavo iz veje kopirajte **vsebino** `site/` v koren izbrane veje ali v mapo `docs/`. Nato v Pages izberite **Deploy from a branch**, pravilno vejo in **/(root)** oziroma **/docs**. GitHub Pages ne omogoča izbire poljubne mape `/site`. Ohranite skrito `.nojekyll`.

## Lokalna gradnja in urejanje

Potrebujete Node.js 22.12 ali novejši in pnpm 10.18.0. Iz mape `editable-source/`:

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm check
pnpm build
node scripts/verify-pages.mjs
```

Izvoz je `dist/site/`. Za produkcijsko gradnjo nastavite dejanski javni URL, tudi projektno podpot, če obstaja:

```sh
SITE_URL=https://VAS-RACUN.github.io/VAS-REPOZITORIJ/ pnpm build
SITE_URL=https://VAS-RACUN.github.io/VAS-REPOZITORIJ/ node scripts/verify-pages.mjs
```

Vrednosti z velikimi črkami zamenjajte s svojimi. V PowerShell uporabite `$env:SITE_URL = 'VAŠ_PRAVI_HTTPS_URL'`, nato `pnpm build`. Brez URL-ja gradnja ostane domensko nevtralna; ne ustvari izmišljenega canonical ali sitemap.

Podatki, storitve in FAQ so v `client/src/data/site.ts`, začetna stran v `client/src/pages/Home.tsx`, pravilniki v `client/src/pages/CompanyPolicies.tsx`, metapodatki v `seo.config.json`. Ohranite skladnost vidnega FAQ z JSON-LD; ta se zdaj samodejno izpelje iz istih podatkov. Videz je v obstoječih CSS-datotekah. Video je v `client/public/media/`.

## Kaj je dodano za AEO

Ohranjen je predizris vsega javnega besedila v začetni HTML. Dodana sta neposredna odgovora o pomenu tehnične dokumentacije in strukturiranju dokumentacije za iskanje/AI-odgovore, poleg štirih izvirnih projektnih vprašanj. FAQPage JSON-LD se izpelje iz istih šestih odgovorov, dodan je zapis WebSite. Obstoječi podatki Organization, Person in Service ostanejo vezani na resnično vsebino strani.

To ne spremeni strani v SEO/AEO-agencijo in ne zagotavlja indeksiranja, uvrstitve, AI-citiranja ali razširjenih rezultatov FAQ. Po objavi preverite dostopnost in indeksiranje v Google Search Console. Pri projektni strani `robots.txt` na podpoti ne določa pravil za celotni gostiteljski račun.

## Kontaktni obrazec

Obrazec uporablja **Web3Forms** in javni, izključno pošiljanju namenjeni Access Key, ki ga je posredovala uporabnica. JSON se pošlje iz brskalnika brez preusmeritve ali lastnega strežnika, zato je rešitev primerna tudi za GitHub Pages. Javni poslovni kontakt in e-poštni osnutek uporabljata `info@tech-docs-pro.com`. Dejanskega prejemnika določa **Recipient Emails** v nastavitvah obstoječega obrazca Web3Forms, kjer je uporabnica izbrala poslovni naslov; ključ ostaja isti. Sprememba prikazanega naslova v kodi sama ne preusmeri dostave. Pravilen prejem se potrdi z dejanskim testom v poslovnem nabiralniku. Uspeh na strani pomeni pritrdilni odgovor ponudnika, ne dokaza dostave v inbox.

Ohranjeni so validacija, soglasje, honeypot in e-poštni fallback. Napaka ali 25-sekundna časovna omejitev ohrani vnose; samodejnih ponovitev ni. »Prepare email fallback« pripravi osnutek, ki ga obiskovalec sam pošlje. Povratna stran `thank-you/` ostane združljiva s starimi povezavami, ne uporablja pa se kot lažna potrditev. Funkcionalne teste brez resničnega pošiljanja zaženete z `node scripts/verify-contact.mjs`; po gradnji dodajte `--built`.

Web3Forms privzeto hrani oddaje tri leta. Lastnica lahko v nastavitvah obrazca zmanjša obdobje (po trenutni dokumentaciji do sedem dni); do dejanske spremembe obvestilo o zasebnosti navaja privzeto obdobje. Ponudnik lahko obdeluje tudi tehnične metapodatke in podatke zunaj EU. Preverite [Web3Forms Privacy Policy](https://web3forms.com/privacy), [DPA](https://web3forms.com/dpa) in svojo poslovno politiko zasebnosti. Javni ključ ni zasebni ključ za dostop do računa ali zgodovine oddaj.

## Preverjanje po objavi

Odprite začetno stran in pravilnike neposredno iz njihovega URL-ja. Preverite mobilno navigacijo, video, FAQ, kontaktni osnutek in neobstoječo pot, ki mora vrniti 404. Na produkcijskem naslovu preverite canonical, `sitemap.xml` in sliko za deljenje. Paket je pripravljen, vendar v vaš GitHub še ni objavljen.

Uradna navodila: [GitHub Pages workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) in [Google Search: AI features](https://developers.google.com/search/docs/appearance/ai-features).
