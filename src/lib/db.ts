import { promises as fs } from "fs";
import path from "path";
import type {
  KitchenDatabase,
  KitchenSettings,
  MenuItem,
  Order,
  OrderStatus,
  PromoCode,
} from "./types";
import {
  pgCreateMenuItem,
  pgCreateOrder,
  pgCreatePromoCode,
  pgDeleteMenuItem,
  pgDeleteOrder,
  pgDeletePromoCode,
  pgGetOrderById,
  pgGetOrdersByUser,
  pgReadDb,
  pgUpdateMenuItem,
  pgUpdateOrderStatus,
  pgUpdatePromoCode,
  pgUpdateSettings,
} from "./pg-db";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

const INITIAL_DB: KitchenDatabase = {
  settings: {
    kitchenName: "Maa Beta Kitchen",
    tagline: "Authentic Home-Cooked Desi Meals & Street Specials",
    heroTitle: "Ghar Ka Asli Zaika, Rozana Taza Tayyar",
    heroSubtitle:
      "Fresh homemade Biryani, Achar Gosht, Daal Maash, Anda Channa, Chicken Karahi, Chicken Nihari & crispy Golgappay — cooked fresh daily in our home kitchen.",
    phone: "0302-1981863",
    whatsappNumber: "923021981863",
    email: "irumfaisalirum0@gmail.com",
    address: "Karachi, Pakistan",
    mapsUrl: "https://maps.app.goo.gl/MHFZ1xjpQXU8Kigp7",
    socialHandle: "@MAA_BETA_KITCHEN_OFFICIAL",
    currencySymbol: "Rs.",
    deliveryFee: 150,
    freeDeliveryThreshold: 1500,
    jazzcashNumber: "0302-1981863",
    easypaisaNumber: "0302-1981863",
    bankTitle: "Maa Beta Kitchen (Irum Faisal)",
    bankAccountNumber: "PK00MEZN0001234567890123",
    isOpen: true,
    openingHours: "11:00 AM – 11:00 PM (Daily)",
    adminPin: "admin123",
  },
  menu: [
    {
      id: "dish-simple-biryani",
      name: "Simple Biryani",
      description:
        "Fragrant spiced basmati rice cooked fresh with whole garam masala, mint, and traditional dum aroma.",
      category: "Biryani & Rice",
      price: 100,
      priceLabel: "Rs. 100",
      whatsappText: "I want to order Simple Biryani (Rs. 100)",
      image: "/images/simple-biryani.jpg",
      isVeg: true,
      isSignature: false,
      isAvailable: true,
      spiceLevel: "Medium",
      prepTimeMins: 20,
      servingSize: "1 Plate",
      createdAt: "2026-11-27T08:00:00.000Z",
    },
    {
      id: "dish-chicken-biryani",
      name: "Chicken Biryani",
      description:
        "Flavorful Karachi-style chicken biryani layered with tender spiced chicken, potatoes, saffron rice, and fresh herbs.",
      category: "Biryani & Rice",
      price: 160,
      priceLabel: "Rs. 160",
      badge: "Popular",
      whatsappText: "I want to order Chicken Biryani (Rs. 160)",
      image: "/images/dum-biryani.jpg",
      isVeg: false,
      isSignature: true,
      isAvailable: true,
      spiceLevel: "Spicy",
      prepTimeMins: 25,
      servingSize: "1 Plate",
      createdAt: "2026-11-27T08:05:00.000Z",
    },
    {
      id: "dish-achar-gosht",
      name: "Achar Gosht",
      description:
        "Rich homestyle meat curry simmered with tangy pickling spices, green chilies, tomatoes, and roasted coriander.",
      category: "Desi Mains & Daal",
      price: 340,
      priceLabel: "Rs. 340",
      badge: "Chef's Choice",
      whatsappText: "I want to order Achar Gosht (Rs. 340)",
      image: "/images/achar-gosht.jpg",
      isVeg: false,
      isSignature: true,
      isAvailable: true,
      spiceLevel: "Spicy",
      prepTimeMins: 30,
      servingSize: "1 Serving",
      createdAt: "2026-11-27T08:10:00.000Z",
    },
    {
      id: "dish-daal-maash",
      name: "Daal Maash",
      description:
        "Classic dhaba-style white urad lentils cooked in desi spices and finished with sizzling garlic-ginger tadka.",
      category: "Desi Mains & Daal",
      price: 200,
      priceLabel: "Rs. 200",
      whatsappText: "I want to order Daal Maash (Rs. 200)",
      image: "/images/tiffin-box.jpg",
      isVeg: true,
      isSignature: false,
      isAvailable: true,
      spiceLevel: "Medium",
      prepTimeMins: 20,
      servingSize: "1 Bowl",
      createdAt: "2026-11-27T08:15:00.000Z",
    },
    {
      id: "dish-daal-channa",
      name: "Daal Channa",
      description:
        "Hearty split Bengal gram lentils slow-simmered with tomatoes, cumin, and fresh cilantro garnish.",
      category: "Desi Mains & Daal",
      price: 200,
      priceLabel: "Rs. 200",
      whatsappText: "I want to order Daal Channa (Rs. 200)",
      image: "/images/daal-channa.jpg",
      isVeg: true,
      isSignature: false,
      isAvailable: true,
      spiceLevel: "Medium",
      prepTimeMins: 20,
      servingSize: "1 Bowl",
      createdAt: "2026-11-27T08:20:00.000Z",
    },
    {
      id: "dish-anda-channa",
      name: "1 Anda Channa",
      description:
        "Lahori-style spiced chickpeas paired with a whole boiled egg in savory masala gravy.",
      category: "Desi Mains & Daal",
      price: 200,
      priceLabel: "Rs. 200",
      whatsappText: "I want to order 1 Anda Channa (Rs. 200)",
      image: "/images/daal-channa.jpg",
      isVeg: false,
      isSignature: false,
      isAvailable: true,
      spiceLevel: "Medium",
      prepTimeMins: 20,
      servingSize: "1 Serving",
      createdAt: "2026-11-27T08:25:00.000Z",
    },
    {
      id: "dish-chicken-karahi",
      name: "Chicken Karahi (Half)",
      description:
        "Wok-tossed chicken cooked in fresh tomato gravy, crushed black pepper, ginger juliennes, and green chilies.",
      category: "Desi Mains & Daal",
      price: 350,
      priceLabel: "Rs. 350",
      badge: "Bestseller",
      whatsappText: "I want to order Chicken Karahi (Half) (Rs. 350)",
      image: "/images/chicken-karahi.jpg",
      isVeg: false,
      isSignature: true,
      isAvailable: true,
      spiceLevel: "Medium",
      prepTimeMins: 30,
      servingSize: "Half Portion",
      createdAt: "2026-11-27T08:30:00.000Z",
    },
    {
      id: "dish-chicken-nihari",
      name: "Chicken Nihari",
      description:
        "Slow-simmered traditional Nihari gravy with tender chicken, roasted fennel, ginger, and fresh lemon.",
      category: "Desi Mains & Daal",
      price: 350,
      priceLabel: "Rs. 350",
      badge: "Bestseller",
      whatsappText: "I want to order Chicken Nihari (Rs. 350)",
      image: "/images/nihari.jpg",
      isVeg: false,
      isSignature: true,
      isAvailable: true,
      spiceLevel: "Spicy",
      prepTimeMins: 30,
      servingSize: "1 Serving",
      createdAt: "2026-11-27T08:35:00.000Z",
    },
    {
      id: "dish-golgappay",
      name: "Golgappay",
      description:
        "Crispy homemade golgappay shells served with spiced chickpeas, sweet tamarind chutney, and chilled mint-coriander khatta pani.",
      category: "Street Specials",
      price: 200,
      priceLabel: "Rs. 200",
      badge: "Favorite",
      whatsappText: "I want to order Golgappay (Rs. 200)",
      image: "/images/gollgappay.jpg",
      isVeg: true,
      isSignature: true,
      isAvailable: true,
      spiceLevel: "Spicy",
      prepTimeMins: 15,
      servingSize: "1 Plate",
      createdAt: "2026-11-27T08:40:00.000Z",
    },
    {
      id: "drink-ice-chocolate",
      name: "Ice Chocolate",
      description: "Chilled rich cocoa drink topped with creamy foam.",
      category: "Drinks (Coming Soon)",
      price: 0,
      priceLabel: "Rs. ?",
      badge: "Coming Soon",
      image: "/images/ice-chocolate.jpg",
      isVeg: true,
      isSignature: false,
      isAvailable: false,
      isComingSoon: true,
      spiceLevel: "Mild",
      prepTimeMins: 10,
      servingSize: "1 Glass",
      createdAt: "2026-11-27T08:45:00.000Z",
    },
    {
      id: "drink-hot-chocolate",
      name: "Hot Chocolate",
      description: "Warm velvety chocolate drink made fresh to order.",
      category: "Drinks (Coming Soon)",
      price: 0,
      priceLabel: "Rs. ?",
      badge: "Coming Soon",
      image: "/images/ice-chocolate.jpg",
      isVeg: true,
      isSignature: false,
      isAvailable: false,
      isComingSoon: true,
      spiceLevel: "Mild",
      prepTimeMins: 10,
      servingSize: "1 Mug",
      createdAt: "2026-11-27T08:46:00.000Z",
    },
    {
      id: "drink-juice",
      name: "Juice",
      description: "Fresh seasonal fruit juices served chilled.",
      category: "Drinks (Coming Soon)",
      price: 0,
      priceLabel: "Rs. ?",
      badge: "Coming Soon",
      image: "/images/ice-chocolate.jpg",
      isVeg: true,
      isSignature: false,
      isAvailable: false,
      isComingSoon: true,
      spiceLevel: "Mild",
      prepTimeMins: 10,
      servingSize: "1 Glass",
      createdAt: "2026-11-27T08:47:00.000Z",
    },
    {
      id: "drink-cocktail",
      name: "Cocktail",
      description: "Refreshing house mocktail fruit blend.",
      category: "Drinks (Coming Soon)",
      price: 0,
      priceLabel: "Rs. ?",
      badge: "Coming Soon",
      image: "/images/ice-chocolate.jpg",
      isVeg: true,
      isSignature: false,
      isAvailable: false,
      isComingSoon: true,
      spiceLevel: "Mild",
      prepTimeMins: 10,
      servingSize: "1 Glass",
      createdAt: "2026-11-27T08:48:00.000Z",
    },
    {
      id: "drink-ice-milk",
      name: "Ice Milk",
      description: "Sweet chilled flavored milk drink.",
      category: "Drinks (Coming Soon)",
      price: 0,
      priceLabel: "Rs. ?",
      badge: "Coming Soon",
      image: "/images/ice-chocolate.jpg",
      isVeg: true,
      isSignature: false,
      isAvailable: false,
      isComingSoon: true,
      spiceLevel: "Mild",
      prepTimeMins: 10,
      servingSize: "1 Glass",
      createdAt: "2026-11-27T08:49:00.000Z",
    },
  ],
  tiffinPlans: [
    {
      id: "plan-biryani-golgappay",
      name: "Biryani & Golgappay Duo",
      subtitle: "Best-selling lunch + evening snack combo",
      price: 360,
      billingCycle: "Single Meal Combo",
      badge: "Popular",
      itemsIncluded: [
        "1 Plate Chicken Biryani (Rs. 160)",
        "1 Plate Crispy Golgappay (Rs. 200)",
        "Fresh Mint Khatta Pani & Tamarind Chutney",
      ],
    },
    {
      id: "plan-karahi-nihari-feast",
      name: "Desi Dinner Feast",
      subtitle: "Ideal for family dinner at home",
      price: 700,
      billingCycle: "Serves 2-3",
      badge: "Bestseller",
      itemsIncluded: [
        "Chicken Karahi (Half) (Rs. 350)",
        "Chicken Nihari (Rs. 350)",
        "Cooked fresh with ginger & green chili garnish",
      ],
    },
    {
      id: "plan-weekly-daal-biryani",
      name: "Daily Comfort Box",
      subtitle: "Homestyle daal & rice comfort meal",
      price: 500,
      billingCycle: "Full Meal Box",
      itemsIncluded: [
        "Daal Maash or Daal Channa (Rs. 200)",
        "1 Anda Channa (Rs. 200)",
        "Simple Biryani Plate (Rs. 100)",
      ],
    },
  ],
  testimonials: [
    {
      id: "test-1",
      author: "Aisha & Farhan",
      quote:
        "Ordered Chicken Karahi and Chicken Nihari from Maa Beta Kitchen for our family dinner — felt just like pure homemade cooking with amazing spices!",
    },
    {
      id: "test-2",
      author: "Sarah K.",
      quote:
        "Their Chicken Biryani at Rs. 160 and crispy Golgappay are unbeatable in taste and quality. Always arrives fresh and hot.",
    },
    {
      id: "test-3",
      author: "Mr. Ahmed",
      quote:
        "Clean, hygienic home kitchen food. Daal Maash, Anda Channa, and Achar Gosht have become our regular weekly order.",
    },
  ],
  faqs: [
    {
      id: "faq-1",
      question: "How can I place an order?",
      answer:
        "Add any items from our menu to your Cart for instant checkout with order tracking, or tap 'Order Now on WhatsApp' to send your order directly to 0302-1981863.",
    },
    {
      id: "faq-2",
      question: "Do you offer delivery in Karachi?",
      answer:
        "Yes! We deliver across Karachi for a nominal fee (Rs. 150, or free on orders above Rs. 1,500), and kitchen pickup is also available.",
    },
    {
      id: "faq-3",
      question: "Are the Coming Soon drinks available to order yet?",
      answer:
        "Ice Chocolate, Hot Chocolate, Juice, Cocktail, and Ice Milk are launching soon! Stay tuned on @MAA_BETA_KITCHEN_OFFICIAL for pricing and launch dates.",
    },
    {
      id: "faq-4",
      question: "What payment methods do you accept?",
      answer:
        "We accept Cash on Delivery, Bank Transfer, JazzCash, and EasyPaisa. You can also upload your payment receipt directly at checkout.",
    },
  ],
  promos: [
    {
      id: "promo-1",
      code: "MAABETA10",
      discountPercent: 10,
      minOrderAmount: 500,
      isActive: true,
      createdAt: "2026-11-27T08:00:00.000Z",
    },
    {
      id: "promo-2",
      code: "WELCOME15",
      discountPercent: 15,
      minOrderAmount: 1000,
      isActive: true,
      createdAt: "2026-11-27T08:05:00.000Z",
    },
  ],
  orders: [
    {
      id: "MB-1041",
      customerName: "Aisha & Farhan",
      phone: "0321-5550192",
      address: "DHA Phase 6, Karachi",
      orderType: "delivery",
      paymentMethod: "JazzCash",
      deliverySlot: "Dinner (7:30 PM – 9:30 PM)",
      notes: "Extra ginger on Nihari please.",
      items: [
        {
          menuItemId: "dish-chicken-karahi",
          name: "Chicken Karahi (Half)",
          price: 350,
          quantity: 1,
        },
        {
          menuItemId: "dish-chicken-nihari",
          name: "Chicken Nihari",
          price: 350,
          quantity: 1,
        },
      ],
      subtotal: 700,
      deliveryFee: 150,
      total: 850,
      status: "Preparing",
      createdAt: "2026-11-27T08:15:00.000Z",
      updatedAt: "2026-11-27T08:30:00.000Z",
    },
    {
      id: "MB-1042",
      customerName: "Sarah K.",
      phone: "0302-8891204",
      address: "Gulshan-e-Iqbal Block 7, Karachi",
      orderType: "delivery",
      paymentMethod: "Cash on Delivery",
      deliverySlot: "Afternoon (1:00 PM – 3:00 PM)",
      notes: "Keep khatta pani separate for Golgappay.",
      items: [
        {
          menuItemId: "dish-chicken-biryani",
          name: "Chicken Biryani",
          price: 160,
          quantity: 2,
        },
        {
          menuItemId: "dish-golgappay",
          name: "Golgappay",
          price: 200,
          quantity: 2,
        },
      ],
      subtotal: 720,
      deliveryFee: 150,
      total: 870,
      status: "Pending",
      createdAt: "2026-11-27T09:10:00.000Z",
      updatedAt: "2026-11-27T09:10:00.000Z",
    },
    {
      id: "MB-1040",
      customerName: "Mr. Ahmed",
      phone: "0333-4410987",
      address: "Clifton Block 5, Karachi",
      orderType: "delivery",
      paymentMethod: "EasyPaisa",
      deliverySlot: "Dinner (7:30 PM – 9:30 PM)",
      notes: "Medium spice for Daal Maash.",
      items: [
        {
          menuItemId: "dish-achar-gosht",
          name: "Achar Gosht",
          price: 340,
          quantity: 1,
        },
        {
          menuItemId: "dish-daal-maash",
          name: "Daal Maash",
          price: 200,
          quantity: 1,
        },
        {
          menuItemId: "dish-anda-channa",
          name: "1 Anda Channa",
          price: 200,
          quantity: 1,
        },
      ],
      subtotal: 740,
      deliveryFee: 150,
      total: 890,
      status: "Delivered",
      createdAt: "2026-11-26T16:40:00.000Z",
      updatedAt: "2026-11-26T18:55:00.000Z",
    },
  ],
};

function isPgEnabled(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function getDatabaseMode(): "postgresql" | "local-json" {
  return isPgEnabled() ? "postgresql" : "local-json";
}

let writeQueue: Promise<void> = Promise.resolve();

async function ensureDbFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.writeFile(DB_PATH, JSON.stringify(INITIAL_DB, null, 2), "utf8");
  }
}

async function readLocalDb(): Promise<KitchenDatabase> {
  await ensureDbFile();
  const raw = await fs.readFile(DB_PATH, "utf8");
  const parsed = JSON.parse(raw) as Partial<KitchenDatabase>;
  return {
    settings: { ...INITIAL_DB.settings, ...parsed.settings },
    menu: parsed.menu ?? INITIAL_DB.menu,
    tiffinPlans: parsed.tiffinPlans ?? INITIAL_DB.tiffinPlans,
    testimonials: parsed.testimonials ?? INITIAL_DB.testimonials,
    faqs: parsed.faqs ?? INITIAL_DB.faqs,
    promos: parsed.promos ?? INITIAL_DB.promos,
    orders: parsed.orders ?? INITIAL_DB.orders,
  };
}

async function writeLocalDb(data: KitchenDatabase): Promise<void> {
  await ensureDbFile();
  const next = writeQueue.then(() =>
    fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), "utf8")
  );
  writeQueue = next.catch(() => undefined);
  await next;
}

export async function readDb(): Promise<KitchenDatabase> {
  if (isPgEnabled()) {
    return pgReadDb(INITIAL_DB);
  }
  return readLocalDb();
}

export async function getMenuItems(): Promise<MenuItem[]> {
  const db = await readDb();
  return db.menu;
}

export async function createMenuItem(
  input: Omit<MenuItem, "id" | "createdAt">
): Promise<MenuItem> {
  if (isPgEnabled()) {
    return pgCreateMenuItem(INITIAL_DB, input);
  }
  const db = await readLocalDb();
  const item: MenuItem = {
    ...input,
    id: `dish-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  db.menu.unshift(item);
  await writeLocalDb(db);
  return item;
}

export async function updateMenuItem(
  id: string,
  patch: Partial<Omit<MenuItem, "id" | "createdAt">>
): Promise<MenuItem | null> {
  if (isPgEnabled()) {
    return pgUpdateMenuItem(INITIAL_DB, id, patch);
  }
  const db = await readLocalDb();
  const idx = db.menu.findIndex((m) => m.id === id);
  if (idx === -1) return null;
  db.menu[idx] = { ...db.menu[idx], ...patch };
  await writeLocalDb(db);
  return db.menu[idx];
}

export async function deleteMenuItem(id: string): Promise<boolean> {
  if (isPgEnabled()) {
    return pgDeleteMenuItem(INITIAL_DB, id);
  }
  const db = await readLocalDb();
  const before = db.menu.length;
  db.menu = db.menu.filter((m) => m.id !== id);
  if (db.menu.length === before) return false;
  await writeLocalDb(db);
  return true;
}

export async function getPromos(): Promise<PromoCode[]> {
  const db = await readDb();
  return db.promos;
}

export async function createPromoCode(
  input: Omit<PromoCode, "id" | "createdAt">
): Promise<PromoCode> {
  if (isPgEnabled()) {
    return pgCreatePromoCode(INITIAL_DB, input);
  }
  const db = await readLocalDb();
  const promo: PromoCode = {
    ...input,
    code: input.code.trim().toUpperCase(),
    id: `promo-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  db.promos.unshift(promo);
  await writeLocalDb(db);
  return promo;
}

export async function updatePromoCode(
  id: string,
  patch: Partial<Omit<PromoCode, "id" | "createdAt">>
): Promise<PromoCode | null> {
  if (isPgEnabled()) {
    return pgUpdatePromoCode(INITIAL_DB, id, patch);
  }
  const db = await readLocalDb();
  const idx = db.promos.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  db.promos[idx] = { ...db.promos[idx], ...patch };
  await writeLocalDb(db);
  return db.promos[idx];
}

export async function deletePromoCode(id: string): Promise<boolean> {
  if (isPgEnabled()) {
    return pgDeletePromoCode(INITIAL_DB, id);
  }
  const db = await readLocalDb();
  const before = db.promos.length;
  db.promos = db.promos.filter((p) => p.id !== id);
  if (db.promos.length === before) return false;
  await writeLocalDb(db);
  return true;
}

export async function getOrders(): Promise<Order[]> {
  const db = await readDb();
  return [...db.orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export async function getOrdersByUser(
  userId: string,
  userEmail?: string
): Promise<Order[]> {
  if (isPgEnabled()) {
    return pgGetOrdersByUser(INITIAL_DB, userId, userEmail);
  }
  const db = await readLocalDb();
  const normalizedEmail = userEmail?.trim().toLowerCase();
  return db.orders
    .filter(
      (o) =>
        o.userId === userId ||
        (normalizedEmail &&
          o.userEmail &&
          o.userEmail.toLowerCase() === normalizedEmail)
    )
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export async function getOrderById(id: string): Promise<Order | null> {
  if (isPgEnabled()) {
    return pgGetOrderById(INITIAL_DB, id);
  }
  const db = await readLocalDb();
  const normalized = id.trim().toUpperCase();
  return db.orders.find((o) => o.id.toUpperCase() === normalized) ?? null;
}

export async function createOrder(
  input: Omit<Order, "id" | "status" | "createdAt" | "updatedAt">
): Promise<Order> {
  if (isPgEnabled()) {
    return pgCreateOrder(INITIAL_DB, input);
  }
  const db = await readLocalDb();
  const existingNums = db.orders
    .map((o) => Number.parseInt(o.id.replace(/^[A-Z]+-/, ""), 10))
    .filter((n) => Number.isFinite(n));
  const nextNum = existingNums.length > 0 ? Math.max(...existingNums) + 1 : 1043;
  const now = new Date().toISOString();
  const order: Order = {
    ...input,
    id: `MB-${nextNum}`,
    status: "Pending",
    createdAt: now,
    updatedAt: now,
  };
  db.orders.unshift(order);
  await writeLocalDb(db);
  return order;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<Order | null> {
  if (isPgEnabled()) {
    return pgUpdateOrderStatus(INITIAL_DB, id, status);
  }
  const db = await readLocalDb();
  const normalized = id.trim().toUpperCase();
  const idx = db.orders.findIndex((o) => o.id.toUpperCase() === normalized);
  if (idx === -1) return null;
  db.orders[idx] = {
    ...db.orders[idx],
    status,
    updatedAt: new Date().toISOString(),
  };
  await writeLocalDb(db);
  return db.orders[idx];
}

export async function deleteOrder(id: string): Promise<boolean> {
  if (isPgEnabled()) {
    return pgDeleteOrder(INITIAL_DB, id);
  }
  const db = await readLocalDb();
  const normalized = id.trim().toUpperCase();
  const before = db.orders.length;
  db.orders = db.orders.filter((o) => o.id.toUpperCase() !== normalized);
  if (db.orders.length === before) return false;
  await writeLocalDb(db);
  return true;
}

export async function getPublicSettings(): Promise<
  Omit<KitchenSettings, "adminPin">
> {
  const db = await readDb();
  const { adminPin, ...publicSettings } = db.settings;
  void adminPin;
  return publicSettings;
}

export async function verifyAdminPin(pin: string): Promise<boolean> {
  const db = await readDb();
  return db.settings.adminPin === pin;
}

export async function updateSettings(
  patch: Partial<KitchenSettings>
): Promise<Omit<KitchenSettings, "adminPin">> {
  if (isPgEnabled()) {
    const merged = await pgUpdateSettings(INITIAL_DB, patch);
    const { adminPin, ...publicSettings } = merged;
    void adminPin;
    return publicSettings;
  }
  const db = await readLocalDb();
  db.settings = { ...db.settings, ...patch };
  await writeLocalDb(db);
  const { adminPin, ...publicSettings } = db.settings;
  void adminPin;
  return publicSettings;
}
