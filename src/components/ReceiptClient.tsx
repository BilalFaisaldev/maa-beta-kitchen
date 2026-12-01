"use client";

import React from "react";
import Link from "next/link";
import type { KitchenSettings, Order } from "@/lib/types";

interface ReceiptClientProps {
  order: Order;
  settings: Omit<KitchenSettings, "adminPin">;
}

export default function ReceiptClient({ order, settings }: ReceiptClientProps) {
  const currency = settings.currencySymbol ?? "Rs.";

  return (
    <div className="min-h-screen bg-[#fdf9f2] px-4 py-10 print:bg-white print:p-0">
      <div className="mx-auto max-w-xl space-y-5">
        <div className="flex items-center justify-between print:hidden">
          <Link
            href={`/track?id=${order.id}`}
            className="text-xs font-bold text-[#4d3e35] hover:text-[#c87e1a]"
          >
            ← Back to Order Tracker
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-xl bg-[#23150b] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#c87e1a]"
          >
            Print / Save as PDF
          </button>
        </div>

        <div className="rounded-3xl border border-[#e7d8c0] bg-white p-8 shadow-sm print:border-0 print:shadow-none">
          <div className="border-b border-dashed border-[#e2d1b5] pb-5 text-center">
            <img
              src="/images/logo.jpg"
              alt="Maa Beta Kitchen Logo"
              className="mx-auto mb-2 h-16 w-16 rounded-xl object-contain"
            />
            <h1 className="font-serif text-2xl font-extrabold text-[#23150b]">
              {settings.kitchenName}
            </h1>
            <p className="text-xs text-[#6e5d52]">
              {settings.tagline} • {settings.address}
            </p>
            <p className="mt-1 text-xs font-semibold text-[#5c4b41]">
              Phone: {settings.phone} • {settings.socialHandle}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 border-b border-dashed border-[#e2d1b5] pb-5 text-xs">
            <div>
              <p className="text-[#7c6a5e]">Order Receipt #</p>
              <p className="font-extrabold text-[#23150b] text-base">
                {order.id}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[#7c6a5e]">Status</p>
              <p className="font-extrabold text-[#c87e1a]">{order.status}</p>
            </div>
            <div>
              <p className="text-[#7c6a5e]">Customer</p>
              <p className="font-bold text-[#23150b]">{order.customerName}</p>
              <p className="text-[#5c4b41]">{order.phone}</p>
            </div>
            <div className="text-right">
              <p className="text-[#7c6a5e]">Date &amp; Slot</p>
              <p className="font-bold text-[#23150b]">
                {new Date(order.createdAt).toLocaleDateString()}
              </p>
              <p className="text-[#5c4b41]">{order.deliverySlot}</p>
            </div>
            <div className="col-span-2">
              <p className="text-[#7c6a5e]">
                Address ({order.orderType.toUpperCase()}) • Payment:{" "}
                <strong>{order.paymentMethod ?? "Cash on Delivery"}</strong>
              </p>
              <p className="font-semibold text-[#23150b]">{order.address}</p>
            </div>
          </div>

          <table className="mt-5 w-full text-xs">
            <thead>
              <tr className="border-b border-[#e7d8c0] text-left text-[#7c6a5e]">
                <th className="pb-2">Item</th>
                <th className="pb-2 text-center">Qty</th>
                <th className="pb-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f2e9de]">
              {order.items.map((item, idx) => (
                <tr key={`${item.menuItemId}-${idx}`}>
                  <td className="py-2.5 font-semibold text-[#23150b]">
                    {item.name}
                  </td>
                  <td className="py-2.5 text-center text-[#5c4b41]">
                    {item.quantity}
                  </td>
                  <td className="py-2.5 text-right font-bold text-[#23150b]">
                    {item.price === 0
                      ? "Quote"
                      : `${currency} ${(item.price * item.quantity).toLocaleString()}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-5 space-y-1.5 border-t border-dashed border-[#e2d1b5] pt-4 text-xs">
            <div className="flex justify-between text-[#5c4b41]">
              <span>Subtotal</span>
              <span className="font-bold">
                {currency} {order.subtotal.toLocaleString()}
              </span>
            </div>
            {order.discountAmount && order.discountAmount > 0 && (
              <div className="flex justify-between text-[#2f5233]">
                <span>Promo ({order.promoCode})</span>
                <span className="font-bold">
                  - {currency} {order.discountAmount.toLocaleString()}
                </span>
              </div>
            )}
            <div className="flex justify-between text-[#5c4b41]">
              <span>Delivery Fee</span>
              <span className="font-bold">
                {order.deliveryFee === 0
                  ? "FREE"
                  : `${currency} ${order.deliveryFee.toLocaleString()}`}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#e7d8c0] pt-2.5 text-base font-extrabold text-[#23150b]">
              <span>Grand Total</span>
              <span className="text-[#c87e1a]">
                {order.total === 0
                  ? "Custom Quote"
                  : `${currency} ${order.total.toLocaleString()}`}
              </span>
            </div>
          </div>

          {order.notes && (
            <div className="mt-4 rounded-xl bg-[#fdf9f2] p-3 text-xs text-[#5c4b41] print:border print:border-[#e7d8c0]">
              <strong>Cooking / Order Notes:</strong> {order.notes}
            </div>
          )}

          <p className="mt-6 text-center text-[11px] font-semibold text-[#8c786a]">
            Thank you for ordering fresh homemade food from {settings.kitchenName}!
          </p>
        </div>
      </div>
    </div>
  );
}
