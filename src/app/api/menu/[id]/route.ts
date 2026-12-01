import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { deleteMenuItem, updateMenuItem } from "@/lib/db";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await req.json()) as Record<string, unknown>;
    const patch: Record<string, unknown> = {};

    if (body.name !== undefined) patch.name = String(body.name).trim();
    if (body.description !== undefined)
      patch.description = String(body.description).trim();
    if (body.category !== undefined) patch.category = body.category;
    if (body.price !== undefined) {
      const price = Number(body.price);
      if (!Number.isFinite(price) || price <= 0) {
        return NextResponse.json({ error: "Invalid price" }, { status: 400 });
      }
      patch.price = Math.round(price);
    }
    if (body.image !== undefined) patch.image = String(body.image).trim();
    if (body.isVeg !== undefined) patch.isVeg = Boolean(body.isVeg);
    if (body.isSignature !== undefined)
      patch.isSignature = Boolean(body.isSignature);
    if (body.isAvailable !== undefined)
      patch.isAvailable = Boolean(body.isAvailable);
    if (body.spiceLevel !== undefined) patch.spiceLevel = body.spiceLevel;
    if (body.prepTimeMins !== undefined)
      patch.prepTimeMins = Number(body.prepTimeMins) || 25;
    if (body.servingSize !== undefined)
      patch.servingSize = String(body.servingSize).trim();

    const updated = await updateMenuItem(id, patch);
    if (!updated) {
      return NextResponse.json({ error: "Menu item not found" }, { status: 404 });
    }
    return NextResponse.json({ item: updated });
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
  const deleted = await deleteMenuItem(id);
  if (!deleted) {
    return NextResponse.json({ error: "Menu item not found" }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
