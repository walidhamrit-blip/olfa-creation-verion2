import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const env = Object.fromEntries(
  fs
    .readFileSync('.env', 'utf8')
    .split('\n')
    .filter((line) => line.includes('='))
    .map((line) => {
      const idx = line.indexOf('=');
      return [line.slice(0, idx).trim(), line.slice(idx + 1).trim().replace(/^['"]|['"]$/g, '')];
    }),
);

const supabase = createClient(
  env.NEXT_PUBLIC_SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

const mediaRows = [
  ['/images/produit-bracelet-trefle.jpg', 'Bracelet en cuir vert à motif trèfle'],
  ['/images/produit-bracelet-tresse.jpg', 'Bracelets en cuir tressé au poignet'],
  ['/images/produit-portefeuille.jpg', 'Portefeuille en cuir cognac'],
  ['/images/produit-porte-cartes.jpg', 'Porte-cartes en cuir'],
  ['/images/produit-sac-cabas.jpg', 'Sac cabas en cuir cognac'],
  ['/images/produit-sac-noir.jpg', 'Sac à main structuré en cuir ivoire'],
  ['/images/produit-ceinture.jpg', 'Ceintures en cuir'],
  ['/images/collection-portefeuilles.jpg', 'Étui en cuir'],
  ['/images/hero-atelier.jpg', "Mains d'un artisan travaillant le cuir"],
  ['/images/atelier.jpg', "L'atelier de maroquinerie"],
  ['/images/savoir-cuir.jpg', 'Cuir pleine fleur'],
  ['/images/savoir-decoupe.jpg', 'Découpe du cuir'],
  ['/images/savoir-couture.jpg', 'Couture au point sellier'],
  ['/images/savoir-finitions.jpg', 'Finitions du cuir'],
  ['/images/personnalisation.jpg', 'Personnalisation du cuir'],
  ['/images/collection-sacs.jpg', 'Sacs en cuir'],
  ['/images/collection-ceintures.jpg', 'Ceintures en cuir'],
];

const products = [
  {
    slug: 'bracelet-trefle',
    name: 'Bracelet Trèfle',
    subtitle: 'Motif trèfle, cristaux et couture crème',
    sku_base: 'BR-TREFLE',
    category: 'bracelets',
    description:
      "Bracelet en cuir de veau pleine fleur, motif trèfle découpé et cousu main, orné de trois cristaux. Couture crème apparente et fermoir ajustable.",
    care: 'Nourrir le cuir deux fois par an avec un baume doux. Éviter l’eau stagnante et ranger à l’abri de la lumière.',
    featured: true,
    made_to_order: false,
    lead: 0,
    image: '/images/produit-bracelet-trefle.jpg',
    variants: [
      { sku: 'BR-TREFLE-S', attrs: { dimensions: '15 cm', material: 'Cuir de veau pleine fleur', color: 'Vert anis', finish: 'Lisse' }, price: 5800, qty: 4 },
      { sku: 'BR-TREFLE-M', attrs: { dimensions: '17 cm', material: 'Cuir de veau pleine fleur', color: 'Vert anis', finish: 'Lisse' }, price: 5800, qty: 6 },
      { sku: 'BR-TREFLE-L', attrs: { dimensions: '19 cm', material: 'Cuir de veau pleine fleur', color: 'Vert anis', finish: 'Lisse' }, price: 5800, qty: 3 },
    ],
  },
  {
    slug: 'bracelet-tresse',
    name: 'Bracelet Tressé',
    subtitle: 'Cuir tressé, fermeture discrète',
    sku_base: 'BR-TRESSE',
    category: 'bracelets',
    description:
      "Bracelet en cuir tressé à la main, souple et léger. Se porte seul ou accumulé, et se patine avec le temps.",
    care: 'Éviter le contact prolongé avec l’eau. Nourrir le cuir deux fois par an.',
    featured: false,
    made_to_order: false,
    lead: 0,
    image: '/images/produit-bracelet-tresse.jpg',
    variants: [
      { sku: 'BR-TRESSE-COGNAC', attrs: { dimensions: '17 cm', material: 'Cuir tressé', color: 'Cognac', finish: 'Brossé' }, price: 4900, qty: 8 },
      { sku: 'BR-TRESSE-NOIR', attrs: { dimensions: '17 cm', material: 'Cuir tressé', color: 'Noir', finish: 'Brossé' }, price: 4900, qty: 5 },
    ],
  },
  {
    slug: 'portefeuille-compact',
    name: 'Portefeuille compact',
    subtitle: 'Cuir pleine fleur, six emplacements cartes',
    sku_base: 'PORTEFEUILLE-COMPACT',
    category: 'portefeuilles',
    description:
      "Portefeuille compact en cuir pleine fleur, cousu au point sellier. Six emplacements pour cartes, un compartiment billets et une poche zippée.",
    care: 'Nourrir le cuir deux fois par an. Éviter de le surcharger pour préserver la couture.',
    featured: true,
    made_to_order: false,
    lead: 0,
    image: '/images/produit-portefeuille.jpg',
    variants: [
      { sku: 'PC-COGNAC', attrs: { dimensions: '11 × 9 cm', material: 'Cuir pleine fleur', color: 'Cognac', finish: 'Lisse' }, price: 12000, qty: 5 },
      { sku: 'PC-NOIR', attrs: { dimensions: '11 × 9 cm', material: 'Cuir pleine fleur', color: 'Noir', finish: 'Lisse' }, price: 12000, qty: 3 },
    ],
  },
  {
    slug: 'porte-cartes',
    name: 'Porte-cartes',
    subtitle: 'Format poche, couture sellier',
    sku_base: 'PORTE-CARTES',
    category: 'accessoires',
    description:
      "Porte-cartes en cuir pleine fleur, format poche. Couture sellier apparente et tranches teintées à la main.",
    care: 'Nourrir le cuir deux fois par an, à l’abri de l’humidité.',
    featured: false,
    made_to_order: false,
    lead: 0,
    image: '/images/produit-porte-cartes.jpg',
    variants: [
      { sku: 'PCD-VERT', attrs: { dimensions: '9,5 × 6,5 cm', material: 'Cuir pleine fleur', color: 'Vert forêt', finish: 'Lisse' }, price: 6500, qty: 7 },
    ],
  },
  {
    slug: 'sac-cabas',
    name: 'Sac cabas',
    subtitle: 'Grand format, cuir grainé',
    sku_base: 'SAC-CABAS',
    category: 'sacs-a-main',
    description:
      "Grand cabas en cuir grainé, doublure en toile, poches intérieures et anses renforcées. Fabriqué à la commande dans l’atelier.",
    care: 'Nourrir le cuir deux fois par an. Remplir le sac lors du rangement pour conserver sa forme.',
    featured: true,
    made_to_order: true,
    lead: 14,
    image: '/images/produit-sac-cabas.jpg',
    variants: [
      { sku: 'SC-COGNAC', attrs: { dimensions: '38 × 30 × 12 cm', material: 'Cuir grainé', color: 'Cognac', finish: 'Brossé' }, price: 39000, qty: 0 },
    ],
  },
  {
    slug: 'sac-a-main-structure',
    name: 'Sac à main structuré',
    subtitle: 'Lignes épurées, cuir ivoire',
    sku_base: 'SAC-STRUCTURE',
    category: 'sacs-a-main',
    description:
      "Sac à main structuré en cuir de veau, fermé par un clapet. Une pièce sobre, pensée pour être portée tous les jours.",
    care: 'Nourrir le cuir deux fois par an et le ranger dans son pochon.',
    featured: true,
    made_to_order: false,
    lead: 0,
    image: '/images/produit-sac-noir.jpg',
    variants: [
      { sku: 'SS-IVOIRE', attrs: { dimensions: '28 × 22 × 10 cm', material: 'Cuir de veau', color: 'Ivoire', finish: 'Lisse' }, price: 34000, qty: 1 },
    ],
  },
  {
    slug: 'ceinture-signature',
    name: 'Ceinture signature',
    subtitle: 'Cuir brut, boucle laiton',
    sku_base: 'CEINTURE-SIGNATURE',
    category: 'ceintures',
    description:
      "Ceinture en cuir de vachette pleine épaisseur, bordée et cousue à la main. Boucle en laiton, disponibles en plusieurs longueurs.",
    care: 'Nourrir le cuir deux fois par an. Éviter l’eau et la chaleur directe.',
    featured: false,
    made_to_order: false,
    lead: 0,
    image: '/images/produit-ceinture.jpg',
    variants: [
      { sku: 'CE-85', attrs: { dimensions: '85 cm', material: 'Cuir de vachette', color: 'Cognac', finish: 'Brossé' }, price: 11000, qty: 4 },
      { sku: 'CE-95', attrs: { dimensions: '95 cm', material: 'Cuir de vachette', color: 'Cognac', finish: 'Brossé' }, price: 11000, qty: 6 },
      { sku: 'CE-105', attrs: { dimensions: '105 cm', material: 'Cuir de vachette', color: 'Cognac', finish: 'Brossé' }, price: 11000, qty: 3 },
    ],
  },
  {
    slug: 'etui-lunettes',
    name: 'Étui à lunettes',
    subtitle: 'Cuir souple, format voyage',
    sku_base: 'ETUI-LUNETTES',
    category: 'accessoires',
    description:
      "Étui à lunettes en cuir souple, doublé et cousu main. Se glisse dans un sac ou une poche de manteau.",
    care: 'Nourrir le cuir deux fois par an. Éviter l’eau stagnante.',
    featured: false,
    made_to_order: false,
    lead: 0,
    image: '/images/collection-portefeuilles.jpg',
    variants: [
      { sku: 'EL-COGNAC', attrs: { dimensions: '16 × 8 cm', material: 'Cuir souple', color: 'Cognac', finish: 'Lisse' }, price: 4500, qty: 6 },
    ],
  },
];

const collectionLinks = {
  signature: ['sac-cabas', 'portefeuille-compact', 'bracelet-trefle', 'sac-a-main-structure'],
  'jardin-d-hiver': ['bracelet-trefle', 'porte-cartes', 'sac-a-main-structure'],
  'cuir-et-laiton': ['ceinture-signature', 'bracelet-tresse', 'etui-lunettes'],
};

async function main() {
  const { data: categories } = await supabase.from('categories').select('id, slug');
  const categoryBySlug = Object.fromEntries((categories || []).map((c) => [c.slug, c.id]));

  const { data: collections } = await supabase.from('collections').select('id, slug');
  const collectionBySlug = Object.fromEntries((collections || []).map((c) => [c.slug, c.id]));

  const mediaIds = {};
  for (const [url, alt] of mediaRows) {
    const { data: existing } = await supabase
      .from('media')
      .select('id')
      .eq('url', url)
      .maybeSingle();
    if (existing) {
      mediaIds[url] = existing.id;
      continue;
    }
    const { data, error } = await supabase
      .from('media')
      .insert({ url, alt, kind: 'image', filename: url.split('/').pop() })
      .select('id')
      .single();
    if (error) throw error;
    mediaIds[url] = data.id;
  }

  for (const product of products) {
    const { data: existing } = await supabase
      .from('products')
      .select('id')
      .eq('slug', product.slug)
      .maybeSingle();
    if (existing) {
      console.log('skip product', product.slug);
      continue;
    }

    const { data: created, error } = await supabase
      .from('products')
      .insert({
        slug: product.slug,
        name: product.name,
        subtitle: product.subtitle,
        description: product.description,
        sku_base: product.sku_base,
        category_id: categoryBySlug[product.category],
        is_featured: product.featured,
        is_made_to_order: product.made_to_order,
        lead_time_days: product.lead,
        care_instructions: product.care,
        is_active: true,
        demo: true,
      })
      .select('id')
      .single();
    if (error) throw error;

    await supabase.from('product_media').insert({
      product_id: created.id,
      media_id: mediaIds[product.image],
      position: 0,
      is_primary: true,
    });

    for (const [index, variant] of product.variants.entries()) {
      const { data: createdVariant, error: variantError } = await supabase
        .from('product_variants')
        .insert({
          product_id: created.id,
          sku: variant.sku,
          attributes: variant.attrs,
          is_active: true,
          position: index,
        })
        .select('id')
        .single();
      if (variantError) throw variantError;

      await supabase
        .from('prices')
        .insert({ variant_id: createdVariant.id, currency: 'EUR', amount_minor: variant.price, is_default: true });

      await supabase
        .from('inventory')
        .insert({ variant_id: createdVariant.id, quantity_on_hand: variant.qty, quantity_reserved: 0 });

      if (variant.qty > 0) {
        await supabase.from('stock_movements').insert({
          variant_id: createdVariant.id,
          delta: variant.qty,
          reason: 'initial',
          note: 'Stock initial de démonstration',
        });
      }
    }
    console.log('created product', product.slug);
  }

  for (const [collectionSlug, productSlugs] of Object.entries(collectionLinks)) {
    const { data: linked } = await supabase
      .from('collection_products')
      .select('id')
      .eq('collection_id', collectionBySlug[collectionSlug]);
    if (linked && linked.length) continue;
    const { data: rows } = await supabase
      .from('products')
      .select('id, slug')
      .in('slug', productSlugs);
    await supabase
      .from('collection_products')
      .insert(
        (rows || []).map((row, index) => ({
          collection_id: collectionBySlug[collectionSlug],
          product_id: row.id,
          position: index,
        })),
      );
  }

  const { data: role } = await supabase.from('roles').select('id').eq('key', 'owner').single();
  const { data: existingAdmin } = await supabase
    .from('admins')
    .select('id')
    .eq('email', 'demo@olfacreation.example')
    .maybeSingle();
  if (!existingAdmin) {
    await supabase.from('admins').insert({
      email: 'demo@olfacreation.example',
      full_name: 'Démonstration Olfa',
      role_id: role.id,
      is_active: true,
    });
  }

  console.log('Seed terminé.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
