import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { SESSION_COOKIE, SESSION_DAYS, sessionValue, verifyLoginLink } from "@/lib/session";
import { localePath, toLocale } from "@/i18n";

/** Opens a session from an emailed sign-in link and sends the visitor to "My reports". */
export async function GET(request: Request): Promise<Response> {
  const q = new URL(request.url).searchParams;
  const customerId = q.get("c") ?? "";
  const target = `${env.appUrl}${localePath(toLocale(q.get("l")), "/account")}`;
  if (!verifyLoginLink(customerId, Number(q.get("e")), q.get("t"))) {
    return NextResponse.redirect(`${target}?expired=1`, 303);
  }
  const expires = Date.now() + SESSION_DAYS * 86_400_000;
  const res = NextResponse.redirect(target, 303);
  res.cookies.set(SESSION_COOKIE, sessionValue(customerId, expires), {
    httpOnly: true, secure: env.appUrl.startsWith("https://"), sameSite: "lax", path: "/", expires: new Date(expires),
  });
  return res;
}
