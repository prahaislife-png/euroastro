import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { SESSION_COOKIE } from "@/lib/session";
import { localePath, toLocale } from "@/i18n";

export async function POST(request: Request): Promise<Response> {
  const locale = toLocale(new URL(request.url).searchParams.get("l"));
  const res = NextResponse.redirect(`${env.appUrl}${localePath(locale, "/account")}`, 303);
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
