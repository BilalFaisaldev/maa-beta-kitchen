import crypto from "crypto";
import { cookies } from "next/headers";
import { auth, currentUser } from "@clerk/nextjs/server";
import { readDb } from "./db";

const SESSION_COOKIE = "hk_admin_session";
const TOKEN_SALT = "ghar-ka-zaika-admin-v1";
const DEFAULT_ADMIN_API_KEY = "mbk-admin-secret-2026";

export function isClerkConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
      process.env.CLERK_SECRET_KEY
  );
}

export function isValidAdminApiKey(req?: Request): boolean {
  if (!req) return false;
  const provided = req.headers.get("x-admin-api-key")?.trim();
  const expected = (process.env.ADMIN_API_KEY || DEFAULT_ADMIN_API_KEY).trim();
  if (!provided || !expected || provided.length !== expected.length) {
    return false;
  }
  try {
    return crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(expected));
  } catch {
    return false;
  }
}

export function signAdminToken(pin: string): string {
  return crypto
    .createHmac("sha256", `${TOKEN_SALT}:${pin}`)
    .update("admin-authenticated")
    .digest("hex");
}

export async function isClerkAdmin(): Promise<boolean> {
  if (!isClerkConfigured()) return false;
  try {
    const { userId } = await auth();
    if (!userId) return false;

    const user = await currentUser();
    if (!user) return false;

    if (user.publicMetadata?.role === "admin") {
      return true;
    }

    const adminEmailsRaw = process.env.ADMIN_EMAILS ?? "";
    const allowedEmails = adminEmailsRaw
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    if (allowedEmails.length === 0) return false;

    const userEmails = user.emailAddresses.map((e) =>
      e.emailAddress.toLowerCase()
    );
    return userEmails.some((email) => allowedEmails.includes(email));
  } catch {
    return false;
  }
}

export async function getAdminAuthStatus(req?: Request): Promise<{
  authenticated: boolean;
  mode: "clerk" | "pin" | "api-key" | "none";
}> {
  if (isValidAdminApiKey(req)) {
    return { authenticated: true, mode: "api-key" };
  }

  if (await isClerkAdmin()) {
    return { authenticated: true, mode: "clerk" };
  }

  const db = await readDb();
  const expectedToken = signAdminToken(db.settings.adminPin);
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    try {
      if (
        crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expectedToken))
      ) {
        return { authenticated: true, mode: "pin" };
      }
    } catch {
      // ignore mismatch
    }
  }

  return { authenticated: false, mode: "none" };
}

export async function isAdminRequest(req?: Request): Promise<boolean> {
  if (isValidAdminApiKey(req)) {
    return true;
  }

  if (await isClerkAdmin()) {
    return true;
  }

  const db = await readDb();
  const expectedToken = signAdminToken(db.settings.adminPin);

  if (req) {
    const headerPin = req.headers.get("x-admin-pin");
    if (headerPin && headerPin === db.settings.adminPin) {
      return true;
    }
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return false;

  try {
    return crypto.timingSafeEqual(
      Buffer.from(token),
      Buffer.from(expectedToken)
    );
  } catch {
    return false;
  }
}

export { SESSION_COOKIE };
