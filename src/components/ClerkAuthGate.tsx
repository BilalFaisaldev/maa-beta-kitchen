"use client";

import React from "react";
import { Show } from "@clerk/nextjs";

interface ClerkAuthGateProps {
  signedIn: React.ReactNode;
  signedOut: React.ReactNode;
}

export default function ClerkAuthGate({
  signedIn,
  signedOut,
}: ClerkAuthGateProps) {
  return (
    <>
      <Show when="signed-in">{signedIn}</Show>
      <Show when="signed-out">{signedOut}</Show>
    </>
  );
}
