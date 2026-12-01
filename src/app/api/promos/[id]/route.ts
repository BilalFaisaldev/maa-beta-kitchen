import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { deletePromoCode, updatePromoCode } from "@/lib/db";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await req.json()) as {
      isActive?: boolean;
      discountPercent?: number;
      minOrderAmount?: number;
    };

    const patch: Record<string, unknown> = {};
    if (body.isActive !== undefined) patch.isActive = Boolean(body.isActive);
    if (body.discountPercent !== undefined) {
      patch.discountPercent = Math.min(
        90,
        Math.max(1, Math.round(Number(body.discountPercent)))
      );
    }
    if (body.minOrderAmount !== undefined) {
      patch.minOrderAmount = Math.max(0, Math.round(Number(body.minOrderAmount)));
    }

    const promo = await updatePromoCode(id, patch);
    if (!promo) {
      return NextResponse.json({ error: "Promo not found" }, { status: 404 });
    }
    return NextResponse.json({ promo });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await context.params;
  const deleted = await deletePromoCode(id);
  if (!deleted) {
    return NextResponse.json({ error: "Promo not found" }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
