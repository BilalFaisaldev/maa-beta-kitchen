import type { KitchenSettings, MenuItem, TiffinPlan } from "./types";

export const SITE_CONFIG = {
  kitchenName: "Maa Beta Kitchen",
  tagline: "Authentic Home-Cooked Desi Meals & Street Specials",
  heroTitle: "Ghar Ka Asli Zaika, Rozana Taza Tayyar",
  heroSubtitle:
    "Fresh homemade Biryani, Achar Gosht, Daal Maash, Anda Channa, Chicken Karahi, Chicken Nihari & crispy Golgappay — cooked fresh daily in our home kitchen.",
  phone: "0302-1981863",
  whatsappNumber: "923021981863",
  email: "irumfaisalirum0@gmail.com",
  address: "Karachi, Pakistan",
  deliveryAreaNote:
    "Delivery across Karachi (specific area confirmed on WhatsApp)",
  pickupAvailable: true,
  pickupNote:
    "Kitchen Pickup available (exact pickup directions shared on WhatsApp)",
  mapsUrl: "",
  socialHandle: "@MAA_BETA_KITCHEN_OFFICIAL",
  instagramUrl: "",
  currencySymbol: "Rs.",
  deliveryFee: 150,
  freeDeliveryThreshold: 1500,
  jazzcashNumber: "0302-1981863",
  easypaisaNumber: "0302-1981863",
  bankTitle: "Maa Beta Kitchen (Irum Faisal)",
  bankAccountNumber: "",
  isOpen: true,
  openingHours: "11:00 AM – 11:00 PM (Daily)",
  copyrightYear: 2026,
} as const;

export const DEFAULT_PUBLIC_SETTINGS: Omit<KitchenSettings, "adminPin"> = {
  kitchenName: SITE_CONFIG.kitchenName,
  tagline: SITE_CONFIG.tagline,
  heroTitle: SITE_CONFIG.heroTitle,
  heroSubtitle: SITE_CONFIG.heroSubtitle,
  phone: SITE_CONFIG.phone,
  whatsappNumber: SITE_CONFIG.whatsappNumber,
  email: SITE_CONFIG.email,
  address: SITE_CONFIG.address,
  mapsUrl: SITE_CONFIG.mapsUrl,
  socialHandle: SITE_CONFIG.socialHandle,
  currencySymbol: SITE_CONFIG.currencySymbol,
  deliveryFee: SITE_CONFIG.deliveryFee,
  freeDeliveryThreshold: SITE_CONFIG.freeDeliveryThreshold,
  jazzcashNumber: SITE_CONFIG.jazzcashNumber,
  easypaisaNumber: SITE_CONFIG.easypaisaNumber,
  bankTitle: SITE_CONFIG.bankTitle,
  bankAccountNumber: SITE_CONFIG.bankAccountNumber,
  isOpen: SITE_CONFIG.isOpen,
  openingHours: SITE_CONFIG.openingHours,
};

interface ComboRecipe {
  id: string;
  name: string;
  subtitle: string;
  billingCycle: string;
  badge?: string;
  itemIds: string[];
  includedLines: (menuMap: Map<string, MenuItem>, currency: string) => string[];
}

const COMBO_RECIPES: ComboRecipe[] = [
  {
    id: "plan-biryani-golgappay",
    name: "Biryani & Golgappay Duo",
    subtitle: "Lunch + evening snack meal combo",
    billingCycle: "Single Meal Combo",
    badge: "Popular",
    itemIds: ["dish-chicken-biryani", "dish-golgappay"],
    includedLines: (menuMap, c) => {
      const b = menuMap.get("dish-chicken-biryani");
      const g = menuMap.get("dish-golgappay");
      return [
        `${b?.name ?? "Chicken Biryani"} (${c} ${(b?.price ?? 160).toLocaleString()})`,
        `${g?.name ?? "Golgappay"} (${c} ${(g?.price ?? 200).toLocaleString()})`,
        "Fresh Mint Khatta Pani & Tamarind Chutney",
      ];
    },
  },
  {
    id: "plan-karahi-nihari-feast",
    name: "Desi Dinner Feast",
    subtitle: "Family dinner meal combo",
    billingCycle: "Serves 2-3",
    badge: "Bestseller",
    itemIds: ["dish-chicken-karahi", "dish-chicken-nihari"],
    includedLines: (menuMap, c) => {
      const k = menuMap.get("dish-chicken-karahi");
      const n = menuMap.get("dish-chicken-nihari");
      return [
        `${k?.name ?? "Chicken Karahi (Half)"} (${c} ${(k?.price ?? 350).toLocaleString()})`,
        `${n?.name ?? "Chicken Nihari"} (${c} ${(n?.price ?? 350).toLocaleString()})`,
        "Cooked fresh with ginger & green chili garnish",
      ];
    },
  },
  {
    id: "plan-weekly-daal-biryani",
    name: "Daily Comfort Box",
    subtitle: "Homestyle daal & rice meal combo",
    billingCycle: "Full Meal Box",
    itemIds: ["dish-daal-maash", "dish-anda-channa", "dish-simple-biryani"],
    includedLines: (menuMap, c) => {
      const d = menuMap.get("dish-daal-maash");
      const a = menuMap.get("dish-anda-channa");
      const s = menuMap.get("dish-simple-biryani");
      return [
        `${d?.name ?? "Daal Maash"} or Daal Channa (${c} ${(d?.price ?? 200).toLocaleString()})`,
        `${a?.name ?? "1 Anda Channa"} (${c} ${(a?.price ?? 200).toLocaleString()})`,
        `${s?.name ?? "Simple Biryani"} (${c} ${(s?.price ?? 100).toLocaleString()})`,
      ];
    },
  },
];

/**
 * Derive meal combo prices directly from live menu items so Home, Menu,
 * Combos, and Cart stay in one single source of truth with zero conflicting prices.
 */
export function buildMealCombosFromMenu(
  menu: MenuItem[],
  currencySymbol: string = SITE_CONFIG.currencySymbol
): TiffinPlan[] {
  const menuMap = new Map(menu.map((m) => [m.id, m]));
  return COMBO_RECIPES.map((recipe) => {
    const computedPrice = recipe.itemIds.reduce(
      (sum, id) => sum + (menuMap.get(id)?.price ?? 0),
      0
    );
    return {
      id: recipe.id,
      name: recipe.name,
      subtitle: recipe.subtitle,
      price: computedPrice,
      billingCycle: recipe.billingCycle,
      badge: recipe.badge,
      itemsIncluded: recipe.includedLines(menuMap, currencySymbol),
    };
  });
}
