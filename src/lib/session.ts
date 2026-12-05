import { cookies } from "next/headers";
import { isUuid, signToken, verifyToken } from "./tokens";

export const SESSION_COOKIE = "ea_session";
export const SESSION_DAYS = 30;
export const LOGIN_LINK_MINUTES = 30;

/** Token inside an emailed sign-in link. */
export function loginLinkToken(customerId: string, expires: number): string {
  return signToken("login", `link:${customerId}:${expires}`);
}
export function verifyLoginLink(customerId: string, expires: number, token: string | null): boolean {
  return isUuid(customerId) && Number.isFinite(expires) && expires > Date.now() && verifyToken("login", `link:${customerId}:${expires}`, token);
}

export function sessionValue(customerId: string, expires: number): string {
  return `${customerId}.${expires}.${signToken("login", `session:${customerId}:${expires}`)}`;
}

/** The signed-in customer id, or null. The cookie is only used for "My reports". */
export async function readSession(): Promise<string | null> {
  const raw = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  const [customerId, exp, sig] = raw.split(".");
  const expires = Number(exp);
  if (!isUuid(customerId) || !(expires > Date.now())) return null;
  return verifyToken("login", `session:${customerId}:${expires}`, sig) ? customerId : null;
}
