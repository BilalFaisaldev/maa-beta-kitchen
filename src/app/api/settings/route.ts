import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { getPublicSettings, updateSettings } from "@/lib/db";
import type { KitchenSettings } from "@/lib/types";

export async function GET() {
  const settings = await getPublicSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(req: Request) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Partial<KitchenSettings>;
    const patch: Partial<KitchenSettings> = {};

    if (body.kitchenName !== undefined)
      patch.kitchenName = String(body.kitchenName).trim();
    if (body.tagline !== undefined) patch.tagline = String(body.tagline).trim();
    if (body.heroTitle !== undefined)
      patch.heroTitle = String(body.heroTitle).trim();
    if (body.heroSubtitle !== undefined)
      patch.heroSubtitle = String(body.heroSubtitle).trim();
    if (body.phone !== undefined) patch.phone = String(body.phone).trim();
    if (body.whatsappNumber !== undefined)
      patch.whatsappNumber = String(body.whatsappNumber).replace(/[^\d]/g, "");
    if (body.email !== undefined) patch.email = String(body.email).trim();
    if (body.address !== undefined) patch.address = String(body.address).trim();
    if (body.mapsUrl !== undefined) patch.mapsUrl = String(body.mapsUrl).trim();
    if (body.socialHandle !== undefined)
      patch.socialHandle = String(body.socialHandle).trim();
    if (body.jazzcashNumber !== undefined)
      patch.jazzcashNumber = String(body.jazzcashNumber).trim();
    if (body.easypaisaNumber !== undefined)
      patch.easypaisaNumber = String(body.easypaisaNumber).trim();
    if (body.bankTitle !== undefined)
      patch.bankTitle = String(body.bankTitle).trim();
    if (body.bankAccountNumber !== undefined)
      patch.bankAccountNumber = String(body.bankAccountNumber).trim();
    if (body.currencySymbol !== undefined)
      patch.currencySymbol = String(body.currencySymbol).trim() || "Rs.";
    if (body.deliveryFee !== undefined)
      patch.deliveryFee = Math.max(0, Math.round(Number(body.deliveryFee) || 0));
    if (body.freeDeliveryThreshold !== undefined)
      patch.freeDeliveryThreshold = Math.max(
        0,
        Math.round(Number(body.freeDeliveryThreshold) || 0)
      );
    if (body.isOpen !== undefined) patch.isOpen = Boolean(body.isOpen);
    if (body.openingHours !== undefined)
      patch.openingHours = String(body.openingHours).trim();
    if (body.adminPin !== undefined && String(body.adminPin).trim().length >= 4) {
      patch.adminPin = String(body.adminPin).trim();
    }

    const updated = await updateSettings(patch);
    return NextResponse.json({ settings: updated });
  } catch {
    return NextResponse.json({ error: "Invalid settings payload" }, { status: 400 });
  }
}
