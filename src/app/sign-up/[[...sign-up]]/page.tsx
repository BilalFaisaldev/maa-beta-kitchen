import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SignUp } from "@clerk/nextjs";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { isClerkConfigured } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign Up | Maa Beta Kitchen",
  description:
    "Create your Maa Beta Kitchen account to track your orders and enjoy faster checkout in Karachi.",
};

export default function SignUpPage() {
  const clerkReady = isClerkConfigured();

  return (
    <div className="min-h-screen flex flex-col bg-[#fdf9f2]">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        {clerkReady ? (
          <SignUp fallbackRedirectUrl="/" signInUrl="/sign-in" />
        ) : (
          <div className="w-full max-w-lg rounded-3xl border border-[#e7d8c0] bg-white p-8 shadow-sm space-y-4 text-center">
            <h1 className="font-serif text-2xl font-bold text-[#23150b]">
              Clerk Keys Required for Sign-Up
            </h1>
            <p className="text-xs text-[#5c4b41]">
              Add <code className="font-bold">NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> and{" "}
              <code className="font-bold">CLERK_SECRET_KEY</code> to <code className="font-bold">.env.local</code> to activate Clerk Sign-Up.
            </p>
            <Link
              href="/"
              className="inline-block rounded-xl bg-[#23150b] px-5 py-2.5 text-xs font-bold text-white"
            >
              Back to Home
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
