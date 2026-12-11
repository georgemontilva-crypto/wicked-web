/**
 * Carga inicial del catálogo de WICK'D: las 24 variedades de las cuatro líneas
 * fijas (THC Badder, Indoor Exotic Duo, Diamond Infused Trio y Hashhole Tubes)
 * y las 18 de la Winter Edition (Duo, Trio y Hash Hole), con las fotos que
 * vienen en el repo (client/public/products) y los datos impresos en los
 * empaques y en el catálogo 2026.
 *
 * Es idempotente y aditivo. Un producto cuyo slug ya existe se deja tal cual,
 * así que correrlo contra una base que ya se editó desde el panel no puede
 * deshacer ese trabajo. Corre solo al arrancar cuando la tabla de productos
 * está vacía (primer deploy). También se puede forzar:
 *
 *   SEED_CATALOG=true                    (en Railway; corre una vez al arrancar)
 *   DATABASE_URL="…" pnpm seed           (desde una máquina que alcance la BD)
 */
import "./_core/loadEnv";
import type { Strain } from "@shared/const";
import { sql } from "drizzle-orm";
import * as db from "./db";

type SeedProduct = {
  name: string;
  strain: Strain;
  accent: string;
  slug?: string;
  /** Hash hole: el otro sabor que comparte la caja de 20. */
  pairedWith?: string;
};

type SeedLine = {
  /** Debe coincidir con un nombre de shared/lines.ts. */
  collection: string;
  slugPrefix: string;
  subtitle: string;
  /**
   * Base del orden en el sitio: el producto i de la línea queda en
   * sortBase + i. La Winter Edition va en 10–35 para salir antes que las
   * líneas fijas (100–405) en las listas planas.
   */
  sortBase: number;
  describe: (p: SeedProduct) => string;
  facts: string[] | ((p: SeedProduct) => string[]);
  products: SeedProduct[];
  /**
   * Hay foto del display (<slug>-box.webp). La Winter Edition Duo y Trio solo
   * trae la del pouch: el catálogo muestra el display de un solo sabor.
   */
  displayPhoto?: boolean;
};

const COMPLIANCE_FACTS = [
  "Delta-9 THC: <0.3% (as labeled)",
  "Age: 21+ only",
];

const article = (strain: Strain) =>
  strain === "hybrid" ? "A hybrid" : strain === "indica" ? "An indica" : "A sativa";

export const CATALOG: SeedLine[] = [
  {
    collection: "Winter Edition Duo",
    slugPrefix: "winter-duo",
    subtitle: "2 per pouch, 2.0G each",
    sortBase: 10,
    displayPhoto: false,
    describe: ({ name, strain }) =>
      `${name} Indoor Exotic THC pre-rolls, Winter Edition. ${article(strain)}. Two 2.0-gram pre-rolls to a pouch, 4.0 G net, ten pouches to a display.`,
    facts: [
      "Edition: Winter Edition",
      "Per pouch: 2 pre-rolls",
      "Per pre-roll: 2.0 G",
      "Net weight: 4.0 G per pouch",
      "Display: 10 pouches",
      ...COMPLIANCE_FACTS,
    ],
    products: [
      { name: "Blizzard", strain: "hybrid", accent: "#8a5cd6" },
      { name: "Deep Freeze", strain: "indica", accent: "#2f6fd8" },
      { name: "Sub Zero", strain: "hybrid", accent: "#14a06a" },
      { name: "White Out", strain: "sativa", accent: "#7f9bb8" },
      { name: "Wind Chill", strain: "sativa", accent: "#14adc4" },
      { name: "Cold Snap", strain: "indica", accent: "#df2f8b" },
    ],
  },
  {
    collection: "Winter Edition Trio",
    slugPrefix: "winter-trio",
    subtitle: "3 per pouch, 2.0G each",
    sortBase: 20,
    displayPhoto: false,
    describe: ({ name, strain }) =>
      `${name} Diamond Infused THC pre-rolls, Winter Edition. ${article(strain)}. Three 2.0-gram pre-rolls to a pouch, 6.0 G net, ten pouches to a display.`,
    facts: [
      "Edition: Winter Edition",
      "Per pouch: 3 pre-rolls",
      "Per pre-roll: 2.0 G",
      "Net weight: 6.0 G per pouch",
      "Display: 10 pouches",
      ...COMPLIANCE_FACTS,
    ],
    products: [
      { name: "Winter Alpine Kush", slug: "alpine-kush", strain: "indica", accent: "#3aa83a" },
      { name: "Winter Aspen Haze", slug: "aspen-haze", strain: "sativa", accent: "#b05cd0" },
      { name: "Winter Diamond Snow", slug: "diamond-snow", strain: "sativa", accent: "#8aa0c8" },
      { name: "Winter Midnight Frost", slug: "midnight-frost", strain: "indica", accent: "#2b5fcf" },
      { name: "Winter Reserve", slug: "reserve", strain: "hybrid", accent: "#d9449a" },
      { name: "Winter Swiss Chalet", slug: "swiss-chalet", strain: "hybrid", accent: "#d8622a" },
    ],
  },
  {
    collection: "Winter Edition Hash Hole",
    slugPrefix: "winter-tubes",
    subtitle: "1 hash hole per tube, 2.5G",
    sortBase: 30,
    describe: ({ name, strain, pairedWith }) =>
      `${name} THC hash hole, Winter Edition. ${article(strain)}. One 2.5-gram hash hole pre-roll to a tube. Twenty tubes to a display, ten ${name} and ten ${pairedWith}.`,
    facts: ({ pairedWith }) => [
      "Edition: Winter Edition",
      "Per tube: 1 hash hole pre-roll",
      "Per pre-roll: 2.5 G",
      "Display: 20 tubes, 2 flavors (10 of each)",
      `Shares the box with: ${pairedWith}`,
      ...COMPLIANCE_FACTS,
    ],
    products: [
      { name: "Jingle Haze", strain: "sativa", accent: "#7a4fd6", pairedWith: "Reindeer Fuel" },
      { name: "Reindeer Fuel", strain: "sativa", accent: "#d6283a", pairedWith: "Jingle Haze" },
      { name: "Milk & Cookies", strain: "indica", accent: "#e0841f", pairedWith: "Christmas Kush" },
      { name: "Christmas Kush", strain: "indica", accent: "#c8301f", pairedWith: "Milk & Cookies" },
      { name: "North Pole", strain: "hybrid", accent: "#7d86c9", pairedWith: "Christmas Tree" },
      { name: "Christmas Tree", strain: "hybrid", accent: "#1f9a4c", pairedWith: "North Pole" },
    ],
  },
  {
    collection: "THC Badder",
    slugPrefix: "badder",
    subtitle: "3 mL dosing syringe",
    sortBase: 100,
    describe: ({ name, strain }) =>
      `${name} THC Badder. ${article(strain)}, labeled smooth, potent, premium. One 3 mL (0.101 fl oz) dosing syringe to a pouch, five pouches to a display.`,
    facts: [
      "Per pouch: 1 dosing syringe",
      "Volume: 3 mL (0.101 fl oz)",
      "Display: 5 pouches",
      "Dosing syringe: Included",
      "Compliance: Texas compliant (as labeled)",
      ...COMPLIANCE_FACTS,
    ],
    products: [
      { name: "Blue Magic", strain: "sativa", accent: "#3f51d6" },
      { name: "D-Lish", strain: "hybrid", accent: "#ec3d97" },
      { name: "Lulu Lemons", strain: "sativa", accent: "#f3d21f" },
      { name: "The Force", strain: "indica", accent: "#8b45c9" },
      { name: "Honey Belts", strain: "hybrid", accent: "#f2892a" },
      { name: "Petrol Station", strain: "indica", accent: "#4fc23d" },
    ],
  },
  {
    collection: "Indoor Exotic Duo",
    slugPrefix: "duo",
    subtitle: "2 per pouch, 2.0G each",
    sortBase: 200,
    describe: ({ name, strain }) =>
      `${name} Indoor Exotic THC pre-rolls. ${article(strain)}. Two 2.0-gram pre-rolls to a pouch, 4.0 G net, ten pouches to a display.`,
    facts: [
      "Per pouch: 2 pre-rolls",
      "Per pre-roll: 2.0 G",
      "Net weight: 4.0 G per pouch",
      "Display: 10 pouches",
      ...COMPLIANCE_FACTS,
    ],
    products: [
      { name: "White Runtz", strain: "hybrid", accent: "#e48498" },
      { name: "Blue Dream", strain: "hybrid", accent: "#2887ba" },
      { name: "Green Crack", strain: "sativa", accent: "#61ad42" },
      { name: "Sour Diesel", strain: "sativa", accent: "#df7b2d" },
      { name: "Northern Lights", strain: "indica", accent: "#139b96" },
      { name: "Granddaddy Purple", strain: "indica", accent: "#8b3cae" },
    ],
  },
  {
    collection: "Diamond Infused Trio",
    slugPrefix: "trio",
    subtitle: "3 per pouch, 2.0G each",
    sortBase: 300,
    describe: ({ name, strain }) =>
      `${name} Diamond Infused THC pre-rolls. ${article(strain)}. Three 2.0-gram pre-rolls to a pouch, 6.0 G net, ten pouches to a display.`,
    facts: [
      "Per pouch: 3 pre-rolls",
      "Per pre-roll: 2.0 G",
      "Net weight: 6.0 G per pouch",
      "Display: 10 pouches",
      ...COMPLIANCE_FACTS,
    ],
    products: [
      { name: "Bubblegum Gelato", strain: "indica", accent: "#e0468d" },
      { name: "Black Diamond", strain: "indica", accent: "#6b5a4e" },
      { name: "Pineapple Punch", strain: "sativa", accent: "#d6b92c" },
      { name: "Hawaiian Snow", strain: "sativa", accent: "#2bb3aa" },
      { name: "Blue Dream", strain: "hybrid", accent: "#328fbf" },
      { name: "White Runtz", strain: "hybrid", accent: "#7c49b8" },
    ],
  },
  {
    collection: "Hashhole Tubes",
    slugPrefix: "tubes",
    subtitle: "1 hash hole per tube, 2.5G",
    sortBase: 400,
    describe: ({ name, strain }) =>
      `${name} Indoor Exotic THC hash hole. ${article(strain)}. One 2.5-gram hash hole pre-roll to a tube, twenty tubes to a display.`,
    facts: [
      "Per tube: 1 hash hole pre-roll",
      "Per pre-roll: 2.5 G",
      "Display: 20 tubes, 2 flavors (10 of each)",
      ...COMPLIANCE_FACTS,
    ],
    products: [
      { name: "Purple Punch", strain: "indica", accent: "#7145b1" },
      { name: "Wedding Cake", strain: "indica", accent: "#d83899" },
      { name: "Sour Jack", strain: "sativa", accent: "#daba27" },
      { name: "Tropicana Cookies", strain: "sativa", accent: "#df722c" },
      { name: "Gush Mintz", strain: "hybrid", accent: "#26a08e" },
      { name: "Lemon Cherry", strain: "hybrid", accent: "#c43882" },
    ],
  },
];

type SeedReport = {
  /** Slug del producto al que pertenece. */
  slug: string;
  batch: string;
  /** Fecha de finalización del reporte (YYYY-MM-DD). */
  testedOn: string;
  sizeBytes: number;
  published?: boolean;
};

/**
 * Los certificados de ACS Laboratory, uno por variedad (Duo, Trio y Tubes).
 * El PDF viaja con el sitio en client/public/coa/<slug>.pdf, así que no tiene
 * clave de R2: borrar el reporte desde el panel quita la fila, y reemplazar el
 * PDF lo sube a R2. THC Badder aún no tiene reportes: se suben desde el panel.
 */
export const LAB_REPORTS: SeedReport[] = [
  { slug: "tubes-gush-mintz", batch: "WCD05252025", testedOn: "2026-08-14", sizeBytes: 1465632 },
  { slug: "tubes-lemon-cherry", batch: "WCD05252025", testedOn: "2026-08-14", sizeBytes: 1465189 },
  { slug: "tubes-purple-punch", batch: "WCD05252025", testedOn: "2026-08-14", sizeBytes: 1471292 },
  { slug: "tubes-sour-jack", batch: "WCD05252025", testedOn: "2026-08-14", sizeBytes: 1460033 },
  { slug: "tubes-tropicana-cookies", batch: "WCD05252025", testedOn: "2026-08-14", sizeBytes: 1465644 },
  { slug: "tubes-wedding-cake", batch: "WCD05252025", testedOn: "2026-08-14", sizeBytes: 1455442 },
  { slug: "trio-black-diamond", batch: "WCD05252026", testedOn: "2026-08-14", sizeBytes: 1455407 },
  { slug: "trio-blue-dream", batch: "WCD05252026", testedOn: "2026-08-14", sizeBytes: 1355995 },
  { slug: "trio-bubblegum-gelato", batch: "WCD05252026", testedOn: "2026-08-14", sizeBytes: 1380666 },
  { slug: "trio-hawaiian-snow", batch: "WCD05252026", testedOn: "2026-08-14", sizeBytes: 715743 },
  { slug: "trio-pineapple-punch", batch: "WCD05252026", testedOn: "2026-08-14", sizeBytes: 1460389 },
  { slug: "trio-white-runtz", batch: "WCD05252026", testedOn: "2026-08-14", sizeBytes: 1459980 },
  { slug: "duo-blue-dream", batch: "WCD08182026", testedOn: "2026-09-29", sizeBytes: 907234 },
  { slug: "duo-granddaddy-purple", batch: "WCD08182026", testedOn: "2026-09-29", sizeBytes: 910733 },
  { slug: "duo-green-crack", batch: "WCD08182026", testedOn: "2026-09-29", sizeBytes: 918640 },
  { slug: "duo-northern-lights", batch: "WCD08182026", testedOn: "2026-09-29", sizeBytes: 911597 },
  { slug: "duo-sour-diesel", batch: "WCD08182026", testedOn: "2026-09-29", sizeBytes: 907363 },
  { slug: "duo-white-runtz", batch: "WCD08182026", testedOn: "2026-09-29", sizeBytes: 924984 },
];

export function labReportRows() {
  return LAB_REPORTS.map(r => ({
    slug: r.slug,
    title: "Full panel COA",
    batch: r.batch,
    lab: "ACS Laboratory",
    testedOn: r.testedOn,
    fileUrl: `/coa/${r.slug}.pdf`,
    fileKey: "",
    fileName: `${r.slug}.pdf`,
    sizeBytes: r.sizeBytes,
    published: r.published ?? true,
    sortOrder: 0,
  }));
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Cada cepa como la fila que se guarda, en el orden del sitio. */
export function catalogRows() {
  // El orden de las líneas en la web sale de shared/lines.ts (groupByLine);
  // sortOrder solo ordena los sabores dentro de una línea y las listas planas.
  return CATALOG.flatMap(line =>
    line.products.map((p, i) => {
      const slug = `${line.slugPrefix}-${p.slug ?? slugify(p.name)}`;
      const facts = typeof line.facts === "function" ? line.facts(p) : line.facts;
      return {
        slug,
        name: p.name,
        collection: line.collection,
        subtitle: line.subtitle,
        strain: p.strain,
        accentColor: p.accent,
        description: line.describe(p),
        facts: facts.join("\n"),
        // Las fotos viajan con el sitio, así que no hay clave de R2 que borrar.
        imageUrl: `/products/${slug}.webp`,
        imageKey: null,
        altImageUrl: line.displayPhoto === false ? null : `/products/${slug}-box.webp`,
        altImageKey: null,
        sortOrder: line.sortBase + i,
        published: true,
      };
    })
  );
}

export async function seedCatalog(
  only?: (row: ReturnType<typeof catalogRows>[number]) => boolean
): Promise<void> {
  let created = 0;
  for (const row of catalogRows()) {
    if (only && !only(row)) continue;
    if (await db.getProductBySlug(row.slug)) {
      console.log(`= ${row.collection} / ${row.name} (already present)`);
      continue;
    }
    await db.createProduct(row);
    created++;
    console.log(`+ ${row.collection} / ${row.name}`);
  }
  console.log(`[Seed] Done. ${created} product(s) added.`);

  // Los reportes van después: necesitan el id del producto. Uno ya cargado
  // (mismo producto y mismo lote) se deja como está.
  let reports = 0;
  for (const { slug, ...report } of labReportRows()) {
    const product = await db.getProductBySlug(slug);
    if (!product) continue;
    const existing = await db.listLabReports(product.id);
    if (existing.some(r => r.batch === report.batch)) continue;
    await db.createLabReport({ productId: product.id, ...report });
    reports++;
  }
  console.log(`[Seed] ${reports} lab report(s) added.`);
}

/**
 * Lanzamientos que llegan después del primer deploy. Cada uno se carga UNA vez
 * en la base que ya está en producción y se marca en site_settings
 * (`seed:<id>`), así que un producto del lanzamiento que se borre o despublique
 * desde el panel no vuelve en el siguiente arranque.
 */
export const DROPS = [
  {
    id: "winter-edition-2026",
    collections: ["Winter Edition Duo", "Winter Edition Trio", "Winter Edition Hash Hole"],
  },
];

async function seedDrops(): Promise<void> {
  const done = await db.getSettings();
  for (const drop of DROPS) {
    const key = `seed:${drop.id}`;
    if (done[key]) continue;
    console.log(`[Seed] Loading drop ${drop.id}…`);
    await seedCatalog(row => drop.collections.includes(row.collection));
    await db.setSetting(key, new Date().toISOString());
  }
}

/**
 * Boot hook. Carga el catálogo completo solo en una base sin productos (el
 * primer deploy), o cuando SEED_CATALOG=true; después, los lanzamientos nuevos
 * (DROPS) que aún no se hayan cargado. Como el seed no toca productos que ya
 * existen, un reinicio nunca deshace lo editado en el panel. Un fallo se
 * registra y se traga: el catálogo es contenido, y el sitio debe arrancar igual.
 */
export async function seedCatalogIfRequested(): Promise<void> {
  try {
    const forced = process.env.SEED_CATALOG === "true";
    const firstBoot = (await db.countProducts()) === 0;
    if (forced || firstBoot) {
      console.log("[Seed] Loading the WICK'D catalogue…");
      await seedCatalog();
      if (firstBoot) await importLegacy();
    }
    await seedDrops();
  } catch (err) {
    console.error("[Seed] FAILED — the site will start without it:", err);
  }
}

/**
 * El sitio anterior de WICK'D (Next.js) guardaba mensajes y suscriptores en
 * tablas wickd_* de la misma base, con el registro en JSON. Si el servicio de
 * Railway se reapunta a este repo con la misma base, se copian una sola vez
 * en el primer arranque. Las tablas viejas no se tocan.
 */
async function importLegacy(): Promise<void> {
  const conn = await db.getDb();
  if (!conn) return;
  const exists = async (table: string) => {
    const [rows] = (await conn.execute(
      sql`SELECT COUNT(*) AS c FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = ${table}`
    )) as unknown as [{ c: number }[]];
    return Number(rows[0]?.c ?? 0) > 0;
  };
  const payloads = async (table: string) => {
    const [rows] = (await conn.execute(sql.raw(`SELECT payload FROM \`${table}\``))) as unknown as [{ payload: unknown }[]];
    return rows.map(r => (typeof r.payload === "string" ? JSON.parse(r.payload) : r.payload) as Record<string, unknown>);
  };
  let subs = 0;
  let msgs = 0;
  if (await exists("wickd_subscribers")) {
    for (const s of await payloads("wickd_subscribers")) {
      const email = String(s.email ?? "").trim().toLowerCase();
      if (email && (await db.addSubscriber(email)) === "added") subs++;
    }
  }
  if (await exists("wickd_messages")) {
    for (const m of await payloads("wickd_messages")) {
      if (!m.email || !m.message) continue;
      await db.createContactMessage({
        name: String(m.name ?? "").slice(0, 255) || "—",
        email: String(m.email).slice(0, 320),
        topic: "Something else",
        message: [m.subject ? `Subject: ${m.subject}` : "", String(m.message)].filter(Boolean).join("\n\n"),
        handled: Boolean(m.read),
        ...(m.createdAt ? { createdAt: new Date(String(m.createdAt)) } : {}),
      });
      msgs++;
    }
  }
  if (subs || msgs) console.log(`[Seed] Imported from the previous site: ${subs} subscriber(s), ${msgs} message(s).`);
}

/** CLI entry point: `pnpm seed`. */
const isCli =
  process.argv[1]?.endsWith("seed.ts") || process.argv[1]?.endsWith("seed.js");
if (isCli) {
  if (!process.env.DATABASE_URL) {
    console.error("DATABASE_URL is not set.");
    process.exit(1);
  }
  seedCatalog()
    .then(() => process.exit(0))
    .catch(err => {
      console.error("Seed failed:", err);
      process.exit(1);
    });
}
