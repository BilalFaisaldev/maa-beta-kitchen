import dns from "dns";
import net from "net";
import { neon } from "@neondatabase/serverless";
import type {
  FaqItem,
  KitchenDatabase,
  KitchenSettings,
  MenuItem,
  Order,
  OrderStatus,
  PromoCode,
  Testimonial,
  TiffinPlan,
} from "./types";

let networkConfigured = false;

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not configured");
  }
  if (!networkConfigured) {
    networkConfigured = true;
    try {
      dns.setDefaultResultOrder("ipv4first");
      if (typeof net.setDefaultAutoSelectFamily === "function") {
        net.setDefaultAutoSelectFamily(false);
      }
    } catch {
      // ignore on runtimes without net/dns options
    }
  }
  return neon(url);
}

let schemaInitPromise: Promise<void> | null = null;

export async function ensurePgSchemaAndSeed(
  seedData: KitchenDatabase
): Promise<void> {
  if (!schemaInitPromise) {
    schemaInitPromise = (async () => {
      const sql = getSql();

      await sql`
        CREATE TABLE IF NOT EXISTS kitchen_settings (
          id INTEGER PRIMARY KEY,
          data JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS menu_items (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          description TEXT NOT NULL,
          category TEXT NOT NULL,
          price INTEGER NOT NULL,
          price_label TEXT,
          badge TEXT,
          whatsapp_text TEXT,
          image TEXT NOT NULL,
          is_veg BOOLEAN NOT NULL DEFAULT FALSE,
          is_signature BOOLEAN NOT NULL DEFAULT FALSE,
          is_available BOOLEAN NOT NULL DEFAULT TRUE,
          is_coming_soon BOOLEAN NOT NULL DEFAULT FALSE,
          spice_level TEXT NOT NULL DEFAULT 'Medium',
          prep_time_mins INTEGER NOT NULL DEFAULT 25,
          serving_size TEXT NOT NULL DEFAULT '1 Serving',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS tiffin_plans (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          subtitle TEXT NOT NULL,
          price INTEGER NOT NULL,
          billing_cycle TEXT NOT NULL,
          items_included JSONB NOT NULL,
          badge TEXT,
          sort_order INTEGER NOT NULL DEFAULT 0
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS promo_codes (
          id TEXT PRIMARY KEY,
          code TEXT UNIQUE NOT NULL,
          discount_percent INTEGER NOT NULL,
          min_order_amount INTEGER NOT NULL DEFAULT 0,
          is_active BOOLEAN NOT NULL DEFAULT TRUE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS orders (
          id TEXT PRIMARY KEY,
          user_id TEXT,
          user_email TEXT,
          customer_name TEXT NOT NULL,
          phone TEXT NOT NULL,
          address TEXT NOT NULL,
          order_type TEXT NOT NULL,
          payment_method TEXT,
          payment_proof_url TEXT,
          promo_code TEXT,
          discount_amount INTEGER,
          delivery_slot TEXT NOT NULL,
          notes TEXT NOT NULL DEFAULT '',
          items JSONB NOT NULL,
          subtotal INTEGER NOT NULL DEFAULT 0,
          delivery_fee INTEGER NOT NULL DEFAULT 0,
          total INTEGER NOT NULL DEFAULT 0,
          status TEXT NOT NULL DEFAULT 'Pending',
          guest_count INTEGER,
          event_date TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS testimonials (
          id TEXT PRIMARY KEY,
          author TEXT NOT NULL,
          quote TEXT NOT NULL
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS faqs (
          id TEXT PRIMARY KEY,
          question TEXT NOT NULL,
          answer TEXT NOT NULL
        )
      `;

      const existingSettings =
        await sql`SELECT id FROM kitchen_settings WHERE id = 1`;
      if (existingSettings.length === 0) {
        await sql`
          INSERT INTO kitchen_settings (id, data)
          VALUES (1, ${JSON.stringify(seedData.settings)}::jsonb)
        `;

        for (const item of seedData.menu) {
          await sql`
            INSERT INTO menu_items (
              id, name, description, category, price, price_label, badge,
              whatsapp_text, image, is_veg, is_signature, is_available,
              is_coming_soon, spice_level, prep_time_mins, serving_size, created_at
            ) VALUES (
              ${item.id}, ${item.name}, ${item.description}, ${item.category},
              ${item.price}, ${item.priceLabel ?? null}, ${item.badge ?? null},
              ${item.whatsappText ?? null}, ${item.image}, ${item.isVeg},
              ${item.isSignature}, ${item.isAvailable}, ${Boolean(item.isComingSoon)},
              ${item.spiceLevel}, ${item.prepTimeMins}, ${item.servingSize}, ${item.createdAt}
            ) ON CONFLICT (id) DO NOTHING
          `;
        }

        for (let i = 0; i < seedData.tiffinPlans.length; i++) {
          const plan = seedData.tiffinPlans[i];
          await sql`
            INSERT INTO tiffin_plans (id, name, subtitle, price, billing_cycle, items_included, badge, sort_order)
            VALUES (
              ${plan.id}, ${plan.name}, ${plan.subtitle}, ${plan.price},
              ${plan.billingCycle}, ${JSON.stringify(plan.itemsIncluded)}::jsonb,
              ${plan.badge ?? null}, ${i}
            ) ON CONFLICT (id) DO NOTHING
          `;
        }

        for (const promo of seedData.promos) {
          await sql`
            INSERT INTO promo_codes (id, code, discount_percent, min_order_amount, is_active, created_at)
            VALUES (
              ${promo.id}, ${promo.code}, ${promo.discountPercent},
              ${promo.minOrderAmount}, ${promo.isActive}, ${promo.createdAt}
            ) ON CONFLICT (id) DO NOTHING
          `;
        }

        for (const t of seedData.testimonials) {
          await sql`
            INSERT INTO testimonials (id, author, quote)
            VALUES (${t.id}, ${t.author}, ${t.quote})
            ON CONFLICT (id) DO NOTHING
          `;
        }

        for (const f of seedData.faqs) {
          await sql`
            INSERT INTO faqs (id, question, answer)
            VALUES (${f.id}, ${f.question}, ${f.answer})
            ON CONFLICT (id) DO NOTHING
          `;
        }

        for (const o of seedData.orders) {
          await sql`
            INSERT INTO orders (
              id, user_id, user_email, customer_name, phone, address, order_type,
              payment_method, payment_proof_url, promo_code, discount_amount,
              delivery_slot, notes, items, subtotal, delivery_fee, total, status,
              guest_count, event_date, created_at, updated_at
            ) VALUES (
              ${o.id}, ${o.userId ?? null}, ${o.userEmail ?? null},
              ${o.customerName}, ${o.phone}, ${o.address}, ${o.orderType},
              ${o.paymentMethod ?? null}, ${o.paymentProofUrl ?? null},
              ${o.promoCode ?? null}, ${o.discountAmount ?? null},
              ${o.deliverySlot}, ${o.notes}, ${JSON.stringify(o.items)}::jsonb,
              ${o.subtotal}, ${o.deliveryFee}, ${o.total}, ${o.status},
              ${o.guestCount ?? null}, ${o.eventDate ?? null},
              ${o.createdAt}, ${o.updatedAt}
            ) ON CONFLICT (id) DO NOTHING
          `;
        }
      }
    })().catch((err) => {
      schemaInitPromise = null;
      throw err;
    });
  }

  await schemaInitPromise;
}

function mapMenuRow(r: Record<string, unknown>): MenuItem {
  return {
    id: String(r.id),
    name: String(r.name),
    description: String(r.description),
    category: r.category as MenuItem["category"],
    price: Number(r.price),
    priceLabel: r.price_label ? String(r.price_label) : undefined,
    badge: r.badge ? String(r.badge) : undefined,
    whatsappText: r.whatsapp_text ? String(r.whatsapp_text) : undefined,
    image: String(r.image),
    isVeg: Boolean(r.is_veg),
    isSignature: Boolean(r.is_signature),
    isAvailable: Boolean(r.is_available),
    isComingSoon: Boolean(r.is_coming_soon),
    spiceLevel: r.spice_level as MenuItem["spiceLevel"],
    prepTimeMins: Number(r.prep_time_mins),
    servingSize: String(r.serving_size),
    createdAt: new Date(String(r.created_at)).toISOString(),
  };
}

function mapOrderRow(r: Record<string, unknown>): Order {
  return {
    id: String(r.id),
    userId: r.user_id ? String(r.user_id) : undefined,
    userEmail: r.user_email ? String(r.user_email) : undefined,
    customerName: String(r.customer_name),
    phone: String(r.phone),
    address: String(r.address),
    orderType: r.order_type as Order["orderType"],
    paymentMethod: r.payment_method
      ? (String(r.payment_method) as Order["paymentMethod"])
      : undefined,
    paymentProofUrl: r.payment_proof_url
      ? String(r.payment_proof_url)
      : undefined,
    promoCode: r.promo_code ? String(r.promo_code) : undefined,
    discountAmount:
      r.discount_amount !== null && r.discount_amount !== undefined
        ? Number(r.discount_amount)
        : undefined,
    deliverySlot: String(r.delivery_slot),
    notes: String(r.notes ?? ""),
    items: (typeof r.items === "string"
      ? JSON.parse(r.items)
      : r.items) as Order["items"],
    subtotal: Number(r.subtotal),
    deliveryFee: Number(r.delivery_fee),
    total: Number(r.total),
    status: r.status as OrderStatus,
    guestCount:
      r.guest_count !== null && r.guest_count !== undefined
        ? Number(r.guest_count)
        : undefined,
    eventDate: r.event_date ? String(r.event_date) : undefined,
    createdAt: new Date(String(r.created_at)).toISOString(),
    updatedAt: new Date(String(r.updated_at)).toISOString(),
  };
}

function mapPromoRow(r: Record<string, unknown>): PromoCode {
  return {
    id: String(r.id),
    code: String(r.code),
    discountPercent: Number(r.discount_percent),
    minOrderAmount: Number(r.min_order_amount),
    isActive: Boolean(r.is_active),
    createdAt: new Date(String(r.created_at)).toISOString(),
  };
}

export async function pgReadDb(
  seedData: KitchenDatabase
): Promise<KitchenDatabase> {
  await ensurePgSchemaAndSeed(seedData);
  const sql = getSql();

  const [settingsRows, menuRows, planRows, promoRows, orderRows, testRows, faqRows] =
    await Promise.all([
      sql`SELECT data FROM kitchen_settings WHERE id = 1`,
      sql`SELECT * FROM menu_items ORDER BY created_at ASC`,
      sql`SELECT * FROM tiffin_plans ORDER BY sort_order ASC`,
      sql`SELECT * FROM promo_codes ORDER BY created_at DESC`,
      sql`SELECT * FROM orders ORDER BY created_at DESC`,
      sql`SELECT * FROM testimonials`,
      sql`SELECT * FROM faqs`,
    ]);

  const rawSettings =
    (settingsRows[0]?.data as Partial<KitchenSettings> | undefined) ?? {};

  return {
    settings: { ...seedData.settings, ...rawSettings },
    menu: menuRows.map(mapMenuRow),
    tiffinPlans: planRows.map(
      (r): TiffinPlan => ({
        id: String(r.id),
        name: String(r.name),
        subtitle: String(r.subtitle),
        price: Number(r.price),
        billingCycle: String(r.billing_cycle),
        itemsIncluded: (typeof r.items_included === "string"
          ? JSON.parse(r.items_included)
          : r.items_included) as string[],
        badge: r.badge ? String(r.badge) : undefined,
      })
    ),
    promos: promoRows.map(mapPromoRow),
    orders: orderRows.map(mapOrderRow),
    testimonials: testRows.map(
      (r): Testimonial => ({
        id: String(r.id),
        author: String(r.author),
        quote: String(r.quote),
      })
    ),
    faqs: faqRows.map(
      (r): FaqItem => ({
        id: String(r.id),
        question: String(r.question),
        answer: String(r.answer),
      })
    ),
  };
}

export async function pgCreateMenuItem(
  seedData: KitchenDatabase,
  input: Omit<MenuItem, "id" | "createdAt">
): Promise<MenuItem> {
  await ensurePgSchemaAndSeed(seedData);
  const sql = getSql();
  const id = `dish-${Date.now()}`;
  const createdAt = new Date().toISOString();

  await sql`
    INSERT INTO menu_items (
      id, name, description, category, price, price_label, badge,
      whatsapp_text, image, is_veg, is_signature, is_available,
      is_coming_soon, spice_level, prep_time_mins, serving_size, created_at
    ) VALUES (
      ${id}, ${input.name}, ${input.description}, ${input.category},
      ${input.price}, ${input.priceLabel ?? null}, ${input.badge ?? null},
      ${input.whatsappText ?? null}, ${input.image}, ${input.isVeg},
      ${input.isSignature}, ${input.isAvailable}, ${Boolean(input.isComingSoon)},
      ${input.spiceLevel}, ${input.prepTimeMins}, ${input.servingSize}, ${createdAt}
    )
  `;

  return { ...input, id, createdAt };
}

export async function pgUpdateMenuItem(
  seedData: KitchenDatabase,
  id: string,
  patch: Partial<Omit<MenuItem, "id" | "createdAt">>
): Promise<MenuItem | null> {
  await ensurePgSchemaAndSeed(seedData);
  const sql = getSql();
  const rows = await sql`SELECT * FROM menu_items WHERE id = ${id}`;
  if (rows.length === 0) return null;
  const current = mapMenuRow(rows[0]);
  const updated: MenuItem = { ...current, ...patch };

  await sql`
    UPDATE menu_items SET
      name = ${updated.name},
      description = ${updated.description},
      category = ${updated.category},
      price = ${updated.price},
      price_label = ${updated.priceLabel ?? null},
      badge = ${updated.badge ?? null},
      whatsapp_text = ${updated.whatsappText ?? null},
      image = ${updated.image},
      is_veg = ${updated.isVeg},
      is_signature = ${updated.isSignature},
      is_available = ${updated.isAvailable},
      is_coming_soon = ${Boolean(updated.isComingSoon)},
      spice_level = ${updated.spiceLevel},
      prep_time_mins = ${updated.prepTimeMins},
      serving_size = ${updated.servingSize}
    WHERE id = ${id}
  `;

  return updated;
}

export async function pgDeleteMenuItem(
  seedData: KitchenDatabase,
  id: string
): Promise<boolean> {
  await ensurePgSchemaAndSeed(seedData);
  const sql = getSql();
  const deleted =
    await sql`DELETE FROM menu_items WHERE id = ${id} RETURNING id`;
  return deleted.length > 0;
}

export async function pgCreatePromoCode(
  seedData: KitchenDatabase,
  input: Omit<PromoCode, "id" | "createdAt">
): Promise<PromoCode> {
  await ensurePgSchemaAndSeed(seedData);
  const sql = getSql();
  const id = `promo-${Date.now()}`;
  const code = input.code.trim().toUpperCase();
  const createdAt = new Date().toISOString();

  await sql`
    INSERT INTO promo_codes (id, code, discount_percent, min_order_amount, is_active, created_at)
    VALUES (${id}, ${code}, ${input.discountPercent}, ${input.minOrderAmount}, ${input.isActive}, ${createdAt})
  `;

  return { ...input, id, code, createdAt };
}

export async function pgUpdatePromoCode(
  seedData: KitchenDatabase,
  id: string,
  patch: Partial<Omit<PromoCode, "id" | "createdAt">>
): Promise<PromoCode | null> {
  await ensurePgSchemaAndSeed(seedData);
  const sql = getSql();
  const rows = await sql`SELECT * FROM promo_codes WHERE id = ${id}`;
  if (rows.length === 0) return null;
  const current = mapPromoRow(rows[0]);
  const updated: PromoCode = { ...current, ...patch };

  await sql`
    UPDATE promo_codes SET
      is_active = ${updated.isActive},
      discount_percent = ${updated.discountPercent},
      min_order_amount = ${updated.minOrderAmount}
    WHERE id = ${id}
  `;

  return updated;
}

export async function pgDeletePromoCode(
  seedData: KitchenDatabase,
  id: string
): Promise<boolean> {
  await ensurePgSchemaAndSeed(seedData);
  const sql = getSql();
  const deleted =
    await sql`DELETE FROM promo_codes WHERE id = ${id} RETURNING id`;
  return deleted.length > 0;
}

export async function pgGetOrdersByUser(
  seedData: KitchenDatabase,
  userId: string,
  userEmail?: string
): Promise<Order[]> {
  await ensurePgSchemaAndSeed(seedData);
  const sql = getSql();
  const rows = userEmail
    ? await sql`
        SELECT * FROM orders
        WHERE user_id = ${userId} OR LOWER(user_email) = LOWER(${userEmail})
        ORDER BY created_at DESC
      `
    : await sql`
        SELECT * FROM orders
        WHERE user_id = ${userId}
        ORDER BY created_at DESC
      `;
  return rows.map(mapOrderRow);
}

export async function pgGetOrderById(
  seedData: KitchenDatabase,
  id: string
): Promise<Order | null> {
  await ensurePgSchemaAndSeed(seedData);
  const sql = getSql();
  const normalized = id.trim().toUpperCase();
  const rows =
    await sql`SELECT * FROM orders WHERE UPPER(id) = ${normalized}`;
  return rows.length > 0 ? mapOrderRow(rows[0]) : null;
}

export async function pgCreateOrder(
  seedData: KitchenDatabase,
  input: Omit<Order, "id" | "status" | "createdAt" | "updatedAt">
): Promise<Order> {
  await ensurePgSchemaAndSeed(seedData);
  const sql = getSql();
  const existing = await sql`SELECT id FROM orders`;
  const existingNums = existing
    .map((r) => Number.parseInt(String(r.id).replace(/^[A-Z]+-/, ""), 10))
    .filter((n) => Number.isFinite(n));
  const nextNum = existingNums.length > 0 ? Math.max(...existingNums) + 1 : 1043;
  const id = `MB-${nextNum}`;
  const now = new Date().toISOString();

  await sql`
    INSERT INTO orders (
      id, user_id, user_email, customer_name, phone, address, order_type,
      payment_method, payment_proof_url, promo_code, discount_amount,
      delivery_slot, notes, items, subtotal, delivery_fee, total, status,
      guest_count, event_date, created_at, updated_at
    ) VALUES (
      ${id}, ${input.userId ?? null}, ${input.userEmail ?? null},
      ${input.customerName}, ${input.phone}, ${input.address}, ${input.orderType},
      ${input.paymentMethod ?? null}, ${input.paymentProofUrl ?? null},
      ${input.promoCode ?? null}, ${input.discountAmount ?? null},
      ${input.deliverySlot}, ${input.notes}, ${JSON.stringify(input.items)}::jsonb,
      ${input.subtotal}, ${input.deliveryFee}, ${input.total}, ${"Pending"},
      ${input.guestCount ?? null}, ${input.eventDate ?? null},
      ${now}, ${now}
    )
  `;

  return {
    ...input,
    id,
    status: "Pending",
    createdAt: now,
    updatedAt: now,
  };
}

export async function pgUpdateOrderStatus(
  seedData: KitchenDatabase,
  id: string,
  status: OrderStatus
): Promise<Order | null> {
  await ensurePgSchemaAndSeed(seedData);
  const sql = getSql();
  const normalized = id.trim().toUpperCase();
  const now = new Date().toISOString();
  const rows = await sql`
    UPDATE orders
    SET status = ${status}, updated_at = ${now}
    WHERE UPPER(id) = ${normalized}
    RETURNING *
  `;
  return rows.length > 0 ? mapOrderRow(rows[0]) : null;
}

export async function pgDeleteOrder(
  seedData: KitchenDatabase,
  id: string
): Promise<boolean> {
  await ensurePgSchemaAndSeed(seedData);
  const sql = getSql();
  const normalized = id.trim().toUpperCase();
  const deleted = await sql`
    DELETE FROM orders WHERE UPPER(id) = ${normalized} RETURNING id
  `;
  return deleted.length > 0;
}

export async function pgUpdateSettings(
  seedData: KitchenDatabase,
  patch: Partial<KitchenSettings>
): Promise<KitchenSettings> {
  await ensurePgSchemaAndSeed(seedData);
  const sql = getSql();
  const rows = await sql`SELECT data FROM kitchen_settings WHERE id = 1`;
  const current =
    (rows[0]?.data as Partial<KitchenSettings> | undefined) ?? {};
  const merged: KitchenSettings = {
    ...seedData.settings,
    ...current,
    ...patch,
  };
  await sql`
    UPDATE kitchen_settings
    SET data = ${JSON.stringify(merged)}::jsonb, updated_at = NOW()
    WHERE id = 1
  `;
  return merged;
}


export async function pgSaveUploadedFile(
  filename: string,
  mimeType: string,
  bytes: Buffer
): Promise<void> {
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS uploaded_files (
      filename TEXT PRIMARY KEY,
      mime_type TEXT NOT NULL,
      data_base64 TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  const dataBase64 = bytes.toString("base64");
  await sql`
    INSERT INTO uploaded_files (filename, mime_type, data_base64)
    VALUES (${filename}, ${mimeType}, ${dataBase64})
    ON CONFLICT (filename) DO UPDATE
    SET mime_type = EXCLUDED.mime_type,
        data_base64 = EXCLUDED.data_base64
  `;
}

export async function pgGetUploadedFile(
  filename: string
): Promise<{ mimeType: string; data: Buffer } | null> {
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS uploaded_files (
      filename TEXT PRIMARY KEY,
      mime_type TEXT NOT NULL,
      data_base64 TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  const rows = await sql`
    SELECT mime_type, data_base64
    FROM uploaded_files
    WHERE filename = ${filename}
    LIMIT 1
  `;
  if (rows.length === 0) return null;
  const row = rows[0] as { mime_type: string; data_base64: string };
  return {
    mimeType: row.mime_type,
    data: Buffer.from(row.data_base64, "base64"),
  };
}
