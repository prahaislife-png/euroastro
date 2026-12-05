import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, locales } from "@/i18n/config";

// Language routing. The default language is served without a prefix (/2027);
// other languages live under their code (/de/2027). Pages are implemented once
// under app/[lang].
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1];
  if ((locales as readonly string[]).includes(first)) {
    if (first === defaultLocale) {
      const url = request.nextUrl.clone();
      url.pathname = pathname.slice(first.length + 1) || "/";
      return NextResponse.redirect(url, 308);
    }
    return NextResponse.next();
  }
  const url = request.nextUrl.clone();
  url.pathname = `/${defaultLocale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Everything except API routes, Next internals and files with an extension.
  matcher: ["/((?!api/|_next/|.*\\.[a-zA-Z0-9]+$).*)"],
};
