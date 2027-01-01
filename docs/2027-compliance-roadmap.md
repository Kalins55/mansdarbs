# Mansdarbs 2027 — atbilstības audits un ieviešanas plāns

Audita datums: 2027-01-01  
Mērķa vide: Latvija, saimnieciskās darbības veicēji un mazie uzņēmumi.  
Pamatprincips: vēsturiskie gadi paliek nemainīgi; nodokļu noteikumi tiek izvēlēti pēc darījuma/taksācijas perioda, nevis pēc pašreizējā datuma.

## Oficiāli apstiprinātās 2027. gada izmaiņas

Avoti:
- Finanšu ministrija, “Izmaiņas nodokļu un finanšu jomā, sākot ar 2027. gadu” (23.12.2026.): https://www.fm.gov.lv/lv/izmainas-nodoklu-un-finansu-joma-sakot-ar-2027-gadu
- Ministru kabinets, “Kas jāzina par izmaiņām likumos un noteikumos 2027. gadā” (23.12.2026.): https://www.mk.gov.lv/lv/jaunums/kas-jazina-par-izmainam-likumos-un-noteikumos-2027-gada
- Saeima, jaunais iesācēju MUN režīms: https://www.saeima.lv/lv/aktualitates/36173-saeima-vienkarso-nodoklu-nomaksu-nelielas-saimnieciskas-darbibas-veicejiem/
- VID e-rēķinu grafiks: https://www.vid.gov.lv/lv/e-rekini
- FM strukturēto e-rēķinu skaidrojums: https://www.fm.gov.lv/lv/strukturets-elektroniskais-rekins

### No 2027-01-01
- IIN vispārējais neapliekamais minimums: 570 EUR mēnesī / 6,840 EUR gadā.
- Minimālā mēneša darba alga: 820 EUR.
- UVTN likmes palielinās; Mansdarbs to var rādīt tikai lietotājiem, kam ir attiecīgs uzņēmuma transportlīdzekļa lietojuma scenārijs.
- IIN likmju pamatstruktūra FM 2027. gada kopsavilkumā saglabāta: 25.5% līdz 105,300 EUR, 33% virs šīs robežas un papildu 3% ienākumu daļai virs 200,000 EUR. Pirms ieviešanas nodokļu dzinējā jāpārbauda pilns likuma teksts un apliekamā bāze.

### No 2027-04-01 — iesācēju mikrouzņēmumu nodoklis
- 10% no apgrozījuma, izmantojot saimnieciskās darbības ieņēmumu kontu.
- Gada apgrozījuma limits: 12,000 EUR.
- Preces/pakalpojumi tikai fiziskām personām.
- Nedrīkst nodarbināt darbiniekus.
- Nedrīkst vienlaikus veikt citu saimniecisko darbību.
- Nodokļa aprēķins un samaksa notiek caur saimnieciskās darbības ieņēmumu kontu; VID saņem bankas sniegto informāciju.
- Režīms jānodala no parastā MUN (25% no apgrozījuma). Nedrīkst automātiski aizstāt vai sajaukt abus režīmus.
- Pirms izvēles ieteikuma jāiegūst lietotāja apstiprinājums par katru atbilstības kritēriju un jāparāda ierobežojumi. Ja kritēriji nav zināmi, rezultāts ir “nav pietiekamu datu”, nevis ieteikums.

### E-rēķini — 2027. gada sagatavošanās, nevis vispārējs B2B obligātuma sākums
- G2G/B2G/G2B segmentā strukturēto e-rēķinu prasības un datu nodošana VID jau ir spēkā atbilstoši VID grafikam.
- Vispārēja B2B strukturēto e-rēķinu obligātā lietošana Latvijā paredzēta no 2028-01-01.
- 2027. gadā Mansdarbs jāpadara gatavs: strukturēta rēķina datu modelis, XML/Peppol BIS Billing 3.0 eksports, validācija, saņēmēja identifikācija, rēķina statusi un droša nosūtīšanas/VID nodošanas integrācijas robeža.
- PDF vai izdrukājams rēķins pats par sevi nav strukturēts e-rēķins. Nedrīkst lietot maldinošu “e-rēķins” marķējumu parastam PDF.

## Esošā repozitorija audita atradumi (2027-01-01)

- `index.html` jau satur daļēju 2027. gada atbalstu: 820 EUR VSAOI slieksni, 570 EUR mēneša / 6,840 EUR gada neapliekamo minimumu un 2026/2027 VSAOI gadu izvēli.
- VSAOI kalkulatora minimālā objekta teksts un aprēķins izmanto gada izvēli. Jāpārbauda, ka katrs ceturksnis tiek saglabāts atsevišķā gada atslēgā un vēsturiskie 2026. gada ieraksti netiek pārrēķināti.
- Nodokļu režīmu salīdzinātājs pašlaik modelē tikai parasto MUN ar 25% no apgrozījuma. Tajā nav iesācēju MUN 10% režīma, tā atbilstības jautājumu un 2027-04-01 sākuma datuma.
- Rēķinu modulis vēl jāauditē pret strukturētā e-rēķina datu prasībām. Pašreizējais PDF/drukas rēķins nav uzskatāms par Peppol/EN 16931 strukturētu e-rēķinu.
- `README.md` ir jāatjaunina: tas joprojām apraksta prototipu kā 2026. gada aprēķinu rīku un neatspoguļo 2027. gada režīmu.
- Repozitorijā ir `public/` vecāka kopija. Galvenais Cloudflare Pages avots ir saknes `index.html` un saknes skripti. Neveikt tikai `public/` izmaiņas un nepublicēt to kā pilnu vietnes atjauninājumu.
- Pirms jebkuras ražošanas publicēšanas jāizpilda visi `node --test tests/*.test.js` testi un pārlūka smoke testi.

## Ieviešanas secība

1. **Nodokļu noteikumu reģistrs ar spēkā stāšanās datumiem.** Centralizēt 2026/2027 parametrus un aizliegt izkaisītus cietos kodējumus. Katram noteikumam glabāt avotu, spēkā no/līdz, režīmu un pārbaudes datumu.
2. **IIN/VSAOI regresijas tests.** Pārbaudīt 2026/2027 robežgadījumus, tostarp 779.99/780/780.01 un 819.99/820/820.01, 549/550/570, gada minimumus un vecuma pensijas likmi. Precizēt, ka IIN neapliekamais minimums nav VSAOI slieksnis.
3. **Iesācēju MUN no 2027-04-01.** Atsevišķa izvēle un salīdzinājums ar 25% MUN un vispārējo režīmu; obligāti atbilstības jautājumi (apgrozījums, tikai B2C, darbinieki, cita saimnieciskā darbība, ieņēmumu konta izmantošana). Neizdarīt automātisku juridisku secinājumu, ja kritēriji nav apstiprināti.
4. **Rēķinu/e-rēķinu sagatavotība.** Saglabāt pašreizējo lasāmo PDF rēķinu, bet pievienot atsevišķu strukturēta e-rēķina eksporta slāni un validāciju; B2B vispārējo obligātumu atzīmēt no 2028-01-01, nevis 2027.
5. **Citas 2027. gada izmaiņas.** Pievienot tikai tām lietotāju grupām, kurām tās ir aktuālas (piem., UVTN, sezonas laukstrādnieku režīms, autoratlīdzību pagarinājums, īpašie IIN atbrīvojumi). Neapgrūtināt pamata pašnodarbinātā plūsmu ar neatbilstošiem moduļiem.
6. **Dokumentācija, valodas un publicēšana.** Atjaunināt LV/EN tekstus, README, testus un saknes avota failus; pēc tam pārbaudīt Pages izvietojumu un galvenās darbības telefonā/datorā.

## Drošības un produkta noteikumi

- Nekad nepārrakstīt iepriekšējo gadu aprēķinu parametrus ar jaunākajām likmēm.
- Ja noteikums ir tikai projekts vai nav apstiprināts, to rādīt kā plānotu, nevis spēkā esošu.
- Ja aprēķinam trūkst datu vai konkrētais izņēmums nav ieviests, nerādīt šķietami precīzu nodokļa summu.
- Lietotāja finanšu ieraksti paliek lokāli pārlūkā; nodokļu brīdinājumus aprēķināt lokāli.
- EDS paroles, personas kodus, bankas piekļuves datus vai API atslēgas neprasīt un neglabāt.
- Ražošanas `main` filiāli un publisko vietni nemainīt, kamēr izmaiņas nav pārbaudītas atsevišķā filiālē.


## Iesācēju MUN likuma precizējumi (pārbaudīts pret likuma tekstu)

Likuma 7.^2 panta pilnais regulējums pievieno būtiskas sekas, kuras jāparāda lietotājam:
- Iesācēju MUN 10% ietver IIN par attiecīgo saimnieciskās darbības ieņēmumu daļu.
- Ja taksācijas periodā pārkāpj kādu no režīma nosacījumiem vai mazās saimnieciskās darbības kritērijiem, no pārkāpuma dienas attiecīgajam apgrozījumam papildus 10% pamatlikmei piemēro 15% papildu likmi (kopā 25% par šo apgrozījuma daļu).
- Pēc nosacījumu pārkāpuma persona nevar atkārtoti izvēlēties šo režīmu nākamos divus taksācijas periodus.
- Ja režīmu pārtrauc brīvprātīgi, to tajā pašā taksācijas periodā var izvēlēties atkārtoti, ja kopējais gada apgrozījums nav sasniedzis 12 000 EUR un izpildās pārējie nosacījumi.
- VID pēc SDI konta pakalpojuma sniedzēja datiem uzskaita apgrozījumu un maksājumus un EDS izveido ceturkšņa deklarāciju. Ja lietotājs noteiktajā termiņā neapstiprina/nekoriģē deklarāciju, likumā paredzētajos apstākļos tā uzskatāma par apstiprinātu.
- IIN likuma 11. panta 12. daļas gadījumā ir šauri izņēmumi no iepriekšējās reģistrācijas un citas saimnieciskās darbības ierobežojumiem; tas neatceļ pārējos kritērijus, tostarp B2C, apgrozījuma limitu, PVN statusu, darbinieku aizliegumu un SDI konta prasību.

Ieviešanas piezīme: jaunais `tax-rules.js` satur efektīvā datuma pārbaudi, atbilstības izvērtējumu un 10%/papildu 15% aprēķina funkciju. `beginner-mun-ui.js` nodrošina atsevišķu divvalodu pašpārbaudi nodokļu režīmu salīdzināšanas sadaļā. Abi faili ir sinhronizēti arī `public/` izvietošanas kopijā. Šis pašpārbaudes rīks nav VID lēmums un neveic reģistrāciju.
