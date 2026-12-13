"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import type { KitchenSettings, TiffinPlan } from "@/lib/types";
import Navbar from "./Navbar";
import Footer from "./Footer";
import CartDrawer from "./CartDrawer";
import { useCart } from "./CartContext";
import { CheckCircleIcon, SparklesIcon } from "./Icons";

interface CombosClientProps {
  tiffinPlans: TiffinPlan[];
  initialSettings: Omit<KitchenSettings, "adminPin">;
}

export default function CombosClient({
  tiffinPlans,
  initialSettings,
}: CombosClientProps) {
  const { setSettingsState, addToCart, setIsCartOpen } = useCart();

  useEffect(() => {
    setSettingsState(initialSettings);
  }, [initialSettings, setSettingsState]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        kitchenName={initialSettings.kitchenName}
        tagline={initialSettings.tagline}
        isOpen={initialSettings.isOpen}
      />

      <section className="border-b border-[#e7d8c0] bg-gradient-to-r from-[#fdf9f2] via-[#f5ebe0] to-[#efe2d2] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e7f3e8] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#2f5233]">
            <SparklesIcon className="h-3.5 w-3.5" />
            Curated Meal Bundles &amp; Tiffins
          </span>
          <h1 className="mt-2 font-serif text-3xl font-extrabold text-[#23150b] sm:text-4xl">
            Meal Combos &amp; Daily Tiffins
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#5c4b41] sm:text-base">
            Curated meal bundles crafted from our fresh daily menu — ideal for students, office teams, and family dinners in Karachi.
          </p>
        </div>
      </section>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          {tiffinPlans.map((plan) => (
            <div
              key={plan.id}
              className={`relative flex flex-col rounded-3xl border bg-white p-7 shadow-sm ${
                plan.badge ? "border-[#c87e1a]" : "border-[#e7d8c0]"
              }`}
            >
              {plan.badge && (
                <span className="absolute -top-3 right-6 rounded-full bg-[#c87e1a] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
                  {plan.badge}
                </span>
              )}
              <span className="text-xs font-bold uppercase tracking-wider text-[#7c6a5e]">
                {plan.billingCycle}
              </span>
              <h2 className="mt-1 font-serif text-2xl font-bold text-[#23150b]">
                {plan.name}
              </h2>
              <p className="mt-1 text-xs text-[#625147]">{plan.subtitle}</p>
              <div className="mt-5 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-[#23150b]">
                  {initialSettings.currencySymbol} {plan.price.toLocaleString()}
                </span>
              </div>

              <ul className="mt-5 flex-1 space-y-2 border-t border-[#f2e9de] pt-4">
                {plan.itemsIncluded.map((line) => (
                  <li
                    key={line}
                    className="flex items-start gap-2 text-xs text-[#43352d] sm:text-sm"
                  >
                    <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#2f5233]" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                disabled={!initialSettings.isOpen}
                onClick={() => {
                  addToCart({
                    id: plan.id,
                    name: `${plan.name} (${plan.billingCycle})`,
                    price: plan.price,
                    image: "/images/hero-spread.jpg",
                  });
                  setIsCartOpen(true);
                }}
                className="mt-6 w-full rounded-xl bg-[#2f5233] py-3 text-sm font-bold text-white transition hover:bg-[#233f26] disabled:bg-[#cfc3b6]"
              >
                Add Combo to Cart
              </button>
            </div>
          ))}
        </div>

        {/* Custom Office / Monthly Tiffin CTA */}
        <div className="mt-14 rounded-3xl border border-[#e7d8c0] bg-[#23150b] p-8 text-white sm:p-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#f2be49]">
                Custom Weekly / Office Tiffin Plan
              </p>
              <h2 className="font-serif text-2xl font-bold sm:text-3xl">
                Need Daily Office Lunches or Bulk Family Trays?
              </h2>
              <p className="text-sm text-[#d9cbbd]">
                Tell us your team size or monthly schedule and we&apos;ll prepare a custom Biryani, Karahi, Nihari, Achar Gosht, and Daal meal plan for you.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="rounded-xl bg-[#c87e1a] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#9e5e0d]"
              >
                Request Custom Plan
              </Link>
              <a
                href={`https://wa.me/${initialSettings.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl border border-white/20 bg-white/10 px-6 py-3.5 text-sm font-bold text-white hover:bg-white/20"
              >
                WhatsApp Us
              </a>
            </div>
          </div>
        </div>
      </main>

      <Footer />
      <CartDrawer />
    </div>
  );
}
