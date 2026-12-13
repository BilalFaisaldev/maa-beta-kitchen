import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { isAdminRequest, isClerkConfigured } from "@/lib/admin-auth";
import { createOrder, getOrders, readDb } from "@/lib/db";
import type { OrderItem, OrderType, PaymentMethod } from "@/lib/types";

const VALID_PAYMENTS: PaymentMethod[] = [
  "Cash on Delivery",
  "Bank Transfer",
  "JazzCash",
  "EasyPaisa",
];

export async function GET(req: Request) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const orders = await getOrders();
  return NextResponse.json({ orders });
}

export async function POST(req: Request) {
  try {
    let clerkUserId: string | undefined;
    let clerkUserEmail: string | undefined;

    if (isClerkConfigured()) {
      const session = await auth();
      if (!session.userId) {
        return NextResponse.json(
          {
            error:
              "Please sign in or create an account before placing an order.",
            authRequired: true,
          },
          { status: 401 }
        );
      }
      clerkUserId = session.userId;
      try {
        const user = await currentUser();
        clerkUserEmail = user?.emailAddresses?.[0]?.emailAddress;
      } catch {
        clerkUserEmail = undefined;
      }
    }

    const body = (await req.json()) as {
      customerName?: string;
      phone?: string;
      address?: string;
      orderType?: OrderType;
      paymentMethod?: PaymentMethod;
      paymentProofUrl?: string;
      promoCode?: string;
      deliverySlot?: string;
      notes?: string;
      guestCount?: number;
      eventDate?: string;
      items?: Array<{
        menuItemId: string;
        quantity: number;
        name?: string;
        price?: number;
      }>;
    };

    const customerName = String(body.customerName ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const orderType: OrderType =
      body.orderType === "pickup" || body.orderType === "catering"
        ? body.orderType
        : "delivery";
    const address =
      orderType === "pickup"
        ? "Kitchen Pickup — Maa Beta Kitchen, Karachi (exact pickup directions confirmed on WhatsApp)"
        : String(body.address ?? "").trim();
    const paymentMethod: PaymentMethod = VALID_PAYMENTS.includes(
      body.paymentMethod as PaymentMethod
    )
      ? (body.paymentMethod as PaymentMethod)
      : "Cash on Delivery";

    if (!customerName || !phone) {
      return NextResponse.json(
        { error: "Customer name and phone number are required." },
        { status: 400 }
      );
    }

    if (orderType !== "pickup" && !address) {
      return NextResponse.json(
        { error: "Delivery / event address is required." },
        { status: 400 }
      );
    }

    const db = await readDb();
    if (!db.settings.isOpen && orderType !== "catering") {
      return NextResponse.json(
        { error: "Kitchen is currently closed for instant orders." },
        { status: 400 }
      );
    }

    const rawItems = Array.isArray(body.items) ? body.items : [];
    const verifiedItems: OrderItem[] = [];

    for (const entry of rawItems) {
      const qty = Math.max(
        1,
        Math.min(100, Math.round(Number(entry.quantity) || 1))
      );
      const menuDish = db.menu.find((m) => m.id === entry.menuItemId);
      if (menuDish) {
        verifiedItems.push({
          menuItemId: menuDish.id,
          name: menuDish.name,
          price: menuDish.price,
          quantity: qty,
        });
        continue;
      }

      const tiffinPlan = db.tiffinPlans.find((p) => p.id === entry.menuItemId);
      if (tiffinPlan) {
        verifiedItems.push({
          menuItemId: tiffinPlan.id,
          name: `${tiffinPlan.name} (${tiffinPlan.billingCycle})`,
          price: tiffinPlan.price,
          quantity: qty,
        });
      }
    }

    if (verifiedItems.length === 0 && orderType !== "catering") {
      return NextResponse.json(
        { error: "Please add at least one available item to your order." },
        { status: 400 }
      );
    }

    if (verifiedItems.length === 0 && orderType === "catering") {
      const guests = Math.max(1, Number(body.guestCount) || 15);
      verifiedItems.push({
        menuItemId: "bulk-inquiry",
        name: `Bulk / Event Meal Inquiry (${guests} Guests)`,
        price: 0,
        quantity: 1,
      });
    }

    const subtotal = verifiedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    let appliedPromoCode: string | undefined;
    let discountAmount = 0;
    const requestedCode = String(body.promoCode ?? "").trim().toUpperCase();
    if (requestedCode && subtotal > 0) {
      const promo = db.promos.find(
        (p) =>
          p.code === requestedCode && p.isActive && subtotal >= p.minOrderAmount
      );
      if (promo) {
        appliedPromoCode = promo.code;
        discountAmount = Math.round((subtotal * promo.discountPercent) / 100);
      }
    }

    const discountedSubtotal = Math.max(0, subtotal - discountAmount);
    const deliveryFee =
      orderType === "delivery" &&
      subtotal > 0 &&
      discountedSubtotal < db.settings.freeDeliveryThreshold
        ? db.settings.deliveryFee
        : 0;

    const paymentProofUrl =
      body.paymentProofUrl &&
      String(body.paymentProofUrl).startsWith("/api/uploads/")
        ? String(body.paymentProofUrl)
        : undefined;

    const order = await createOrder({
      userId: clerkUserId,
      userEmail: clerkUserEmail,
      customerName,
      phone,
      address,
      orderType,
      paymentMethod,
      paymentProofUrl,
      promoCode: appliedPromoCode,
      discountAmount: discountAmount > 0 ? discountAmount : undefined,
      deliverySlot: String(
        body.deliverySlot ?? "Afternoon (1:00 PM – 3:00 PM)"
      ).trim(),
      notes: String(body.notes ?? "").trim(),
      items: verifiedItems,
      subtotal,
      deliveryFee,
      total: discountedSubtotal + deliveryFee,
      guestCount: body.guestCount ? Number(body.guestCount) : undefined,
      eventDate: body.eventDate ? String(body.eventDate) : undefined,
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid order payload" }, { status: 400 });
  }
}
