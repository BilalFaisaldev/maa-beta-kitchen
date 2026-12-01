import { NextResponse } from "next/server";
import { isClerkConfigured } from "@/lib/admin-auth";
import { getDatabaseMode } from "@/lib/db";

export async function GET() {
  return NextResponse.json({
    ok: true,
    database: getDatabaseMode(),
    clerkAuth: isClerkConfigured() ? "configured" : "awaiting-keys",
  });
}
