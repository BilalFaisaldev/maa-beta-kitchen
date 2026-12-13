import { NextResponse } from "next/server";
import {
  getAdminAuthStatus,
  isClerkConfigured,
  SESSION_COOKIE,
  signAdminToken,
} from "@/lib/admin-auth";
import { getDatabaseMode, readDb, verifyAdminPin } from "@/lib/db";

export async function GET(req: Request) {
  const status = await getAdminAuthStatus(req);
  if (!status.authenticated) {
    return NextResponse.json({ authenticated: false });
  }
  return NextResponse.json({
    authenticated: true,
    mode: status.mode,
    clerkEnabled: isClerkConfigured(),
    dbMode: getDatabaseMode(),
  });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { pin?: string };
    const pin = String(body.pin ?? "").trim();

    if (!pin || !(await verifyAdminPin(pin))) {
      return NextResponse.json(
        { error: "Invalid admin PIN. Please try again." },
        { status: 401 }
      );
    }

    const db = await readDb();
    const token = signAdminToken(db.settings.adminPin);
    if (!token) {
      return NextResponse.json(
        { error: "Admin PIN is not configured on the server." },
        { status: 500 }
      );
    }

    const res = NextResponse.json({ authenticated: true, mode: "pin" });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
