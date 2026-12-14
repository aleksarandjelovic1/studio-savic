# Specifikacija proizvoda i funkcionalnih zahteva — Savić Studio (`docs/PRD.md`)

Ovaj dokument definiše funkcionalne zahteve, uloge korisnika, korisničke priče, strukturu sadržaja, tokove kupovine i scenarije eksternih integracija za veb portal frizerskog salona **Savić Studio** (Stari Banovci). Ovaj portal predstavlja jednu celinu u okviru šireg digitalnog ekosistema brenda (uz eksternu mobilnu aplikaciju za zakazivanje termina). U slučaju neslaganja sa `DB.md` ili `Tech.md`, prednost imaju ti dokumenti.

## 1. Pregled proizvoda i ciljevi (MVP obim)

* **Naziv brenda:** Savić Studio (vlasnik i frizer: Strahinja Savić, Stari Banovci).
* **Svrha veb portala:**
  1. Predstavljanje brenda, portfolija radova i informativnog cenovnika usluga, uz usmeravanje klijenata na preuzimanje mobilne aplikacije za zakazivanje termina.
  2. MVP veb prodavnica (webshop) profesionalnih preparata za negu kose i brade sa preporukama (Upsell / Cross-sell), kuponima, simuliranim plaćanjem i analitikom prodaje.
* **Stroge granice obima:**
  * **Zakazivanje termina je VAN obima veb portala:** Na sajtu ne postoji kalendar niti forma za zakazivanje termina; korisnici se putem CTA sekcija upućuju na eksternu mobilnu aplikaciju (App Store / Google Play).
  * **Usluge su informativne:** Pet usluga iz cenovnika prikazuje se statično i ne mogu se dodati u korpu.
  * **MVP simulacija kupovine:** Plaćanje karticom radi u testnom režimu (`PAYMENT_MODE=mock`), plaćanje pouzećem/u salonu kreira porudžbinu na čekanju, a stanje zaliha (`stock`) se ne umanjuje automatski.
  * **Društvene mreže:** Salon koristi isključivo Instagram profil `@savicstudio` (direktni linkovi ka profilu, bez ugrađenog Instagram feed-a).

## 2. Uloge korisnika i matrica prava (RBAC)

| Funkcionalnost / Resurs | Gost (neprijavljen) | Kupac (`customer`) | Osoblje (`staff`) | Administrator (`admin`) |
|---|---|---|---|---|
| Pregled Landing page-a, cenovnika, kataloga i detalja proizvoda | Da | Da | Da | Da |
| Pretraga i filtriranje proizvoda, dodavanje u korpu i primena kupona | Da | Da | Da | Da |
| Prijava na newsletter (Brevo segmentacija) | Da | Da | Da | Da |
| Registracija, prijava (Email/Lozinka i Google OAuth) i uređivanje profila | — | Da | Da | Da |
| Lista želja (Wishlist) i ostavljanje recenzija | — | Da | Da | Da |
| Kreiranje porudžbine (Checkout) i pregled svojih porudžbina | — | Da | Da | Da |
| Pristup `/admin` panelu i pregled analitike prodaje (KPI + grafikoni) | — | — | Da | Da |
| Pregled i promena statusa svih porudžbina | — | — | Da | Da |
| Kreiranje i izmena proizvoda, kategorija i deaktivacija proizvoda | — | — | Da | Da |
| **Trajno brisanje proizvoda i kategorija iz baze** | — | — | — | **Da** |
| Upravljanje kuponima, pregled newsletter pretplatnika i promena uloga korisnika | — | — | — | **Da** |

## 3. Mapa stranica i struktura početne stranice

### 3.1 Redosled sekcija na Landing Page-u (`/`)
1. **Header (`Navbar`):** Plutajuća navigaciona traka sa logotipom **Savić Studio**, linkovima za glatko skrolovanje (`Moj rad`, `Cenovnik`, `O meni`) i linkom ka prodavnici (`Proizvodi`), ikonom za brzu pretragu, listom želja, korpom (sa brojačem artikala) i glavnim CTA dugmetom „Zakaži u aplikaciji“ (vodi do sekcije za preuzimanje aplikacije). Na mobilnim uređajima koristi se `MobileMenu`.
2. **Hero sekcija (`Hero`):** Glavni display naslov („Savić Studio“), kratak uvodni tekst o salonu, glavna fotografija salona sa belim okvirom (`HeroImage`), izdvojena recenzija klijenta (`TestimonialCard`) i dugme za akciju.
3. **Sekcija „Moj rad“ (`WorkGallery`):** Kurirani pregled najboljih radova frizera u 4 kolone na desktopu (2 kolone na mobilnom) koji prikazuje stil i preciznost šišanja.
4. **Cenovnik (`PricingGrid`):** Statičan, pregledan cenovnik 5 osnovnih usluga salona u RSD sa trajanjem usluge (bez mogućnosti dodavanja u korpu).
5. **Newsletter baner (`NewsletterBanner`):** Pozicioniran **odmah ispod cenovnika**; sadrži polje za email, opciono ime, izbor interesovanja (4 segmenta), obaveznu saglasnost za prijem poruka i informaciju o promo kodu `WELCOME10` za 10% popusta u webshop-u.
6. **Sekcija „O meni“ (`AboutSection`):** Priča o Strahinji Saviću i nastanku salona u Starim Banovcima, ključni pokazatelji (`StatCard`: npr. „Od 2022. godine“, „1000+ zadovoljnih klijenata“, „4+ godina iskustva“) i direktan link ka Instagram profilu `@savicstudio`.
7. **Promocija mobilne aplikacije (`AppPromoSection`):** Sekcija koja objašnjava da se zakazivanje termina vrši brzo i jednostavno putem mobilne aplikacije, sa dugmadima za preuzimanje na **App Store** i **Google Play** prodavnici.
8. **Footer (`Footer`):** Veliki wordmark brenda **Savić Studio**, lokacija (Stari Banovci), link ka Instagram profilu `@savicstudio` i brzi linkovi ka sekcijama sajta i prodavnici.

### 3.2 Mapa ruta aplikacije
* **Javne stranice:** `/` (Početna), `/proizvodi` (Katalog), `/proizvodi/[slug]` (Detalj proizvoda), `/kategorija/[slug]` (Kategorija), `/korpa` (Korpa), `/newsletter/odjava` (Odjava sa newsletter-a).
* **Autentifikacija:** `/prijava`, `/registracija`, `/auth/callback`.
* **Kupovina i korisnički nalog (zaštićeno):** `/checkout`, `/checkout/placanje/[id]`, `/checkout/uspeh`, `/checkout/otkazano`, `/nalog`, `/nalog/porudzbine`, `/nalog/porudzbine/[id]`, `/nalog/lista-zelja`.
* **Admin / Staff panel (RBAC zaštićeno):** `/admin`, `/admin/porudzbine`, `/admin/porudzbine/[id]`, `/admin/proizvodi`, `/admin/proizvodi/novo`, `/admin/proizvodi/[id]`, `/admin/kategorije`, `/admin/recenzije`, `/admin/kuponi`, `/admin/korisnici`, `/admin/newsletter`.

## 4. Katalog usluga i proizvoda

### 4.1 Statični cenovnik usluga (`src/lib/content/services.ts`)
Usluge su informativnog karaktera i nisu deo baze podataka:
1. **Fade** — `1.500 RSD` · 25 min *(istaknuta usluga)*
2. **Fade + Brada** — `2.000 RSD` · 30 min
3. **Sređivanje brade** — `900 RSD` · 10 min
4. **Klasično šišanje** — `1.000 RSD` · 10 min
5. **Klasično + Brada** — `1.200 RSD` · 15 min

### 4.2 Katalog proizvoda u webshop-u (6 artikala)
1. **Matt pomada 100 ml** (`1.490 RSD`) — mat pasta za prirodan izgled i čvrstu postojanost. *Upsell:* Matt pomada 340 ml. *Cross-sell:* Šampon za masnu kosu 250 ml, Ulje za bradu 30 ml.
2. **Matt pomada 340 ml** (`2.890 RSD`, akcijska `2.590 RSD`) — ekonomično pakovanje za svakodnevno stilizovanje. *Upsell:* Barber paket nega. *Cross-sell:* Šampon za masnu kosu 250 ml, Ulje za bradu 30 ml.
3. **Šampon za masnu kosu 250 ml** (`1.390 RSD`) — dubinsko čišćenje temena bez isušivanja. *Upsell:* Profesionalni šampon za farbanu kosu 1 l. *Cross-sell:* Matt pomada 100 ml.
4. **Ulje za bradu 30 ml** (`1.590 RSD`) — omekšava dlaku i neguje kožu ispod brade. *Upsell:* Barber paket nega. *Cross-sell:* Matt pomada 100 ml, Šampon za masnu kosu 250 ml.
5. **Profesionalni šampon za farbanu kosu 1 l** (`3.190 RSD`, akcijska `2.890 RSD`) — salonsko pakovanje za zaštitu pigmenta i sjaj. *Upsell:* Barber paket nega. *Cross-sell:* Matt pomada 100 ml.
6. **Barber paket nega** (`4.490 RSD`, akcijska `3.990 RSD`) — kompletan set za stilizovanje i negu kose i brade. *Upsell:* Nema (vrh ponude). *Cross-sell:* Profesionalni šampon za farbanu kosu 1 l.

## 5. Korisničke priče i kriterijumi prihvatanja (AC)

### US-01: Pregled landing page-a i usmeravanje na mobilnu aplikaciju
* **Priča:** Kao posetilac sajta, želim da vidim radove frizera, informativni cenovnik usluga i saznam kako da zakažem termin.
* **AC:**
  * Sve sekcije početne stranice renderuju se definisanim redosledom.
  * Cenovnik prikazuje svih 5 usluga sa cenama u RSD i trajanjem, bez dugmeta za dodavanje u korpu.
  * Klik na „Zakaži u aplikaciji“ skroluje do sekcije sa linkovima za App Store i Google Play.

### US-02: Pretraga i filtriranje kataloga proizvoda
* **Priča:** Kao kupac, želim da brzo pronađem preparat po nazivu (čak i bez kucanja slova š, đ, č, ć, ž) ili da filtriram ponudu po kategoriji, ceni, brendu, tipu kose i oceni.
* **AC:**
  * Pretraga u realnom vremenu aktivira se nakon ~250 ms i vraća do 6 predloga; unos „sampon“ pronalazi „Šampon za masnu kosu 250 ml“.
  * Filteri na `/proizvodi` sinhronizuju se sa URL query parametrima i na mobilnom se otvaraju u kliznom drawer-u.

### US-03: Upsell i Cross-sell preporuke na detalju proizvoda
* **Priča:** Kao kupac na stranici proizvoda, želim da vidim predlog za veće/naprednije pakovanje („Nadogradi“) i komplementarne proizvode („Dopuni“).
* **AC:**
  * Blok „Nadogradi“ prikazuje razliku u ceni u odnosu na trenutni artikal (osim za najskuplji paket gde se blok ne prikazuje).
  * Dodavanjem artikla iz ovih blokova u korpu pamti se izvor (`added_via = 'upsell'` ili `'cross_sell'`).

### US-04: Korpa, primena kupona i simulirani Checkout
* **Priča:** Kao prijavljeni kupac, želim da izmenim količine u korpi, primenim kupon za popust, izaberem način dostave i završim porudžbinu karticom ili pouzećem.
* **AC:**
  * Unos kupona (`WELCOME10`, `SAVIC500`) validira se na serveru; istekli (`LETO15`) ili potrošeni (`LIMIT1`) kuponi prikazuju jasnu poruku greške.
  * Svi iznosi (stavke, popust, dostava, ukupno) računaju se isključivo na serveru.
  * Izbor kartice (`card`) vodi na `/checkout/placanje/[id]` gde korisnik može da simulira uspešno plaćanje, odbijanje kartice ili odustajanje.
  * Izbor pouzeća/preuzimanja u salonu (`cod`) odmah kreira porudžbinu sa statusom `pending` i preusmerava na `/checkout/uspeh`.

### US-05: Autentifikacija, Lista želja i Recenzije
* **Priča:** Kao korisnik, želim da se registrujem ili prijavim putem Google naloga, sačuvam omiljene preparate i ostavim ocenu nakon kupovine.
* **AC:**
  * Prijava radi putem email-a/lozinke i Google OAuth-a.
  * Samo prijavljeni korisnici mogu dodavati artikle u listu želja i ostavljati recenzije (1–5 zvezdica + komentar).
  * Korisnik koji ima završenu porudžbinu (`completed`) za dati proizvod dobija oznaku „Verifikovana kupovina“.

### US-06: Admin / Staff upravljanje proizvodima i analitika prodaje
* **Priča:** Kao član osoblja ili administrator, želim da pratim prodaju putem grafikona, upravljam porudžbinama i održavam katalog proizvoda.
* **AC:**
  * Dashboard na `/admin` prikazuje 4 KPI kartice i Recharts grafikone za izabrani period (7 / 30 / 90 dana), uključujući udeo prihoda ostvaren kroz `upsell` i `cross_sell`.
  * I `staff` i `admin` mogu kreirati, menjati i deaktivirati proizvode, kao i menjati statuse porudžbina.
  * Isključivo `admin` ima dugme i pravo da trajno obriše proizvod iz baze podataka.

## 6. Scenario za Botpress Chatbot

Chatbot se učitava na svim javnim i korisničkim stranicama (skriven na `/admin`) i pokriva **6 glavnih tema** sa **7 potpitanja**:

1. **Usluge i cene:** Prikazuje informativni cenovnik svih 5 usluga (od 900 RSD do 2.000 RSD).
   * *Potpitanje 1a (Trajanje usluga):* Navodi trajanje za svaku uslugu (10–30 min).
   * *Potpitanje 1b (Razlika Fade vs Klasično šišanje):* Objašnjava prelaz mašinicom (Fade) u odnosu na klasično šišanje.
2. **Zakazivanje termina preko aplikacije:** Objašnjava da se termini zakazuju isključivo kroz mobilnu aplikaciju Savić Studio i nudi linkove za preuzimanje.
   * *Potpitanje 2a (Pomeranje ili otkazivanje termina):* Upućuje korisnika kako da u mobilnoj aplikaciji izmeni ili otkaže svoj termin.
3. **Lokacija salona:** Navodi da se salon nalazi u Starim Banovcima i deli link za navigaciju.
4. **Preporuka preparata:** Pomaže korisniku pri izboru preparata iz webshop-a prema tipu kose ili brade.
   * *Potpitanje 4a (Masna kosa):* Preporučuje *Šampon za masnu kosu 250 ml* i *Matt pomadu 100 ml*.
   * *Potpitanje 4b (Kompletan poklon ili set):* Preporučuje *Barber paket nega* (3.990 RSD na akciji).
5. **Plaćanje i dostava:** Objašnjava opcije plaćanja (kartica ili pouzećem/u salonu) i preuzimanja.
   * *Potpitanje 5a (Cena i rok dostave):* Navodi cenu dostave od 450 RSD (besplatno preko 4.000 RSD) i besplatno preuzimanje u salonu.
6. **Popusti i newsletter:** Objašnjava kako se ostvaruje 10% popusta prijavom na newsletter.
   * *Potpitanje 6a (Gde se unosi kupon):* Upućuje korisnika na polje za promo kod na stranici korpe (`/korpa`) ili na `/checkout`.
* **Fallback poruka:** Ako bot ne prepozna upit, ljubazno odgovara da za specifična pitanja može direktno pisati Strahinji putem Instagram profila `@savicstudio` (sa direktnim linkom).

## 7. Brevo Newsletter segmentacija

Forma na početnoj stranici (ispod cenovnika) omogućava korisnicima da izaberu jednu ili više ciljnih grupa koje se sinhronizuju sa Brevo listama:
1. **`general` (Opšte novosti i akcije):** Obaveštenja o novim preparatima, sezonskim popustima i kuponima (uključujući kod dobrodošlice `WELCOME10`).
2. **`color_care` (Nega farbane i osetljive kose):** Saveti i preporuke profesionalnih šampona i tretmana za očuvanje boje.
3. **`pro_products` (Profesionalni salonski preparati):** Velika pakovanja (1 l / 340 ml) i napredni proizvodi za stilizovanje.
4. **`regular_visitors` (Redovni posetioci salona):** Podsetnici za održavanje frizure i brade između dva šišanja i obaveštenja o novitetima u mobilnoj aplikaciji.