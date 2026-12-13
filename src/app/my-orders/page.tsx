import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { auth, currentUser } from "@clerk/nextjs/server";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import { isClerkConfigured } from "@/lib/admin-auth";
import { getOrdersByUser, getPublicSettings } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Orders | Maa Beta Kitchen",
  description:
    "View your Maa Beta Kitchen order history, receipts, and live kitchen status.",
};

export default async function MyOrdersPage() {
  const clerkReady = isClerkConfigured();
  const settings = await getPublicSettings();

  if (!clerkReady) {
    return (
      <div className="min-h-screen flex flex-col bg-[#fdf9f2]">
        <Navbar
          kitchenName={settings.kitchenName}
          tagline={settings.tagline}
          isOpen={settings.isOpen}
        />
        <main className="mx-auto flex w-full max-w-2xl flex-1 items-center justify-center px-4 py-12">
          <div className="rounded-3xl border border-[#e7d8c0] bg-white p-8 text-center shadow-sm space-y-4">
            <h1 className="font-serif text-2xl font-bold text-[#23150b]">
              Customer Order History (Clerk Auth)
            </h1>
            <p className="text-xs leading-relaxed text-[#5c4b41]">
              Once you add your Clerk keys in <code className="font-bold">.env.local</code>, signed-in customers will automatically see all their past &amp; live orders here. Meanwhile, you can track any order by ID!
            </p>
            <div className="flex justify-center gap-3">
              <Link
                href="/track"
                className="rounded-xl bg-[#c87e1a] px-5 py-2.5 text-xs font-bold text-white"
              >
                Track Order by ID
              </Link>
              <Link
                href="/sign-in"
                className="rounded-xl border border-[#e2d1b5] px-5 py-2.5 text-xs font-bold text-[#23150b]"
              >
                View Clerk Setup
              </Link>
            </div>
          </div>
        </main>
        <Footer />
        <CartDrawer />
      </div>
    );
  }

  const { userId } = await auth();
  const user = userId ? await currentUser() : null;
  const primaryEmail = user?.emailAddresses?.[0]?.emailAddress;
  const orders = userId ? await getOrdersByUser(userId, primaryEmail) : [];

  return (
    <div className="min-h-screen flex flex-col bg-[#fdf9f2]">
      <Navbar
        kitchenName={settings.kitchenName}
        tagline={settings.tagline}
        isOpen={settings.isOpen}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e7d8c0] pb-6">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#c87e1a]">
              Customer Account
            </p>
            <h1 className="mt-1 font-serif text-3xl font-bold text-[#23150b]">
              My Orders {user?.firstName ? `— ${user.firstName}` : ""}
            </h1>
          </div>
          <Link
            href="/menu"
            className="rounded-xl bg-[#c87e1a] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#9e5e0d]"
          >
            Order More Food
          </Link>
        </div>

        {!userId ? (
          <div className="mt-10 rounded-3xl border border-[#e7d8c0] bg-white p-10 text-center">
            <p className="text-sm font-bold text-[#23150b]">
              Please sign in to view your order history.
            </p>
            <Link
              href="/sign-in"
              className="mt-4 inline-block rounded-xl bg-[#23150b] px-5 py-2.5 text-xs font-bold text-white"
            >
              Sign In
            </Link>
          </div>
        ) : orders.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-[#d8c8b6] bg-white p-12 text-center space-y-3">
            <p className="font-serif text-xl font-bold text-[#23150b]">
              No orders linked to your account yet
            </p>
            <p className="text-xs text-[#6e5d52]">
              Any new order you place while signed in will appear here automatically.
            </p>
            <Link
              href="/menu"
              className="inline-block rounded-xl bg-[#c87e1a] px-5 py-2.5 text-xs font-bold text-white"
            >
              Browse Restaurant Menu
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-2xl border border-[#e7d8c0] bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f2e9de] pb-3">
                  <div>
                    <span className="font-serif text-lg font-extrabold text-[#23150b]">
                      {order.id}
                    </span>
                    <span className="ml-2 text-xs text-[#6e5d52]">
                      {new Date(order.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <span className="rounded-full bg-[#fdf5e6] px-3 py-1 text-xs font-extrabold text-[#c87e1a]">
                    {order.status}
                  </span>
                </div>

                <ul className="mt-3 space-y-1 text-xs text-[#43352d]">
                  {order.items.map((item, idx) => (
                    <li key={`${item.menuItemId}-${idx}`}>
                      <strong>{item.quantity}x</strong> {item.name}
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#f2e9de] pt-3">
                  <span className="text-sm font-extrabold text-[#c87e1a]">
                    Total: {settings.currencySymbol}{" "}
                    {order.total.toLocaleString()}
                  </span>
                  <div className="flex gap-2">
                    <Link
                      href={`/track?id=${order.id}`}
                      className="rounded-xl bg-[#23150b] px-3.5 py-1.5 text-xs font-bold text-white"
                    >
                      Track Live
                    </Link>
                    <Link
                      href={`/receipt/${order.id}`}
                      target="_blank"
                      className="rounded-xl border border-[#e2d1b5] px-3.5 py-1.5 text-xs font-bold text-[#23150b]"
                    >
                      Receipt
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
      <CartDrawer />
    </div>
  );
}
