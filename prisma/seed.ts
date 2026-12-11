/**
 * Seed Dar Nour — idempotent : peut tourner à chaque déploiement.
 * - catégories : upsert par slug
 * - produits : créés seulement s'ils n'existent pas (les modifications admin sont conservées)
 * - compte admin de démo : créé / mis à jour depuis ADMIN_EMAIL / ADMIN_PASSWORD
 */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const categories = [
  { slug: "luminaires", name: "Luminaires", description: "Lanternes et suspensions en métal ajouré, ciselées à la main à Fès et Marrakech." },
  { slug: "art-de-la-table", name: "Art de la table", description: "Théières berrad et plateaux ciselés pour le rituel du thé à la menthe." },
  { slug: "ceramique", name: "Céramique", description: "Tajines, bols et vases émaillés de Safi, Fès et Tamegroute." },
  { slug: "deco-textile", name: "Déco & textile", description: "Poufs en cuir brodé et laine tissée par les coopératives de l'Atlas." },
];

type V = { name: string; sku: string; color: string; accent: string; priceDeltaCents?: number; stock: number };
type P = {
  slug: string; name: string; tagline: string; description: string; priceCents: number;
  material: string; dimensions: string; origin: string; model3d: string; featured?: boolean;
  category: string; variants: V[];
};

const products: P[] = [
  {
    slug: "lanterne-fanous-fes", name: "Lanterne Fanous Fès", category: "luminaires", model3d: "lantern", featured: true,
    tagline: "Laiton ajouré à l'étoile à huit branches",
    description: "Pièce maîtresse de la maison Dar Nour : chaque lanterne est découpée et ciselée à la main par les dinandiers de la médina de Fès. Allumée, elle projette sur les murs une constellation d'étoiles et d'arabesques. Livrée avec douille E14 et chaîne de suspension.",
    priceCents: 89_000, material: "Laiton massif ciselé, verre teinté", dimensions: "Ø 24 cm × H 42 cm", origin: "Fès",
    variants: [
      { name: "Laiton doré · verre ambre", sku: "FAN-FES-LAI", color: "#C8963E", accent: "#F2A93B", stock: 14 },
      { name: "Cuivre rouge · verre corail", sku: "FAN-FES-CUI", color: "#B5653A", accent: "#E0673C", priceDeltaCents: 6_000, stock: 8 },
      { name: "Argent vieilli · verre bleu", sku: "FAN-FES-ARG", color: "#B9BBB6", accent: "#5B8FD6", priceDeltaCents: 9_000, stock: 5 },
    ],
  },
  {
    slug: "suspension-nour-etoilee", name: "Suspension Nour Étoilée", category: "luminaires", model3d: "lantern:tall", featured: true,
    tagline: "Grande suspension pour patio et salon",
    description: "Une silhouette élancée inspirée des lanternes des riads de la médina. Ses parois finement ajourées diffusent une lumière chaude et dessinent un ciel étoilé au plafond. Idéale au-dessus d'une table ou dans une cage d'escalier.",
    priceCents: 129_000, material: "Laiton ciselé, verre soufflé", dimensions: "Ø 28 cm × H 68 cm", origin: "Fès",
    variants: [
      { name: "Laiton doré · verre ambre", sku: "SUS-NOU-LAI", color: "#C8963E", accent: "#F2A93B", stock: 6 },
      { name: "Bronze patiné · verre vert", sku: "SUS-NOU-BRO", color: "#8C6A3C", accent: "#4FA37A", priceDeltaCents: 8_000, stock: 4 },
    ],
  },
  {
    slug: "lanterne-de-table-zahra", name: "Lanterne de table Zahra", category: "luminaires", model3d: "lantern:small",
    tagline: "Photophore ajouré pour bougie",
    description: "Petite lanterne à poser, pensée pour une bougie ou une guirlande LED. Elle transforme une table de terrasse en soirée marrakchie. Fond plein, porte à charnière, poignée forgée.",
    priceCents: 45_000, material: "Laiton ajouré", dimensions: "Ø 14 cm × H 26 cm", origin: "Marrakech",
    variants: [
      { name: "Laiton doré", sku: "ZAH-TAB-LAI", color: "#C8963E", accent: "#F2A93B", stock: 22 },
      { name: "Fer noir · verre rouge", sku: "ZAH-TAB-NOI", color: "#2B2B2E", accent: "#D6453B", priceDeltaCents: -5_000, stock: 18 },
    ],
  },
  {
    slug: "theiere-berrad-royale", name: "Théière Berrad Royale", category: "art-de-la-table", model3d: "teapot", featured: true,
    tagline: "Le rituel du thé à la menthe, version héritage",
    description: "Le berrad traditionnel, au corps renflé et au long bec élancé pour servir le thé de haut et faire naître la mousse. Gravée à la main de motifs floraux, poignée isolée. Contenance 1 L, compatible gaz.",
    priceCents: 52_000, material: "Maillechort argenté gravé", dimensions: "H 24 cm · 1 L", origin: "Fès",
    variants: [
      { name: "Argent poli", sku: "BER-ROY-ARG", color: "#D2D4D8", accent: "#8E949C", stock: 16 },
      { name: "Laiton doré", sku: "BER-ROY-LAI", color: "#C8963E", accent: "#7A5A22", priceDeltaCents: 4_000, stock: 9 },
    ],
  },
  {
    slug: "theiere-marrakech-martelee", name: "Théière Marrakech Martelée", category: "art-de-la-table", model3d: "teapot:hammered",
    tagline: "Cuivre martelé, chaleur du quotidien",
    description: "Une théière pour tous les jours, martelée à la main dans les souks de Marrakech. Le cuivre répartit la chaleur uniformément et se patine joliment au fil des années. Contenance 0,8 L.",
    priceCents: 39_000, material: "Cuivre martelé étamé", dimensions: "H 21 cm · 0,8 L", origin: "Marrakech",
    variants: [
      { name: "Cuivre naturel", sku: "THE-MAR-CUI", color: "#B87333", accent: "#6E3B16", stock: 20 },
      { name: "Argent martelé", sku: "THE-MAR-ARG", color: "#C9CCD1", accent: "#7D838B", priceDeltaCents: 3_000, stock: 11 },
    ],
  },
  {
    slug: "plateau-seniya-cisele", name: "Plateau Seniya Ciselé", category: "art-de-la-table", model3d: "tray", featured: true,
    tagline: "Le plateau du thé, rosace gravée au burin",
    description: "La seniya est le cœur du salon marocain : on y dispose la théière et les verres. Ce plateau est gravé au burin d'une rosace géométrique rayonnante, un travail de plusieurs jours pour un seul artisan.",
    priceCents: 68_000, material: "Laiton gravé au burin", dimensions: "Ø 50 cm", origin: "Fès",
    variants: [
      { name: "Laiton doré", sku: "SEN-CIS-LAI", color: "#C8963E", accent: "#6B4A1A", stock: 7 },
      { name: "Maillechort argenté", sku: "SEN-CIS-ARG", color: "#C7C9CC", accent: "#6F747B", priceDeltaCents: 5_000, stock: 5 },
    ],
  },
  {
    slug: "tajine-safi-peint-main", name: "Tajine Safi peint à la main", category: "ceramique", model3d: "tagine", featured: true,
    tagline: "Terre de Safi, motifs au pinceau",
    description: "Tajine de service façonné et peint à la main dans les ateliers de la colline des potiers de Safi. Émail alimentaire, lavable à la main. Pour présenter couscous, tajines et salades à table.",
    priceCents: 34_000, material: "Terre cuite émaillée", dimensions: "Ø 30 cm × H 28 cm", origin: "Safi",
    variants: [
      { name: "Terre cuite · motifs crème", sku: "TAJ-SAF-TER", color: "#B5523B", accent: "#F5EBDD", stock: 25 },
      { name: "Bleu de Safi", sku: "TAJ-SAF-BLE", color: "#1E4E8C", accent: "#F5EBDD", priceDeltaCents: 3_000, stock: 15 },
    ],
  },
  {
    slug: "tajine-tamegroute-vert", name: "Tajine Tamegroute Vert", category: "ceramique", model3d: "tagine:tall",
    tagline: "L'émail vert mythique de la vallée du Drâa",
    description: "À Tamegroute, aux portes du désert, les potiers cuisent leurs pièces au four à bois. L'émail vert, obtenu à partir de manganèse et de cuivre, n'est jamais identique d'une pièce à l'autre. Chaque tajine est unique.",
    priceCents: 42_000, material: "Terre cuite, émail au cuivre", dimensions: "Ø 28 cm × H 32 cm", origin: "Tamegroute",
    variants: [
      { name: "Vert Tamegroute", sku: "TAJ-TAM-VER", color: "#2E6B3A", accent: "#A8C256", stock: 10 },
      { name: "Brun Drâa", sku: "TAJ-TAM-BRU", color: "#6B4226", accent: "#C8963E", stock: 6 },
    ],
  },
  {
    slug: "bol-zellige-majorelle", name: "Bol Zellige Majorelle", category: "ceramique", model3d: "bowl",
    tagline: "Le bleu Majorelle dans votre cuisine",
    description: "Bol de service décoré d'un motif inspiré du zellige, la mosaïque de terre émaillée des palais marocains. Parfait pour les olives, les salades ou un bel ensemble de fruits.",
    priceCents: 18_000, material: "Faïence émaillée", dimensions: "Ø 22 cm × H 9 cm", origin: "Fès",
    variants: [
      { name: "Bleu Majorelle · jaune", sku: "BOL-MAJ-BLE", color: "#2342A8", accent: "#F2C14E", stock: 30 },
      { name: "Vert zellige · crème", sku: "BOL-MAJ-VER", color: "#1F6F5C", accent: "#F5EBDD", stock: 24 },
    ],
  },
  {
    slug: "assiette-fassia-bleue", name: "Assiette Fassia Bleue", category: "ceramique", model3d: "bowl:plate",
    tagline: "Le bleu de Fès sur fond crème",
    description: "La célèbre faïence bleue de Fès, peinte au cobalt sur un émail crème. Une assiette plate à accrocher au mur ou à utiliser au quotidien. Vendue à l'unité.",
    priceCents: 22_000, material: "Faïence, bleu de cobalt", dimensions: "Ø 28 cm", origin: "Fès",
    variants: [
      { name: "Bleu de Fès", sku: "ASS-FAS-BLE", color: "#F2EFE6", accent: "#1E4E8C", stock: 40 },
      { name: "Polychrome", sku: "ASS-FAS-POL", color: "#F2EFE6", accent: "#1F6F5C", priceDeltaCents: 2_000, stock: 18 },
    ],
  },
  {
    slug: "vase-jarre-rif", name: "Vase Jarre du Rif", category: "ceramique", model3d: "vase", featured: true,
    tagline: "Poterie berbère aux motifs tracés à la main",
    description: "Façonnée sans tour par les potières du Rif, cette jarre porte des motifs berbères tracés au pigment naturel : losanges, chevrons et symboles de protection. Un objet à la fois rustique et sculptural.",
    priceCents: 56_000, material: "Terre cuite, pigments naturels", dimensions: "Ø 26 cm × H 38 cm", origin: "Rif",
    variants: [
      { name: "Terre ocre · motifs bruns", sku: "VAS-RIF-OCR", color: "#B0623A", accent: "#2B1D14", stock: 9 },
      { name: "Sable · motifs terre", sku: "VAS-RIF-SAB", color: "#D8C3A0", accent: "#8B4513", stock: 7 },
    ],
  },
  {
    slug: "vase-amphore-ouarzazate", name: "Vase Amphore Ouarzazate", category: "ceramique", model3d: "vase:amphora",
    tagline: "Silhouette d'amphore, émail tadelakt",
    description: "Grande amphore à deux anses, recouverte d'un émail mat aux reflets de tadelakt, l'enduit traditionnel des hammams. Superbe seule ou garnie de branches d'olivier.",
    priceCents: 74_000, material: "Grès émaillé", dimensions: "Ø 30 cm × H 55 cm", origin: "Ouarzazate",
    variants: [
      { name: "Crème · filet vert", sku: "AMP-OUA-CRE", color: "#E9DCC6", accent: "#1F6F5C", stock: 5 },
      { name: "Vert zellige · filet laiton", sku: "AMP-OUA-VER", color: "#1F6F5C", accent: "#C8963E", priceDeltaCents: 6_000, stock: 4 },
    ],
  },
  {
    slug: "pouf-cuir-brode", name: "Pouf en cuir brodé", category: "deco-textile", model3d: "pouf", featured: true,
    tagline: "Cuir de chèvre tanné à Chouara",
    description: "Cuir de chèvre tanné aux tanneries Chouara de Fès, puis brodé au fil de soie par les maâlem. Livré vide : garnissez-le de vieux textiles ou de rembourrage pour un pouf ferme et durable.",
    priceCents: 95_000, material: "Cuir de chèvre, broderie soie", dimensions: "Ø 50 cm × H 30 cm", origin: "Fès",
    variants: [
      { name: "Fauve · broderie crème", sku: "POU-CUI-FAU", color: "#B5762E", accent: "#F5EBDD", stock: 12 },
      { name: "Noir · broderie or", sku: "POU-CUI-NOI", color: "#2A2522", accent: "#C8963E", priceDeltaCents: 5_000, stock: 8 },
      { name: "Bordeaux · broderie or", sku: "POU-CUI-BOR", color: "#6E1F2A", accent: "#E2B867", priceDeltaCents: 5_000, stock: 6 },
    ],
  },
  {
    slug: "pouf-berbere-tisse", name: "Pouf Berbère Tissé", category: "deco-textile", model3d: "pouf:woven",
    tagline: "Laine de l'Atlas tissée au métier",
    description: "Tissé par une coopérative de femmes du Moyen Atlas à partir de laine de mouton locale, teinte aux pigments végétaux. Ses losanges racontent l'histoire de la tribu qui l'a tissé.",
    priceCents: 78_000, material: "Laine de l'Atlas, teintures végétales", dimensions: "Ø 55 cm × H 35 cm", origin: "Moyen Atlas",
    variants: [
      { name: "Écru · losanges terracotta", sku: "POU-BER-ECR", color: "#D9CBB2", accent: "#B5523B", stock: 7 },
      { name: "Indigo · losanges safran", sku: "POU-BER-IND", color: "#24345A", accent: "#E0A030", priceDeltaCents: 4_000, stock: 5 },
    ],
  },
];

async function main() {
  console.log("🌙 Seed Dar Nour…");

  const catIds = new Map<string, string>();
  for (const c of categories) {
    const cat = await prisma.category.upsert({
      where: { slug: c.slug },
      create: c,
      update: { name: c.name, description: c.description },
    });
    catIds.set(c.slug, cat.id);
  }

  let created = 0;
  for (const p of products) {
    const exists = await prisma.product.findUnique({ where: { slug: p.slug }, select: { id: true } });
    if (exists) continue;
    const { category, variants, ...fields } = p;
    await prisma.product.create({
      data: {
        ...fields,
        categoryId: catIds.get(category)!,
        variants: { create: variants.map((v) => ({ priceDeltaCents: 0, ...v })) },
      },
    });
    created++;
  }

  const email = (process.env.ADMIN_EMAIL ?? "admin@darnour.ma").toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "DarNour-Admin-2026";
  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.upsert({
    where: { email },
    create: { email, name: "Admin Dar Nour", passwordHash, role: "ADMIN" },
    update: { role: "ADMIN", passwordHash },
  });

  const total = await prisma.product.count();
  console.log(`✔ ${categories.length} catégories · ${created} produit(s) créé(s) · ${total} au total · admin ${email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
