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
const INK = "#17163a", PAPER = "#f7f3ea", GOLD = "#d2a85a";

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

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: INK, color: PAPER, padding: "120px 90px", fontFamily: "Inter" }}>
        <div style={{ display: "flex", fontFamily: "Fraunces", fontSize: 54, letterSpacing: 6 }}>{m.brand.toUpperCase()}</div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 150 }}>
          <div style={{ display: "flex", fontSize: 40, color: GOLD, letterSpacing: 8, fontWeight: 600 }}>{m.share.kicker.toUpperCase()}</div>
          {name ? <div style={{ display: "flex", fontFamily: "Fraunces", fontSize: 110, marginTop: 24, lineHeight: 1.05 }}>{name}</div> : null}
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 110, gap: 44 }}>
          {rows.map((r) => (
            <div key={r.label} style={{ display: "flex", alignItems: "center", border: `3px solid ${GOLD}`, borderRadius: 36, padding: "44px 50px" }}>
              <div style={{ display: "flex", width: 170, height: 170, borderRadius: 85, background: PAPER, color: INK, alignItems: "center", justifyContent: "center", fontFamily: "EA Symbols", fontSize: 110 }}>
                {String.fromCodePoint(0x2648 + SIGNS.indexOf(r.sign))}
              </div>
              <div style={{ display: "flex", flexDirection: "column", marginLeft: 50 }}>
                <div style={{ display: "flex", fontSize: 38, letterSpacing: 8, color: GOLD, fontWeight: 600 }}>{r.label.toUpperCase()}</div>
                <div style={{ display: "flex", fontFamily: "Fraunces", fontSize: 104, lineHeight: 1.1 }}>{c.signs[r.sign].name}</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: "auto" }}>
          <div style={{ display: "flex", fontSize: 44, color: "#cfcbe6" }}>{c.signs[sun].sunShort}</div>
          <div style={{ display: "flex", fontSize: 40, color: GOLD, marginTop: 50, fontWeight: 600 }}>euroastro.eu</div>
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
