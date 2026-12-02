"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import type {
  KitchenSettings,
  MenuItem,
  Testimonial,
  TiffinPlan,
} from "@/lib/types";
import Navbar from "./Navbar";
import Footer from "./Footer";
import CartDrawer from "./CartDrawer";
import MenuCard from "./MenuCard";
import { useCart } from "./CartContext";
import {
  CheckCircleIcon,
  PhoneIcon,
  ShoppingBagIcon,
  SparklesIcon,
  TruckIcon,
} from "./Icons";

interface HomeClientProps {
  featuredMenu: MenuItem[];
  comingSoonDrinks: MenuItem[];
  featuredCombo: TiffinPlan | null;
  testimonials: Testimonial[];
  initialSettings: Omit<KitchenSettings, "adminPin">;
}

export default function HomeClient({
  featuredMenu,
  comingSoonDrinks,
  featuredCombo,
  testimonials,
  initialSettings,
}: HomeClientProps) {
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

      {!initialSettings.isOpen && (
        <div className="bg-[#9e5e0d] px-4 py-2.5 text-center text-xs font-semibold text-white sm:text-sm">
          Kitchen is currently closed for instant orders ({initialSettings.openingHours}). Browse our menu or leave an inquiry on the Contact page!
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#e7d8c0] bg-gradient-to-br from-[#fdf9f2] via-[#f7ede4] to-[#f1e1d3]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#e0cbb3] bg-white/85 px-3.5 py-1.5 text-xs font-bold text-[#9e5e0d] shadow-xs">
              <SparklesIcon className="h-3.5 w-3.5 text-[#d99326]" />
              <span>
                {initialSettings.kitchenName} • {initialSettings.socialHandle}
              </span>
            </div>

            <h1 className="font-serif text-4xl font-extrabold leading-[1.12] tracking-tight text-[#23150b] sm:text-5xl lg:text-[3.3rem]">
              {initialSettings.heroTitle}
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#5c4b41] sm:text-lg">
              {initialSettings.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 rounded-xl bg-[#c87e1a] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-[#c87e1a]/20 transition hover:bg-[#9e5e0d]"
              >
                <ShoppingBagIcon className="h-4 w-4" />
                Explore Full Menu
              </Link>
              <a
                href={`https://wa.me/${initialSettings.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-[#2f5233] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-[#2f5233]/20 transition hover:bg-[#233f26]"
              >
                <PhoneIcon className="h-4 w-4" />
                WhatsApp Order
              </a>
              <Link
                href="/combos"
                className="inline-flex items-center gap-2 rounded-xl border border-[#d6c5b3] bg-white px-5 py-3.5 text-sm font-bold text-[#23150b] transition hover:border-[#c87e1a] hover:text-[#c87e1a]"
              >
                Meal Combos
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 sm:grid-cols-3 border-t border-[#e7d8c0]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#7c6a5e]">
                  Timings
                </p>
                <p className="mt-0.5 text-sm font-bold text-[#23150b]">
                  {initialSettings.openingHours}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#7c6a5e]">
                  Starting From
                </p>
                <p className="mt-0.5 text-sm font-bold text-[#23150b]">
                  Simple Biryani {initialSettings.currencySymbol} 100
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#7c6a5e]">
                  Direct Call / WA
                </p>
                <p className="mt-0.5 text-sm font-bold text-[#23150b]">
                  {initialSettings.phone}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative">
              <div className="overflow-hidden rounded-3xl border-4 border-white shadow-2xl">
                <img
                  src="/images/hero-spread.jpg"
                  alt="Maa Beta Kitchen fresh homemade biryani and desi spread"
                  className="aspect-[16/11] w-full object-cover"
                />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:absolute sm:-bottom-6 sm:left-6 sm:right-6 sm:mt-0">
                <div className="rounded-2xl border border-[#e7d8c0] bg-white/95 p-3.5 shadow-lg backdrop-blur-sm">
                  <p className="text-xs font-semibold text-[#7c6a5e]">
                    Today&apos;s Hot Specials
                  </p>
                  <p className="mt-0.5 text-sm font-extrabold text-[#23150b]">
                    Biryani • Karahi • Nihari • Achar Gosht
                  </p>
                </div>
                <div className="rounded-2xl border border-[#e7d8c0] bg-white/95 p-3.5 shadow-lg backdrop-blur-sm">
                  <p className="text-xs font-semibold text-[#7c6a5e]">
                    Daal &amp; Street Favorites
                  </p>
                  <p className="mt-0.5 text-sm font-extrabold text-[#2f5233]">
                    Daal Maash • Anda Channa • Golgappay
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights Strip */}
      <section className="border-b border-[#e7d8c0] bg-white py-8">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fdf5e6] text-[#c87e1a]">
              <SparklesIcon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#23150b]">
                100% Pure Home Cooking
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#6e5d52]">
                Freshly cooked daily with homemade masalas — clean, hygienic, and pocket-friendly prices.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#edf4ed] text-[#2f5233]">
              <TruckIcon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#23150b]">
                Fast Karachi Delivery &amp; Pickup
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#6e5d52]">
                Free delivery on orders {initialSettings.currencySymbol}{" "}
                {initialSettings.freeDeliveryThreshold.toLocaleString()}+ or self-pickup from our kitchen.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fdf6e7] text-[#d99326]">
              <CheckCircleIcon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#23150b]">
                Easy Payment Options
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#6e5d52]">
                Pay via Cash on Delivery, Bank Transfer, JazzCash, or EasyPaisa.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Dishes Preview */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#c87e1a]">
              Customer Favorites
            </p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-[#23150b] sm:text-4xl">
              Popular Dishes From Today&apos;s Kitchen
            </h2>
          </div>
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 rounded-xl border border-[#c87e1a] bg-white px-5 py-2.5 text-xs font-extrabold text-[#c87e1a] transition hover:bg-[#c87e1a] hover:text-white"
          >
            View Full Menu ({featuredMenu.length}+ Dishes) →
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredMenu.slice(0, 6).map((item) => (
            <MenuCard key={item.id} item={item} />
          ))}
        </div>

        {/* Coming Soon Drinks Banner */}
        {comingSoonDrinks.length > 0 && (
          <div className="mt-12 rounded-3xl border border-[#e7d8c0] bg-[#23150b] p-6 text-white sm:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <span className="inline-block rounded-full bg-[#f2be49] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#23150b]">
                  Coming Soon
                </span>
                <h3 className="mt-2 font-serif text-2xl font-bold sm:text-3xl">
                  Drinks &amp; Refreshments Launching Soon
                </h3>
                <p className="mt-1 text-xs text-[#d9cbbd] sm:text-sm">
                  Ice Chocolate, Hot Chocolate, Juice, Cocktail &amp; Ice Milk joining our menu soon!
                </p>
              </div>
              <Link
                href="/menu?category=Drinks%20(Coming%20Soon)"
                className="shrink-0 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20"
              >
                Preview Drinks →
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Featured Combo + Quick Pages */}
      <section className="border-y border-[#e7d8c0] bg-[#f6ede0] py-14">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#2f5233]">
              Value Combos &amp; Daily Meals
            </p>
            <h2 className="font-serif text-3xl font-bold text-[#23150b] sm:text-4xl">
              Save More With Family &amp; Office Combos
            </h2>
            <p className="text-sm leading-relaxed text-[#5c4b41] sm:text-base">
              Whether you want a quick Biryani + Golgappay lunch or a complete Karahi &amp; Nihari family dinner, explore our ready-made meal combos or request a custom bulk order.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/combos"
                className="rounded-xl bg-[#2f5233] px-5 py-3 text-sm font-bold text-white hover:bg-[#233f26]"
              >
                Explore All Combos
              </Link>
              <Link
                href="/contact"
                className="rounded-xl border border-[#d6c5b3] bg-white px-5 py-3 text-sm font-bold text-[#23150b] hover:border-[#c87e1a]"
              >
                Book Bulk / Dawat Order
              </Link>
            </div>
          </div>

          {featuredCombo && (
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-[#c87e1a] bg-white p-6 shadow-md">
                <span className="rounded-full bg-[#fdf5e6] px-3 py-1 text-[11px] font-extrabold uppercase text-[#c87e1a]">
                  {featuredCombo.badge || featuredCombo.billingCycle}
                </span>
                <h3 className="mt-3 font-serif text-2xl font-bold text-[#23150b]">
                  {featuredCombo.name}
                </h3>
                <p className="mt-1 text-xs text-[#625147]">
                  {featuredCombo.subtitle}
                </p>
                <p className="mt-4 text-3xl font-extrabold text-[#23150b]">
                  {initialSettings.currencySymbol}{" "}
                  {featuredCombo.price.toLocaleString()}
                </p>
                <ul className="mt-4 space-y-1.5 border-t border-[#f2e9de] pt-4">
                  {featuredCombo.itemsIncluded.map((line) => (
                    <li
                      key={line}
                      className="flex items-start gap-2 text-xs text-[#43352d]"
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
                      id: featuredCombo.id,
                      name: `${featuredCombo.name} (${featuredCombo.billingCycle})`,
                      price: featuredCombo.price,
                      image: "/images/hero-spread.jpg",
                    });
                    setIsCartOpen(true);
                  }}
                  className="mt-5 w-full rounded-xl bg-[#23150b] py-3 text-xs font-bold text-white hover:bg-[#c87e1a] disabled:bg-[#cfc3b6]"
                >
                  Add Combo to Cart
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Customer Reviews Preview */}
      {testimonials.length > 0 && (
        <section className="bg-white py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-widest text-[#c87e1a]">
                  Trusted Across Karachi
                </p>
                <h2 className="mt-1 font-serif text-3xl font-bold text-[#23150b]">
                  What Families &amp; Foodies Say
                </h2>
              </div>
              <Link
                href="/about"
                className="text-xs font-extrabold text-[#c87e1a] hover:underline"
              >
                Read Our Story &amp; FAQs →
              </Link>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="flex flex-col justify-between rounded-3xl border border-[#e7d8c0] bg-[#fdf9f2] p-6"
                >
                  <p className="text-sm leading-relaxed text-[#43352d]">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <footer className="mt-5 border-t border-[#e7d8c0] pt-4 text-xs font-extrabold uppercase tracking-wider text-[#c87e1a]">
                    — {t.author}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
      <CartDrawer />
    </div>
  );
}
