"use client";

import React from "react";
import Link from "next/link";
import { useCart } from "./CartContext";

export default function Footer() {
  const { settings } = useCart();

  return (
    <footer className="mt-auto border-t border-[#e7d8c0] bg-[#fdf9f2] py-12">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#e7d8c0] bg-white p-6 sm:p-8">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#c87e1a]">
            About the Developer
          </p>
          <p className="mt-2 max-w-4xl text-sm leading-relaxed text-[#43352d]">
            Hi! I&apos;m <strong>Bilal</strong>, a 16-year-old full stack web developer and student from Pakistan. I designed and developed this website for my family&apos;s home-based kitchen — <strong>maabetakitchen</strong>. I&apos;m passionate about creating beautiful and functional websites and continuously learning new coding skills. If you&apos;d like to connect or work together, feel free to reach out!
          </p>
        </div>

        <div className="grid gap-8 border-t border-[#e7d8c0] pt-8 md:grid-cols-3">
          <div className="flex items-start gap-3.5">
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#e7d8c0] bg-white p-0.5 shadow-xs">
              <img
                src="/images/logo.jpg"
                alt="Maa Beta Kitchen Logo"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <p className="font-serif text-xl font-bold text-[#23150b]">
                {settings.kitchenName}
              </p>
              <p className="mt-0.5 text-xs font-bold text-[#c87e1a]">
                {settings.socialHandle}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#6e5d52]">
                {settings.tagline}. Fresh home-cooked Biryani, Achar Gosht, Daal, Karahi, Nihari &amp; Golgappay in {settings.address}.
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#23150b]">
              Quick Pages
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-bold text-[#4d3e35]">
              <Link href="/" className="hover:text-[#c87e1a]">
                Home
              </Link>
              <Link href="/menu" className="hover:text-[#c87e1a]">
                Full Menu
              </Link>
              <Link href="/combos" className="hover:text-[#c87e1a]">
                Combos &amp; Tiffin
              </Link>
              <Link href="/about" className="hover:text-[#c87e1a]">
                About &amp; FAQ
              </Link>
              <Link href="/contact" className="hover:text-[#c87e1a]">
                Contact Us
              </Link>
              <Link href="/track" className="hover:text-[#c87e1a]">
                Track Order
              </Link>
              <Link href="/my-orders" className="hover:text-[#c87e1a]">
                My Orders
              </Link>
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-[#5c4b41]">
            <p className="font-extrabold uppercase tracking-wider text-[#23150b]">
              Contact &amp; Hours
            </p>
            <p>Call / WhatsApp: {settings.phone}</p>
            <p>Email: {settings.email}</p>
            <p>Hours: {settings.openingHours}</p>
            <p>Location: {settings.address}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
