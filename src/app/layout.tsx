import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import { CartProvider } from "@/components/CartContext";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Maa Beta Kitchen | Home-Cooked Biryani, Karahi, Nihari & Golgappay",
  description:
    "Order fresh homemade Simple Biryani, Chicken Biryani, Achar Gosht, Daal Maash, Daal Channa, Anda Channa, Chicken Karahi, Chicken Nihari & Golgappay in Karachi.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const clerkEnabled = Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
      process.env.CLERK_SECRET_KEY
  );

  const inner = <CartProvider clerkEnabled={clerkEnabled}>{children}</CartProvider>;

  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#fdf9f2] text-[#23150b]">
        {clerkEnabled ? <ClerkProvider>{inner}</ClerkProvider> : inner}
      </body>
    </html>
  );
}
