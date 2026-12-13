import React from "react";
import type { Metadata } from "next";
import TrackClient from "@/components/TrackClient";

export const metadata: Metadata = {
  title: "Track Order | Maa Beta Kitchen",
  description:
    "Check live kitchen preparation and Karachi delivery or pickup status using your Order ID.",
};

export default function TrackPage() {
  return <TrackClient />;
}
