"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type {
  KitchenSettings,
  MenuCategory,
  MenuItem,
  SpiceLevel,
} from "@/lib/types";
import Navbar from "./Navbar";
import Footer from "./Footer";
import CartDrawer from "./CartDrawer";
import MenuCard from "./MenuCard";
import { useCart } from "./CartContext";
import { SearchIcon } from "./Icons";

interface MenuPageClientProps {
  initialMenu: MenuItem[];
  initialSettings: Omit<KitchenSettings, "adminPin">;
}

const CATEGORIES: Array<"All" | MenuCategory> = [
  "All",
  "Biryani & Rice",
  "Desi Mains & Daal",
  "Street Specials",
];

export default function MenuPageClient({
  initialMenu,
  initialSettings,
}: MenuPageClientProps) {
  const searchParams = useSearchParams();
  const urlCategory = searchParams.get("category") as "All" | MenuCategory | null;

  const { setSettingsState } = useCart();

  const [selectedCategory, setSelectedCategory] = useState<"All" | MenuCategory>(
    urlCategory && CATEGORIES.includes(urlCategory) ? urlCategory : "All"
  );
  const [dietFilter, setDietFilter] = useState<"all" | "veg" | "non-veg">("all");
  const [spiceFilter, setSpiceFilter] = useState<"All" | SpiceLevel>("All");
  const [sortBy, setSortBy] = useState<"default" | "low" | "high">("default");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setSettingsState(initialSettings);
  }, [initialSettings, setSettingsState]);

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = initialMenu.filter((item) => {
      if (item.isComingSoon && selectedCategory !== "Drinks (Coming Soon)") {
        return false;
      }
      if (selectedCategory !== "All" && item.category !== selectedCategory) {
        return false;
      }
      if (dietFilter === "veg" && !item.isVeg) return false;
      if (dietFilter === "non-veg" && item.isVeg) return false;
      if (spiceFilter !== "All" && item.spiceLevel !== spiceFilter) return false;
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q) &&
        !item.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "low") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "high") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [
    initialMenu,
    selectedCategory,
    dietFilter,
    spiceFilter,
    sortBy,
    searchQuery,
  ]);

  const comingSoonDrinks = useMemo(
    () => initialMenu.filter((item) => item.isComingSoon),
    [initialMenu]
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        kitchenName={initialSettings.kitchenName}
        tagline={initialSettings.tagline}
        isOpen={initialSettings.isOpen}
      />

      {/* Page Header */}
      <section className="border-b border-[#e7d8c0] bg-gradient-to-r from-[#fdf9f2] via-[#f5ebe0] to-[#efe2d2] py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#c87e1a]">
            {initialSettings.kitchenName} • Fresh Daily Kitchen
          </p>
          <h1 className="mt-1 font-serif text-3xl font-extrabold text-[#23150b] sm:text-4xl">
            Full Restaurant Menu
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#5c4b41]">
            Browse all freshly cooked home meals, filter by category or spice level, and order online or via WhatsApp. Free delivery on orders above{" "}
            <strong>
              {initialSettings.currencySymbol}{" "}
              {initialSettings.freeDeliveryThreshold.toLocaleString()}
            </strong>
            .
          </p>
        </div>
      </section>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {/* Controls Bar */}
        <div className="space-y-4 rounded-2xl border border-[#e7d8c0] bg-white p-4 shadow-xs">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-sm">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c786a]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search biryani, karahi, daal, nihari, golgappay..."
                className="w-full rounded-xl border border-[#e2d1b5] bg-[#fdf9f2] py-2.5 pl-9 pr-3 text-sm text-[#23150b] focus:border-[#c87e1a] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex rounded-xl border border-[#e2d1b5] bg-[#fdf9f2] p-1 text-xs font-bold">
                {(
                  [
                    { key: "all", label: "All" },
                    { key: "veg", label: "Veg" },
                    { key: "non-veg", label: "Non-Veg" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setDietFilter(opt.key)}
                    className={`rounded-lg px-3 py-1.5 transition ${
                      dietFilter === opt.key
                        ? "bg-[#23150b] text-white"
                        : "text-[#5c4b41]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <select
                value={spiceFilter}
                onChange={(e) =>
                  setSpiceFilter(e.target.value as "All" | SpiceLevel)
                }
                className="rounded-xl border border-[#e2d1b5] bg-[#fdf9f2] px-3 py-2 text-xs font-bold text-[#23150b]"
              >
                <option value="All">All Spice Levels</option>
                <option value="Mild">Mild</option>
                <option value="Medium">Medium</option>
                <option value="Spicy">Spicy</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as "default" | "low" | "high")
                }
                className="rounded-xl border border-[#e2d1b5] bg-[#fdf9f2] px-3 py-2 text-xs font-bold text-[#23150b]"
              >
                <option value="default">Sort: Featured</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-[#f2e9de] pt-3">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition sm:text-sm ${
                  selectedCategory === category
                    ? "bg-[#c87e1a] text-white shadow-sm"
                    : "border border-[#e2d6c7] bg-[#fdf9f2] text-[#4d3e35] hover:border-[#c87e1a]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Grid */}
        {filteredMenu.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-[#d8c8b6] bg-white/70 p-12 text-center">
            <p className="text-base font-bold text-[#23150b]">
              No dishes matched your filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setDietFilter("all");
                setSpiceFilter("All");
                setSortBy("default");
                setSearchQuery("");
              }}
              className="mt-3 rounded-xl bg-[#c87e1a] px-4 py-2 text-xs font-bold text-white"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMenu.map((item) => (
              <MenuCard key={item.id} item={item} />
            ))}
          </div>
        )}

        {/* Coming Soon Drinks Showcase — only on completely unfiltered menu */}
        {comingSoonDrinks.length > 0 &&
          selectedCategory === "All" &&
          dietFilter === "all" &&
          spiceFilter === "All" &&
          !searchQuery.trim() &&
          filteredMenu.length > 0 && (
            <div className="mt-14 rounded-3xl border border-[#e7d8c0] bg-[#23150b] p-6 text-white sm:p-8">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <span className="inline-block rounded-full bg-[#f2be49] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#23150b]">
                    Coming Soon
                  </span>
                  <h2 className="mt-2 font-serif text-2xl font-bold sm:text-3xl">
                    Drinks &amp; Refreshments Launching Soon
                  </h2>
                  <p className="mt-1 text-xs text-[#d9cbbd] sm:text-sm">
                    Fresh beverages joining the Maa Beta Kitchen menu shortly!
                  </p>
                </div>
                <img
                  src="/images/ice-chocolate.jpg"
                  alt="Ice Chocolate Coming Soon"
                  className="h-20 w-28 rounded-2xl border border-white/15 object-cover"
                />
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {comingSoonDrinks.map((drink) => (
                  <div
                    key={drink.id}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5"
                  >
                    <div>
                      <p className="text-sm font-bold text-white">{drink.name}</p>
                      <p className="text-[11px] text-[#bfa995]">Launching Soon</p>
                    </div>
                    <span className="rounded-lg bg-[#f2be49]/20 px-2.5 py-1 text-xs font-extrabold text-[#f2be49]">
                      Soon
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
      </main>

      <Footer />
      <CartDrawer />
    </div>
  );
}
