import { createClient } from '@supabase/supabase-js';
import type { Database, Json } from '../src/types/database';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
    console.error(
        'Nedostaju NEXT_PUBLIC_SUPABASE_URL ili SUPABASE_SERVICE_ROLE_KEY u .env.local fajlu.'
    );
    process.exit(1);
}

const supabase = createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false,
    },
});

type UserRole = Database['public']['Enums']['user_role'];
type OrderStatus = Database['public']['Enums']['order_status'];
type PaymentMethod = Database['public']['Enums']['payment_method'];
type PaymentStatus = Database['public']['Enums']['payment_status'];
type DeliveryMethod = Database['public']['Enums']['delivery_method'];
type AddedViaSource = Database['public']['Enums']['added_via_source'];

interface SeedUserInput {
    email: string;
    password: string;
    fullName: string;
    phone: string;
    role: UserRole;
    address: {
        street: string;
        city: string;
        postalCode: string;
    };
}

interface SeededUser extends SeedUserInput {
    id: string;
}

interface SeededProduct {
    id: string;
    slug: string;
    name: string;
    unitPrice: number;
    upsellSlugs: string[];
    crossSellSlugs: string[];
}

const USERS_CONFIG: SeedUserInput[] = [
    {
        email: 'admin@savicstudio.rs',
        password: 'Password123!',
        fullName: 'Strahinja Savić',
        phone: '+381 64 111 2233',
        role: 'admin',
        address: {
            street: 'Grčka 14',
            city: 'Stari Banovci',
            postalCode: '22305',
        },
    },
    {
        email: 'staff@savicstudio.rs',
        password: 'Password123!',
        fullName: 'Frizer Asistent',
        phone: '+381 64 222 3344',
        role: 'staff',
        address: {
            street: 'Beogradska 22',
            city: 'Stari Banovci',
            postalCode: '22305',
        },
    },
    {
        email: 'marko@example.com',
        password: 'Password123!',
        fullName: 'Marko Petrović',
        phone: '+381 63 333 4455',
        role: 'customer',
        address: {
            street: 'Dunavska 45',
            city: 'Stari Banovci',
            postalCode: '22305',
        },
    },
    {
        email: 'nikola@example.com',
        password: 'Password123!',
        fullName: 'Nikola Jovanović',
        phone: '+381 65 444 5566',
        role: 'customer',
        address: {
            street: 'Cara Dušana 18',
            city: 'Nova Pazova',
            postalCode: '22330',
        },
    },
    {
        email: 'stefan@example.com',
        password: 'Password123!',
        fullName: 'Stefan Ilić',
        phone: '+381 60 555 6677',
        role: 'customer',
        address: {
            street: 'Kralja Petra I 72',
            city: 'Stara Pazova',
            postalCode: '22300',
        },
    },
];

function createDeterministicRng(seed: number): () => number {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

async function seedUsers(): Promise<SeededUser[]> {
    console.log('1/5 Upisivanje testnih korisnika...');

    const { data: listed, error: listError } =
        await supabase.auth.admin.listUsers({ page: 1, perPage: 100 });

    if (listError) {
        throw new Error(`Neuspešno čitanje korisnika: ${listError.message}`);
    }

    const existingUsers = listed?.users ?? [];
    const result: SeededUser[] = [];

    for (const item of USERS_CONFIG) {
        const found = existingUsers.find(
            (u) => u.email?.toLowerCase() === item.email.toLowerCase()
        );

        let userId = '';

        if (found) {
            userId = found.id;
            const { error: updateAuthErr } =
                await supabase.auth.admin.updateUserById(userId, {
                    password: item.password,
                    email_confirm: true,
                    user_metadata: { full_name: item.fullName },
                });
            if (updateAuthErr) {
                throw new Error(
                    `Neuspešno ažuriranje naloga ${item.email}: ${updateAuthErr.message}`
                );
            }
        } else {
            const { data: created, error: createAuthErr } =
                await supabase.auth.admin.createUser({
                    email: item.email,
                    password: item.password,
                    email_confirm: true,
                    user_metadata: { full_name: item.fullName },
                });
            if (createAuthErr || !created.user) {
                throw new Error(
                    `Neuspešno kreiranje naloga ${item.email}: ${createAuthErr?.message}`
                );
            }
            userId = created.user.id;
        }

        const { error: profileErr } = await supabase
            .from('profiles')
            .update({
                full_name: item.fullName,
                phone: item.phone,
                role: item.role,
            })
            .eq('id', userId);

        if (profileErr) {
            throw new Error(
                `Neuspešno ažuriranje profila ${item.email}: ${profileErr.message}`
            );
        }

        result.push({ ...item, id: userId });
    }

    console.log(`   -> Gotovo (${result.length} korisnika).`);
    return result;
}

async function seedCategories(): Promise<Record<string, string>> {
    console.log('2/5 Upisivanje kategorija...');

    const rows = [
        {
            slug: 'stilizovanje',
            name: 'Stilizovanje kose',
            description:
                'Mat pomade, paste i voskovi za dugotrajnu postojanost i prirodan izgled.',
            sort_order: 1,
            is_active: true,
        },
        {
            slug: 'nega-kose',
            name: 'Nega kose',
            description:
                'Profesionalni šamponi za dubinsko pranje, masno teme i zaštitu farbane kose.',
            sort_order: 2,
            is_active: true,
        },
        {
            slug: 'nega-brade-i-setovi',
            name: 'Nega brade i setovi',
            description:
                'Hranljiva ulja za bradu i kompletni poklon paketi za stilizovanje i negu.',
            sort_order: 3,
            is_active: true,
        },
    ];

    const { data, error } = await supabase
        .from('categories')
        .upsert(rows, { onConflict: 'slug' })
        .select('id, slug');

    if (error || !data) {
        throw new Error(`Neuspešan upis kategorija: ${error?.message}`);
    }

    const categoryIdsBySlug: Record<string, string> = {};
    for (const row of data) {
        categoryIdsBySlug[row.slug] = row.id;
    }

    console.log(`   -> Gotovo (${data.length} kategorije).`);
    return categoryIdsBySlug;
}

async function seedProducts(
    categoryIdsBySlug: Record<string, string>
): Promise<SeededProduct[]> {
    console.log('3/5 Upisivanje 6 proizvoda i preporuka...');

    const rows = [
        {
            category_id: categoryIdsBySlug['stilizovanje'],
            slug: 'matt-pomada-100ml',
            name: 'Matt pomada 100 ml',
            short_description:
                'Mat pasta za prirodan izgled i čvrstu postojanost bez slepljivanja.',
            description:
                'Profesionalna mat pomada formulisana za celodnevnu kontrolu frizure sa suvim, prirodnim finišem. Lako se nanosi, ne masti kosu i ispira se običnom vodom.',
            price: 1490,
            sale_price: null,
            stock: 25,
            brand: 'Savić Studio Pro',
            hair_type: 'Svi tipovi kose',
            size_label: '100 ml',
            images: ['/images/products/matt-pomada-100ml.jpg'],
            seo_title: 'Matt pomada 100 ml | Savić Studio',
            seo_description:
                'Profesionalna mat pasta za stilizovanje kose sa jakom postojanošću.',
            is_active: true,
        },
        {
            category_id: categoryIdsBySlug['stilizovanje'],
            slug: 'matt-pomada-340ml',
            name: 'Matt pomada 340 ml',
            short_description:
                'Ekonomično salonsko pakovanje mat pomade za svakodnevno stilizovanje.',
            description:
                'Veliko salonsko pakovanje naše najprodavanije mat pomade. Pruža snažnu teksturu i prirodan mat izgled uz značajnu uštedu po mililitru.',
            price: 2890,
            sale_price: 2590,
            stock: 15,
            brand: 'Savić Studio Pro',
            hair_type: 'Svi tipovi kose',
            size_label: '340 ml',
            images: ['/images/products/matt-pomada-340ml.jpg'],
            seo_title: 'Matt pomada 340 ml | Savić Studio',
            seo_description:
                'Ekonomično pakovanje mat pomade 340 ml po akcijskoj ceni.',
            is_active: true,
        },
        {
            category_id: categoryIdsBySlug['nega-kose'],
            slug: 'sampon-za-masnu-kosu-250ml',
            name: 'Šampon za masnu kosu 250 ml',
            short_description:
                'Dubinsko čišćenje temena i uklanjanje ostataka preparata bez isušivanja.',
            description:
                'Osvežavajući šampon za regulaciju sebuma koji temeljno uklanja višak masnoće i ostatke pomade, ostavljajući teme čistim i spremnim za novo stilizovanje.',
            price: 1390,
            sale_price: null,
            stock: 20,
            brand: 'Barber Lab',
            hair_type: 'Masna kosa',
            size_label: '250 ml',
            images: ['/images/products/sampon-za-masnu-kosu-250ml.jpg'],
            seo_title: 'Šampon za masnu kosu 250 ml | Savić Studio',
            seo_description: 'Dubinsko pranje i regulacija masnog temena bez isušivanja.',
            is_active: true,
        },
        {
            category_id: categoryIdsBySlug['nega-brade-i-setovi'],
            slug: 'ulje-za-bradu-30ml',
            name: 'Ulje za bradu 30 ml',
            short_description:
                'Omekšava dlaku, hidrira kožu ispod brade i daje blag drvenasti miris.',
            description:
                'Mešavina prirodnih hladno ceđenih ulja argana i jojobe koja sprečava perutanje kože, omekšava oštru dlaku brade i olakšava raščešljavanje.',
            price: 1590,
            sale_price: null,
            stock: 18,
            brand: 'Savić Studio Pro',
            hair_type: 'Brada i osetljiva koža',
            size_label: '30 ml',
            images: ['/images/products/ulje-za-bradu-30ml.jpg'],
            seo_title: 'Ulje za bradu 30 ml | Savić Studio',
            seo_description: 'Prirodno ulje za meku, negovanu i urednu bradu.',
            is_active: true,
        },
        {
            category_id: categoryIdsBySlug['nega-kose'],
            slug: 'profesionalni-sampon-farbana-kosa-1l',
            name: 'Profesionalni šampon za farbanu kosu 1 l',
            short_description:
                'Salonsko pakovanje od 1 l za zaštitu pigmenta, hidrataciju i sjaj.',
            description:
                'Blaga profesionalna formula bez agresivnih sulfata koja čuva intenzitet boje, obnavlja strukturu vlasi i obezbeđuje dugotrajan salonski efekat kod kuće.',
            price: 3190,
            sale_price: 2890,
            stock: 12,
            brand: 'Barber Lab',
            hair_type: 'Farbana i suva kosa',
            size_label: '1 l',
            images: ['/images/products/profesionalni-sampon-farbana-kosa-1l.jpg'],
            seo_title: 'Profesionalni šampon za farbanu kosu 1 l | Savić Studio',
            seo_description: 'Salonski šampon od 1 l za očuvanje boje i sjaja kose.',
            is_active: true,
        },
        {
            category_id: categoryIdsBySlug['nega-brade-i-setovi'],
            slug: 'barber-paket-nega',
            name: 'Barber paket nega',
            short_description:
                'Kompletan set za stilizovanje i negu kose i brade po posebnoj ceni.',
            description:
                'Premium poklon i dnevni set koji objedinjuje Matt pomadu 100 ml, Šampon za masnu kosu 250 ml i Ulje za bradu 30 ml u brendiranoj kutiji salona.',
            price: 4490,
            sale_price: 3990,
            stock: 10,
            brand: 'Savić Studio Pro',
            hair_type: 'Svi tipovi kose i brade',
            size_label: 'Set (3 proizvoda)',
            images: ['/images/products/barber-paket-nega.jpg'],
            seo_title: 'Barber paket nega | Savić Studio',
            seo_description: 'Kompletan barber set za negu kose i brade na akciji.',
            is_active: true,
        },
    ];

    const { data: upserted, error: upsertErr } = await supabase
        .from('products')
        .upsert(rows, { onConflict: 'slug' })
        .select('id, slug, name, price, sale_price');

    if (upsertErr || !upserted) {
        throw new Error(`Neuspešan upis proizvoda: ${upsertErr?.message}`);
    }

    const productIdsBySlug: Record<string, string> = {};
    for (const p of upserted) {
        productIdsBySlug[p.slug] = p.id;
    }

    const relations: Record<
        string,
        { upsellSlugs: string[]; crossSellSlugs: string[] }
    > = {
        'matt-pomada-100ml': {
            upsellSlugs: ['matt-pomada-340ml'],
            crossSellSlugs: ['sampon-za-masnu-kosu-250ml', 'ulje-za-bradu-30ml'],
        },
        'matt-pomada-340ml': {
            upsellSlugs: ['barber-paket-nega'],
            crossSellSlugs: ['sampon-za-masnu-kosu-250ml', 'ulje-za-bradu-30ml'],
        },
        'sampon-za-masnu-kosu-250ml': {
            upsellSlugs: ['profesionalni-sampon-farbana-kosa-1l'],
            crossSellSlugs: ['matt-pomada-100ml'],
        },
        'ulje-za-bradu-30ml': {
            upsellSlugs: ['barber-paket-nega'],
            crossSellSlugs: ['matt-pomada-100ml', 'sampon-za-masnu-kosu-250ml'],
        },
        'profesionalni-sampon-farbana-kosa-1l': {
            upsellSlugs: ['barber-paket-nega'],
            crossSellSlugs: ['matt-pomada-100ml'],
        },
        'barber-paket-nega': {
            upsellSlugs: [],
            crossSellSlugs: ['profesionalni-sampon-farbana-kosa-1l'],
        },
    };

    for (const slug of Object.keys(relations)) {
        const rel = relations[slug];
        const { error: relErr } = await supabase
            .from('products')
            .update({
                upsell_ids: rel.upsellSlugs.map((s) => productIdsBySlug[s]),
                cross_sell_ids: rel.crossSellSlugs.map((s) => productIdsBySlug[s]),
            })
            .eq('id', productIdsBySlug[slug]);

        if (relErr) {
            throw new Error(`Neuspešno povezivanje preporuka: ${relErr.message}`);
        }
    }

    const seededProducts: SeededProduct[] = upserted.map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        unitPrice: Number(p.sale_price ?? p.price),
        upsellSlugs: relations[p.slug]?.upsellSlugs ?? [],
        crossSellSlugs: relations[p.slug]?.crossSellSlugs ?? [],
    }));

    console.log(`   -> Gotovo (${seededProducts.length} proizvoda).`);
    return seededProducts;
}

async function seedCoupons(): Promise<void> {
    console.log('4/5 Upisivanje 4 testna kupona...');

    const coupons = [
        {
            code: 'WELCOME10',
            discount_type: 'percent' as const,
            discount_value: 10,
            min_order_amount: 0,
            max_uses: null,
            used_count: 0,
            valid_from: '2026-01-01T00:00:00Z',
            valid_until: null,
            is_active: true,
        },
        {
            code: 'SAVIC500',
            discount_type: 'fixed' as const,
            discount_value: 500,
            min_order_amount: 3000,
            max_uses: 100,
            used_count: 0,
            valid_from: '2026-01-01T00:00:00Z',
            valid_until: null,
            is_active: true,
        },
        {
            code: 'LETO15',
            discount_type: 'percent' as const,
            discount_value: 15,
            min_order_amount: 0,
            max_uses: null,
            used_count: 0,
            valid_from: '2025-06-01T00:00:00Z',
            valid_until: '2025-09-01T00:00:00Z',
            is_active: true,
        },
        {
            code: 'LIMIT1',
            discount_type: 'fixed' as const,
            discount_value: 1000,
            min_order_amount: 0,
            max_uses: 1,
            used_count: 1,
            valid_from: '2026-01-01T00:00:00Z',
            valid_until: null,
            is_active: true,
        },
    ];

    const { error } = await supabase
        .from('coupons')
        .upsert(coupons, { onConflict: 'code' });

    if (error) {
        throw new Error(`Neuspešan upis kupona: ${error.message}`);
    }

    console.log(`   -> Gotovo (${coupons.length} kupona).`);
}

async function seedOrdersAndReviews(
    users: SeededUser[],
    products: SeededProduct[]
): Promise<void> {
    console.log('5/5 Generisanje 25 porudžbina i 10 verifikovanih recenzija...');

    const rng = createDeterministicRng(20261227);
    const customers = users.filter((u) => u.role === 'customer');

    const productsBySlug: Record<string, SeededProduct> = {};
    for (const p of products) {
        productsBySlug[p.slug] = p;
    }

    // 14 completed, 4 paid, 3 processing, 2 pending, 2 cancelled
    const statuses: OrderStatus[] = [
        ...Array<OrderStatus>(14).fill('completed'),
        ...Array<OrderStatus>(4).fill('paid'),
        ...Array<OrderStatus>(3).fill('processing'),
        ...Array<OrderStatus>(2).fill('pending'),
        ...Array<OrderStatus>(2).fill('cancelled'),
    ];

    for (let i = statuses.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        const temp = statuses[i];
        statuses[i] = statuses[j];
        statuses[j] = temp;
    }

    const orderNumbers = Array.from({ length: 25 }, (_, i) => {
        return `ORD-2026-${String(i + 1).padStart(4, '0')}`;
    });

    const { error: deleteErr } = await supabase
        .from('orders')
        .delete()
        .in('order_number', orderNumbers);

    if (deleteErr) {
        throw new Error(
            `Neuspešno brisanje prethodnih seed porudžbina: ${deleteErr.message}`
        );
    }

    const nowMs = Date.now();
    const ninetyDaysMs = 90 * 24 * 60 * 60 * 1000;

    let totalItems = 0;
    let directItems = 0;
    let upsellItems = 0;
    let crossSellItems = 0;

    const verifiedPairs: Record<string, boolean> = {};

    for (let i = 0; i < 25; i++) {
        const orderNumber = orderNumbers[i];
        const status = statuses[i];
        const customer = customers[i % customers.length];

        const ageOffsetMs = ((25 - i) / 25) * ninetyDaysMs;
        const jitterMs = (rng() - 0.5) * 2.5 * 24 * 60 * 60 * 1000;
        const timestampMs = Math.min(
            nowMs - 3600 * 1000,
            Math.max(nowMs - ninetyDaysMs, nowMs - ageOffsetMs + jitterMs)
        );
        const createdAt = new Date(timestampMs).toISOString();

        const paymentMethod: PaymentMethod = rng() < 0.68 ? 'card' : 'cod';
        let paymentStatus: PaymentStatus = 'unpaid';
        if (status === 'completed' || status === 'paid' || status === 'processing') {
            paymentStatus = 'paid';
        } else if (status === 'cancelled' && paymentMethod === 'card') {
            paymentStatus = rng() < 0.5 ? 'failed' : 'unpaid';
        }

        const deliveryMethod: DeliveryMethod = rng() < 0.72 ? 'delivery' : 'pickup';

        const primary = products[Math.floor(rng() * products.length)];
        const chosenItems: Record<
            string,
            { product: SeededProduct; quantity: number; addedVia: AddedViaSource }
        > = {
            [primary.id]: {
                product: primary,
                quantity: rng() < 0.25 ? 2 : 1,
                addedVia: 'direct',
            },
        };

        if (rng() < 0.52 && primary.upsellSlugs.length > 0) {
            const upSlug =
                primary.upsellSlugs[Math.floor(rng() * primary.upsellSlugs.length)];
            const upProd = productsBySlug[upSlug];
            if (upProd && !chosenItems[upProd.id]) {
                chosenItems[upProd.id] = {
                    product: upProd,
                    quantity: 1,
                    addedVia: 'upsell',
                };
            }
        }

        if (rng() < 0.44 && primary.crossSellSlugs.length > 0) {
            const csSlug =
                primary.crossSellSlugs[
                Math.floor(rng() * primary.crossSellSlugs.length)
                ];
            const csProd = productsBySlug[csSlug];
            if (csProd && !chosenItems[csProd.id]) {
                chosenItems[csProd.id] = {
                    product: csProd,
                    quantity: 1,
                    addedVia: 'cross_sell',
                };
            }
        }

        const orderItemsRows = Object.values(chosenItems).map((entry) => {
            totalItems += 1;
            if (entry.addedVia === 'direct') directItems += 1;
            if (entry.addedVia === 'upsell') upsellItems += 1;
            if (entry.addedVia === 'cross_sell') crossSellItems += 1;

            if (status === 'completed') {
                verifiedPairs[`${customer.id}:${entry.product.slug}`] = true;
            }

            const lineTotal = entry.product.unitPrice * entry.quantity;
            return {
                product_id: entry.product.id,
                product_name: entry.product.name,
                unit_price: entry.product.unitPrice,
                quantity: entry.quantity,
                line_total: lineTotal,
                added_via: entry.addedVia,
            };
        });

        const subtotal = orderItemsRows.reduce((sum, r) => sum + r.line_total, 0);

        let couponCode: string | null = null;
        let discountTotal = 0;
        const roll = rng();
        if (roll < 0.24) {
            couponCode = 'WELCOME10';
            discountTotal = Math.round(subtotal * 0.1);
        } else if (roll < 0.38 && subtotal >= 3000) {
            couponCode = 'SAVIC500';
            discountTotal = 500;
        }

        const afterDiscount = Math.max(0, subtotal - discountTotal);
        const shippingTotal =
            deliveryMethod === 'pickup' || afterDiscount >= 4000 ? 0 : 450;
        const total = afterDiscount + shippingTotal;

        const { data: insertedOrder, error: orderErr } = await supabase
            .from('orders')
            .insert({
                order_number: orderNumber,
                user_id: customer.id,
                status,
                payment_method: paymentMethod,
                payment_status: paymentStatus,
                delivery_method: deliveryMethod,
                shipping_address:
                    deliveryMethod === 'delivery'
                        ? (customer.address as unknown as Json)
                        : null,
                customer_name: customer.fullName,
                customer_phone: customer.phone,
                customer_email: customer.email,
                subtotal,
                discount_total: discountTotal,
                shipping_total: shippingTotal,
                total,
                coupon_code: couponCode,
                notes:
                    deliveryMethod === 'pickup'
                        ? 'Preuzimanje prilikom zakazanog termina u salonu.'
                        : null,
                created_at: createdAt,
            })
            .select('id')
            .single();

        if (orderErr || !insertedOrder) {
            throw new Error(
                `Neuspešan upis porudžbine ${orderNumber}: ${orderErr?.message}`
            );
        }

        const { error: itemsErr } = await supabase.from('order_items').insert(
            orderItemsRows.map((row) => ({
                order_id: insertedOrder.id,
                ...row,
            }))
        );

        if (itemsErr) {
            throw new Error(
                `Neuspešan upis stavki porudžbine ${orderNumber}: ${itemsErr.message}`
            );
        }
    }

    const reviewSpecs = [
        {
            userIndex: 0,
            productSlug: 'matt-pomada-100ml',
            rating: 5,
            comment:
                'Odlična mat pomada, drži frizuru ceo dan bez masnog sjaja i lako se ispira vodom.',
        },
        {
            userIndex: 1,
            productSlug: 'matt-pomada-100ml',
            rating: 5,
            comment:
                'Strahinja mi je preporučio u salonu posle fade šišanja — prirodan izgled i super tekstura.',
        },
        {
            userIndex: 2,
            productSlug: 'matt-pomada-340ml',
            rating: 5,
            comment:
                'Veliko pakovanje se baš isplati, traje mesecima i identičan je kvalitet kao manja kutija.',
        },
        {
            userIndex: 0,
            productSlug: 'sampon-za-masnu-kosu-250ml',
            rating: 4,
            comment:
                'Temeljno skida ostatke pomade i osvežava teme već posle prvog pranja.',
        },
        {
            userIndex: 1,
            productSlug: 'sampon-za-masnu-kosu-250ml',
            rating: 5,
            comment:
                'Kosa mi se znatno manje masti od kada ga koristim, blag i prijatan miris.',
        },
        {
            userIndex: 2,
            productSlug: 'ulje-za-bradu-30ml',
            rating: 5,
            comment:
                'Brada je mnogo mekša i nema više svraba ni perutanja kože ispod brade.',
        },
        {
            userIndex: 0,
            productSlug: 'ulje-za-bradu-30ml',
            rating: 4,
            comment:
                'Dovoljno je par kapi dnevno, brzo upija i ne ostavlja mastan trag na rukama.',
        },
        {
            userIndex: 1,
            productSlug: 'profesionalni-sampon-farbana-kosa-1l',
            rating: 5,
            comment:
                'Salonsko pakovanje od litar traje baš dugo, kosa je meka i boja ostaje postojana.',
        },
        {
            userIndex: 2,
            productSlug: 'barber-paket-nega',
            rating: 5,
            comment:
                'Kompletan set u jednom paketu — pomada, šampon i ulje su pun pogodak.',
        },
        {
            userIndex: 0,
            productSlug: 'barber-paket-nega',
            rating: 5,
            comment:
                'Uzeo sam set na akciji i oduševljen sam, sve što treba za svakodnevnu negu.',
        },
    ];

    for (const spec of reviewSpecs) {
        const customer = customers[spec.userIndex];
        const product = productsBySlug[spec.productSlug];
        const pairKey = `${customer.id}:${product.slug}`;

        if (!verifiedPairs[pairKey]) {
            const targetOrderNum = `ORD-2026-000${spec.userIndex + 1}`;
            const { data: orderRow } = await supabase
                .from('orders')
                .select('id, subtotal, discount_total, delivery_method')
                .eq('order_number', targetOrderNum)
                .single();

            if (orderRow) {
                await supabase.from('order_items').insert({
                    order_id: orderRow.id,
                    product_id: product.id,
                    product_name: product.name,
                    unit_price: product.unitPrice,
                    quantity: 1,
                    line_total: product.unitPrice,
                    added_via: 'direct',
                });

                const nextSubtotal = Number(orderRow.subtotal) + product.unitPrice;
                const afterDisc = Math.max(
                    0,
                    nextSubtotal - Number(orderRow.discount_total)
                );
                const nextShip =
                    orderRow.delivery_method === 'pickup' || afterDisc >= 4000 ? 0 : 450;

                await supabase
                    .from('orders')
                    .update({
                        status: 'completed',
                        payment_status: 'paid',
                        subtotal: nextSubtotal,
                        shipping_total: nextShip,
                        total: afterDisc + nextShip,
                    })
                    .eq('id', orderRow.id);

                verifiedPairs[pairKey] = true;
            }
        }
    }

    const reviewRows = reviewSpecs.map((spec, idx) => {
        const customer = customers[spec.userIndex];
        const product = productsBySlug[spec.productSlug];
        return {
            product_id: product.id,
            user_id: customer.id,
            rating: spec.rating,
            comment: spec.comment,
            is_verified_purchase: true,
            is_hidden: false,
            created_at: new Date(
                nowMs - (idx + 1) * 3 * 24 * 60 * 60 * 1000
            ).toISOString(),
        };
    });

    const { error: reviewsErr } = await supabase
        .from('reviews')
        .upsert(reviewRows, { onConflict: 'product_id,user_id' });

    if (reviewsErr) {
        throw new Error(`Neuspešan upis recenzija: ${reviewsErr.message}`);
    }

    const directPct = Math.round((directItems / totalItems) * 100);
    const upsellPct = Math.round((upsellItems / totalItems) * 100);
    const crossSellPct = Math.round((crossSellItems / totalItems) * 100);

    console.log(
        `   -> Generisano 25 porudžbina (${totalItems} stavki: ${directPct}% direct, ${upsellPct}% upsell, ${crossSellPct}% cross_sell) i 10 verifikovanih recenzija.`
    );
}

async function run(): Promise<void> {
    console.log('Pokretanje seed skripte za Savić Studio...\n');
    const users = await seedUsers();
    const categoryIdsBySlug = await seedCategories();
    const products = await seedProducts(categoryIdsBySlug);
    await seedCoupons();
    await seedOrdersAndReviews(users, products);
    console.log('\nSeed uspešno završen!');
}

run().catch((err) => {
    console.error('\nGreška pri izvršavanju seed skripte:', err);
    process.exit(1);
});