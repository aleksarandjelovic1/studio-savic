import { createClient } from '@supabase/supabase-js';
import type { Database } from '../src/types/database';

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

interface SeedUser {
    email: string;
    password: string;
    fullName: string;
    phone: string;
    role: UserRole;
}

const SEED_USERS: SeedUser[] = [
    {
        email: 'admin@savicstudio.rs',
        password: 'Password123!',
        fullName: 'Strahinja Savić',
        phone: '+381 64 111 2233',
        role: 'admin',
    },
    {
        email: 'staff@savicstudio.rs',
        password: 'Password123!',
        fullName: 'Frizer Asistent',
        phone: '+381 64 222 3344',
        role: 'staff',
    },
    {
        email: 'marko@example.com',
        password: 'Password123!',
        fullName: 'Marko Petrović',
        phone: '+381 63 333 4455',
        role: 'customer',
    },
    {
        email: 'nikola@example.com',
        password: 'Password123!',
        fullName: 'Nikola Jovanović',
        phone: '+381 65 444 5566',
        role: 'customer',
    },
    {
        email: 'stefan@example.com',
        password: 'Password123!',
        fullName: 'Stefan Ilić',
        phone: '+381 60 555 6677',
        role: 'customer',
    },
];

async function seedUsers() {
    console.log('1/4 Kreiranje i ažuriranje testnih korisnika...');

    const { data: existingData, error: listError } =
        await supabase.auth.admin.listUsers({ page: 1, perPage: 100 });

    if (listError) {
        throw new Error(`Greška pri čitanju korisnika: ${listError.message}`);
    }

    const existingByEmail = new Map(
        (existingData?.users ?? [])
            .filter((u) => Boolean(u.email))
            .map((u) => [u.email!.toLowerCase(), u])
    );

    for (const seedUser of SEED_USERS) {
        const existing = existingByEmail.get(seedUser.email.toLowerCase());
        let userId: string;

        if (existing) {
            userId = existing.id;
            await supabase.auth.admin.updateUserById(userId, {
                password: seedUser.password,
                email_confirm: true,
                user_metadata: { full_name: seedUser.fullName },
            });
        } else {
            const { data: created, error: createError } =
                await supabase.auth.admin.createUser({
                    email: seedUser.email,
                    password: seedUser.password,
                    email_confirm: true,
                    user_metadata: { full_name: seedUser.fullName },
                });

            if (createError || !created.user) {
                throw new Error(
                    `Greška pri kreiranju korisnika ${seedUser.email}: ${createError?.message}`
                );
            }
            userId = created.user.id;
        }

        const { error: profileError } = await supabase
            .from('profiles')
            .update({
                full_name: seedUser.fullName,
                phone: seedUser.phone,
                role: seedUser.role,
            })
            .eq('id', userId);

        if (profileError) {
            throw new Error(
                `Greška pri ažuriranju profila ${seedUser.email}: ${profileError.message}`
            );
        }
    }

    console.log(`   ✓ Spremno ${SEED_USERS.length} korisnika (lozinka: Password123!).`);
}

async function seedCategories() {
    console.log('2/4 Upisivanje kategorija...');

    const categories = [
        {
            slug: 'stilizovanje',
            name: 'Stilizovanje kose',
            description: 'Mat pomade, paste i voskovi za dugotrajnu postojanost i prirodan izgled.',
            sort_order: 1,
            is_active: true,
        },
        {
            slug: 'nega-kose',
            name: 'Nega kose',
            description: 'Profesionalni šamponi za dubinsko pranje, masno teme i zaštitu farbane kose.',
            sort_order: 2,
            is_active: true,
        },
        {
            slug: 'nega-brade-i-setovi',
            name: 'Nega brade i setovi',
            description: 'Hranljiva ulja za bradu i kompletni poklon paketi za stilizovanje i negu.',
            sort_order: 3,
            is_active: true,
        },
    ];

    const { data, error } = await supabase
        .from('categories')
        .upsert(categories, { onConflict: 'slug' })
        .select('id, slug');

    if (error || !data) {
        throw new Error(`Greška pri upisu kategorija: ${error?.message}`);
    }

    console.log(`   ✓ Spremne ${data.length} kategorije.`);
    return new Map(data.map((c) => [c.slug, c.id]));
}

async function seedProducts(categoryMap: Map<string, string>) {
    console.log('3/4 Upisivanje 6 proizvoda i Upsell / Cross-sell veza...');

    const stilizovanjeId = categoryMap.get('stilizovanje')!;
    const negaKoseId = categoryMap.get('nega-kose')!;
    const negaBradeId = categoryMap.get('nega-brade-i-setovi')!;

    const productsData = [
        {
            category_id: stilizovanjeId,
            slug: 'matt-pomada-100ml',
            name: 'Matt pomada 100 ml',
            short_description: 'Mat pasta za prirodan izgled i čvrstu postojanost bez slepljivanja.',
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
            seo_description: 'Profesionalna mat pasta za stilizovanje kose sa jakom postojanošću.',
            is_active: true,
        },
        {
            category_id: stilizovanjeId,
            slug: 'matt-pomada-340ml',
            name: 'Matt pomada 340 ml',
            short_description: 'Ekonomično salonsko pakovanje mat pomade za svakodnevno stilizovanje.',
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
            seo_description: 'Ekonomično pakovanje mat pomade 340 ml po akcijskoj ceni.',
            is_active: true,
        },
        {
            category_id: negaKoseId,
            slug: 'sampon-za-masnu-kosu-250ml',
            name: 'Šampon za masnu kosu 250 ml',
            short_description: 'Dubinsko čišćenje temena i uklanjanje ostataka preparata bez isušivanja.',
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
            category_id: negaBradeId,
            slug: 'ulje-za-bradu-30ml',
            name: 'Ulje za bradu 30 ml',
            short_description: 'Omekšava dlaku, hidrira kožu ispod brade i daje blag drvenasti miris.',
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
            category_id: negaKoseId,
            slug: 'profesionalni-sampon-farbana-kosa-1l',
            name: 'Profesionalni šampon za farbanu kosu 1 l',
            short_description: 'Salonsko pakovanje od 1 l za zaštitu pigmenta, hidrataciju i sjaj.',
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
            category_id: negaBradeId,
            slug: 'barber-paket-nega',
            name: 'Barber paket nega',
            short_description: 'Kompletan set za stilizovanje i negu kose i brade po posebnoj ceni.',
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

    const { data: insertedProducts, error: upsertError } = await supabase
        .from('products')
        .upsert(productsData, { onConflict: 'slug' })
        .select('id, slug');

    if (upsertError || !insertedProducts) {
        throw new Error(`Greška pri upisu proizvoda: ${upsertError?.message}`);
    }

    const idBySlug = new Map(insertedProducts.map((p) => [p.slug, p.id]));

    const p1 = idBySlug.get('matt-pomada-100ml')!;
    const p2 = idBySlug.get('matt-pomada-340ml')!;
    const p3 = idBySlug.get('sampon-za-masnu-kosu-250ml')!;
    const p4 = idBySlug.get('ulje-za-bradu-30ml')!;
    const p5 = idBySlug.get('profesionalni-sampon-farbana-kosa-1l')!;
    const p6 = idBySlug.get('barber-paket-nega')!;

    const relationUpdates: Array<{
        id: string;
        upsell_ids: string[];
        cross_sell_ids: string[];
    }> = [
            { id: p1, upsell_ids: [p2], cross_sell_ids: [p3, p4] },
            { id: p2, upsell_ids: [p6], cross_sell_ids: [p3, p4] },
            { id: p3, upsell_ids: [p5], cross_sell_ids: [p1] },
            { id: p4, upsell_ids: [p6], cross_sell_ids: [p1, p3] },
            { id: p5, upsell_ids: [p6], cross_sell_ids: [p1] },
            { id: p6, upsell_ids: [], cross_sell_ids: [p5] },
        ];

    for (const rel of relationUpdates) {
        const { error: relError } = await supabase
            .from('products')
            .update({
                upsell_ids: rel.upsell_ids,
                cross_sell_ids: rel.cross_sell_ids,
            })
            .eq('id', rel.id);

        if (relError) {
            throw new Error(`Greška pri povezivanju preporuka: ${relError.message}`);
        }
    }

    console.log(`   ✓ Spremno ${insertedProducts.length} proizvoda sa Upsell/Cross-sell vezama.`);
}

async function seedCoupons() {
    console.log('4/4 Upisivanje 4 testna kupona...');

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
        throw new Error(`Greška pri upisu kupona: ${error.message}`);
    }

    console.log(`   ✓ Spremno ${coupons.length} kupona (WELCOME10, SAVIC500, LETO15, LIMIT1).`);
}

async function main() {
    console.log('Pokretanje determinističkog seed-a za Savić Studio...\n');
    await seedUsers();
    const categoryMap = await seedCategories();
    await seedProducts(categoryMap);
    await seedCoupons();
    console.log('\nSeed uspešno završen!');
}

main().catch((err) => {
    console.error('\nGreška tokom izvršavanja seed skripte:', err);
    process.exit(1);
});