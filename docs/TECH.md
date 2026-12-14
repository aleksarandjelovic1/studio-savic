# Tehnička arhitektura i specifikacija — Savić Studio (`docs/Tech.md`)

Ovaj dokument definiše softversku arhitekturu, strukturu projekta, dizajn sistem, API ugovore, integracije, SEO strategiju i CI/CD pipeline za veb portal **Savić Studio** (`lang="sr"`). U slučaju neslaganja sa `PRD.md` ili `Plan.md`, ovaj dokument ima prednost (odmah nakon `DB.md`).

---

## 1. Tehnološki stek

* **Framework i jezik:** Next.js (najnoviji App Router sa `src/proxy.ts` za presretanje zahteva i sesija), React, TypeScript (`strict: true`).
* **Stilizovanje i UI:** Tailwind CSS v4 (CSS-first `@theme` konfiguracija u `src/app/globals.css`), sopstvene modularne UI komponente građene uz `class-variance-authority`, `clsx`, `tailwind-merge` i `lucide-react`.
* **Baza podataka i Auth:** Supabase (PostgreSQL, Supabase Auth sa Email/Password i **Google OAuth** prijavom, Row Level Security).
* **Upravljanje stanjem i validacija:** Zustand sa `localStorage` perzistencijom (korpa na klijentu) + `zod` za striktnu klijentsku i serversku validaciju.
* **Analitika (Admin Dashboard):** Recharts za interaktivne grafikone prihoda, statusa i konverzije preporuka.
* **Eksterne integracije:**
  * **Botpress:** Webchat skripta (`strategy="lazyOnload"`), sakrivena na `/admin/*` rutama.
  * **Brevo:** REST API integracija za prijavu i segmentaciju newsletter pretplatnika + brendirani HTML email šablon (`emails/newsletter-base.html`).
  * **Društvene mreže:** Direktni linkovi ka Instagram profilu `@savicstudio` (bez ugrađenog Instagram feed-a), social share dugmad na proizvodima i Google OAuth prijava.
* **Hosting i CI/CD:** Vercel (Production na `main`, Preview na `dev` i PR-ovima) + GitHub Actions (`lint`, `tsc --noEmit`, `build`).

---

## 2. Struktura direktorijuma (`src/`)

```text
hairstudio-savic/
├── .github/workflows/ci.yml        # GitHub Actions (lint, typecheck, build)
├── docs/                           # Projektna dokumentacija (DB.md, Tech.md, PRD.md, Plan.md)
├── emails/
│   └── newsletter-base.html        # Responzivni HTML šablon za Brevo kampanje (600px)
├── public/
│   └── images/                     # Statički lokalni asseti (hero, radovi, proizvodi)
├── scripts/
│   └── seed.ts                     # Deterministička seed skripta (npm run db:seed)
├── supabase/
│   └── migrations/                 # SQL migracije usklađene sa docs/DB.md
└── src/
    ├── proxy.ts                    # Next.js Proxy (osvežavanje Supabase sesije i RBAC zaštita ruta)
    ├── types/
    │   └── database.ts             # TypeScript tipovi generisani iz PostgreSQL šeme
    ├── hooks/
    │   ├── useCart.ts              # Zustand store za korpu (dodavanje sa added_via, količine, kupon)
    │   └── useDebounce.ts          # Debounce hook (~250ms) za pretragu u realnom vremenu
    ├── lib/
    │   ├── supabase/
    │   │   ├── client.ts           # Browser Supabase klijent
    │   │   ├── server.ts           # Server Components / Route Handlers Supabase klijent
    │   │   └── admin.ts            # Service-role klijent (isključivo za server API rute)
    │   ├── auth/
    │   │   └── guards.ts           # requireUser(), requireRole(['staff', 'admin'])
    │   ├── data/
    │   │   ├── products.ts         # Upiti za katalog, filtere, pretragu, Upsell i Cross-sell
    │   │   ├── orders.ts           # Upiti za korisničke i admin porudžbine + analitika
    │   │   └── reviews.ts          # Upiti za recenzije i proveru verifikovane kupovine
    │   ├── pricing/
    │   │   └── calculator.ts       # Server-side obračun cena, popusta (kupona) i dostave (RSD)
    │   ├── payments/
    │   │   └── mockGateway.ts      # Logika simuliranog kartičnog plaćanja (PAYMENT_MODE=mock)
    │   ├── content/
    │   │   ├── services.ts         # Statičan niz od 5 usluga salona (cenovnik)
    │   │   └── salon.ts            # Osnovni podaci o brendu Savić Studio, Instagram link, app store linkovi
    │   ├── seo/
    │   │   └── jsonld.ts           # Generatori za HairSalon, Product, ItemList i BreadcrumbList šeme
    │   └── utils/
    │       └── format.ts           # Formatiranje cena u RSD (npr. "1.500 RSD") i datuma
    ├── components/
    │   ├── ui/                     # Button, Input, Select, Badge, Card, Modal, Drawer, Toast, Skeleton
    │   ├── layout/                 # Navbar, MobileMenu, Footer, Container
    │   ├── home/                   # Hero, HeroImage, TestimonialCard, WorkGallery, PricingGrid, NewsletterBanner, AboutSection, StatCard, AppPromoSection
    │   ├── catalog/                # ProductCard, ProductGrid, SearchBar, FilterSidebar, SortSelect
    │   ├── product/                # ProductGallery, ProductInfo, UpsellBlock, CrossSellBlock, ReviewList, ReviewForm, WishlistButton, ShareButtons
    │   ├── cart/                   # CartItemRow, CartSummary, CouponForm, EmptyCart
    │   ├── checkout/               # CheckoutForm, DeliverySelector, PaymentSelector, MockCardSimulator
    │   ├── admin/                  # AdminSidebar, KpiCards, RevenueChart, TopProductsChart, OrderStatusChart, ProductForm, OrdersTable
    │   ├── chat/                   # BotpressWidget (client wrapper sa proverom putanje)
    │   └── seo/                    # JsonLd skript komponenta
    └── app/
        ├── globals.css             # Tailwind v4 @theme tokeni i tipografske klase
        ├── layout.tsx              # Root layout (lang="sr", Bricolage_Grotesque + Geist, BotpressWidget)
        ├── sitemap.ts              # Dinamički XML sitemap
        ├── robots.ts               # Pravila indeksiranja (zabrana za /admin, /nalog, /checkout, /api)
        ├── (site)/                 # Javne stranice sa Navbar-om i Footer-om
        │   ├── page.tsx            # Landing page (SSG)
        │   ├── proizvodi/
        │   │   ├── page.tsx        # Katalog proizvoda (SSR + URL filteri)
        │   │   └── [slug]/page.tsx # Detalj proizvoda (SSG + ISR)
        │   ├── kategorija/[slug]/page.tsx # Proizvodi po kategoriji (ISR)
        │   ├── korpa/page.tsx      # Pregled korpe (CSR)
        │   └── newsletter/odjava/page.tsx # Odjava sa newsletter-a (SSR)
        ├── (auth)/
        │   ├── prijava/page.tsx
        │   ├── registracija/page.tsx
        │   └── auth/callback/route.ts # OAuth & email verifikacija callback
        ├── (checkout)/             # Zaštićeni tok kupovine
        │   ├── checkout/page.tsx
        │   ├── checkout/placanje/[id]/page.tsx
        │   ├── checkout/uspeh/page.tsx
        │   └── checkout/otkazano/page.tsx
        ├── (account)/              # Korisnički profil (zaštićeno)
        │   └── nalog/
        │       ├── page.tsx
        │       ├── porudzbine/page.tsx
        │       ├── porudzbine/[id]/page.tsx
        │       └── lista-zelja/page.tsx
        ├── (admin)/                # Admin & Staff panel (RBAC zaštićeno)
        │   └── admin/
        │       ├── page.tsx        # Analitika prodaje (KPI + Recharts)
        │       ├── porudzbine/page.tsx
        │       ├── porudzbine/[id]/page.tsx
        │       ├── proizvodi/page.tsx
        │       ├── proizvodi/novo/page.tsx
        │       ├── proizvodi/[id]/page.tsx
        │       ├── kategorije/page.tsx
        │       ├── recenzije/page.tsx
        │       ├── kuponi/page.tsx
        │       ├── korisnici/page.tsx
        │       └── newsletter/page.tsx
        └── api/                    # Backend API Route Handlers
            ├── products/search/route.ts
            ├── wishlist/route.ts
            ├── reviews/route.ts
            ├── coupons/validate/route.ts
            ├── checkout/route.ts
            ├── checkout/simulate/route.ts
            ├── newsletter/route.ts
            └── admin/
                ├── products/route.ts
                ├── products/[id]/route.ts
                └── orders/[id]/status/route.ts
```

---

## 3. Dizajn sistem i pravila za UI

* **Figma referenca:** U Figmi (`node 218:447`) dizajniran je **isključivo desktop prikaz početne stranice (`/`)**. Svi ostali ekrani (katalog, detalj proizvoda, korpa, checkout, simulacija plaćanja, autentifikacija, korisnički nalog, admin dashboard i CRUD forme), kao i tablet/mobilni prikazi, generišu se direktno u kodu uz striktno poštovanje definisanih tokena.
* **Zabrana hardkodovanih boja:** Zabranjeno je korišćenje hex vrednosti u komponentama; koriste se isključivo CSS promenljive i Tailwind klase definisane u `src/app/globals.css`.

### 3.1 Tokeni boja (`src/app/globals.css`)

```css
@import "tailwindcss";

@theme {
  --color-brand: #7A1E2B;
  --color-brand-light: #942738;
  --color-background: #161717;
  --color-surface: #222423;
  --color-surface-2: #2D2F2F;
  --color-surface-3: #363838;
  --color-foreground: #F2EFE9;
  --color-border: #D1CDC2;
  --color-star: #B59A6D;
  --color-success: #2E6F40;
  --color-danger: #B3261E;

  --font-display: var(--font-bricolage), sans-serif;
  --font-sans: var(--font-geist), sans-serif;
}
```

### 3.2 Tipografija i geometrija

* **Fontovi (`next/font/google` sa `subsets: ['latin', 'latin-ext']`):**
  * Naslovi: `Bricolage_Grotesque` (`weight: '500'`, varijabla `--font-bricolage`)
  * Telo i UI: `Geist` (`weight: ['400', '500', '600']`, varijabla `--font-geist`)
* **Tipografske klase:**
  * `.text-display`: `font-size: clamp(3rem, 12vw, 8.75rem); line-height: 0.95; letter-spacing: -0.03em;`
  * `.text-section`: `font-size: clamp(2.25rem, 7vw, 6rem); line-height: 1.0;`
  * `.text-quote`: `font-size: 1.5rem; line-height: 1.4;`
* **Geometrija i raspored:**
  * `border-radius: 4px` na svim dugmadima, karticama, input poljima i slikama.
  * Glavna fotografija u Hero sekciji (`HeroImage`) ima okvir debljine `12px` u boji `--color-foreground` (`#F2EFE9`).
  * Maksimalna širina glavnog kontejnera je `1176px` (`1296px` za plutajući desktop Navbar).
  * Desktop grid kartica koristi 4 kolone (`276px` po koloni) sa razmakom `24px` (`gap-6`).

---

## 4. Server-side obračun cena i pravila naplate (`src/lib/pricing/calculator.ts`)

Klijent šalje isključivo listu `{ productId, quantity, addedVia }` i opcioni `couponCode`. Server nikada ne veruje cenama poslatim sa klijenta:

1. **Dohvatanje aktuelnih cena:** Iz tabele `products` učitavaju se `price`, `sale_price` i `is_active` za svaki prosleđeni `productId`. Jedinična cena je `sale_price ?? price`.
2. **Osnovica (`subtotal`):** Zbir `unit_price * quantity` za sve stavke.
3. **Validacija i obračun kupona (`discount_total`):**
   * Provera da li kupon postoji, da li je `is_active = true`, da li je trenutni datum između `valid_from` i `valid_until`, da li je `used_count < max_uses` (ako je `max_uses` definisan) i da li je `subtotal >= min_order_amount`.
   * Ako je `discount_type === 'percent'`: `Math.round(subtotal * (discount_value / 100))`.
   * Ako je `discount_type === 'fixed'`: `Math.min(discount_value, subtotal)`.
4. **Cena dostave (`shipping_total`):**
   * Preuzimanje u salonu (`delivery_method === 'pickup'`): `0 RSD`.
   * Kurirska dostava (`delivery_method === 'delivery'`): besplatna (`0 RSD`) za porudžbine gde je `(subtotal - discount_total) >= 4000`, inače `450 RSD`.
5. **Ukupan iznos (`total`):** `Math.max(0, subtotal - discount_total + shipping_total)`.

---

## 5. API ugovori (`src/app/api/**`)

Svi API endpoint-i koriste `zod` za validaciju ulaznih podataka i vraćaju standardizovan JSON odgovor (`{ data, error }`).

### 5.1 Javni i korisnički API endpoint-i

1. **`GET /api/products/search?q={string}`**
   * **Namena:** Pretraga proizvoda u realnom vremenu bez dijakritika.
   * **Logika:** Poziva PostgreSQL RPC funkciju `search_products(q)` i vraća najviše 6 aktivnih proizvoda (`id, slug, name, brand, price, sale_price, images`).

2. **`POST /api/coupons/validate`**
   * **Body:** `{ code: string, subtotal: number }`
   * **Logika:** Serverski proverava validnost kupona u tabeli `coupons` (koristeći `service_role` klijent jer tabela nije javno čitljiva). Vraća `{ valid: true, discountAmount, code, discountType, discountValue }` ili jasnu poruku greške na srpskom jeziku (npr. „Kupon je istekao“, „Minimalni iznos porudžbine je 3.000 RSD“).

3. **`POST /api/checkout`**
   * **Auth:** Obavezan prijavljeni korisnik (`requireUser()`).
   * **Body:** `{ items: Array<{ productId, quantity, addedVia }>, deliveryMethod: 'delivery' | 'pickup', paymentMethod: 'card' | 'cod', shippingAddress?: object, customerName: string, customerPhone: string, couponCode?: string, notes?: string }`
   * **Logika:**
     * Izračunava sve iznose na serveru (`calculator.ts`).
     * Generiše jedinstveni `order_number` (npr. `ORD-2026-XXXX`).
     * Upisuje red u `orders` i stavke u `order_items` (sa očuvanim `added_via`).
     * Ukoliko je primenjen validan kupon, uvećava `used_count` na tabeli `coupons`.
     * *Napomena (MVP):* Stanje zaliha (`products.stock`) se ne umanjuje.
     * Ako je `paymentMethod === 'cod'`, vraća `{ orderId, redirectUrl: '/checkout/uspeh?order=' + orderNumber }`.
     * Ako je `paymentMethod === 'card'`, vraća `{ orderId, redirectUrl: '/checkout/placanje/' + orderId }`.

4. **`POST /api/checkout/simulate`**
   * **Auth:** Obavezan vlasnik porudžbine.
   * **Body:** `{ orderId: string, outcome: 'success' | 'failed' | 'cancelled' }`
   * **Logika:** Radi isključivo kada je `PAYMENT_MODE=mock`. Ažurira `orders.payment_status` i `orders.status`:
     * `success` → `payment_status = 'paid'`, `status = 'paid'`, vraća `/checkout/uspeh`.
     * `failed` → `payment_status = 'failed'`, ostavlja porudžbinu neplaćenom uz prikaz greške na ekranu za ponovni pokušaj.
     * `cancelled` → `status = 'cancelled'`, vraća `/checkout/otkazano`.

5. **`POST /api/wishlist`**
   * **Auth:** Obavezan prijavljeni korisnik.
   * **Body:** `{ productId: string }`
   * **Logika:** Toggle akcija — dodaje ili uklanja proizvod iz `wishlist_items` za trenutnog korisnika.

6. **`POST /api/reviews`**
   * **Auth:** Obavezan prijavljeni korisnik.
   * **Body:** `{ productId: string, rating: number (1-5), comment?: string }`
   * **Logika:** Proverava u tabeli `orders` + `order_items` da li korisnik ima porudžbinu sa statusom `completed` koja sadrži dati proizvod; ako ima, postavlja `is_verified_purchase = true`. Upisuje/ažurira recenziju (trigger u bazi automatski preračunava `avg_rating` i `review_count`).

7. **`POST /api/newsletter`**
   * **Body:** `{ email: string, fullName?: string, segments: string[], consentGiven: boolean, website?: string }`
   * **Logika:** Proverava honeypot polje (`website` mora biti prazno) i `consentGiven === true`. Upisuje pretplatnika u `newsletter_subscribers` (`upsert` po email-u) i šalje zahtev ka Brevo Contacts API-ju sa mapiranim ID-jevima listi. Vraća potvrdu i podsećanje na promo kod `WELCOME10`.

### 5.2 Admin i Staff API endpoint-i

8. **`POST /api/admin/products`** (`staff`, `admin`) — Kreiranje novog proizvoda uz validaciju i definisanje `upsell_ids` / `cross_sell_ids`.
9. **`PATCH /api/admin/products/[id]`** (`staff`, `admin`) — Izmena podataka proizvoda, cena, preporuka ili deaktivacija (`is_active: false`).
10. **`DELETE /api/admin/products/[id]`** (isključivo `admin`) — Trajno brisanje proizvoda iz baze podataka.
11. **`PATCH /api/admin/orders/[id]/status`** (`staff`, `admin`) — Promena statusa porudžbine u MVP toku (`pending`, `paid`, `processing`, `completed`, `cancelled`).

---

## 6. Bezbednost, Autentifikacija i `src/proxy.ts`

* **Troslojna RBAC zaštita (`customer`, `staff`, `admin`):**
  1. **`src/proxy.ts`:** Presreće dolazne zahteve, osvežava Supabase Auth sesiju putem kolačića i vrši preusmeravanje neautentifikovanih korisnika sa `/nalog/*`, `/checkout/*` i `/admin/*` na `/prijava`. Za `/admin/*` proverava ulogu u `profiles` i blokira `customer` korisnike.
  2. **Server Guards (`src/lib/auth/guards.ts`):** Svaka zaštićena Server komponenta i API ruta poziva `requireUser()` ili `requireRole(['staff', 'admin'])` / `requireRole(['admin'])`.
  3. **Baza podataka (RLS + Triggeri):** PostgreSQL RLS polise i `guard_profile_update()` sprečavaju neovlašćeni pristup ili eskalaciju privilegija čak i pri direktnim upitima.
* **Google OAuth:** Konfigurisan preko Supabase Auth providera sa povratnom putanjom `/auth/callback` koja razmenjuje OAuth kod za sesiju i preusmerava korisnika na željenu stranicu.

---

## 7. Eksterne integracije

### 7.1 Botpress Chatbot (`src/components/chat/BotpressWidget.tsx`)
* Učitava se putem `next/script` sa `strategy="lazyOnload"` kako ne bi uticao na početno renderovanje i Core Web Vitals.
* Komponenta prati trenutnu putanju (`usePathname()`); ukoliko putanja počinje sa `/admin`, widget se ne renderuje.
* Konfigurisan sa bazom znanja salona **Savić Studio** (6 osnovnih tema + 7 potpitanja + fallback poruka sa direktnim linkom ka Instagram profilu `@savicstudio`).

### 7.2 Brevo Newsletter i Email šablon
* Sinhronizacija pretplatnika u 4 Brevo liste na osnovu izabranih segmenata (`general`, `color_care`, `pro_products`, `regular_visitors`).
* Fajl `emails/newsletter-base.html` sadrži tabelarni, responzivni HTML šablon širine `600px` usklađen sa tamnom temom brenda (`#161717` pozadina, `#222423` kartica, `#7A1E2B` CTA dugme, `#F2EFE9` tekst) i obaveznim `{{ unsubscribe }}` linkom u futeru.

### 7.3 Instagram integracija
* Koriste se isključivo zvanični linkovi ka Instagram profilu `@savicstudio` u Header-u, sekciji „O meni“, Footer-u i fallback poruci chatbot-a (bez ugrađenog Instagram feed-a na stranici).
* Na stranici detalja proizvoda (`/proizvodi/[slug]`) dostupna su dugmad za deljenje proizvoda (Viber, WhatsApp, Facebook, Copy Link / Web Share API).

---

## 8. SEO strategija i Responzivnost

* **Metapodaci i indeksiranje:** Dinamički `generateMetadata` na svim stranicama sa OpenGraph i Twitter karticama, jednim `<h1>` naslovom po stranici, generisanim `sitemap.ts` (uključuje sve aktivne proizvode i kategorije) i `robots.ts` (zabranjuje indeksiranje ruta `/admin`, `/nalog`, `/checkout`, `/api`).
* **Strukturirani podaci (JSON-LD):**
  * Početna stranica (`/`): `HairSalon` (naziv „Savić Studio“, lokacija Stari Banovci, Instagram link) + `ItemList` za 5 usluga iz cenovnika.
  * Detalj proizvoda (`/proizvodi/[slug]`): `Product` (cena u `RSD`, dostupnost, prosečna ocena i broj recenzija) + `BreadcrumbList`.
* **Responzivnost i performanse:**
  * Mobile-first pristup testiran na širinama: `360px`, `390px`, `768px`, `1024px` i `1440px`.
  * Ciljne vrednosti na Google Lighthouse (mobile): Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95.

---

## 9. Environment varijable i CI/CD Pipeline

### 9.1 Potrebne `.env` promenljive
```env
NEXT_PUBLIC_SITE_URL=https://savicstudio.rs
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

PAYMENT_MODE=mock

NEXT_PUBLIC_BOTPRESS_BOT_ID=
NEXT_PUBLIC_BOTPRESS_CLIENT_ID=

BREVO_API_KEY=
BREVO_LIST_GENERAL=
BREVO_LIST_COLOR_CARE=
BREVO_LIST_PRO_PRODUCTS=
BREVO_LIST_REGULAR=

NEXT_PUBLIC_INSTAGRAM_URL=https://www.instagram.com/savicstudio/
NEXT_PUBLIC_APP_STORE_URL=
NEXT_PUBLIC_PLAY_STORE_URL=
```

### 9.2 Vercel i GitHub Actions
* **GitHub Actions (`.github/workflows/ci.yml`):** Pokreće se na svaki Pull Request ka `dev` i `main` granama i izvršava `npm ci`, `npm run lint`, `npx tsc --noEmit` i `npm run build`.
* **Vercel Deployment:** Automatski Preview deploy za svaku `feat/*` granu i `dev`, dok spajanje u `main` automatski pokreće Production build.