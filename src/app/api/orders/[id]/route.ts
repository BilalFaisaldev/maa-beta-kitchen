import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { isAdminRequest, isClerkConfigured } from "@/lib/admin-auth";
import { deleteOrder, getOrderById, updateOrderStatus } from "@/lib/db";
import type { Order, OrderStatus } from "@/lib/types";

const VALID_STATUSES: OrderStatus[] = [
  "Pending",
  "Preparing",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

function toPublicTrackingView(order: Order) {
  return {
    id: order.id,
    status: order.status,
    orderType: order.orderType,
    deliverySlot: order.deliverySlot,
    items: order.items.map((item) => ({
      menuItemId: item.menuItemId,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
    })),
    subtotal: order.subtotal,
    discountAmount: order.discountAmount,
    deliveryFee: order.deliveryFee,
    total: order.total,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
}

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const order = await getOrderById(id);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const isAdmin = await isAdminRequest(req);
  let isOrderOwner = false;
  if (!isAdmin && order.userId && isClerkConfigured()) {
    try {
      const { userId } = await auth();
      isOrderOwner = Boolean(userId && userId === order.userId);
    } catch {
      isOrderOwner = false;
    }
  }

  if (isAdmin || isOrderOwner) {
    return NextResponse.json({ order });
  }

  return NextResponse.json({ order: toPublicTrackingView(order) });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await req.json()) as { status?: OrderStatus };
    if (!body.status || !VALID_STATUSES.includes(body.status)) {
      return NextResponse.json({ error: "Invalid order status" }, { status: 400 });
    }

    const updated = await updateOrderStatus(id, body.status);
    if (!updated) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    return NextResponse.json({ order: updated });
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
  const deleted = await deleteOrder(id);
  if (!deleted) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
