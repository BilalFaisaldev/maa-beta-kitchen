"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { Order, OrderType, PaymentMethod, PromoCode } from "@/lib/types";
import { useCart } from "./CartContext";
import ClerkAuthGate from "./ClerkAuthGate";
import ClerkCheckoutHelper from "./ClerkCheckoutHelper";
import {
  CheckCircleIcon,
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
  TrashIcon,
  XIcon,
} from "./Icons";

const DELIVERY_SLOTS = [
  "Afternoon (1:00 PM – 3:00 PM)",
  "Evening (4:00 PM – 6:00 PM)",
  "Dinner (7:30 PM – 9:30 PM)",
];

const PAYMENT_METHODS: PaymentMethod[] = [
  "Cash on Delivery",
  "JazzCash",
  "EasyPaisa",
  "Bank Transfer",
];

export default function CartDrawer() {
  const {
    cart,
    cartCount,
    subtotal,
    isCartOpen,
    setIsCartOpen,
    updateCartQty,
    removeFromCart,
    clearCart,
    confirmedOrder,
    setConfirmedOrder,
    settings,
    clerkEnabled,
  } = useCart();

  const [orderType, setOrderType] = useState<OrderType>("delivery");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("Cash on Delivery");
  const [paymentProofUrl, setPaymentProofUrl] = useState("");
  const [uploadingProof, setUploadingProof] = useState(false);
  const [proofError, setProofError] = useState("");
  const [copiedAccount, setCopiedAccount] = useState(false);

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [promoError, setPromoError] = useState("");
  const [applyingPromo, setApplyingPromo] = useState(false);

  const [deliverySlot, setDeliverySlot] = useState(DELIVERY_SLOTS[0]);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState("");

  const discountAmount =
    appliedPromo && subtotal >= appliedPromo.minOrderAmount
      ? Math.round((subtotal * appliedPromo.discountPercent) / 100)
      : 0;

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);

  const deliveryFee =
    orderType === "delivery" &&
    subtotal > 0 &&
    discountedSubtotal < settings.freeDeliveryThreshold
      ? settings.deliveryFee
      : 0;

  const grandTotal = discountedSubtotal + deliveryFee;
  const remainingForFreeDelivery = Math.max(
    0,
    settings.freeDeliveryThreshold - discountedSubtotal
  );

  const handleApplyPromo = async () => {
    setPromoError("");
    if (!promoInput.trim()) return;
    setApplyingPromo(true);
    try {
      const res = await fetch("/api/promos/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: promoInput.trim(), subtotal }),
      });
      const data = (await res.json()) as {
        valid?: boolean;
        promo?: PromoCode;
        error?: string;
      };
      if (!res.ok || !data.valid || !data.promo) {
        setAppliedPromo(null);
        setPromoError(data.error ?? "Invalid promo code.");
        return;
      }
      setAppliedPromo(data.promo);
    } catch {
      setPromoError("Could not validate promo code.");
    } finally {
      setApplyingPromo(false);
    }
  };

  const handleProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProofError("");
    setUploadingProof(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/payment-proof", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setProofError(data.error ?? "Upload failed.");
        return;
      }
      setPaymentProofUrl(data.url);
    } catch {
      setProofError("Network error while uploading receipt.");
    } finally {
      setUploadingProof(false);
      e.target.value = "";
    }
  };

  const copyText = (val: string) => {
    void navigator.clipboard?.writeText(val);
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 2000);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError("");
    if (cart.length === 0) return;

    setSubmittingOrder(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          phone,
          address:
            orderType === "pickup"
              ? `Kitchen Pickup — ${settings.kitchenName}, ${settings.address} (exact directions confirmed on WhatsApp)`
              : address,
          orderType,
          paymentMethod,
          paymentProofUrl:
            paymentMethod !== "Cash on Delivery" ? paymentProofUrl : undefined,
          promoCode: appliedPromo?.code,
          deliverySlot,
          notes,
          items: cart.map((c) => ({
            menuItemId: c.id,
            name: c.name,
            price: c.price,
            quantity: c.quantity,
          })),
        }),
      });
      const data = (await res.json()) as { order?: Order; error?: string };
      if (!res.ok || !data.order) {
        setOrderError(data.error ?? "Could not place order. Please try again.");
        return;
      }

      setConfirmedOrder(data.order);
      clearCart();
      setNotes("");
      setAppliedPromo(null);
      setPromoInput("");
      setPaymentProofUrl("");
    } catch {
      setOrderError("Network error while placing order. Please try again.");
    } finally {
      setSubmittingOrder(false);
    }
  };

  const buildWhatsAppLink = (order: Order) => {
    const lines = [
      `Assalam-o-Alaikum ${settings.kitchenName}! New Order *${order.id}*`,
      `Name: ${order.customerName}`,
      `Phone: ${order.phone}`,
      `Type: ${order.orderType.toUpperCase()} (${order.deliverySlot})`,
      `Payment: ${order.paymentMethod ?? "Cash on Delivery"}`,
      `Address: ${order.address}`,
      "",
      "*Items:*",
      ...order.items.map(
        (i) =>
          `- ${i.quantity}x ${i.name} (${settings.currencySymbol} ${(
            i.price * i.quantity
          ).toLocaleString()})`
      ),
      "",
      order.promoCode
        ? `Promo (${order.promoCode}): -${settings.currencySymbol} ${(
            order.discountAmount ?? 0
          ).toLocaleString()}`
        : "",
      `*Total: ${settings.currencySymbol} ${order.total.toLocaleString()}*`,
    ].filter(Boolean);
    return `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;
  };

  return (
    <>
      {cartCount > 0 && !isCartOpen && (
        <div className="fixed bottom-4 left-4 right-4 z-30 md:hidden">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl bg-[#23150b] px-5 py-3.5 text-white shadow-2xl"
          >
            <span className="text-sm font-bold">
              {cartCount} {cartCount === 1 ? "item" : "items"} in cart
            </span>
            <span className="rounded-lg bg-[#c87e1a] px-3 py-1 text-xs font-extrabold">
              Checkout • {settings.currencySymbol} {subtotal.toLocaleString()}
            </span>
          </button>
        </div>
      )}

      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-md flex-col bg-[#fdf9f2] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e7d8c0] bg-white px-5 py-4">
              <div>
                <h2 className="font-serif text-xl font-bold text-[#23150b]">
                  {confirmedOrder ? "Order Confirmed!" : "Your Kitchen Cart"}
                </h2>
                <p className="text-xs text-[#6e5d52]">
                  {confirmedOrder
                    ? `Order ${confirmedOrder.id} saved to kitchen queue`
                    : `${cartCount} ${cartCount === 1 ? "item" : "items"} ready for checkout`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="rounded-lg p-1.5 text-[#5c4b41] hover:bg-[#f6ede0]"
                aria-label="Close cart"
              >
                <XIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {confirmedOrder ? (
                <div className="space-y-5 rounded-2xl border border-[#d6e7d7] bg-white p-6 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e7f3e8] text-[#2f5233]">
                    <CheckCircleIcon className="h-8 w-8" />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#2f5233]">
                      Thank You, {confirmedOrder.customerName}!
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-extrabold text-[#23150b]">
                      Order #{confirmedOrder.id}
                    </h3>
                    <p className="mt-2 text-xs text-[#5c4b41]">
                      Payment: <strong>{confirmedOrder.paymentMethod}</strong>
                      <br />
                      Slot: <strong>{confirmedOrder.deliverySlot}</strong>
                      <br />
                      Total:{" "}
                      <strong>
                        {settings.currencySymbol}{" "}
                        {confirmedOrder.total.toLocaleString()}
                      </strong>
                    </p>
                  </div>

                  <div className="space-y-2.5 pt-2">
                    <Link
                      href={`/track?id=${confirmedOrder.id}`}
                      onClick={() => setIsCartOpen(false)}
                      className="block w-full rounded-xl bg-[#23150b] py-3 text-sm font-bold text-white hover:bg-[#3a2413]"
                    >
                      Track Live Order Status
                    </Link>
                    <Link
                      href={`/receipt/${confirmedOrder.id}`}
                      target="_blank"
                      className="block w-full rounded-xl border border-[#23150b] py-2.5 text-xs font-bold text-[#23150b] hover:bg-[#fdf9f2]"
                    >
                      Print / Save Receipt
                    </Link>
                    <a
                      href={buildWhatsAppLink(confirmedOrder)}
                      target="_blank"
                      rel="noreferrer"
                      className="block w-full rounded-xl bg-[#2f5233] py-3 text-sm font-bold text-white hover:bg-[#233f26]"
                    >
                      Send Copy on WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmedOrder(null);
                        setIsCartOpen(false);
                      }}
                      className="block w-full rounded-xl border border-[#e2d1b5] py-2.5 text-xs font-bold text-[#5c4b41]"
                    >
                      Continue Browsing Menu
                    </button>
                  </div>
                </div>
              ) : cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#f6ede0] text-[#c87e1a]">
                    <ShoppingBagIcon className="h-8 w-8" />
                  </div>
                  <h3 className="mt-4 font-serif text-xl font-bold text-[#23150b]">
                    Your cart is empty
                  </h3>
                  <p className="mt-1 max-w-xs text-xs text-[#6e5d52]">
                    Add Biryani, Karahi, Nihari, Achar Gosht, Daal, or Golgappay to place your order.
                  </p>
                  <Link
                    href="/menu"
                    onClick={() => setIsCartOpen(false)}
                    className="mt-5 rounded-xl bg-[#c87e1a] px-5 py-2.5 text-xs font-bold text-white"
                  >
                    Browse Full Menu
                  </Link>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="space-y-3">
                    {cart.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-center gap-3 rounded-2xl border border-[#e7d8c0] bg-white p-3"
                      >
                        {entry.image ? (
                          <img
                            src={entry.image}
                            alt={entry.name}
                            className="h-14 w-14 shrink-0 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#f6ede0] text-xs font-extrabold text-[#c87e1a]">
                            MBK
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-[#23150b]">
                            {entry.name}
                          </p>
                          <p className="text-xs font-semibold text-[#c87e1a]">
                            {settings.currencySymbol}{" "}
                            {(entry.price * entry.quantity).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateCartQty(entry.id, -1)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#e7d8c0] text-[#4d3e35]"
                          >
                            <MinusIcon className="h-3 w-3" />
                          </button>
                          <span className="w-5 text-center text-xs font-bold">
                            {entry.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(entry.id, 1)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#e7d8c0] text-[#4d3e35]"
                          >
                            <PlusIcon className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromCart(entry.id)}
                            className="ml-1 rounded-lg p-1.5 text-[#9c897c] hover:text-[#c87e1a]"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Promo Code Box */}
                  <div className="rounded-2xl border border-[#e7d8c0] bg-white p-3.5 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#6e5d52]">
                      Have a Promo Code?
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                        placeholder="Enter promo code"
                        className="flex-1 rounded-xl border border-[#e2d1b5] px-3 py-2 text-xs font-bold uppercase"
                      />
                      {appliedPromo ? (
                        <button
                          type="button"
                          onClick={() => {
                            setAppliedPromo(null);
                            setPromoInput("");
                          }}
                          className="rounded-xl border border-[#e2d1b5] px-3 py-2 text-xs font-bold text-[#9e5e0d]"
                        >
                          Remove
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={applyingPromo}
                          onClick={() => void handleApplyPromo()}
                          className="rounded-xl bg-[#23150b] px-4 py-2 text-xs font-bold text-white hover:bg-[#c87e1a]"
                        >
                          {applyingPromo ? "..." : "Apply"}
                        </button>
                      )}
                    </div>
                    {promoError && (
                      <p className="text-[11px] font-semibold text-[#9e5e0d]">
                        {promoError}
                      </p>
                    )}
                    {appliedPromo && (
                      <p className="text-[11px] font-bold text-[#2f5233]">
                        Applied {appliedPromo.code} ({appliedPromo.discountPercent}% OFF)!
                      </p>
                    )}
                  </div>

                  {orderType === "delivery" && (
                    <div className="rounded-xl border border-[#e7d8c0] bg-white p-3 text-xs">
                      {remainingForFreeDelivery > 0 ? (
                        <p className="font-semibold text-[#5c4b41]">
                          Add{" "}
                          <span className="font-extrabold text-[#c87e1a]">
                            {settings.currencySymbol}{" "}
                            {remainingForFreeDelivery.toLocaleString()}
                          </span>{" "}
                          more for <strong>FREE Karachi Delivery</strong>!
                        </p>
                      ) : (
                        <p className="font-bold text-[#2f5233]">
                          Yay! You unlocked FREE Delivery.
                        </p>
                      )}
                    </div>
                  )}

                  <form
                    id="checkout-form"
                    onSubmit={handleCheckout}
                    className="space-y-3.5 rounded-2xl border border-[#e7d8c0] bg-white p-4"
                  >
                    <h3 className="text-sm font-extrabold text-[#23150b]">
                      Delivery &amp; Payment Details
                    </h3>

                    {clerkEnabled && (
                      <ClerkAuthGate
                        signedIn={
                          <ClerkCheckoutHelper
                            customerName={customerName}
                            onPrefillName={setCustomerName}
                          />
                        }
                        signedOut={
                          <div className="rounded-xl border border-[#c87e1a]/40 bg-[#fdf5e6] p-3.5 text-xs space-y-2.5">
                            <p className="font-extrabold text-[#23150b]">
                              Sign In Required to Place Your Order
                            </p>
                            <p className="text-[#5c4b41]">
                              Please sign in or create an account first so we can verify and link your order to your account. Your cart items will stay saved!
                            </p>
                            <div className="flex flex-wrap gap-2">
                              <Link
                                href="/sign-in"
                                onClick={() => setIsCartOpen(false)}
                                className="inline-flex min-h-[38px] items-center rounded-lg bg-[#23150b] px-3.5 py-1.5 text-xs font-bold text-[#f2be49] hover:bg-[#3a2413]"
                              >
                                Sign In
                              </Link>
                              <Link
                                href="/sign-up"
                                onClick={() => setIsCartOpen(false)}
                                className="inline-flex min-h-[38px] items-center rounded-lg border border-[#c87e1a] bg-white px-3.5 py-1.5 text-xs font-bold text-[#9e5e0d] hover:bg-[#fdf9f2]"
                              >
                                Create Account
                              </Link>
                            </div>
                          </div>
                        }
                      />
                    )}

                    {orderError && (
                      <div className="rounded-xl bg-[#fbe9e7] px-3 py-2 text-xs font-semibold text-[#9e5e0d]">
                        {orderError}
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#f6ede0] p-1 text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => setOrderType("delivery")}
                        className={`rounded-lg py-2 transition ${
                          orderType === "delivery"
                            ? "bg-white text-[#23150b] shadow-xs"
                            : "text-[#6e5d52]"
                        }`}
                      >
                        City Delivery
                      </button>
                      <button
                        type="button"
                        onClick={() => setOrderType("pickup")}
                        className={`rounded-lg py-2 transition ${
                          orderType === "pickup"
                            ? "bg-white text-[#23150b] shadow-xs"
                            : "text-[#6e5d52]"
                        }`}
                      >
                        Self Pickup
                      </button>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="checkout-slot"
                          className="block text-[11px] font-bold uppercase tracking-wider text-[#6e5d52]"
                        >
                          Time Slot
                        </label>
                        <select
                          id="checkout-slot"
                          value={deliverySlot}
                          onChange={(e) => setDeliverySlot(e.target.value)}
                          className="mt-1 min-h-[40px] w-full rounded-xl border border-[#e2d1b5] bg-white px-3 py-2 text-xs font-semibold"
                        >
                          {DELIVERY_SLOTS.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="checkout-payment"
                          className="block text-[11px] font-bold uppercase tracking-wider text-[#6e5d52]"
                        >
                          Payment Method
                        </label>
                        <select
                          id="checkout-payment"
                          value={paymentMethod}
                          onChange={(e) =>
                            setPaymentMethod(e.target.value as PaymentMethod)
                          }
                          className="mt-1 min-h-[40px] w-full rounded-xl border border-[#e2d1b5] bg-white px-3 py-2 text-xs font-semibold"
                        >
                          {PAYMENT_METHODS.map((pm) => (
                            <option key={pm} value={pm}>
                              {pm}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Digital Payment Instructions + Screenshot Upload */}
                    {paymentMethod !== "Cash on Delivery" && (
                      <div className="rounded-xl border border-[#cce0cd] bg-[#f4faf4] p-3 space-y-2.5 text-xs">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-extrabold text-[#2f5233]">
                              {paymentMethod} Account Details
                            </p>
                            {paymentMethod === "JazzCash" && (
                              <p className="mt-0.5 text-[#3b2f28]">
                                Number: <strong>{settings.jazzcashNumber}</strong>
                                <br />
                                Title: {settings.bankTitle}
                              </p>
                            )}
                            {paymentMethod === "EasyPaisa" && (
                              <p className="mt-0.5 text-[#3b2f28]">
                                Number: <strong>{settings.easypaisaNumber}</strong>
                                <br />
                                Title: {settings.bankTitle}
                              </p>
                            )}
                            {paymentMethod === "Bank Transfer" && (
                              <p className="mt-0.5 text-[#3b2f28]">
                                {settings.bankAccountNumber ? (
                                  <>
                                    Account / IBAN:{" "}
                                    <strong className="break-all">
                                      {settings.bankAccountNumber}
                                    </strong>
                                    <br />
                                    Title: {settings.bankTitle}
                                  </>
                                ) : (
                                  <>
                                    Please request bank account details on WhatsApp (
                                    <strong>{settings.phone}</strong>).
                                  </>
                                )}
                              </p>
                            )}
                          </div>
                          {(paymentMethod !== "Bank Transfer" ||
                            settings.bankAccountNumber) && (
                            <button
                              type="button"
                              onClick={() =>
                                copyText(
                                  paymentMethod === "JazzCash"
                                    ? settings.jazzcashNumber
                                    : paymentMethod === "EasyPaisa"
                                    ? settings.easypaisaNumber
                                    : settings.bankAccountNumber
                                )
                              }
                              className="shrink-0 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#2f5233] border border-[#cce0cd]"
                            >
                              {copiedAccount ? "Copied!" : "Copy"}
                            </button>
                          )}
                        </div>

                        <div className="border-t border-[#d6e7d7] pt-2">
                          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#2f5233] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#233f26]">
                            <span>
                              {uploadingProof
                                ? "Uploading Receipt..."
                                : paymentProofUrl
                                ? "Change Receipt Screenshot"
                                : "Upload Payment Screenshot (Optional)"}
                            </span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/avif"
                              disabled={uploadingProof}
                              onChange={(e) => void handleProofUpload(e)}
                              className="hidden"
                            />
                          </label>
                          {proofError && (
                            <p className="mt-1 text-[11px] font-semibold text-[#9e5e0d]">
                              {proofError}
                            </p>
                          )}
                          {paymentProofUrl && (
                            <div className="mt-2 flex items-center gap-2">
                              <img
                                src={paymentProofUrl}
                                alt="Payment receipt preview"
                                className="h-12 w-12 rounded-lg border border-[#cce0cd] object-cover"
                              />
                              <span className="text-[11px] font-bold text-[#2f5233]">
                                Receipt attached!
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="checkout-name"
                          className="block text-[11px] font-bold uppercase tracking-wider text-[#6e5d52]"
                        >
                          Full Name *
                        </label>
                        <input
                          id="checkout-name"
                          required
                          type="text"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Enter your full name"
                          className="mt-1 min-h-[40px] w-full rounded-xl border border-[#e2d1b5] px-3 py-2 text-xs"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="checkout-phone"
                          className="block text-[11px] font-bold uppercase tracking-wider text-[#6e5d52]"
                        >
                          Phone Number *
                        </label>
                        <input
                          id="checkout-phone"
                          required
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="0302-1981863"
                          className="mt-1 min-h-[40px] w-full rounded-xl border border-[#e2d1b5] px-3 py-2 text-xs"
                        />
                      </div>
                    </div>

                    {orderType === "delivery" ? (
                      <div>
                        <label
                          htmlFor="checkout-address"
                          className="block text-[11px] font-bold uppercase tracking-wider text-[#6e5d52]"
                        >
                          Delivery Address (Karachi) *
                        </label>
                        <input
                          id="checkout-address"
                          required
                          type="text"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="House / Flat #, Block, Area (Karachi)"
                          className="mt-1 min-h-[40px] w-full rounded-xl border border-[#e2d1b5] px-3 py-2 text-xs"
                        />
                      </div>
                    ) : (
                      <div className="rounded-xl border border-[#e7d8c0] bg-[#fdf9f2] px-3 py-2 text-[11px] text-[#5c4b41]">
                        Kitchen Pickup is available in Karachi — exact pickup directions are confirmed on WhatsApp after placing your order.
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="checkout-notes"
                        className="block text-[11px] font-bold uppercase tracking-wider text-[#6e5d52]"
                      >
                        Spice / Cooking Notes
                      </label>
                      <input
                        id="checkout-notes"
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="e.g. Less spicy, extra raita/ginger..."
                        className="mt-1 min-h-[40px] w-full rounded-xl border border-[#e2d1b5] px-3 py-2 text-xs"
                      />
                    </div>
                  </form>
                </div>
              )}
            </div>

            {cart.length > 0 && !confirmedOrder && (
              <div className="border-t border-[#e7d8c0] bg-white p-5 space-y-3">
                <div className="space-y-1 text-xs text-[#5c4b41]">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-bold">
                      {settings.currencySymbol} {subtotal.toLocaleString()}
                    </span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-[#2f5233]">
                      <span>Promo ({appliedPromo?.code})</span>
                      <span className="font-bold">
                        - {settings.currencySymbol}{" "}
                        {discountAmount.toLocaleString()}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Delivery Fee</span>
                    <span className="font-bold">
                      {deliveryFee === 0
                        ? "FREE"
                        : `${settings.currencySymbol} ${deliveryFee.toLocaleString()}`}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#f2e9de] pt-2 text-sm font-extrabold text-[#23150b]">
                    <span>Total ({paymentMethod})</span>
                    <span className="text-[#c87e1a]">
                      {settings.currencySymbol} {grandTotal.toLocaleString()}
                    </span>
                  </div>
                </div>

                {clerkEnabled ? (
                  <ClerkAuthGate
                    signedIn={
                      <button
                        type="submit"
                        form="checkout-form"
                        disabled={submittingOrder}
                        className="w-full rounded-xl bg-[#c87e1a] py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#9e5e0d] disabled:opacity-60"
                      >
                        {submittingOrder ? "Placing Order..." : "Confirm & Place Order"}
                      </button>
                    }
                    signedOut={
                      <div className="space-y-2">
                        <Link
                          href="/sign-in"
                          onClick={() => setIsCartOpen(false)}
                          className="flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#23150b] py-3 text-sm font-bold text-[#f2be49] shadow-md transition hover:bg-[#3a2413]"
                        >
                          Sign In to Place Order →
                        </Link>
                        <Link
                          href="/sign-up"
                          onClick={() => setIsCartOpen(false)}
                          className="flex min-h-[40px] w-full items-center justify-center rounded-xl border border-[#c87e1a] bg-white py-2 text-xs font-bold text-[#9e5e0d] hover:bg-[#fdf9f2]"
                        >
                          New Here? Sign Up Free
                        </Link>
                      </div>
                    }
                  />
                ) : (
                  <button
                    type="submit"
                    form="checkout-form"
                    disabled={submittingOrder}
                    className="w-full rounded-xl bg-[#c87e1a] py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#9e5e0d] disabled:opacity-60"
                  >
                    {submittingOrder ? "Placing Order..." : "Confirm & Place Order"}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
