# Mansdarbs maksājumu pieņemšanas modulis

## Mērķis

Mansdarbs uzskaites vidē paredzēt karšu un bezkontakta maksājumu pieņemšanu ielu muzikantiem, māksliniekiem un pašnodarbinātajiem. Pirmais lietošanas gadījums: garāmgājējs izvēlas, piemēram, 1 €, 2 € vai 5 € un pieskaras ar karti vai telefonu pārnēsājamam terminālim.

## Pašreizējais stāvoklis

- Lietotnē ir pievienota maksājumu moduļa sadaļa un lokāla intereses izvēle.
- Tā ir funkcijas priekšskatījuma/pilotprojekta reģistrācijas saskarne, nevis aktīva maksājumu pieņemšana.
- Nekādi maksājumi netiek veikti, karšu dati netiek vākti, un intereses izvēle paliek tikai lietotāja pārlūkā.
- Nedrīkst parādīt, ka terminālis vai maksājumu konts ir pieslēgts, kamēr tas nav faktiski konfigurēts un pārbaudīts.

## Mērķa arhitektūra

1. Izvēlēties licencētu maksājumu pakalpojumu sniedzēju, kas atbalsta Latvijas tirgotājus un fiziskos bezkontakta termināļus. Izvērtēt SumUp vai citu atbilstošu PSP; izvēle nav galīga.
2. Katram muzikantam/pakalpojuma sniedzējam jābūt savam PSP tirgotāja kontam un jāiziet PSP identitātes, uzņēmējdarbības un atbilstības pārbaudes. Mansdarbs nedrīkst apvienot klientu naudu savā kontā vai kļūt par maksājumu starpnieku bez atbilstoša regulējuma.
3. Cloudflare Pages Functions servera pusē glabāt tikai PSP API noslēpumus un saņemtos maksājumu identifikatorus/statusus. Nekādas API atslēgas klienta JavaScript vai repozitorijā.
4. Izveidot servera maršrutus maksājuma sesijas/termināļa pieprasījumam, PSP webhook saņemšanai un darījumu statusa pārbaudei.
5. Webhook jāvalidē ar PSP parakstu, jāapstrādā idempotenti, jāpārbauda tirgotāja konta piederība, valūta un summa. Tikai apstiprināts darījums drīkst radīt uzskaites ierakstu.
6. Uzskaitē atsevišķi uzrādīt bruto maksājumu, PSP komisiju, atmaksu un faktisko izmaksu. Saglabāt PSP darījuma ID, datumu, valūtu un statusu, bet ne kartes numuru, CVC vai citu sensitīvu kartes informāciju.
7. Termināļa sākuma summas var būt 1 €, 2 € un 5 €, bet pirms katra darījuma klientam skaidri jāredz summa. Jāatbalsta arī atcelšana un atmaksa atbilstoši PSP iespējām.
8. Maksājumu veida nodokļu un juridisko kvalifikāciju (dzeramnauda, ziedojums, atlīdzība par pakalpojumu) nedrīkst pieņemt automātiski. Pirms publiskas palaišanas jāsaskaņo ar VID un juridisko konsultantu, kā katrs gadījums jāuzskaita un kādi dokumenti jāizsniedz.

## Pirms reālas aktivizēšanas

- Apstiprināts PSP un rakstiski skaidri tā tarifi, termināļa izmaksas, atmaksu un izmaksu noteikumi.
- PSP kontu atvēršanas un KYC plūsma katram lietotājam.
- Servera API un webhook drošības testi, tostarp dublikāti, nepareizas summas, atcelti un atmaksāti darījumi.
- Atsevišķs lietotāja piekrišanas teksts, privātuma informācija un datu glabāšanas termiņi.
- Grāmatvedības eksporta un VID prasību pārbaude.
- Testa darījumi ar PSP sandbox vidi un pēc tam neliels kontrolēts pilots.

## Drošības robeža

Mansdarbs nekad nedrīkst glabāt vai apstrādāt pilnus bankas karšu datus. Maksājumu autorizāciju, karšu datu drošību un naudas pārskaitījumu pilnībā nodrošina licencētais PSP.
