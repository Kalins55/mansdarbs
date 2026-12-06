# Mansdarbs — efektivitātes mērīšanas plāns

## Mērķis

Mērīt nevis tikai apmeklējumus, bet to, vai Mansdarbs palīdz cilvēkam saprast savu situāciju, sagatavoties un veikt nākamo likumīgo soli. Šis plāns attiecas uz Latvijas Mansdarbs un ir pārnesams uz Minutoo, saglabājot atsevišķu valstu notikumu nosaukumus un noteikumus.

## Galvenie rādītāji

1. **Sasniegtie cilvēki** — anonīmi unikālie apmeklējumi tikai tādā apjomā, kādu izvēlētais analītikas risinājums spēj korekti un privātumu saudzējoši noteikt.
2. **Sāktā iepazīšanās** — lietotājs atver konkrētu ceļvedi vai rīku.
3. **Noderīga darbība** — piemēram, izveidots rēķins, pievienots uzskaites ieraksts vai pabeigts sagatavošanās kontrolsaraksts. Notikums fiksē tikai darbības faktu, nevis saturu vai summas.
4. **Gatavība nākamajam solim** — pabeigts konkrētās situācijas sagatavošanās ceļvedis.
5. **Pāreja uz VID** — lietotājs pats nospiež saiti uz VID EDS. Tas nav pierādījums, ka deklarācija iesniegta vai uzņēmums reģistrēts.
6. **Apstiprināts rezultāts** — tikai tad, ja lietotājs brīvprātīgi un nepārprotami norāda, ka darbība ir reģistrēta. Šo rādītāju uzrāda atsevišķi kā pašdeklarētu, nevis VID pārbaudītu faktu.
7. **Atgriešanās** — anonīmi atgriešanās rādītāji 7 un 30 dienās, ja to iespējams izdarīt bez pārmērīgas izsekošanas.

## Minimālais notikumu saraksts

| Notikums | Ko tas nozīmē | Ko nedrīkst sūtīt |
|---|---|---|
| `guide_opened` | Atvērts ceļvedis | Lietotāja ievadītie dati |
| `activity_category_selected` | Izvēlēta nozares kategorija | Brīvā teksta apraksts |
| `readiness_started` | Sākts sagatavošanās kontrolsaraksts | Personas dati |
| `readiness_completed` | Pabeigts kontrolsaraksts | Atbilžu saturs |
| `invoice_created` | Izveidots rēķins | Klienta vārds, rekvizīti, numurs, summa |
| `record_added` | Pievienots uzskaites ieraksts | Darījuma apraksts, summa, čeks |
| `vid_eds_opened` | Lietotājs atvēris VID saiti | EDS dati vai sesijas informācija |
| `activity_started_self_reported` | Lietotājs brīvprātīgi atzīmējis, ka sācis darbību | Personas kods, uzņēmuma reģistrācijas numurs vai dokumenti |

Notikumiem drīkst pievienot tikai vispārīgus atribūtus, piemēram, valodu (`lv` / `en`), produkta vidi (`lv` / `ee`), rīka kategoriju un datumu/grupētu periodu. Neveidot brīvā teksta laukus analītikai.

## Privātuma un drošības noteikumi

- Nekad nesūtīt analītikā personas kodus, vārdus, e-pastus, tālruņus, adreses, klientu datus, rēķinu saturu, summas, nodokļu aprēķinu ievades vai EDS informāciju.
- Neizmantot ierīces pirkstu nospiedumu veidošanu.
- Neizmantot analītiku, lai izsekotu konkrēta cilvēka finanšu vai nodokļu situāciju.
- Izvēlēties risinājumu ar datu minimizāciju, skaidru glabāšanas termiņu un atbilstošu datu apstrādes līgumu.
- Pirms ieslēgšanas izvērtēt sīkdatņu/ierīces identifikatoru nepieciešamību un piemērojamo piekrišanas prasību. Ja nepieciešama piekrišana, analītika nedrīkst sākties pirms tās.
- Saglabāt iespēju izmantot Mansdarbs arī bez analītikas piekrišanas.
- Rādīt tikai apkopotus pārskatus; mazās grupās nepublicēt nozares vai darbības kombinācijas, kas varētu identificēt cilvēku.
- Noteikt datu glabāšanas un dzēšanas termiņu pirms palaišanas.

## Kā aprēķināt efektivitāti

- Ceļveža sākšanas īpatsvars = `readiness_started / anonīmie apmeklējumi`.
- Ceļveža pabeigšanas īpatsvars = `readiness_completed / readiness_started`.
- Pārejas uz VID īpatsvars = `vid_eds_opened / readiness_completed`.
- Pašdeklarētas darbības sākšanas īpatsvars = `activity_started_self_reported / readiness_completed`.

Vienmēr norādīt periodu un saucēju. Neapvienot klikšķus ar reāli reģistrētiem uzņēmumiem. Neuzrādīt “uzņēmumi, ko izveidojis Mansdarbs”, ja nav neatkarīga apstiprinājuma.

## Ieviešanas statuss

Šis ir mērījumu specifikācijas dokuments, nevis aktīva analītikas integrācija. Pirms koda ieviešanas jāizvēlas un jākonfigurē analītikas pakalpojums vai pašu pārvaldīts savācējs, jāpārbauda privātuma un piekrišanas prasības, un jāveic tests, ka netiek nosūtīti lietotāja ievadītie dati. Nekāds analītikas kods nav uzskatāms par aktīvu, kamēr tas nav konfigurēts un pārbaudīts produkcijā.
