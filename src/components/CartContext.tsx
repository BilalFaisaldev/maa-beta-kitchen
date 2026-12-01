"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { KitchenSettings, Order } from "@/lib/types";

export interface CartEntry {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

interface CartContextValue {
  cart: CartEntry[];
  cartCount: number;
  subtotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (item: {
    id: string;
    name: string;
    price: number;
    image: string;
  }) => void;
  updateCartQty: (id: string, delta: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  getQty: (id: string) => number;
  confirmedOrder: Order | null;
  setConfirmedOrder: (order: Order | null) => void;
  settings: Omit<KitchenSettings, "adminPin">;
  setSettingsState: (s: Omit<KitchenSettings, "adminPin">) => void;
  clerkEnabled: boolean;
}

const DEFAULT_SETTINGS: Omit<KitchenSettings, "adminPin"> = {
  kitchenName: "Maa Beta Kitchen",
  tagline: "Authentic Home-Cooked Desi Meals & Street Specials",
  heroTitle: "Ghar Ka Asli Zaika, Rozana Taza Tayyar",
  heroSubtitle:
    "Fresh homemade Biryani, Achar Gosht, Daal Maash, Anda Channa, Chicken Karahi, Chicken Nihari & crispy Golgappay — cooked fresh daily in our home kitchen.",
  phone: "0302-1981863",
  whatsappNumber: "923021981863",
  email: "irumfaisalirum0@gmail.com",
  address: "Karachi, Pakistan",
  mapsUrl: "https://maps.app.goo.gl/MHFZ1xjpQXU8Kigp7",
  socialHandle: "@MAA_BETA_KITCHEN_OFFICIAL",
  currencySymbol: "Rs.",
  deliveryFee: 150,
  freeDeliveryThreshold: 1500,
  jazzcashNumber: "0302-1981863",
  easypaisaNumber: "0302-1981863",
  bankTitle: "Maa Beta Kitchen (Irum Faisal)",
  bankAccountNumber: "PK00MEZN0001234567890123",
  isOpen: true,
  openingHours: "11:00 AM – 11:00 PM (Daily)",
};

const STORAGE_KEY = "mbk_cart_v1";

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({
  children,
  clerkEnabled = false,
}: {
  children: React.ReactNode;
  clerkEnabled?: boolean;
}) {
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [settings, setSettingsState] =
    useState<Omit<KitchenSettings, "adminPin">>(DEFAULT_SETTINGS);

  useEffect(() => {
    let mounted = true;
    Promise.resolve().then(() => {
      if (!mounted) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as CartEntry[];
          if (Array.isArray(parsed)) setCart(parsed);
        }
      } catch {
        // ignore storage errors
      } finally {
        setHydrated(true);
      }
    });

    fetch("/api/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { settings?: Omit<KitchenSettings, "adminPin"> }) => {
        if (mounted && d.settings) setSettingsState(d.settings);
      })
      .catch(() => undefined);

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, hydrated]);

  const addToCart = useCallback(
    (item: { id: string; name: string; price: number; image: string }) => {
      setConfirmedOrder(null);
      setCart((prev) => {
        const existing = prev.find((c) => c.id === item.id);
        if (existing) {
          return prev.map((c) =>
            c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
          );
        }
        return [...prev, { ...item, quantity: 1 }];
      });
    },
    []
  );

  const updateCartQty = useCallback((id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.id === id ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setCart((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const getQty = useCallback(
    (id: string) => cart.find((c) => c.id === id)?.quantity ?? 0,
    [cart]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.price * entry.quantity, 0),
    [cart]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      cartCount,
      subtotal,
      isCartOpen,
      setIsCartOpen,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      getQty,
      confirmedOrder,
      setConfirmedOrder,
      settings,
      setSettingsState,
      clerkEnabled,
    }),
    [
      cart,
      cartCount,
      subtotal,
      isCartOpen,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      getQty,
      confirmedOrder,
      settings,
      clerkEnabled,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}
