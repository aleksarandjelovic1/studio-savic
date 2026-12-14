# Šema baze podataka — Savić Studio (`docs/DB.md`)

Ovaj dokument predstavlja primarni izvor istine za model podataka, PostgreSQL/Supabase šemu, sigurnosne polise (RLS), okidače (triggers) i inicijalno punjenje baze (seed) za veb portal **Savić Studio**.

---

## 1. Osnovne smernice i arhitektura podataka

* **SUBP:** PostgreSQL (Supabase)
* **Opseg podataka:** Baza podataka obuhvata isključivo entitete potrebne za korisnike, katalog fizičkih proizvoda (preparata), korpu/porudžbine, recenzije, kupone i newsletter pretplatnike.
* **Van obima baze:** Usluge salona (5 statičnih stavki u kodu) i zakazivanje termina (eksterna mobilna aplikacija) nemaju tabele niti kolone u bazi podataka.
* **MVP model zaliha:** Kolona `stock` postoji na tabeli `products` radi prikaza dostupnosti, ali se stanje zaliha **ne umanjuje automatski** prilikom kreiranja ili plaćanja porudžbine.
* **Server-side obračun cena:** Svi iznosi (`unit_price`, `subtotal`, `discount_total`, `shipping_total`, `total`) računaju se isključivo na serveru prilikom obrade porudžbine, u valuti **RSD** (`numeric(10, 2)`).

---

## 2. PostgreSQL ekstenzije

```sql
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "unaccent";
```

*Napomena za `unaccent`:* Radi stabilne pretrage bez dijakritika (npr. „sampon“ pronalazi „Šampon“), definiše se `IMMUTABLE` omotač funkcija:

```sql
CREATE OR REPLACE FUNCTION public.immutable_unaccent(text)
RETURNS text
LANGUAGE sql
IMMUTABLE PARALLEL SAFE STRICT
AS $$
  SELECT public.unaccent('public.unaccent', $1);
$$;
```

---

## 3. Enum tipovi

```sql
CREATE TYPE public.user_role AS ENUM ('customer', 'staff', 'admin');
CREATE TYPE public.discount_type AS ENUM ('percent', 'fixed');
CREATE TYPE public.order_status AS ENUM ('pending', 'paid', 'processing', 'completed', 'cancelled');
CREATE TYPE public.payment_method AS ENUM ('card', 'cod');
CREATE TYPE public.payment_status AS ENUM ('unpaid', 'paid', 'failed');
CREATE TYPE public.delivery_method AS ENUM ('delivery', 'pickup');
CREATE TYPE public.added_via_source AS ENUM ('direct', 'upsell', 'cross_sell');
CREATE TYPE public.subscriber_status AS ENUM ('subscribed', 'unsubscribed', 'pending');
```

---

## 4. Definicija tabela (DDL)

### 4.1 `profiles`
Proširenje Supabase `auth.users` tabele sa podacima profila i ulogom (RBAC).

```sql
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  phone text,
  avatar_url text,
  role public.user_role NOT NULL DEFAULT 'customer',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
```

### 4.2 `categories`
Kategorije preparata za kosu i bradu.

```sql
CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
```

### 4.3 `products`
Katalog preparata. Sadrži veze za Upsell i Cross-sell preporuke.

```sql
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  short_description text NOT NULL,
  description text NOT NULL,
  price numeric(10, 2) NOT NULL CHECK (price >= 0),
  sale_price numeric(10, 2) CHECK (sale_price IS NULL OR (sale_price >= 0 AND sale_price < price)),
  stock integer NOT NULL DEFAULT 10 CHECK (stock >= 0),
  brand text NOT NULL,
  hair_type text,
  size_label text NOT NULL,
  images text[] NOT NULL DEFAULT '{}',
  upsell_ids uuid[] NOT NULL DEFAULT '{}',
  cross_sell_ids uuid[] NOT NULL DEFAULT '{}',
  avg_rating numeric(3, 2) NOT NULL DEFAULT 0.00 CHECK (avg_rating >= 0 AND avg_rating <= 5),
  review_count integer NOT NULL DEFAULT 0 CHECK (review_count >= 0),
  seo_title text,
  seo_description text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_products_category_id ON public.products(category_id);
CREATE INDEX idx_products_is_active ON public.products(is_active);
CREATE INDEX idx_products_search_trgm ON public.products
  USING gin (public.immutable_unaccent(lower(name || ' ' || brand || ' ' || short_description)) gin_trgm_ops);
```

### 4.4 `wishlist_items`
Lista želja prijavljenih korisnika.

```sql
CREATE TABLE public.wishlist_items (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, product_id)
);
```

### 4.5 `reviews`
Ocene i komentari korisnika za proizvode (jedna recenzija po korisniku za isti proizvod).

```sql
CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text,
  is_verified_purchase boolean NOT NULL DEFAULT false,
  is_hidden boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, user_id)
);

CREATE INDEX idx_reviews_product_id ON public.reviews(product_id);
```

### 4.6 `coupons`
Promo kodovi za popuste u korpi i na checkout-u.

```sql
CREATE TABLE public.coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  discount_type public.discount_type NOT NULL,
  discount_value numeric(10, 2) NOT NULL CHECK (discount_value > 0),
  min_order_amount numeric(10, 2) NOT NULL DEFAULT 0 CHECK (min_order_amount >= 0),
  max_uses integer CHECK (max_uses IS NULL OR max_uses > 0),
  used_count integer NOT NULL DEFAULT 0 CHECK (used_count >= 0),
  valid_from timestamptz NOT NULL DEFAULT now(),
  valid_until timestamptz,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
```

### 4.7 `orders`
Evidencija porudžbina i simuliranog toka plaćanja.

```sql
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL UNIQUE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  status public.order_status NOT NULL DEFAULT 'pending',
  payment_method public.payment_method NOT NULL,
  payment_status public.payment_status NOT NULL DEFAULT 'unpaid',
  delivery_method public.delivery_method NOT NULL,
  shipping_address jsonb,
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  customer_email text NOT NULL,
  subtotal numeric(10, 2) NOT NULL CHECK (subtotal >= 0),
  discount_total numeric(10, 2) NOT NULL DEFAULT 0 CHECK (discount_total >= 0),
  shipping_total numeric(10, 2) NOT NULL DEFAULT 0 CHECK (shipping_total >= 0),
  total numeric(10, 2) NOT NULL CHECK (total >= 0),
  coupon_code text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_orders_user_id ON public.orders(user_id);
CREATE INDEX idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX idx_orders_status ON public.orders(status);
```

### 4.8 `order_items`
Stavke porudžbine sa snimkom cene u trenutku kupovine i izvorom dodavanja (`added_via`).

```sql
CREATE TABLE public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  unit_price numeric(10, 2) NOT NULL CHECK (unit_price >= 0),
  quantity integer NOT NULL CHECK (quantity > 0),
  line_total numeric(10, 2) NOT NULL CHECK (line_total >= 0),
  added_via public.added_via_source NOT NULL DEFAULT 'direct'
);

CREATE INDEX idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX idx_order_items_product_id ON public.order_items(product_id);
```

### 4.9 `newsletter_subscribers`
Pretplatnici na newsletter sa segmentacijom za Brevo sinhronizaciju.

```sql
CREATE TABLE public.newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  full_name text,
  segments text[] NOT NULL DEFAULT '{general}',
  consent_given boolean NOT NULL DEFAULT false,
  status public.subscriber_status NOT NULL DEFAULT 'subscribed',
  brevo_synced boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
```

---

## 5. Funkcije i okidači (Triggers)

### 5.1 Automatsko ažuriranje `updated_at`
```sql
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_products_updated_at BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_reviews_updated_at BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_orders_updated_at BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_newsletter_updated_at BEFORE UPDATE ON public.newsletter_subscribers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
```

### 5.2 Kreiranje profila pri registraciji (`handle_new_user`)
```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''),
    NEW.raw_user_meta_data->>'avatar_url',
    'customer'
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### 5.3 Zaštita uloge profila (`guard_profile_update`)
Sprečava korisnike koji nisu `admin` (uključujući i `staff` i `customer`) da izmene kolonu `role`.

```sql
CREATE OR REPLACE FUNCTION public.guard_profile_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  caller_role public.user_role;
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    SELECT role INTO caller_role FROM public.profiles WHERE id = auth.uid();
    IF caller_role IS DISTINCT FROM 'admin' THEN
      RAISE EXCEPTION 'Samo administrator može menjati ulogu korisnika.';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_guard_profile_update
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_update();
```

### 5.4 Preračunavanje prosečne ocene proizvoda (`recalculate_product_rating`)
```sql
CREATE OR REPLACE FUNCTION public.recalculate_product_rating()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  target_product_id uuid;
BEGIN
  target_product_id := COALESCE(NEW.product_id, OLD.product_id);

  UPDATE public.products
  SET
    review_count = (
      SELECT COUNT(*)
      FROM public.reviews
      WHERE product_id = target_product_id AND is_hidden = false
    ),
    avg_rating = COALESCE((
      SELECT ROUND(AVG(rating)::numeric, 2)
      FROM public.reviews
      WHERE product_id = target_product_id AND is_hidden = false
    ), 0.00)
  WHERE id = target_product_id;

  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER trg_recalculate_product_rating
  AFTER INSERT OR UPDATE OR DELETE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.recalculate_product_rating();
```

### 5.5 Pretraga proizvoda bez dijakritika (`search_products`)
```sql
CREATE OR REPLACE FUNCTION public.search_products(search_query text)
RETURNS SETOF public.products
LANGUAGE sql
STABLE
AS $$
  SELECT *
  FROM public.products
  WHERE is_active = true
    AND (
      trim(search_query) = ''
      OR public.immutable_unaccent(lower(name || ' ' || brand || ' ' || short_description))
         LIKE '%' || public.immutable_unaccent(lower(trim(search_query))) || '%'
      OR similarity(
         public.immutable_unaccent(lower(name)),
         public.immutable_unaccent(lower(trim(search_query)))
      ) > 0.25
    )
  ORDER BY
    similarity(
      public.immutable_unaccent(lower(name)),
      public.immutable_unaccent(lower(trim(search_query)))
    ) DESC,
    created_at DESC
  LIMIT 6;
$$;
```

---

## 6. Row Level Security (RLS) polise

Pomoćna funkcija za proveru uloge trenutno prijavljenog korisnika:

```sql
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;
```

Uključivanje RLS-a na svim tabelama:

```sql
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
```

### Pregled polisa po tabelama

1. **`profiles`**
   * `SELECT`: Korisnik vidi svoj profil; `staff` i `admin` vide sve profile.
   * `UPDATE`: Korisnik menja svoj profil (uz trigger `guard_profile_update`); `admin` može menjati sve profile.
2. **`categories`**
   * `SELECT`: Javno dostupne aktivne kategorije (`is_active = true`); `staff` i `admin` vide sve.
   * `INSERT / UPDATE`: `staff` i `admin`.
   * `DELETE`: Isključivo `admin`.
3. **`products`**
   * `SELECT`: Javno dostupni aktivni proizvodi (`is_active = true`); `staff` i `admin` vide sve.
   * `INSERT / UPDATE`: `staff` i `admin` (`staff` može deaktivirati proizvod postavljanjem `is_active = false`).
   * `DELETE`: **Isključivo `admin`** (omogućeno trajno brisanje proizvoda iz baze).
4. **`wishlist_items`**
   * `ALL`: Korisnik upravlja isključivo svojim stavkama (`user_id = auth.uid()`).
5. **`reviews`**
   * `SELECT`: Javno vidljive recenzije gde je `is_hidden = false`; autor vidi svoju recenziju; `staff` i `admin` vide sve.
   * `INSERT / UPDATE`: Prijavljeni korisnik za sopstvenu recenziju (`user_id = auth.uid()`).
   * `UPDATE` (moderacija `is_hidden`) / `DELETE`: `staff` i `admin`.
6. **`coupons`**
   * `SELECT`: Javno nije direktno čitljivo (validacija ide preko server API rute sa `service_role` ili sigurnosne funkcije); `admin` ima pun `ALL` pristup.
7. **`orders`**
   * `SELECT`: Korisnik vidi svoje porudžbine (`user_id = auth.uid()`); `staff` i `admin` vide sve porudžbine.
   * `INSERT`: Prijavljeni korisnik kreira porudžbinu za sebe (`user_id = auth.uid()`) ili putem server API rute.
   * `UPDATE`: `staff` i `admin` (promena statusa u MVP toku).
8. **`order_items`**
   * `SELECT`: Korisnik vidi stavke svojih porudžbina; `staff` i `admin` vide sve.
   * `INSERT`: Prilikom kreiranja porudžbine (server-side / vlasnik porudžbine).
9. **`newsletter_subscribers`**
   * `INSERT / UPDATE`: Putem javne API rute `/api/newsletter` (koristi `service_role` za upis i Brevo sinhronizaciju).
   * `SELECT / DELETE`: Isključivo `admin`.

```sql
-- Profiles
CREATE POLICY "profiles_select" ON public.profiles FOR SELECT
  USING (id = auth.uid() OR public.current_user_role() IN ('staff', 'admin'));
CREATE POLICY "profiles_update" ON public.profiles FOR UPDATE
  USING (id = auth.uid() OR public.current_user_role() = 'admin');

-- Categories
CREATE POLICY "categories_select" ON public.categories FOR SELECT
  USING (is_active = true OR public.current_user_role() IN ('staff', 'admin'));
CREATE POLICY "categories_write" ON public.categories FOR ALL
  USING (public.current_user_role() IN ('staff', 'admin'));

-- Products (Admin može da obriše proizvod, Staff može da kreira i menja/deaktivira)
CREATE POLICY "products_select" ON public.products FOR SELECT
  USING (is_active = true OR public.current_user_role() IN ('staff', 'admin'));
CREATE POLICY "products_insert" ON public.products FOR INSERT
  WITH CHECK (public.current_user_role() IN ('staff', 'admin'));
CREATE POLICY "products_update" ON public.products FOR UPDATE
  USING (public.current_user_role() IN ('staff', 'admin'));
CREATE POLICY "products_delete_admin" ON public.products FOR DELETE
  USING (public.current_user_role() = 'admin');

-- Wishlist
CREATE POLICY "wishlist_owner" ON public.wishlist_items FOR ALL
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Reviews
CREATE POLICY "reviews_select" ON public.reviews FOR SELECT
  USING (is_hidden = false OR user_id = auth.uid() OR public.current_user_role() IN ('staff', 'admin'));
CREATE POLICY "reviews_insert" ON public.reviews FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND user_id = auth.uid());
CREATE POLICY "reviews_update" ON public.reviews FOR UPDATE
  USING (user_id = auth.uid() OR public.current_user_role() IN ('staff', 'admin'));
CREATE POLICY "reviews_delete" ON public.reviews FOR DELETE
  USING (user_id = auth.uid() OR public.current_user_role() IN ('staff', 'admin'));

-- Coupons
CREATE POLICY "coupons_admin_all" ON public.coupons FOR ALL
  USING (public.current_user_role() = 'admin');

-- Orders
CREATE POLICY "orders_select" ON public.orders FOR SELECT
  USING (user_id = auth.uid() OR public.current_user_role() IN ('staff', 'admin'));
CREATE POLICY "orders_insert" ON public.orders FOR INSERT
  WITH CHECK (user_id = auth.uid());
CREATE POLICY "orders_update_staff" ON public.orders FOR UPDATE
  USING (public.current_user_role() IN ('staff', 'admin'));

-- Order Items
CREATE POLICY "order_items_select" ON public.order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id
        AND (o.user_id = auth.uid() OR public.current_user_role() IN ('staff', 'admin'))
    )
  );
CREATE POLICY "order_items_insert" ON public.order_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id AND o.user_id = auth.uid()
    )
  );

-- Newsletter
CREATE POLICY "newsletter_admin_select" ON public.newsletter_subscribers FOR SELECT
  USING (public.current_user_role() = 'admin');
CREATE POLICY "newsletter_admin_delete" ON public.newsletter_subscribers FOR DELETE
  USING (public.current_user_role() = 'admin');
```

---

## 7. Deterministička Seed skripta (`scripts/seed.ts`)

Skripta se pokreće komandom `npm run db:seed` (koristi `SUPABASE_SERVICE_ROLE_KEY`) i deterministički puni bazu bez duplikata (`upsert`).

### 7.1 Testni korisnici (`auth.users` + `profiles`)
* **Admin:** `admin@savicstudio.rs` (`role: 'admin'`, Strahinja Savić)
* **Staff:** `staff@savicstudio.rs` (`role: 'staff'`, Frizer Asistent)
* **Kupci (3 demo naloga):** `marko@example.com`, `nikola@example.com`, `stefan@example.com` (`role: 'customer'`)

### 7.2 Kategorije (3 kategorije)
1. `stilizovanje` — **Stilizovanje kose** (`sort_order: 1`)
2. `nega-kose` — **Nega kose** (`sort_order: 2`)
3. `nega-brade-i-setovi` — **Nega brade i setovi** (`sort_order: 3`)

### 7.3 Katalog proizvoda (6 proizvoda sa Upsell / Cross-sell vezama)

| # | Slug | Naziv | Kategorija | Cena (RSD) | Akcijska cena | Upsell IDs | Cross-sell IDs |
|---|---|---|---|---|---|---|---|
| 1 | `matt-pomada-100ml` | Matt pomada 100 ml | `stilizovanje` | `1.490` | — | `[#2]` | `[#3, #4]` |
| 2 | `matt-pomada-340ml` | Matt pomada 340 ml | `stilizovanje` | `2.890` | `2.590` | `[#6]` | `[#3, #4]` |
| 3 | `sampon-za-masnu-kosu-250ml` | Šampon za masnu kosu 250 ml | `nega-kose` | `1.390` | — | `[#5]` | `[#1]` |
| 4 | `ulje-za-bradu-30ml` | Ulje za bradu 30 ml | `nega-brade-i-setovi` | `1.590` | — | `[#6]` | `[#1, #3]` |
| 5 | `profesionalni-sampon-farbana-kosa-1l` | Profesionalni šampon za farbanu kosu 1 l | `nega-kose` | `3.190` | `2.890` | `[#6]` | `[#1]` |
| 6 | `barber-paket-nega` | Barber paket nega | `nega-brade-i-setovi` | `4.490` | `3.990` | `[]` *(vrh lanca)* | `[#5]` |

### 7.4 Testni kuponi (4 kupona)
1. `WELCOME10` — `percent`, vrednost `10` (10%), `min_order_amount: 0`, `max_uses: null`, aktivan.
2. `SAVIC500` — `fixed`, vrednost `500` (500 RSD), `min_order_amount: 3000`, `max_uses: 100`, aktivan.
3. `LETO15` — `percent`, vrednost `15`, `valid_until` u prošlosti (istekao kupon za testiranje validacije).
4. `LIMIT1` — `fixed`, vrednost `1000`, `max_uses: 1`, `used_count: 1` (potrošen kupon za testiranje validacije).

### 7.5 Determinističkih 25 porudžbina (poslednjih 90 dana)
Seed skripta generiše tačno **25 porudžbina** (`ORD-2026-0001` do `ORD-2026-0025`) raspoređenih kroz poslednjih 90 dana koristeći fiksni PRNG seed (kako bi grafikoni na `/admin` uvek izgledali identično i bogato):
* **Raspodela statusa:** 14 `completed`, 4 `paid`, 3 `processing`, 2 `pending`, 2 `cancelled`.
* **Izvori stavki (`added_via`):** ~60% `direct`, ~22% `upsell`, ~18% `cross_sell` (radi prikaza konverzije preporuka na Admin Dashboard-u).
* **Recenzije:** Uz završenih 14 porudžbina generiše se 10 realističnih recenzija na srpskom jeziku sa oznakom `is_verified_purchase = true`, što automatski pokreće `recalculate_product_rating()` i popunjava prosečne ocene svih 6 proizvoda.