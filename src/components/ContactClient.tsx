"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { KitchenSettings, Order } from "@/lib/types";
import Navbar from "./Navbar";
import Footer from "./Footer";
import CartDrawer from "./CartDrawer";
import { useCart } from "./CartContext";
import ClerkAuthGate from "./ClerkAuthGate";
import {
  CheckCircleIcon,
  MapPinIcon,
  PhoneIcon,
  SparklesIcon,
} from "./Icons";

interface ContactClientProps {
  initialSettings: Omit<KitchenSettings, "adminPin">;
}

export default function ContactClient({ initialSettings }: ContactClientProps) {
  const { setSettingsState, clerkEnabled } = useCart();

  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactAddress, setContactAddress] = useState("");
  const [contactDate, setContactDate] = useState("");
  const [contactGuests, setContactGuests] = useState("15");
  const [contactNotes, setContactNotes] = useState("");
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactConfirmed, setContactConfirmed] = useState<Order | null>(null);
  const [contactError, setContactError] = useState("");

  useEffect(() => {
    setSettingsState(initialSettings);
  }, [initialSettings, setSettingsState]);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError("");
    setContactSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: contactName,
          phone: contactPhone,
          address: contactAddress || initialSettings.address,
          orderType: "catering",
          paymentMethod: "Cash on Delivery",
          deliverySlot: "Bulk / Dawat Slot",
          guestCount: Number(contactGuests) || 15,
          eventDate: contactDate,
          notes: contactNotes,
          items: [],
        }),
      });
      const data = (await res.json()) as { order?: Order; error?: string };
      if (!res.ok || !data.order) {
        setContactError(data.error ?? "Failed to send message.");
        return;
      }
      setContactConfirmed(data.order);
      setContactName("");
      setContactPhone("");
      setContactAddress("");
      setContactDate("");
      setContactNotes("");
    } catch {
      setContactError("Network error. Please try again.");
    } finally {
      setContactSubmitting(false);
    }
  };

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
            Get In Touch • {initialSettings.socialHandle}
          </p>
          <h1 className="mt-1 font-serif text-3xl font-extrabold text-[#23150b] sm:text-4xl">
            Contact &amp; Bulk Order Inquiries
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#5c4b41] sm:text-base">
            Reach out directly via phone, WhatsApp, or email — or submit a bulk lunch / family dawat inquiry below.
          </p>
        </div>
      </section>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <a
              href={`tel:${initialSettings.phone.replace(/[^\d+]/g, "")}`}
              className="flex items-center gap-4 rounded-2xl border border-[#e7d8c0] bg-white p-5 shadow-xs transition hover:border-[#c87e1a]"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#fdf5e6] text-[#c87e1a]">
                <PhoneIcon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#7c6a5e]">
                  Call Us
                </p>
                <p className="text-base font-extrabold text-[#23150b]">
                  {initialSettings.phone}
                </p>
              </div>
            </a>

            <a
              href={`https://wa.me/${initialSettings.whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-4 rounded-2xl border border-[#e7d8c0] bg-white p-5 shadow-xs transition hover:border-[#2f5233]"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e7f3e8] text-[#2f5233]">
                <SparklesIcon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#7c6a5e]">
                  WhatsApp Direct
                </p>
                <p className="text-base font-extrabold text-[#23150b]">
                  Message Us on WhatsApp
                </p>
              </div>
            </a>

            <a
              href={`mailto:${initialSettings.email}`}
              className="flex items-center gap-4 rounded-2xl border border-[#e7d8c0] bg-white p-5 shadow-xs transition hover:border-[#c87e1a]"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#fdf6e7] text-[#d99326]">
                <CheckCircleIcon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#7c6a5e]">
                  Email
                </p>
                <p className="text-sm font-extrabold text-[#23150b] break-all">
                  {initialSettings.email}
                </p>
              </div>
            </a>

            <div className="flex items-center gap-4 rounded-2xl border border-[#e7d8c0] bg-white p-5 shadow-xs">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f6ede0] text-[#23150b]">
                <MapPinIcon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#7c6a5e]">
                  Service City &amp; Pickup
                </p>
                <p className="text-sm font-extrabold text-[#23150b]">
                  {initialSettings.address}
                </p>
                <p className="mt-0.5 text-xs text-[#6e5d52]">
                  Delivery area &amp; Kitchen Pickup directions are confirmed on WhatsApp.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#e7d8c0] bg-[#23150b] p-5 text-white">
              <p className="text-xs font-bold uppercase tracking-wider text-[#f2be49]">
                Kitchen Hours &amp; Social
              </p>
              <p className="mt-1.5 text-sm font-bold">
                {initialSettings.openingHours}
              </p>
              <p className="mt-1 text-xs text-[#d9cbbd]">
                Instagram / Official: {initialSettings.socialHandle}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#e7d8c0] bg-white p-6 shadow-sm sm:p-8">
              {contactConfirmed ? (
                <div className="space-y-4 py-8 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#e7f3e8] text-[#2f5233]">
                    <CheckCircleIcon className="h-8 w-8" />
                  </div>
                  <h2 className="font-serif text-2xl font-bold text-[#23150b]">
                    Message &amp; Inquiry Received!
                  </h2>
                  <p className="text-sm text-[#5c4b41]">
                    Reference ID:{" "}
                    <span className="font-extrabold text-[#c87e1a]">
                      {contactConfirmed.id}
                    </span>
                    . We&apos;ve logged your request in our kitchen queue and will contact you shortly!
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <Link
                      href={`/track?id=${contactConfirmed.id}`}
                      className="rounded-xl bg-[#23150b] px-5 py-2.5 text-sm font-bold text-white"
                    >
                      Track Request
                    </Link>
                    <button
                      type="button"
                      onClick={() => setContactConfirmed(null)}
                      className="rounded-xl border border-[#e2d1b5] px-5 py-2.5 text-sm font-bold text-[#4d3e35]"
                    >
                      Send Another Message
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <h2 className="font-serif text-2xl font-bold text-[#23150b]">
                    Send a Message / Bulk Order Request
                  </h2>

                  {contactError && (
                    <div className="rounded-xl bg-[#fbe9e7] px-4 py-2.5 text-xs font-semibold text-[#9e5e0d]">
                      {contactError}
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-bold uppercase tracking-wider text-[#6e5d52]"
                      >
                        Your Name *
                      </label>
                      <input
                        id="contact-name"
                        required
                        type="text"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Enter your full name"
                        className="mt-1.5 w-full rounded-xl border border-[#e2d1b5] px-3.5 py-2.5 text-sm focus:border-[#c87e1a] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-xs font-bold uppercase tracking-wider text-[#6e5d52]"
                      >
                        Phone / WhatsApp *
                      </label>
                      <input
                        id="contact-phone"
                        required
                        type="tel"
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        placeholder="0302-1981863"
                        className="mt-1.5 w-full rounded-xl border border-[#e2d1b5] px-3.5 py-2.5 text-sm focus:border-[#c87e1a] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-date"
                        className="block text-xs font-bold uppercase tracking-wider text-[#6e5d52]"
                      >
                        Event / Delivery Date
                      </label>
                      <input
                        id="contact-date"
                        type="date"
                        value={contactDate}
                        onChange={(e) => setContactDate(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[#e2d1b5] px-3.5 py-2.5 text-sm focus:border-[#c87e1a] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-guests"
                        className="block text-xs font-bold uppercase tracking-wider text-[#6e5d52]"
                      >
                        Estimated People / Plates
                      </label>
                      <input
                        id="contact-guests"
                        type="number"
                        min={1}
                        value={contactGuests}
                        onChange={(e) => setContactGuests(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-[#e2d1b5] px-3.5 py-2.5 text-sm focus:border-[#c87e1a] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-address"
                      className="block text-xs font-bold uppercase tracking-wider text-[#6e5d52]"
                    >
                      Karachi Area / Delivery Address
                    </label>
                    <input
                      id="contact-address"
                      type="text"
                      value={contactAddress}
                      onChange={(e) => setContactAddress(e.target.value)}
                      placeholder="Karachi area / delivery address"
                      className="mt-1.5 w-full rounded-xl border border-[#e2d1b5] px-3.5 py-2.5 text-sm focus:border-[#c87e1a] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-notes"
                      className="block text-xs font-bold uppercase tracking-wider text-[#6e5d52]"
                    >
                      Menu Selection / Message *
                    </label>
                    <textarea
                      id="contact-notes"
                      required
                      rows={4}
                      value={contactNotes}
                      onChange={(e) => setContactNotes(e.target.value)}
                      placeholder="e.g. 10 Chicken Biryani, 3 Chicken Karahi (Half), 5 Golgappay plates..."
                      className="mt-1.5 w-full rounded-xl border border-[#e2d1b5] px-3.5 py-2.5 text-sm focus:border-[#c87e1a] focus:outline-none"
                    />
                  </div>

                  {clerkEnabled ? (
                    <ClerkAuthGate
                      signedIn={
                        <button
                          type="submit"
                          disabled={contactSubmitting}
                          className="w-full rounded-xl bg-[#c87e1a] py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#9e5e0d] disabled:opacity-60"
                        >
                          {contactSubmitting ? "Sending Message..." : "Send Message"}
                        </button>
                      }
                      signedOut={
                        <div className="rounded-2xl border border-[#c87e1a]/40 bg-[#fdf5e6] p-4 space-y-2.5">
                          <p className="text-xs font-extrabold text-[#23150b]">
                            Sign In or Sign Up Required to Submit Bulk Order Requests
                          </p>
                          <p className="text-xs text-[#5c4b41]">
                            To prevent spam and save your inquiry to your account, please sign in or create an account first.
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <Link
                              href="/sign-in"
                              className="inline-flex min-h-[40px] items-center rounded-xl bg-[#23150b] px-4 py-2 text-xs font-bold text-[#f2be49] hover:bg-[#3a2413]"
                            >
                              Sign In to Submit
                            </Link>
                            <Link
                              href="/sign-up"
                              className="inline-flex min-h-[40px] items-center rounded-xl border border-[#c87e1a] bg-white px-4 py-2 text-xs font-bold text-[#9e5e0d] hover:bg-[#fdf9f2]"
                            >
                              Create Account
                            </Link>
                          </div>
                        </div>
                      }
                    />
                  ) : (
                    <button
                      type="submit"
                      disabled={contactSubmitting}
                      className="w-full rounded-xl bg-[#c87e1a] py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#9e5e0d] disabled:opacity-60"
                    >
                      {contactSubmitting ? "Sending Message..." : "Send Message"}
                    </button>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Delivery Coverage & Kitchen Pickup Info */}
        <div className="mt-12 rounded-3xl border border-[#e7d8c0] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-serif text-xl font-bold text-[#23150b]">
                Delivery Across Karachi &amp; Kitchen Pickup
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#6e5d52] sm:text-sm">
                Serving fresh home-cooked food in {initialSettings.address}. Kitchen Pickup is available — exact delivery coverage and pickup directions are confirmed directly on WhatsApp ({initialSettings.phone}).
              </p>
            </div>
            <a
              href={`https://wa.me/${initialSettings.whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 rounded-xl bg-[#2f5233] px-5 py-3 text-center text-xs font-bold text-white hover:bg-[#233f26]"
            >
              Confirm Area on WhatsApp →
            </a>
          </div>
        </div>
      </main>

      <Footer />
      <CartDrawer />
    </div>
  );
}
