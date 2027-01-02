# TechDocs: arhitektura nadgradnje

## Obstoječi projekt

React 19, TypeScript in Vite z lastnim statičnim predizrisom ReactDOMServer. Osnovne strani: /, /company-policies, /thank-you in dejanska 404.html. GitHub Actions zgradi dist/site, nastavi SITE_URL in objavi GitHub Pages. Ohranimo zaklenjene odvisnosti in vse obstoječe povezave. Ne dodajamo strežnika, prijave ali podatkovne baze.

## Zasnova

Ohranimo potrjen topel uredniški videz strani: DM Sans in Instrument Serif, kremno ozadje #fbf8f3, temno rjavo besedilo #362c25 ter terakotne poudarke #bd5035. Razdelek podcastov uporabi isto page-width, eyebrow, velike serifne naslove in fine ločilne črte. Naslovnice so kadri uporabničinih posnetkov, ne generične slike ali nova grafika. Premiki ostanejo zadržani in se izklopijo za reduced-motion. Besedilo ostaja jedrnato in angleško kot izvirna stran.

## Dodani deli

IntroductionVideo v client/src/components/BusinessSections.tsx ohrani video, naslov Meet Sabina in postavitev #meet-sabina. Predhodni odstavek iz CV-ja nadomesti uporabničino nespremenjeno besedilo Bridging Technology, Languages and Human Understanding: krepki naslov in pet vsebinskih odstavkov, vključno s krepkim poudarkom Technology, Languages and Multimedia. Uporabi obstoječe sloge odstavkov; brez novih slogov ali gradnikov. Besedilo je predizrisano v HTML; izvirni CV ne postane javno spletno sredstvo. Ne spreminjamo videa ali preostalih poslovnih razdelkov.

client/src/data/podcast-episodes.ts je enoten vir petih naslovov, identifikatorjev, kratkih nevtralnih opisov tem, trajanj in poti do lokalnih medijev. client/src/components/PodcastEpisodes.tsx in podcasts.css dodata neodvisen razdelek #podcast-episodes na začetno stran. Naslovnice se nalagajo leno, video elementi se ustvarijo šele po kliku, imajo native controls, playsInline in preload=none. Preklop na drugo epizodo odstrani prejšnji video. Napaka pri mediju pokaže povezavo do datoteke in jasno povratno informacijo.

Uvod podcastov v prvi osebi predstavi Sabinine intervjuje z izkušenim kibernetskim analitikom Jakobom Premrnom. Pod njim sta običajni zunanji povezavi Jakob on LinkedIn in Premrn Security z varnim target/rel in opisnima dostopnima nazivoma. Osebni profil je preverjen z javnim LinkedIn profilom (jakob-premrn-594842121), povezava s Sabino pa potrjena tudi v članku na premrn-security.com o supply-chain podcastu. Vsebina in povezavi sta vključeni v statični predizris; brez novih gradnikov, slik ali sledilnikov.

MP4 so optimizirane spletne kopije z enako dolžino in kopiranim izvirnim zvočnim tokom; originali v /home/ubuntu/upload ostanejo nespremenjeni. Lokalni mediji so v client/public/media/podcasts in naslovnice v isti mapi. Vse poti uporabljajo obstoječi sitePath; statični predizris jih pretvori za GitHub Pages podpot WEBSITE. Podatki vključijo video javne poti v HTML kot povezave, da preverjevalnik potrdi sredstva. Ciljne teste dodamo v scripts/verify-podcasts.mjs.

## Kontaktni obrazec Web3Forms

client/src/lib/contact.ts vsebuje javno konfiguracijo Web3Forms, obstoječo čisto validacijo in e-poštni osnutek ter funkcijo submitContactInquiry. Ta pripravi dovoljena polja, doda javni access_key, subject, from_name, replyto, consent in botcheck=false ter pošlje JSON na https://api.web3forms.com/submit. Sprejme le HTTP uspeh z success=true. Zavrnitve in nejasno stanje dostave se razlikujejo; časovna omejitev je 25 sekund, brez samodejnih ponovitev. Testi lahko zamenjajo fetch in skrajšajo časovno omejitev, brez resničnih e-poštnih oddaj.

ContactDialog.tsx ostane v obstoječem slogu in pošlje v brskalniku brez preusmeritve na ponudnika. Ob uspehu pokaže dostopen potrditveni prikaz; ob napaki ohrani vsa polja in možnost ročnega osnutka. Aktivna zahteva prepreči dvojni klik in naključno zaprtje; komponenta prekine zahtevo ob odstranitvi. Obvestilo o soglasju in zasebnosti v Home.tsx ter ohranjena statična stran ThankYou.tsx govorijo o Web3Forms, ne starem ponudniku. Spletna stran ne shranjuje vnosov v lokalno shrambo ali lastno podatkovno bazo.

Javni kontakt je info@tech-docs-pro.com: CONTACT_RECIPIENT, site.email in kontaktna metapodatka Organization/Person morajo biti usklajeni. Poslovna pošta ostane pri Google Workspace. Prejemnika API oddaj določa Recipient Emails v nastavitvah istega Web3Forms obrazca; uporabnica ga spreminja v svojem računu, javni Access Key ostaja isti. Prikazni naslov ali replyto ne preusmerita oddaje. Zgodovinski dokaz prvega testa ostane nespremenjen; prejem v poslovni nabiralnik se potrdi ločeno.

Javni ključ uporabnice je namenjen odjemalskemu obrazcu, ne dostopu do zgodovine ali računa. Ne dodajamo strežnika ali zasebnih skrivnosti. Funkcionalne in regresijske teste dodamo v scripts/verify-contact.mjs. Vse povezane spremembe se prenesejo v pripravljeno kopijo za GitHub, brez spreminjanja različnih poti podcastov.

## Meja med delovno kopijo in objavo

/home/ubuntu/techdocs-existing je navadna kopija izvornega GitHub repozitorija. /home/ubuntu/dokuteka je že inicializiran vezani Manus delovni prostor; vanj prenesemo izvorni projekt za predogled, ohranimo njegovo .git in gostiteljske datoteke. Uporabnica je omogočila GitHub povezavo in dostop do SabinaBakula/WEBSITE je potrjen. Javni push v isti repozitorij je ločen od Manus checkpointa; uporabnica je 2. januarja 2027 ob 15:11 izrecno potrdila objavo pripravljene nadgradnje. Pred pushom se prebere origin/main in ohranijo oddaljene spremembe; obstoječi GitHub workflow uporabi nastavljen Pages base_url, tudi za www.tech-docs-pro.com.

## Končna razmejitev medijev

V vezanem Manus predogledu so vse MP4 trajno naložene v spletno shrambo in podatki uporabljajo vrnjene /manus-storage/public/ poti. Naslovnice ostajajo lokalne. Kopija za GitHub /home/ubuntu/techdocs-existing ohrani samostojne lokalne MP4 v client/public/media/podcasts ter izvirne lokalne poti; ne potrebuje Manus infrastrukture. Mediji so tam vsi pod GitHub omejitvijo 100 MiB na datoteko. GitHub izvorna koda še ni posodobljena; objava je ločena od omogočitve dostopa.

## Priporočila strank

Nadgradnja uporablja obstoječi client/src/data/client-references.ts kot enoten vir šestih priporočil in obstoječi ReferencesSection.tsx za prikaz na #references. Podatki zajemajo ime podjetja, zgodovinsko oznako podjetja po potrebi, zvest kratek citat, avtorja, njegovo vlogo v času priporočila, kontekst storitve in uradno povezavo podjetja. Citati iz priloženih slik se ne izmišljajo; izvirni angleški izseki se ohranijo. Notranje provenance opombe v testimonial-review dokumentirajo izvor in izbrano besedilo, ne da bi javno objavili kontaktne podatke, podpise ali izvirne slike.

Kartice ohranijo barve, robove, serifne naslove in odziven slog obstoječega razdelka. Citat je označen z blockquote, ime in vloga pa s figcaption/cite semantiko brez označevanja podjetja kot avtorja izjave. Link jasno pove Visit company website in se odpre varno v novem zavihku. Pri Kontronu in Aviat Networks ločimo zgodovinsko delovno razmerje od sedanjega podjetja. Vloge niso predstavljene kot aktualne funkcije. Theo1 je napačni obrazec; naknadno priložena NATO.jpg je vir šestega osebnega priporočila Theodorosa Galiandrasa, jasno ločenega od uradne potrditve NSPA/NATO.

Glavna navigacija dobi povezavo References; v nogi se obstoječa pogojna povezava aktivira s šestimi zapisi. Pri tablet širini ostaja mobilna navigacija, da dodatna povezava ne povzroči prelivanja. Skript verify-references.mjs preveri dejanski predizris strani in vse vsebinske omejitve; verify-podcasts.mjs ne sme več zahtevati praznega razdelka priporočil. Spremembe se prenesejo tudi v /home/ubuntu/techdocs-existing, ne da bi prepisali različne poti MP4 medijev v Manus predogledu in GitHub kopiji.

Podatkovni model priporočila se razširi z linkedinUrl za potrjeni profil avtorja. Kartica ločeno prikaže Visit company website in LinkedIn profile; pri drugi je avtor naveden v dostopnem nazivu. Povezave ostanejo normalne zunanje povezave brez vdelanih sledilnih gradnikov. Ciljni test preveri vse profile, izvorne citate, zgodovinske oznake in varno target/rel obnašanje.
