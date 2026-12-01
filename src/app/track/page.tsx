"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import { useCart } from "@/components/CartContext";
import { CheckCircleIcon, ClockIcon, SearchIcon, TruckIcon } from "@/components/Icons";
import type { Order, OrderStatus } from "@/lib/types";

const STEPS: OrderStatus[] = [
  "Pending",
  "Preparing",
  "Out for Delivery",
  "Delivered",
];

function TrackOrderInner() {
  const searchParams = useSearchParams();
  const initialId = searchParams.get("id") ?? "MB-1041";
  const { settings } = useCart();

  const [orderIdInput, setOrderIdInput] = useState(initialId);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchOrder = useCallback(async (id: string) => {
    const clean = id.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(clean)}`, {
        cache: "no-store",
      });
      const data = (await res.json()) as { order?: Order; error?: string };
      if (!res.ok || !data.order) {
        setOrder(null);
        setError(`No order found with ID "${clean}". Check your order receipt.`);
      } else {
        setOrder(data.order);
      }
    } catch {
      setError("Unable to reach server. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    if (initialId) {
      const clean = initialId.trim().toUpperCase();
      fetch(`/api/orders/${encodeURIComponent(clean)}`, { cache: "no-store" })
        .then(async (res) => {
          const data = (await res.json()) as { order?: Order };
          if (!active) return;
          if (!res.ok || !data.order) {
            setOrder(null);
            setError(
              `No order found with ID "${clean}". Check your order receipt.`
            );
          } else {
            setError("");
            setOrder(data.order);
          }
        })
        .catch(() => {
          if (active) setError("Unable to reach server. Please try again.");
        });
    }
    return () => {
      active = false;
    };
  }, [initialId]);

  const currentStepIdx = order ? STEPS.indexOf(order.status) : -1;
  const currency = settings.currencySymbol ?? "Rs.";

  return (
    <div className="min-h-screen flex flex-col bg-[#fdf9f2]">
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <div className="text-center">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#c87e1a]">
            Live Kitchen Status
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-[#23150b] sm:text-4xl">
            Track Your Order
          </h1>
          <p className="mt-2 text-sm text-[#625147]">
            Enter your Order ID (e.g. <span className="font-bold">MB-1041</span> or{" "}
            <span className="font-bold">MB-1042</span>) to check real-time preparation progress.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void fetchOrder(orderIdInput);
          }}
          className="mt-8 flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c786a]" />
            <input
              type="text"
              value={orderIdInput}
              onChange={(e) => setOrderIdInput(e.target.value)}
              placeholder="Enter Order ID (e.g. MB-1041)"
              className="w-full rounded-xl border border-[#e2d1b5] bg-white py-3 pl-10 pr-4 text-sm font-bold uppercase text-[#23150b] focus:border-[#c87e1a] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-[#c87e1a] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#9e5e0d] disabled:opacity-60"
          >
            {loading ? "Checking..." : "Track Order"}
          </button>
        </form>

        <div className="mt-3 flex flex-wrap justify-center gap-2 text-xs">
          <span className="text-[#7c6a5e]">Quick Demo IDs:</span>
          {["MB-1041", "MB-1042", "MB-1040"].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => {
                setOrderIdInput(sample);
                void fetchOrder(sample);
              }}
              className="rounded-full border border-[#e2d1b5] bg-white px-2.5 py-0.5 font-bold text-[#4d3e35] hover:border-[#c87e1a] hover:text-[#c87e1a]"
            >
              {sample}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-8 rounded-2xl border border-[#f1c4bc] bg-[#fbe9e7] p-5 text-center text-sm font-semibold text-[#9e5e0d]">
            {error}
          </div>
        )}

        {order && (
          <div className="mt-8 space-y-6 rounded-3xl border border-[#e7d8c0] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#f2e9de] pb-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#7c6a5e]">
                  Order Reference
                </span>
                <h2 className="font-serif text-2xl font-extrabold text-[#23150b]">
                  {order.id}
                </h2>
                <p className="mt-1 text-xs text-[#625147]">
                  Placed by <strong>{order.customerName}</strong> • {order.deliverySlot}
                </p>
              </div>
              <span
                className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider ${
                  order.status === "Cancelled"
                    ? "bg-[#fbe9e7] text-[#9e5e0d]"
                    : order.status === "Delivered"
                    ? "bg-[#e7f3e8] text-[#2f5233]"
                    : "bg-[#fdf3e7] text-[#b86214]"
                }`}
              >
                {order.status}
              </span>
            </div>

            {order.status === "Cancelled" ? (
              <div className="rounded-2xl bg-[#fbe9e7] p-4 text-sm font-semibold text-[#9e5e0d]">
                This order was cancelled. Please contact {settings.phone} for assistance.
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-4">
                {STEPS.map((step, idx) => {
                  const done = currentStepIdx >= idx;
                  const active = currentStepIdx === idx;
                  return (
                    <div
                      key={step}
                      className={`rounded-2xl border p-3.5 transition ${
                        active
                          ? "border-[#c87e1a] bg-[#fbf0d9]"
                          : done
                          ? "border-[#cce0cd] bg-[#edf5ee]"
                          : "border-[#eee4d7] bg-[#fdf9f2]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-[#7c6a5e]">
                          Step {idx + 1}
                        </span>
                        {done ? (
                          <CheckCircleIcon className="h-4 w-4 text-[#2f5233]" />
                        ) : idx === 2 ? (
                          <TruckIcon className="h-4 w-4 text-[#b3a192]" />
                        ) : (
                          <ClockIcon className="h-4 w-4 text-[#b3a192]" />
                        )}
                      </div>
                      <p className="mt-1.5 text-xs font-extrabold text-[#23150b]">
                        {step}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="space-y-3 border-t border-[#f2e9de] pt-5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#7c6a5e]">
                Order Summary
              </h3>
              <ul className="space-y-2 text-sm">
                {order.items.map((item, idx) => (
                  <li
                    key={`${item.menuItemId}-${idx}`}
                    className="flex justify-between text-[#3b2f28]"
                  >
                    <span>
                      <strong>{item.quantity}x</strong> {item.name}
                    </span>
                    <span className="font-bold">
                      {item.price === 0
                        ? "Quote Pending"
                        : `${currency} ${(item.price * item.quantity).toLocaleString()}`}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between border-t border-[#f2e9de] pt-3 text-base font-extrabold text-[#23150b]">
                <span>Total</span>
                <span className="text-[#c87e1a]">
                  {order.total === 0
                    ? "Custom Quote"
                    : `${currency} ${order.total.toLocaleString()}`}
                </span>
              </div>
              {order.notes && (
                <p className="rounded-xl bg-[#fdf9f2] p-3 text-xs text-[#5c4b41]">
                  <strong>Notes:</strong> {order.notes}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-[#6e5d52]">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => void fetchOrder(order.id)}
                  className="font-bold text-[#c87e1a] hover:underline"
                >
                  ↻ Refresh Status
                </button>
                <Link
                  href={`/receipt/${order.id}`}
                  target="_blank"
                  className="rounded-lg border border-[#e2d1b5] px-3 py-1.5 font-bold text-[#23150b] hover:border-[#c87e1a]"
                >
                  Print / Save Receipt
                </Link>
              </div>
              <Link href="/menu" className="font-bold text-[#23150b] hover:underline">
                ← Back to Menu
              </Link>
            </div>
          </div>
        )}
      </main>

      <Footer />
      <CartDrawer />
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#fdf9f2] text-sm font-bold text-[#6e5d52]">
          Loading order tracker...
        </div>
      }
    >
      <TrackOrderInner />
    </Suspense>
  );
}
