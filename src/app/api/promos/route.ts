import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { createPromoCode, getPromos } from "@/lib/db";

export async function GET(req: Request) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const promos = await getPromos();
  return NextResponse.json({ promos });
}

export async function POST(req: Request) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      code?: string;
      discountPercent?: number;
      minOrderAmount?: number;
      isActive?: boolean;
    };

    const code = String(body.code ?? "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, "");
    const discountPercent = Number(body.discountPercent);
    const minOrderAmount = Math.max(0, Math.round(Number(body.minOrderAmount) || 0));

    if (
      !code ||
      code.length < 3 ||
      !Number.isFinite(discountPercent) ||
      discountPercent < 1 ||
      discountPercent > 90
    ) {
      return NextResponse.json(
        { error: "Valid promo code (min 3 chars) and discount (1-90%) are required." },
        { status: 400 }
      );
    }

    const existing = await getPromos();
    if (existing.some((p) => p.code === code)) {
      return NextResponse.json(
        { error: `Promo code "${code}" already exists.` },
        { status: 409 }
      );
    }

    const promo = await createPromoCode({
      code,
      discountPercent: Math.round(discountPercent),
      minOrderAmount,
      isActive: body.isActive === undefined ? true : Boolean(body.isActive),
    });

    return NextResponse.json({ promo }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
