<<<<<<< HEAD
# Plan implementacije, podela rada i predaja — Savić Studio (`docs/Plan.md`)

Ovaj dokument definiše fazni plan razvoja veb portala **Savić Studio**, podelu vlasništva nad kodom između dva člana tima, Git/PR pravila rada i čeklistu dokaza za predaju na Moodle u okviru predmeta _Internet marketing i društveni mediji_ (rok: **27.12.2026.**). U slučaju neslaganja sa `DB.md`, `Tech.md` ili `PRD.md`, prednost imaju navedeni dokumenti.

## 1. Tim i podela vlasništva foldera

Tim čine dva člana sa jasno odvojenim domenima odgovornosti kako bi se izbegli konflikti prilikom paralelnog rada u repozitorijumu `hairstudio-savic`:

### Član 1 (`@clan1`): Aleksa Ranđelović — Backend, Baza podataka, Auth, Checkout logika & Admin panel

- **Odgovornost:** PostgreSQL/Supabase šema i RLS polise, deterministički seed, autentifikacija (Email/Password + Google OAuth) i RBAC zaštita (`src/proxy.ts`), server-side obračun cena, API rute, simulirano plaćanje, korisnički nalog i kompletan Admin/Staff panel sa Recharts analitikom.
- **Vlasništvo foldera i fajlova:**
  - `supabase/**`
  - `scripts/seed.ts`
  - `src/types/database.ts`
  - `src/proxy.ts`
  - `src/lib/supabase/**`
  - `src/lib/auth/**`
  - `src/lib/data/**`
  - `src/lib/pricing/**`
  - `src/lib/payments/**`
  - `src/app/api/**`
  - `src/app/(auth)/**`
  - `src/app/(account)/**`
  - `src/app/(admin)/**`
  - `src/components/admin/**`

### Član 2 (`@clan2`): Lazar Savić — Dizajn sistem, UI komponente, Landing page, Webshop UX, SEO & Integracije

- **Odgovornost:** Tailwind CSS `@theme` dizajn sistem, atomi UI komponenti, kompletan Landing page (svih 8 sekcija usklađenih sa Figma referencom), katalog proizvoda, pretraga u realnom vremenu, filteri, detalj proizvoda (Upsell/Cross-sell, recenzije, wishlist, share dugmad), korpa i checkout UI, SEO (metapodaci, JSON-LD, sitemap, robots), Botpress chatbot i Brevo newsletter integracija.
- **Vlasništvo foldera i fajlova:**
  - `src/app/globals.css`
  - `src/app/layout.tsx`
  - `src/app/sitemap.ts`
  - `src/app/robots.ts`
  - `src/app/(site)/**`
  - `src/app/(checkout)/**` _(UI stranice toka kupovine)_
  - `src/components/{ui,layout,home,catalog,product,cart,checkout,chat,seo}/**`
  - `src/lib/{seo,utils,content}/**`
  - `src/hooks/**`
  - `public/**`
  - `emails/**`

## 2. Git i Pull Request (PR) pravila rada

- **Glavne grane:**
  - `main` — produkciona grana povezana sa Vercel Production okruženjem (direktan push zabranjen).
  - `dev` — integraciona grana povezana sa Vercel Preview okruženjem.
- **Imenovanje radnih grana:**
  - Aleksa (`@clan1`): `feat/c1-<naziv-zadatka>` (npr. `feat/c1-supabase-schema`, `feat/c1-checkout-api`, `feat/c1-admin-analytics`)
  - Lazar (`@clan2`): `feat/c2-<naziv-zadatka>` (npr. `feat/c2-design-tokens`, `feat/c2-landing-page`, `feat/c2-catalog-filters`)
- **Proces spajanja (PR Workflow):**
  1. Svaka funkcionalnost razvija se na sopstvenoj `feat/*` grani.
  2. Otvara se Pull Request ka `dev` grani.
  3. Uslov za spajanje u `dev` je prolazak automatskog GitHub Actions CI pipeline-a (`npm run lint`, `npx tsc --noEmit`, `npm run build`) i pregled koda (Code Review) od strane drugog člana tima.
  4. Nakon završetka i testiranja svake faze na `dev`, otvara se PR sa `dev` na `main` radi ažuriranja produkcije.

## 3. Fazni plan implementacije

### Faza 1: Inicijalizacija projekta, dizajn tokeni i baza podataka

- **Cilj:** Postaviti čistu Next.js arhitekturu, povezati Supabase, Vercel i GitHub Actions.
- **Zadaci `@clan1`:**
  - [x] Kreiranje Supabase projekta i podešavanje Google OAuth providera.
  - [x] Pisanje SQL migracija prema `docs/DB.md` (ekstenzije `pgcrypto`, `pg_trgm`, `unaccent`, svih 9 tabela, triggeri `handle_new_user`, `guard_profile_update`, `recalculate_product_rating`, funkcija `search_products` i sve RLS polise).
  - [x] Generisanje `src/types/database.ts` i konfiguracija `src/lib/supabase/{client,server,admin}.ts`.
  - [x] Konfiguracija `.github/workflows/ci.yml` i povezivanje repozitorijuma sa Vercel-om.
- **Zadaci `@clan2`:**
  - [x] Inicijalizacija Next.js (App Router, TypeScript `strict: true`) i Tailwind CSS v4.
  - [x] Definisanje svih CSS tokena boja i tipografije (`Bricolage_Grotesque` i `Geist` sa `latin-ext`) u `src/app/globals.css` i `src/app/layout.tsx`.
  - [x] Kreiranje statičnog sadržaja u `src/lib/content/services.ts` (5 usluga) i `src/lib/content/salon.ts` (podaci o brendu **Savić Studio**, `@savicstudio` linkovi, app store linkovi).
  - [x] Izrada osnovnih UI komponenti u `src/components/ui/` (`Button`, `Input`, `Select`, `Badge`, `Card`, `Modal`, `Drawer`, `Toast`, `Skeleton`).

### Faza 2: Landing page, katalog proizvoda, Auth i RBAC

- **Cilj:** Kompletirati javni deo sajta, pretragu/filtriranje, stranicu proizvoda i prijavu korisnika.
- **Zadaci `@clan1`:**
  - [ ] Implementacija `src/proxy.ts` i server guard funkcija (`requireUser`, `requireRole`).
  - [ ] Izrada stranica za autentifikaciju (`/prijava`, `/registracija`, `/auth/callback`) sa podrškom za Email/Password i Google OAuth.
  - [ ] Izrada data sloja (`src/lib/data/{products,reviews}.ts`) i API ruta `/api/products/search`, `/api/wishlist`, `/api/reviews`.
  - [ ] Pisanje i pokretanje seed skripte (`scripts/seed.ts`) za 5 testnih korisnika, 3 kategorije, 6 proizvoda sa Upsell/Cross-sell vezama i 4 kupona.
- **Zadaci `@clan2`:**
  - [ ] Izrada svih 8 sekcija Landing page-a (`/`) tačnim redosledom iz `PRD.md` (`Navbar` + `MobileMenu`, `Hero`, `WorkGallery`, `PricingGrid`, `NewsletterBanner`, `AboutSection`, `AppPromoSection`, `Footer`).
  - [ ] Izrada kataloga (`/proizvodi` i `/kategorija/[slug]`) sa `SearchBar` komponentom (debounce ~250 ms, pretraga bez dijakritika) i `FilterSidebar` komponentom (URL sinhronizacija + mobilni drawer).
  - [ ] Izrada stranice detalja proizvoda (`/proizvodi/[slug]`) sa galerijom, `UpsellBlock` („Nadogradi“), `CrossSellBlock` („Dopuni“), listom i formom za recenzije, dugmetom za listu želja i social share dugmadima.

### Faza 3: Korpa, Checkout, simulacija plaćanja i Admin CRUD

- **Cilj:** Omogućiti kompletan MVP tok kupovine i upravljanje katalogom i porudžbinama.
- **Zadaci `@clan1`:**
  - [ ] Implementacija server-side kalkulatora cena (`src/lib/pricing/calculator.ts`) i mock payment gateway-a (`src/lib/payments/mockGateway.ts`).
  - [ ] Izrada API ruta `/api/coupons/validate`, `/api/checkout`, `/api/checkout/simulate`, kao i admin API ruta `/api/admin/products`, `/api/admin/products/[id]` (uključujući `DELETE` za `admin` ulogu) i `/api/admin/orders/[id]/status`.
  - [ ] Izrada stranica korisničkog naloga (`/nalog`, `/nalog/porudzbine`, `/nalog/porudzbine/[id]`, `/nalog/lista-zelja`).
  - [ ] Izrada Admin/Staff stranica za upravljanje porudžbinama (`/admin/porudzbine`), proizvodima (`/admin/proizvodi`), kategorijama, recenzijama, kuponima i korisnicima.
- **Zadaci `@clan2`:**
  - [ ] Implementacija Zustand prodavnice korpe (`src/hooks/useCart.ts`) sa praćenjem izvora dodavanja (`added_via`: `direct`, `upsell`, `cross_sell`).
  - [ ] Izrada stranice `/korpa` (`CartItemRow`, `CartSummary`, `CouponForm`, `EmptyCart`).
  - [ ] Izrada UI stranica za tok kupovine (`/checkout`, `/checkout/placanje/[id]` sa ekranom simulacije plaćanja karticom, `/checkout/uspeh`, `/checkout/otkazano`).

### Faza 4: Admin analitika, SEO, Botpress chatbot i Brevo newsletter

- **Cilj:** Dodati analitičke grafikone i sve marketinške integracije predviđene predmetom.
- **Zadaci `@clan1`:**
  - [ ] Proširenje `scripts/seed.ts` generisanjem determinističkih **25 porudžbina** kroz poslednjih 90 dana i pratećih verifikovanih recenzija.
  - [ ] Izrada server upita za agregaciju prodaje (`src/lib/data/orders.ts`) i Recharts komponenti na `/admin` (`KpiCards`, `RevenueChart`, `TopProductsChart`, `OrderStatusChart`, pregled prihoda po `added_via`).
  - [ ] Izrada stranice `/admin/newsletter` za pregled pretplatnika i statusa sinhronizacije sa Brevo servisom.
- **Zadaci `@clan2`:**
  - [ ] Integracija Brevo API-ja (`/api/newsletter`), stranice za odjavu (`/newsletter/odjava`) i izrada responzivnog HTML email šablona (`emails/newsletter-base.html`).
  - [ ] Integracija Botpress webchat skripte (`src/components/chat/BotpressWidget.tsx` sa `strategy="lazyOnload"`, sakrivene na `/admin`) i podešavanje scenarija u Botpress studiju (6 osnovnih pitanja + 7 potpitanja + fallback ka `@savicstudio`).
  - [ ] Implementacija SEO metapodataka (`generateMetadata`), JSON-LD šema (`HairSalon`, `Product`, `ItemList`, `BreadcrumbList`), `src/app/sitemap.ts` i `src/app/robots.ts`.

### Faza 5: Responzivno testiranje, Lighthouse optimizacija i priprema dokaza

- **Cilj:** Verifikovati stabilnost produkcione aplikacije i prikupiti svu dokumentaciju za predaju.
- **Zajednički zadaci (`@clan1` i `@clan2`):**
  - [ ] Detaljno testiranje svih korisničkih tokova (gost, kupac, osoblje, administrator) na produkcionom Vercel URL-u.
  - [ ] Provera responzivnosti na širinama `360px`, `390px`, `768px`, `1024px` i `1440px`.
  - [ ] Merenje performansi i SEO-a putem Google Lighthouse / PageSpeed Insights alata (cilj: Performance ≥ 90, Accessibility / Best Practices / SEO ≥ 95).
  - [ ] Prikupljanje screenshot-ova u `docs/screenshots/` i finalna provera pred predaju na Moodle do **27.12.2026.**

## 4. Čeklista dokaza za predaju na Moodle (rok: 27.12.2026.)

Pre konačne predaje projekta na Moodle platformu, potrebno je proveriti i priložiti sledeće stavke:

- [ ] **Javni URL produkcione aplikacije** na Vercel-u (`main` grana) sa aktivnim SSL sertifikatom i napunjenom bazom (`npm run db:seed`).
- [ ] **Link ka GitHub repozitorijumu** (`https://github.com/aleksarandjelovic1/hairstudio-savic`) sa vidljivom istorijom commit-ova oba člana tima, Pull Request-ovima i zelenim GitHub Actions CI proverama.
- [ ] **Dokumentacija u repozitorijumu (`docs/`):**
  - [ ] `docs/DB.md`
  - [ ] `docs/Tech.md`
  - [ ] `docs/PRD.md`
  - [ ] `docs/Plan.md`
- [ ] **Vizuelni dokazi (`docs/screenshots/`):**
  - [ ] Početna stranica (desktop `1440px` i mobilni prikaz `390px`) sa svim sekcijama (Hero, Moj rad, Cenovnik, Newsletter baner, O meni, App Promo, Footer).
  - [ ] Katalog proizvoda sa aktivnim filterima i pretragom bez dijakritika (`sampon` → `Šampon`).
  - [ ] Detalj proizvoda sa prikazanim Upsell („Nadogradi“) i Cross-sell („Dopuni“) blokovima i verifikovanom recenzijom.
  - [ ] Korpa sa primenjenim kuponom (`WELCOME10` ili `SAVIC500`) i ekran simulacije kartičnog plaćanja (`/checkout/placanje/[id]`).
  - [ ] Admin Dashboard (`/admin`) sa 4 KPI kartice i Recharts grafikonima za 25 seed porudžbina.
  - [ ] Admin upravljanje proizvodima (prikaz opcije brisanja za `admin` ulogu).
  - [ ] Aktivni Botpress chatbot u razgovoru sa korisnikom (prikaz odgovora na pitanja o uslugama/aplikaciji/preparatima).
  - [ ] Brevo kontrolna tabla sa upisanim kontaktima po segmentima i prikaz HTML newsletter šablona (`emails/newsletter-base.html`).
  - [ ] Google Lighthouse / PageSpeed Insights izveštaj sa ostvarenim ciljnim ocenama.
=======
# Plan implementacije, podela rada i predaja — Savić Studio (`docs/Plan.md`)

Ovaj dokument definiše fazni plan razvoja veb portala **Savić Studio**, podelu vlasništva nad kodom između dva člana tima, Git/PR pravila rada i čeklistu dokaza za predaju na Moodle u okviru predmeta _Internet marketing i društveni mediji_ (rok: **27.12.2026.**). U slučaju neslaganja sa `DB.md`, `Tech.md` ili `PRD.md`, prednost imaju navedeni dokumenti.

## 1. Tim i podela vlasništva foldera

Tim čine dva člana sa jasno odvojenim domenima odgovornosti kako bi se izbegli konflikti prilikom paralelnog rada u repozitorijumu `hairstudio-savic`:

### Član 1 (`@clan1`): Aleksa Ranđelović — Backend, Baza podataka, Auth, Checkout logika & Admin panel

- **Odgovornost:** PostgreSQL/Supabase šema i RLS polise, deterministički seed, autentifikacija (Email/Password + Google OAuth) i RBAC zaštita (`src/proxy.ts`), server-side obračun cena, API rute, simulirano plaćanje, korisnički nalog i kompletan Admin/Staff panel sa Recharts analitikom.
- **Vlasništvo foldera i fajlova:**
  - `supabase/**`
  - `scripts/seed.ts`
  - `src/types/database.ts`
  - `src/proxy.ts`
  - `src/lib/supabase/**`
  - `src/lib/auth/**`
  - `src/lib/data/**`
  - `src/lib/pricing/**`
  - `src/lib/payments/**`
  - `src/app/api/**`
  - `src/app/(auth)/**`
  - `src/app/(account)/**`
  - `src/app/(admin)/**`
  - `src/components/admin/**`

### Član 2 (`@clan2`): Lazar Savić — Dizajn sistem, UI komponente, Landing page, Webshop UX, SEO & Integracije

- **Odgovornost:** Tailwind CSS `@theme` dizajn sistem, atomi UI komponenti, kompletan Landing page (svih 8 sekcija usklađenih sa Figma referencom), katalog proizvoda, pretraga u realnom vremenu, filteri, detalj proizvoda (Upsell/Cross-sell, recenzije, wishlist, share dugmad), korpa i checkout UI, SEO (metapodaci, JSON-LD, sitemap, robots), Botpress chatbot i Brevo newsletter integracija.
- **Vlasništvo foldera i fajlova:**
  - `src/app/globals.css`
  - `src/app/layout.tsx`
  - `src/app/sitemap.ts`
  - `src/app/robots.ts`
  - `src/app/(site)/**`
  - `src/app/(checkout)/**` _(UI stranice toka kupovine)_
  - `src/components/{ui,layout,home,catalog,product,cart,checkout,chat,seo}/**`
  - `src/lib/{seo,utils,content}/**`
  - `src/hooks/**`
  - `public/**`
  - `emails/**`

## 2. Git i Pull Request (PR) pravila rada

- **Glavne grane:**
  - `main` — produkciona grana povezana sa Vercel Production okruženjem (direktan push zabranjen).
  - `dev` — integraciona grana povezana sa Vercel Preview okruženjem.
- **Imenovanje radnih grana:**
  - Aleksa (`@clan1`): `feat/c1-<naziv-zadatka>` (npr. `feat/c1-supabase-schema`, `feat/c1-checkout-api`, `feat/c1-admin-analytics`)
  - Lazar (`@clan2`): `feat/c2-<naziv-zadatka>` (npr. `feat/c2-design-tokens`, `feat/c2-landing-page`, `feat/c2-catalog-filters`)
- **Proces spajanja (PR Workflow):**
  1. Svaka funkcionalnost razvija se na sopstvenoj `feat/*` grani.
  2. Otvara se Pull Request ka `dev` grani.
  3. Uslov za spajanje u `dev` je prolazak automatskog GitHub Actions CI pipeline-a (`npm run lint`, `npx tsc --noEmit`, `npm run build`) i pregled koda (Code Review) od strane drugog člana tima.
  4. Nakon završetka i testiranja svake faze na `dev`, otvara se PR sa `dev` na `main` radi ažuriranja produkcije.

## 3. Fazni plan implementacije

### Faza 1: Inicijalizacija projekta, dizajn tokeni i baza podataka

- **Cilj:** Postaviti čistu Next.js arhitekturu, povezati Supabase, Vercel i GitHub Actions.
- **Zadaci `@clan1`:**
  - [x] Kreiranje Supabase projekta i podešavanje Google OAuth providera.
  - [x] Pisanje SQL migracija prema `docs/DB.md` (ekstenzije `pgcrypto`, `pg_trgm`, `unaccent`, svih 9 tabela, triggeri `handle_new_user`, `guard_profile_update`, `recalculate_product_rating`, funkcija `search_products` i sve RLS polise).
  - [x] Generisanje `src/types/database.ts` i konfiguracija `src/lib/supabase/{client,server,admin}.ts`.
  - [x] Konfiguracija `.github/workflows/ci.yml` i povezivanje repozitorijuma sa Vercel-om.
- **Zadaci `@clan2`:**
  - [x] Inicijalizacija Next.js (App Router, TypeScript `strict: true`) i Tailwind CSS v4.
  - [x] Definisanje svih CSS tokena boja i tipografije (`Bricolage_Grotesque` i `Geist` sa `latin-ext`) u `src/app/globals.css` i `src/app/layout.tsx`.
  - [x] Kreiranje statičnog sadržaja u `src/lib/content/services.ts` (5 usluga) i `src/lib/content/salon.ts` (podaci o brendu **Savić Studio**, `@savicstudio` linkovi, app store linkovi).
  - [x] Izrada osnovnih UI komponenti u `src/components/ui/` (`Button`, `Input`, `Select`, `Badge`, `Card`, `Modal`, `Drawer`, `Toast`, `Skeleton`).

### Faza 2: Landing page, katalog proizvoda, Auth i RBAC

- **Cilj:** Kompletirati javni deo sajta, pretragu/filtriranje, stranicu proizvoda i prijavu korisnika.
- **Zadaci `@clan1`:**
  - [x] Implementacija `src/proxy.ts` i server guard funkcija (`requireUser`, `requireRole`).
  - [x] Izrada stranica za autentifikaciju (`/prijava`, `/registracija`, `/auth/callback`) sa podrškom za Email/Password i Google OAuth.
  - [x] Izrada data sloja (`src/lib/data/{products,reviews}.ts`) i API ruta `/api/products/search`, `/api/wishlist`, `/api/reviews`.
  - [x] Pisanje i pokretanje seed skripte (`scripts/seed.ts`) za 5 testnih korisnika, 3 kategorije, 6 proizvoda sa Upsell/Cross-sell vezama i 4 kupona.
- **Zadaci `@clan2`:**
  - [ ] Izrada svih 8 sekcija Landing page-a (`/`) tačnim redosledom iz `PRD.md` (`Navbar` + `MobileMenu`, `Hero`, `WorkGallery`, `PricingGrid`, `NewsletterBanner`, `AboutSection`, `AppPromoSection`, `Footer`).
  - [ ] Izrada kataloga (`/proizvodi` i `/kategorija/[slug]`) sa `SearchBar` komponentom (debounce ~250 ms, pretraga bez dijakritika) i `FilterSidebar` komponentom (URL sinhronizacija + mobilni drawer).
  - [ ] Izrada stranice detalja proizvoda (`/proizvodi/[slug]`) sa galerijom, `UpsellBlock` („Nadogradi“), `CrossSellBlock` („Dopuni“), listom i formom za recenzije, dugmetom za listu želja i social share dugmadima.

### Faza 3: Korpa, Checkout, simulacija plaćanja i Admin CRUD

- **Cilj:** Omogućiti kompletan MVP tok kupovine i upravljanje katalogom i porudžbinama.
- **Zadaci `@clan1`:**
  - [ ] Implementacija server-side kalkulatora cena (`src/lib/pricing/calculator.ts`) i mock payment gateway-a (`src/lib/payments/mockGateway.ts`).
  - [ ] Izrada API ruta `/api/coupons/validate`, `/api/checkout`, `/api/checkout/simulate`, kao i admin API ruta `/api/admin/products`, `/api/admin/products/[id]` (uključujući `DELETE` za `admin` ulogu) i `/api/admin/orders/[id]/status`.
  - [ ] Izrada stranica korisničkog naloga (`/nalog`, `/nalog/porudzbine`, `/nalog/porudzbine/[id]`, `/nalog/lista-zelja`).
  - [ ] Izrada Admin/Staff stranica za upravljanje porudžbinama (`/admin/porudzbine`), proizvodima (`/admin/proizvodi`), kategorijama, recenzijama, kuponima i korisnicima.
- **Zadaci `@clan2`:**
  - [ ] Implementacija Zustand prodavnice korpe (`src/hooks/useCart.ts`) sa praćenjem izvora dodavanja (`added_via`: `direct`, `upsell`, `cross_sell`).
  - [ ] Izrada stranice `/korpa` (`CartItemRow`, `CartSummary`, `CouponForm`, `EmptyCart`).
  - [ ] Izrada UI stranica za tok kupovine (`/checkout`, `/checkout/placanje/[id]` sa ekranom simulacije plaćanja karticom, `/checkout/uspeh`, `/checkout/otkazano`).

### Faza 4: Admin analitika, SEO, Botpress chatbot i Brevo newsletter

- **Cilj:** Dodati analitičke grafikone i sve marketinške integracije predviđene predmetom.
- **Zadaci `@clan1`:**
  - [ ] Proširenje `scripts/seed.ts` generisanjem determinističkih **25 porudžbina** kroz poslednjih 90 dana i pratećih verifikovanih recenzija.
  - [ ] Izrada server upita za agregaciju prodaje (`src/lib/data/orders.ts`) i Recharts komponenti na `/admin` (`KpiCards`, `RevenueChart`, `TopProductsChart`, `OrderStatusChart`, pregled prihoda po `added_via`).
  - [ ] Izrada stranice `/admin/newsletter` za pregled pretplatnika i statusa sinhronizacije sa Brevo servisom.
- **Zadaci `@clan2`:**
  - [ ] Integracija Brevo API-ja (`/api/newsletter`), stranice za odjavu (`/newsletter/odjava`) i izrada responzivnog HTML email šablona (`emails/newsletter-base.html`).
  - [ ] Integracija Botpress webchat skripte (`src/components/chat/BotpressWidget.tsx` sa `strategy="lazyOnload"`, sakrivene na `/admin`) i podešavanje scenarija u Botpress studiju (6 osnovnih pitanja + 7 potpitanja + fallback ka `@savicstudio`).
  - [ ] Implementacija SEO metapodataka (`generateMetadata`), JSON-LD šema (`HairSalon`, `Product`, `ItemList`, `BreadcrumbList`), `src/app/sitemap.ts` i `src/app/robots.ts`.

### Faza 5: Responzivno testiranje, Lighthouse optimizacija i priprema dokaza

- **Cilj:** Verifikovati stabilnost produkcione aplikacije i prikupiti svu dokumentaciju za predaju.
- **Zajednički zadaci (`@clan1` i `@clan2`):**
  - [ ] Detaljno testiranje svih korisničkih tokova (gost, kupac, osoblje, administrator) na produkcionom Vercel URL-u.
  - [ ] Provera responzivnosti na širinama `360px`, `390px`, `768px`, `1024px` i `1440px`.
  - [ ] Merenje performansi i SEO-a putem Google Lighthouse / PageSpeed Insights alata (cilj: Performance ≥ 90, Accessibility / Best Practices / SEO ≥ 95).
  - [ ] Prikupljanje screenshot-ova u `docs/screenshots/` i finalna provera pred predaju na Moodle do **27.12.2026.**

## 4. Čeklista dokaza za predaju na Moodle (rok: 27.12.2026.)

Pre konačne predaje projekta na Moodle platformu, potrebno je proveriti i priložiti sledeće stavke:

- [ ] **Javni URL produkcione aplikacije** na Vercel-u (`main` grana) sa aktivnim SSL sertifikatom i napunjenom bazom (`npm run db:seed`).
- [ ] **Link ka GitHub repozitorijumu** (`https://github.com/aleksarandjelovic1/hairstudio-savic`) sa vidljivom istorijom commit-ova oba člana tima, Pull Request-ovima i zelenim GitHub Actions CI proverama.
- [ ] **Dokumentacija u repozitorijumu (`docs/`):**
  - [ ] `docs/DB.md`
  - [ ] `docs/Tech.md`
  - [ ] `docs/PRD.md`
  - [ ] `docs/Plan.md`
- [ ] **Vizuelni dokazi (`docs/screenshots/`):**
  - [ ] Početna stranica (desktop `1440px` i mobilni prikaz `390px`) sa svim sekcijama (Hero, Moj rad, Cenovnik, Newsletter baner, O meni, App Promo, Footer).
  - [ ] Katalog proizvoda sa aktivnim filterima i pretragom bez dijakritika (`sampon` → `Šampon`).
  - [ ] Detalj proizvoda sa prikazanim Upsell („Nadogradi“) i Cross-sell („Dopuni“) blokovima i verifikovanom recenzijom.
  - [ ] Korpa sa primenjenim kuponom (`WELCOME10` ili `SAVIC500`) i ekran simulacije kartičnog plaćanja (`/checkout/placanje/[id]`).
  - [ ] Admin Dashboard (`/admin`) sa 4 KPI kartice i Recharts grafikonima za 25 seed porudžbina.
  - [ ] Admin upravljanje proizvodima (prikaz opcije brisanja za `admin` ulogu).
  - [ ] Aktivni Botpress chatbot u razgovoru sa korisnikom (prikaz odgovora na pitanja o uslugama/aplikaciji/preparatima).
  - [ ] Brevo kontrolna tabla sa upisanim kontaktima po segmentima i prikaz HTML newsletter šablona (`emails/newsletter-base.html`).
  - [ ] Google Lighthouse / PageSpeed Insights izveštaj sa ostvarenim ciljnim ocenama.
>>>>>>> f9e882833cc1364ebf231c33ad320c0ba64be89a
