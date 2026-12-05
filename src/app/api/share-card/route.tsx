import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getContent } from "@/content";
import { getMessages, toLocale } from "@/i18n";
import { SIGNS, type SignId } from "@/lib/engine/core";

// Fonts do not depend on the request: read once per server instance.
const dir = join(process.cwd(), "src/fonts/og");
const [fraunces, inter, interBold, symbols, symbols2] = await Promise.all([
  readFile(join(dir, "fraunces-600.woff")), readFile(join(dir, "inter-400.woff")), readFile(join(dir, "inter-600.woff")),
  readFile(join(dir, "symbols.woff")), readFile(join(dir, "symbols2.woff")),
]);

const isSign = (v: string | null): v is SignId => !!v && (SIGNS as readonly string[]).includes(v);
const PAPER = "#f5f0e6", GOLD = "#e8bb6a";

/** 1080x1920 Instagram Story card with a person's three signs. Contains signs only, no report text. */
export async function GET(request: Request): Promise<Response> {
  const q = new URL(request.url).searchParams;
  const locale = toLocale(q.get("locale"));
  const m = getMessages(locale), c = getContent(locale);
  const sun = q.get("sun");
  if (!isSign(sun)) return new Response("Bad request", { status: 400 });
  const moon = q.get("moon"), rising = q.get("rising");
  const name = (q.get("name") ?? "").slice(0, 40);
  const rows: { label: string; sign: SignId; planet: string }[] = [{ label: m.report.sun, sign: sun, planet: "☉" }];
  if (isSign(moon)) rows.push({ label: m.report.moon, sign: moon, planet: "☽" });
  if (isSign(rising)) rows.push({ label: m.report.rising, sign: rising, planet: "AC" });

  const ORB: Record<string, [string, string]> = {
    "\u2609": ["#fff1c4", "#f29a2e"], "\u263D": ["#ffffff", "#a6aec4"], AC: ["#ffffff", "#e8bb6a"],
  };
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", backgroundColor: "#070617", color: PAPER, padding: "110px 84px", fontFamily: "Inter", position: "relative" }}>
        <div style={{ position: "absolute", top: -420, right: -380, width: 1300, height: 1300, borderRadius: 650, display: "flex", backgroundImage: "radial-gradient(circle, rgba(245,161,74,0.62) 0%, rgba(217,88,127,0.3) 38%, rgba(124,92,242,0.12) 60%, rgba(7,6,23,0) 72%)" }} />
        <div style={{ position: "absolute", bottom: -520, left: -420, width: 1200, height: 1200, borderRadius: 600, display: "flex", backgroundImage: "radial-gradient(circle, rgba(124,92,242,0.4) 0%, rgba(7,6,23,0) 68%)" }} />
        <div style={{ display: "flex", fontFamily: "Fraunces", fontSize: 50, letterSpacing: 2 }}>{m.brand}</div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 170 }}>
          <div style={{ display: "flex", fontSize: 34, color: GOLD, letterSpacing: 9, fontWeight: 600 }}>{m.share.kicker.toUpperCase()}</div>
          {name ? <div style={{ display: "flex", fontFamily: "Fraunces", fontSize: 150, marginTop: 20, lineHeight: 1, letterSpacing: -4 }}>{name}</div> : null}
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 96 }}>
          {rows.map((r) => (
            <div key={r.label} style={{ display: "flex", alignItems: "center", borderTop: "2px solid rgba(255,255,255,0.22)", padding: "46px 0" }}>
              <div style={{ display: "flex", width: 120, height: 120, borderRadius: 60, backgroundImage: `radial-gradient(circle at 34% 30%, ${ORB[r.planet][0]} 0%, ${ORB[r.planet][1]} 62%, #1a1230 118%)`, boxShadow: `0 0 70px ${ORB[r.planet][1]}` }} />
              <div style={{ display: "flex", flexDirection: "column", marginLeft: 48, flexGrow: 1 }}>
                <div style={{ display: "flex", fontSize: 32, letterSpacing: 9, color: "#aba7c9", fontWeight: 600 }}>{r.label.toUpperCase()}</div>
                <div style={{ display: "flex", fontFamily: "Fraunces", fontSize: 112, lineHeight: 1.08, letterSpacing: -3 }}>{c.signs[r.sign].name}</div>
              </div>
              <div style={{ display: "flex", fontFamily: "EA Symbols", fontSize: 96, color: GOLD }}>{String.fromCodePoint(0x2648 + SIGNS.indexOf(r.sign))}</div>
            </div>
          ))}
          <div style={{ display: "flex", borderTop: "2px solid rgba(255,255,255,0.22)" }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: "auto" }}>
          <div style={{ display: "flex", fontFamily: "Fraunces", fontSize: 54, lineHeight: 1.25, color: "#ece7f5" }}>{c.signs[sun].sunShort}</div>
          <div style={{ display: "flex", fontSize: 36, color: GOLD, marginTop: 54, fontWeight: 600, letterSpacing: 4 }}>EUROASTRO.EU</div>
        </div>
      </div>
    ),
    {
      width: 1080,
      height: 1920,
      fonts: [
        { name: "Fraunces", data: fraunces, weight: 600, style: "normal" },
        { name: "Inter", data: inter, weight: 400, style: "normal" },
        { name: "Inter", data: interBold, weight: 600, style: "normal" },
        { name: "EA Symbols", data: symbols, weight: 400, style: "normal" },
        { name: "EA Symbols", data: symbols2, weight: 400, style: "normal" },
      ],
      headers: { "Cache-Control": "public, max-age=86400", "Content-Disposition": 'inline; filename="euroastro-three-signs.png"' },
    },
  );
}
