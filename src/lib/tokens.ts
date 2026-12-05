import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "./env";

/** Purposes keep a token minted for one kind of link from working on another. */
export type TokenPurpose = "order" | "erase" | "login";

export function signToken(purpose: TokenPurpose, subject: string): string {
  return createHmac("sha256", env.appSecret).update(`${purpose}:${subject}`).digest("base64url");
}

export function verifyToken(purpose: TokenPurpose, subject: string, token: string | null | undefined): boolean {
  if (!token) return false;
  const expected = Buffer.from(signToken(purpose, subject));
  const given = Buffer.from(token);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function isUuid(s: unknown): s is string {
  return typeof s === "string" && UUID.test(s);
}
