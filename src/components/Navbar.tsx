"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBagIcon, XIcon } from "./Icons";
import { useCart } from "./CartContext";
import ClerkNavControls from "./ClerkNavControls";

interface NavbarProps {
  kitchenName?: string;
  tagline?: string;
  isOpen?: boolean;
  hideCart?: boolean;
}

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/combos", label: "Combos & Tiffin" },
  { href: "/about", label: "About & FAQ" },
  { href: "/contact", label: "Contact" },
  { href: "/track", label: "Track Order" },
];

export default function Navbar({
  kitchenName,
  tagline,
  isOpen,
  hideCart = false,
}: NavbarProps) {
  const pathname = usePathname();
  const { cartCount, subtotal, setIsCartOpen, settings, clerkEnabled } =
    useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const brandName = kitchenName ?? settings.kitchenName;
  const brandTagline = tagline ?? settings.tagline;
  const openStatus = isOpen ?? settings.isOpen;

  return (
    <header className="sticky top-0 z-40 border-b border-[#e7d8c0] bg-[#fdf9f2]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-[#e7d8c0] bg-white p-0.5 shadow-sm transition-transform group-hover:scale-105 sm:h-12 sm:w-12">
            <img
              src="/images/logo.jpg"
              alt="Maa Beta Kitchen Logo"
              width={48}
              height={48}
              loading="eager"
              decoding="sync"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate font-serif text-base font-extrabold tracking-tight text-[#23150b] sm:text-xl">
                {brandName}
              </span>
              <span
                className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  openStatus
                    ? "bg-[#e7f3e8] text-[#2f5233]"
                    : "bg-[#fbe9e7] text-[#9e5e0d]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    openStatus ? "bg-[#2f5233]" : "bg-[#c87e1a]"
                  }`}
                />
                {openStatus ? "Open Today" : "Closed"}
              </span>
            </div>
            <p className="text-[11px] font-medium text-[#6e5d52] line-clamp-1">
              {brandTagline}
            </p>
          </div>
        </Link>

        {/* Desktop Multi-Tab Navigation */}
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-2.5 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-[#23150b] text-[#f2be49]"
                    : "text-[#4d3e35] hover:bg-[#f6ede0] hover:text-[#9e5e0d]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {clerkEnabled ? (
            <ClerkNavControls />
          ) : (
            <Link
              href="/sign-in"
              className="hidden min-h-[40px] items-center sm:inline-flex rounded-xl border border-[#d8c8b6] bg-white px-3 py-2 text-xs font-bold text-[#23150b] transition hover:border-[#c87e1a] hover:text-[#9e5e0d]"
            >
              Sign In
            </Link>
          )}

          {!hideCart && (
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#23150b] px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#3a2413] sm:gap-2 sm:px-3.5 sm:text-sm"
            >
              <ShoppingBagIcon className="h-4 w-4 shrink-0 text-[#f2be49]" />
              <span className="hidden sm:inline">Cart</span>
              {cartCount > 0 && (
                <span className="whitespace-nowrap rounded-full bg-[#c87e1a] px-2 py-0.5 text-[11px] font-bold text-white sm:text-xs">
                  {cartCount} • {settings.currencySymbol}{" "}
                  {subtotal.toLocaleString()}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="min-h-[42px] rounded-xl border border-[#d8c8b6] bg-white px-3 py-2 text-xs font-bold text-[#23150b] lg:hidden"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <XIcon className="h-4 w-4" /> : "Menu ☰"}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#e7d8c0] bg-white px-4 py-3 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-xl px-3 py-2.5 text-xs font-bold ${
                    active
                      ? "bg-[#23150b] text-[#f2be49]"
                      : "bg-[#fdf9f2] text-[#4d3e35]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/my-orders"
              onClick={() => setMobileMenuOpen(false)}
              className="col-span-2 flex min-h-[44px] items-center justify-center rounded-xl bg-[#fdf9f2] px-3 py-2.5 text-center text-xs font-bold text-[#4d3e35]"
            >
              My Orders
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
