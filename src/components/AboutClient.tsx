"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { FaqItem, KitchenSettings, Testimonial } from "@/lib/types";
import Navbar from "./Navbar";
import Footer from "./Footer";
import CartDrawer from "./CartDrawer";
import { useCart } from "./CartContext";
import { CheckCircleIcon, FlameIcon, SparklesIcon } from "./Icons";

interface AboutClientProps {
  testimonials: Testimonial[];
  faqs: FaqItem[];
  initialSettings: Omit<KitchenSettings, "adminPin">;
}

export default function AboutClient({
  testimonials,
  faqs,
  initialSettings,
}: AboutClientProps) {
  const { setSettingsState } = useCart();
  const [openFaqId, setOpenFaqId] = useState<string>(faqs[0]?.id ?? "");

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
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#c87e1a]">
            Our Story &amp; Kitchen Promise
          </p>
          <h1 className="mt-1 font-serif text-3xl font-extrabold text-[#23150b] sm:text-4xl">
            About {initialSettings.kitchenName}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#5c4b41] sm:text-base">
            Clean, authentic Pakistani home-cooked food prepared fresh daily since 2023 in {initialSettings.address}.
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section className="bg-white py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-[#e7d8c0] shadow-lg">
              <img
                src="/images/chicken-karahi.jpg"
                alt="Maa Beta Kitchen fresh homemade chicken karahi"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-serif text-3xl font-bold text-[#23150b]">
              Pure Home Kitchen Taste Since 2023
            </h2>
            <div className="space-y-4 text-sm leading-relaxed text-[#52433a] sm:text-base">
              <p>
                <strong>{initialSettings.kitchenName}</strong> started with one simple promise: bring real, clean, home-cooked Pakistani food to every table at honest everyday prices.
              </p>
              <p>
                From Rs. 100 Simple Biryani and Rs. 160 Chicken Biryani to slow-cooked Achar Gosht, Daal Maash, Daal Channa, Anda Channa, Chicken Karahi, Chicken Nihari, and crispy evening Golgappay — everything is cooked fresh in small batches.
              </p>
            </div>

            <div className="grid gap-4 pt-2 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#e7d8c0] bg-[#fdf9f2] p-4">
                <FlameIcon className="h-5 w-5 text-[#c87e1a]" />
                <p className="mt-2 text-xs font-extrabold text-[#23150b]">
                  Fresh Daily Batches
                </p>
                <p className="mt-1 text-[11px] text-[#6e5d52]">
                  Cooked fresh every morning with zero frozen curries.
                </p>
              </div>
              <div className="rounded-2xl border border-[#e7d8c0] bg-[#fdf9f2] p-4">
                <SparklesIcon className="h-5 w-5 text-[#d99326]" />
                <p className="mt-2 text-xs font-extrabold text-[#23150b]">
                  Homemade Spices
                </p>
                <p className="mt-1 text-[11px] text-[#6e5d52]">
                  Pure roasted masalas with no artificial colors or soda.
                </p>
              </div>
              <div className="rounded-2xl border border-[#e7d8c0] bg-[#fdf9f2] p-4">
                <CheckCircleIcon className="h-5 w-5 text-[#2f5233]" />
                <p className="mt-2 text-xs font-extrabold text-[#23150b]">
                  Hygienic Packing
                </p>
                <p className="mt-1 text-[11px] text-[#6e5d52]">
                  Spill-proof food-grade boxes delivered warm across Karachi.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      {testimonials.length > 0 && (
        <section className="border-y border-[#e7d8c0] bg-[#fdf9f2] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#c87e1a]">
                Customer Reviews
              </p>
              <h2 className="mt-1 font-serif text-3xl font-bold text-[#23150b]">
                What Families &amp; Foodies Say
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="flex flex-col justify-between rounded-3xl border border-[#e7d8c0] bg-white p-6 shadow-xs"
                >
                  <p className="text-sm leading-relaxed text-[#43352d]">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <footer className="mt-5 border-t border-[#f2e9de] pt-4 text-xs font-extrabold uppercase tracking-wider text-[#c87e1a]">
                    — {t.author}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#2f5233]">
              Helpful Answers
            </p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-[#23150b]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-8 space-y-3">
            {faqs.map((faq) => {
              const isExpanded = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="rounded-2xl border border-[#e7d8c0] bg-[#fdf9f2] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isExpanded ? "" : faq.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-[#23150b] sm:text-base"
                  >
                    <span>{faq.question}</span>
                    <span className="text-lg font-extrabold text-[#c87e1a]">
                      {isExpanded ? "−" : "+"}
                    </span>
                  </button>
                  {isExpanded && (
                    <div className="border-t border-[#e7d8c0] bg-white px-5 py-4 text-sm leading-relaxed text-[#5c4b41]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/menu"
              className="inline-flex rounded-xl bg-[#c87e1a] px-6 py-3 text-sm font-bold text-white hover:bg-[#9e5e0d]"
            >
              Order From Today&apos;s Menu →
            </Link>
          </div>
        </div>
      </section>

      <Footer />
      <CartDrawer />
    </div>
  );
}
