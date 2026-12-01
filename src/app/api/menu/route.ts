import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { createMenuItem, readDb } from "@/lib/db";
import type { MenuCategory, SpiceLevel } from "@/lib/types";

const VALID_CATEGORIES: MenuCategory[] = [
  "Biryani & Rice",
  "Desi Mains & Daal",
  "Street Specials",
  "Drinks (Coming Soon)",
];

const VALID_SPICE: SpiceLevel[] = ["Mild", "Medium", "Spicy"];

export async function GET() {
  const db = await readDb();
  return NextResponse.json({
    menu: db.menu,
    tiffinPlans: db.tiffinPlans,
  });
}

export async function POST(req: Request) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const name = String(body.name ?? "").trim();
    const description = String(body.description ?? "").trim();
    const category = String(body.category ?? "Desi Mains & Daal") as MenuCategory;
    const price = Number(body.price) || 0;
    const priceLabel = body.priceLabel ? String(body.priceLabel).trim() : undefined;
    const badge = body.badge ? String(body.badge).trim() : undefined;
    const image = String(body.image ?? "/images/chicken-karahi.jpg").trim();
    const isVeg = Boolean(body.isVeg);
    const isSignature = Boolean(body.isSignature);
    const isComingSoon = Boolean(body.isComingSoon);
    const isAvailable =
      isComingSoon
        ? false
        : body.isAvailable === undefined
        ? true
        : Boolean(body.isAvailable);
    const spiceLevel = String(body.spiceLevel ?? "Medium") as SpiceLevel;
    const prepTimeMins = Number(body.prepTimeMins) || 25;
    const servingSize = String(body.servingSize ?? "1 Serving").trim();

    if (!name || (!isComingSoon && (!Number.isFinite(price) || price <= 0))) {
      return NextResponse.json(
        { error: "Dish name and a valid positive price are required." },
        { status: 400 }
      );
    }

    const item = await createMenuItem({
      name,
      description: description || "Freshly prepared homestyle dish.",
      category: VALID_CATEGORIES.includes(category)
        ? category
        : "Desi Mains & Daal",
      price: Math.round(price),
      priceLabel: priceLabel || (isComingSoon ? "Rs. ?" : `Rs. ${Math.round(price)}`),
      badge: badge || (isComingSoon ? "Coming Soon" : undefined),
      whatsappText: `I want to order ${name}`,
      image: image || "/images/chicken-karahi.jpg",
      isVeg,
      isSignature,
      isAvailable,
      isComingSoon,
      spiceLevel: VALID_SPICE.includes(spiceLevel) ? spiceLevel : "Medium",
      prepTimeMins,
      servingSize: servingSize || "1 Serving",
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
