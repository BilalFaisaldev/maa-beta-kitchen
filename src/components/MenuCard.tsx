"use client";

import React from "react";
import type { MenuItem } from "@/lib/types";
import { useCart } from "./CartContext";
import { ChefHatIcon, ClockIcon, MinusIcon, PlusIcon } from "./Icons";

interface MenuCardProps {
  item: MenuItem;
}

export default function MenuCard({ item }: MenuCardProps) {
  const { getQty, addToCart, updateCartQty, settings } = useCart();
  const qty = getQty(item.id);
  const disabled = item.isComingSoon || !item.isAvailable || !settings.isOpen;

  const waUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    item.whatsappText || `I want to order ${item.name}`
  )}`;

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border border-[#e7d8c0] bg-white shadow-xs transition hover:shadow-lg ${
        !item.isAvailable && !item.isComingSoon ? "opacity-75" : ""
      }`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#f6ede0]">
        {item.image ? (
          <img
            src={item.image}
            alt={item.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#fdf5e6] via-[#f6ede0] to-[#ebd9bf] px-4 text-center">
            <ChefHatIcon className="h-9 w-9 text-[#c87e1a]" />
            <span className="font-serif text-sm font-bold text-[#23150b]">
              {item.name}
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#756256]">
              Photo Coming Soon
            </span>
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {item.badge && (
            <span className="rounded-full bg-[#23150b]/90 px-2.5 py-1 text-[11px] font-extrabold text-[#f2be49] shadow-xs">
              {item.badge}
            </span>
          )}
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-xs ${
              item.isVeg
                ? "bg-white/95 text-[#2f5233]"
                : "bg-white/95 text-[#9e5e0d]"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                item.isVeg ? "bg-[#2f5233]" : "bg-[#c87e1a]"
              }`}
            />
            {item.isVeg ? "Veg" : "Non-Veg"}
          </span>
        </div>

        {item.isComingSoon ? (
          <div className="absolute inset-0 flex items-center justify-center bg-black/45">
            <span className="rounded-full bg-[#f2be49] px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#23150b]">
              Coming Soon
            </span>
          </div>
        ) : (
          !item.isAvailable && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/45">
              <span className="rounded-full bg-white px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#9e5e0d]">
                Sold Out Today
              </span>
            </div>
          )
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#9a7f6c]">
              {item.category}
            </span>
            <h3 className="mt-0.5 font-serif text-lg font-bold text-[#23150b]">
              {item.name}
            </h3>
          </div>
          <span className="shrink-0 text-lg font-extrabold text-[#c87e1a]">
            {item.isComingSoon
              ? "Coming Soon"
              : item.priceLabel ||
                `${settings.currencySymbol} ${item.price.toLocaleString()}`}
          </span>
        </div>

        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#625147] sm:text-sm">
          {item.description}
        </p>

        <div className="mt-3 flex items-center gap-3 text-[11px] font-semibold text-[#756256]">
          <span className="inline-flex items-center gap-1">
            <ClockIcon className="h-3.5 w-3.5 text-[#d99326]" />
            {item.prepTimeMins} mins
          </span>
          <span>• {item.servingSize}</span>
          <span>• {item.spiceLevel}</span>
        </div>

        <div className="mt-auto pt-4 border-t border-[#f2e9de] space-y-2">
          {item.isComingSoon ? (
            <div className="rounded-xl bg-[#fdf9f2] py-2.5 text-center text-xs font-extrabold uppercase tracking-wider text-[#8c786a]">
              Launching Soon • Price TBA
            </div>
          ) : (
            <>
              {qty === 0 ? (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() =>
                    addToCart({
                      id: item.id,
                      name: item.name,
                      price: item.price,
                      image: item.image,
                    })
                  }
                  className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-[#23150b] px-3 py-2.5 text-xs font-bold text-white transition hover:bg-[#c87e1a] disabled:cursor-not-allowed disabled:bg-[#cfc3b6]"
                >
                  <PlusIcon className="h-3.5 w-3.5" />
                  {!item.isAvailable
                    ? "Unavailable"
                    : !settings.isOpen
                    ? "Kitchen Closed"
                    : "Add to Cart"}
                </button>
              ) : (
                <div className="flex w-full items-center justify-between rounded-xl border border-[#c87e1a] bg-[#fbf0d9] px-2 py-1">
                  <button
                    type="button"
                    onClick={() => updateCartQty(item.id, -1)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#c87e1a] shadow-xs hover:bg-[#c87e1a] hover:text-white"
                  >
                    <MinusIcon className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-xs font-extrabold text-[#23150b]">
                    {qty} in Cart
                  </span>
                  <button
                    type="button"
                    onClick={() => updateCartQty(item.id, 1)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#c87e1a] text-white shadow-xs hover:bg-[#9e5e0d]"
                  >
                    <PlusIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="block w-full rounded-xl border border-[#cce0cd] bg-[#f4faf4] py-2 text-center text-xs font-bold text-[#2f5233] transition hover:bg-[#2f5233] hover:text-white"
              >
                Order Now on WhatsApp
              </a>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
