import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "bth_admin_session";
export const ADMIN_COOKIE_MAX_AGE = 60 * 60 * 12;

function adminEmail() {
  return (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
}

function adminPassword() {
  return process.env.ADMIN_PASSWORD || "";
}

function sessionSecret() {
  return process.env.ADMIN_SESSION_SECRET || adminPassword();
}

function sign(value: string) {
  return createHmac("sha256", sessionSecret()).update(value).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const left = createHash("sha256").update(a).digest();
  const right = createHash("sha256").update(b).digest();
  return timingSafeEqual(left, right);
}

export function isAdminConfigured() {
  return Boolean(adminEmail() && adminPassword());
}

export function verifyAdminCredentials(email: string, password: string) {
  if (!isAdminConfigured()) return false;
  return (
    safeEqual(email.trim().toLowerCase(), adminEmail()) && safeEqual(password, adminPassword())
  );
}

export function createAdminSessionToken() {
  const expiresAt = String(Date.now() + ADMIN_COOKIE_MAX_AGE * 1000);
  return `${expiresAt}.${sign(`admin:${expiresAt}`)}`;
}

export function verifyAdminSessionToken(token: string | undefined) {
  if (!token || !isAdminConfigured()) return false;
  const [expiresAt, signature] = token.split(".");
  if (!expiresAt || !signature) return false;
  const expires = Number(expiresAt);
  if (!Number.isFinite(expires) || expires < Date.now()) return false;
  return safeEqual(signature, sign(`admin:${expiresAt}`));
}

export function isAdminAuthenticated() {
  const token = cookies().get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export function isAdminRequest(req: NextRequest) {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}
