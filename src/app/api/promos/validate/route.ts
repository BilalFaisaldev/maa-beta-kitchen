import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { code?: string; subtotal?: number };
    const code = String(body.code ?? "").trim().toUpperCase();
    const subtotal = Math.max(0, Number(body.subtotal) || 0);

    if (!code) {
      return NextResponse.json(
        { error: "Please enter a promo code." },
        { status: 400 }
      );
    }

    const db = await readDb();
    const promo = db.promos.find((p) => p.code === code && p.isActive);
    if (!promo) {
      return NextResponse.json(
        { error: `Promo code "${code}" is invalid or expired.` },
        { status: 404 }
      );
    }

    if (subtotal < promo.minOrderAmount) {
      return NextResponse.json(
        {
          error: `Minimum order of ${db.settings.currencySymbol} ${promo.minOrderAmount.toLocaleString()} required for ${promo.code}.`,
        },
        { status: 400 }
      );
    }

    const discountAmount = Math.round((subtotal * promo.discountPercent) / 100);
    return NextResponse.json({
      valid: true,
      promo,
      discountAmount,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
