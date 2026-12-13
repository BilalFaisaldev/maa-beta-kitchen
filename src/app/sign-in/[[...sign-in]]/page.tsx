import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SignIn } from "@clerk/nextjs";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { isClerkConfigured } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign In | Maa Beta Kitchen",
  description:
    "Sign in to your Maa Beta Kitchen customer account to view past orders and save delivery details.",
};

export default function SignInPage() {
  const clerkReady = isClerkConfigured();

  return (
    <div className="min-h-screen flex flex-col bg-[#fdf9f2]">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        {clerkReady ? (
          <div className="space-y-4 text-center">
            <SignIn
              fallbackRedirectUrl="/"
              signUpUrl="/sign-up"
            />
          </div>
        ) : (
          <div className="w-full max-w-lg rounded-3xl border border-[#e7d8c0] bg-white p-8 shadow-sm space-y-4">
            <img
              src="/images/logo.jpg"
              alt="Maa Beta Kitchen Logo"
              className="mx-auto h-16 w-16 rounded-2xl object-contain"
            />
            <h1 className="text-center font-serif text-2xl font-bold text-[#23150b]">
              Connect Your Clerk API Keys
            </h1>
            <p className="text-center text-xs leading-relaxed text-[#5c4b41]">
              Clerk Sign-In is wired into this app! Add your{" "}
              <code className="rounded bg-[#fdf9f2] px-1.5 py-0.5 font-bold">
                NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
              </code>{" "}
              and{" "}
              <code className="rounded bg-[#fdf9f2] px-1.5 py-0.5 font-bold">
                CLERK_SECRET_KEY
              </code>{" "}
              in <code className="font-bold">.env.local</code> (copy from{" "}
              <code className="font-bold">.env.example</code>) and restart the server.
            </p>
            <div className="rounded-2xl bg-[#fdf9f2] border border-[#e7d8c0] p-4 text-xs font-mono text-[#23150b]">
              NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
              <br />
              CLERK_SECRET_KEY=sk_test_...
              <br />
              NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
              <br />
              NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
              <br />
              ADMIN_EMAILS=irumfaisalirum0@gmail.com
            </div>
            <div className="flex justify-center gap-3 pt-2">
              <Link
                href="/"
                className="rounded-xl bg-[#23150b] px-5 py-2.5 text-xs font-bold text-white"
              >
                Back to Storefront
              </Link>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
