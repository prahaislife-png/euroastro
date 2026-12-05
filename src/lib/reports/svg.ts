// Server-rendered SVG: the chart wheel and the Europe map with a person's lines.
import europe from "../../../data/europe.json";
import { EUROPE_BOX, MAP_HEIGHT, MAP_WIDTH, pathFromLonLat, project } from "../geo";
import { PLANETS, SIGNS, diff180, elementOf, norm360, type PlanetId } from "../engine/core";
import type { Chart, PointId } from "../engine/chart";
import { natureOf } from "../engine/chart";
import { linePaths, subPoints, type LinePath } from "../engine/lines";

export const COLORS = {
  ink: "#17163a", paper: "#f7f3ea", card: "#fffdf8", gold: "#b08535", muted: "#6a6880", rule: "#ddd6c4",
  fire: "#c2553d", earth: "#6d7f3f", air: "#b08535", water: "#3d6f8e",
  love: "#bf4f6b", career: "#b08535", rest: "#3a7d76", growth: "#5b56a8",
  soft: "#3a7d76", hard: "#bf4f6b", conjunction: "#b08535",
};

export const PLANET_GLYPH: Record<PlanetId, string> = {
  sun: "☉", moon: "☽", mercury: "☿", venus: "♀", mars: "♂",
  jupiter: "♃", saturn: "♄", uranus: "♅", neptune: "♆", pluto: "♇",
};
export const SIGN_GLYPHS = SIGNS.map((_, i) => String.fromCodePoint(0x2648 + i));
export const PLANET_COLOR: Record<PlanetId, string> = {
  sun: "#c98a1b", moon: "#7b8aa6", mercury: "#5f8f4e", venus: "#bf4f6b", mars: "#c2553d",
  jupiter: "#7a5cc0", saturn: "#5c5a55", uranus: "#2a94a8", neptune: "#3f66c0", pluto: "#7a2f4e",
};
const SYMBOL_FONT = `'EA Symbols','EA Symbols 2',sans-serif`;

export type SvgTheme = "light" | "dark";
/** Line and fill colours for the two settings: paper (reports) and night sky (site). */
const THEMES = {
  light: { ink: COLORS.ink, face: COLORS.card, core: COLORS.paper, muted: COLORS.muted, bandOpacity: 0.13, sea: "#e9eef0", land: COLORS.card, coast: "#b9b29f", label: COLORS.ink, halo: COLORS.card },
  dark: { ink: "rgba(255,255,255,0.62)", face: "rgba(255,255,255,0.03)", core: "rgba(10,8,34,0.75)", muted: "#aba7c9", bandOpacity: 0.2, sea: "#060516", land: "#1f1c52", coast: "rgba(255,255,255,0.3)", label: "#f5f0e6", halo: "#060516" },
} as const;
/** Planet colours lifted for dark backgrounds. */
const PLANET_COLOR_DARK: Record<PlanetId, string> = {
  sun: "#f6b545", moon: "#cfd6e6", mercury: "#a9c79a", venus: "#f29bb0", mars: "#f0705a",
  jupiter: "#b79cff", saturn: "#d8c58e", uranus: "#6fd6e6", neptune: "#86a4ff", pluto: "#d79ac4",
};
const ELEMENT_DARK = { fire: "#f0705a", earth: "#a9c79a", air: "#e8bb6a", water: "#6fb7e0" } as const;
export const planetColor = (id: PlanetId, theme: SvgTheme = "light") => (theme === "dark" ? PLANET_COLOR_DARK[id] : PLANET_COLOR[id]);

/** Birth chart wheel. The Ascendant is on the left when the birth time is known, otherwise 0 Aries. */
export function chartWheelSvg(chart: Chart, title: string, theme: SvgTheme = "light"): string {
  const T = THEMES[theme];
  const pc = (id: PlanetId) => planetColor(id, theme);
  const aspectColor = (n: "soft" | "hard" | "conjunction") => (theme === "dark" ? { soft: "#6ccdc0", hard: "#ef7f9d", conjunction: "#e8bb6a" }[n] : COLORS[n]);
  const S = 600, c = S / 2;
  const rOuter = 290, rSign = 248, rPlanet = 212, rTick = 248, rInner = 120;
  const base = chart.angles ? chart.angles.asc : 0;
  const at = (lon: number, r: number): [number, number] => {
    const t = ((180 + diff180(lon, base)) * Math.PI) / 180;
    return [Math.round((c + r * Math.cos(t)) * 10) / 10, Math.round((c - r * Math.sin(t)) * 10) / 10];
  };
  const out: string[] = [];
  out.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" role="img" aria-label="${escapeAttr(title)}" class="ea-wheel">`,
    `<circle cx="${c}" cy="${c}" r="${rOuter}" fill="${T.face}" stroke="${T.ink}" stroke-width="1.2"/>`,
  );
  // Sign ring
  for (let i = 0; i < 12; i++) {
    const [x1, y1] = at(i * 30, rOuter), [x2, y2] = at(i * 30 + 30, rOuter);
    const [x3, y3] = at(i * 30 + 30, rSign), [x4, y4] = at(i * 30, rSign);
    const color = theme === "dark" ? ELEMENT_DARK[elementOf(SIGNS[i])] : COLORS[elementOf(SIGNS[i])];
    out.push(
      `<path d="M${x1} ${y1}A${rOuter} ${rOuter} 0 0 0 ${x2} ${y2}L${x3} ${y3}A${rSign} ${rSign} 0 0 1 ${x4} ${y4}Z" fill="${color}" fill-opacity="${T.bandOpacity}" stroke="${T.ink}" stroke-width="0.6"/>`,
    );
    const [gx, gy] = at(i * 30 + 15, (rOuter + rSign) / 2);
    out.push(
      `<text x="${gx}" y="${gy}" font-family="${SYMBOL_FONT}" font-size="22" fill="${color}" text-anchor="middle" dominant-baseline="central">${SIGN_GLYPHS[i]}</text>`,
    );
  }
  out.push(`<circle cx="${c}" cy="${c}" r="${rSign}" fill="none" stroke="${T.ink}" stroke-width="1"/>`);
  for (let d = 0; d < 360; d += 5) {
    const [x1, y1] = at(d, rTick), [x2, y2] = at(d, rTick - (d % 30 === 0 ? 0 : d % 10 === 0 ? 7 : 4));
    if (d % 30 !== 0) out.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${T.muted}" stroke-width="0.6"/>`);
  }
  // Houses
  if (chart.houses) {
    chart.houses.cusps.forEach((cusp, i) => {
      const angle = i % 3 === 0;
      const [x1, y1] = at(cusp, rSign), [x2, y2] = at(cusp, rInner);
      out.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${theme === "dark" ? (angle ? "#f5f0e6" : T.ink) : COLORS.ink}" stroke-width="${angle ? 1.6 : 0.5}" stroke-opacity="${angle ? 1 : 0.55}"/>`);
      const next = chart.houses!.cusps[(i + 1) % 12];
      const mid = cusp + norm360(next - cusp) / 2;
      const [nx, ny] = at(mid, rInner + 16);
      out.push(`<text x="${nx}" y="${ny}" font-family="Inter,sans-serif" font-size="11" fill="${T.muted}" text-anchor="middle" dominant-baseline="central">${i + 1}</text>`);
    });
    for (const [label, lon] of [["AC", chart.angles!.asc], ["MC", chart.angles!.mc]] as const) {
      const [x, y] = at(lon, rOuter - 4);
      const [lx, ly] = at(lon + 4.5, rSign - 14);
      out.push(`<circle cx="${x}" cy="${y}" r="2.5" fill="${T.label}"/>`);
      out.push(`<text x="${lx}" y="${ly}" font-family="Inter,sans-serif" font-size="11" font-weight="700" fill="${T.label}" text-anchor="middle" dominant-baseline="central">${label}</text>`);
    }
  }
  out.push(`<circle cx="${c}" cy="${c}" r="${rInner}" fill="${T.core}" stroke="${T.ink}" stroke-width="0.8"/>`);
  // Aspect lines
  const lonOf = (p: PointId): number =>
    p === "asc" ? chart.angles!.asc : p === "mc" ? chart.angles!.mc : chart.planets[p].lon;
  for (const a of chart.aspects.slice(0, 14)) {
    const [x1, y1] = at(lonOf(a.a), rInner), [x2, y2] = at(lonOf(a.b), rInner);
    out.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${aspectColor(natureOf(a.aspect))}" stroke-width="1" stroke-opacity="${Math.max(0.35, 1 - a.orb / 8)}"/>`);
  }
  // Planets, spread apart where they crowd
  const placed = PLANETS.map((id) => ({ id, lon: chart.planets[id].lon, shown: chart.planets[id].lon }))
    .sort((a, b) => a.lon - b.lon);
  const GAP = 11;
  for (let pass = 0; pass < 40; pass++) {
    let moved = false;
    for (let i = 0; i < placed.length; i++) {
      const a = placed[i], b = placed[(i + 1) % placed.length];
      const gap = norm360(b.shown - a.shown);
      if (gap < GAP && placed.length > 1) {
        const push = (GAP - gap) / 2 + 0.01;
        a.shown = norm360(a.shown - push); b.shown = norm360(b.shown + push); moved = true;
      }
    }
    if (!moved) break;
  }
  for (const p of placed) {
    const [tx, ty] = at(p.lon, rTick), [mx, my] = at(p.shown, rPlanet + 20), [gx, gy] = at(p.shown, rPlanet);
    const [dx, dy] = at(p.shown, rPlanet - 26);
    out.push(`<path d="M${tx} ${ty}L${mx} ${my}" stroke="${pc(p.id)}" stroke-width="0.8" fill="none"/>`);
    out.push(`<text x="${gx}" y="${gy}" font-family="${SYMBOL_FONT}" font-size="25" fill="${pc(p.id)}" text-anchor="middle" dominant-baseline="central">${PLANET_GLYPH[p.id]}</text>`);
    out.push(`<text x="${dx}" y="${dy}" font-family="Inter,sans-serif" font-size="10" fill="${T.muted}" text-anchor="middle" dominant-baseline="central">${Math.floor(chart.planets[p.id].degree)}°</text>`);
  }
  out.push("</svg>");
  return out.join("");
}

let landPath: string | null = null;
/** Country outlines as one SVG path string (cached). */
export function europeLandPath(): string {
  if (landPath === null) {
    landPath = (europe.countries as unknown as { rings: [number, number][][] }[])
      .flatMap((c) => c.rings.map((ring) => pathFromLonLat(ring, true)))
      .join("");
  }
  return landPath;
}

export type MapMarker = { name: string; lat: number; lon: number; color?: string };

function lineLabelPoint(path: LinePath): [number, number] {
  if (path.angle === "mc" || path.angle === "ic") return project(path.points[0][0], EUROPE_BOX.south + 2.2);
  const inside = path.points.filter((p) => p[1] > EUROPE_BOX.south + 1.5 && p[1] < EUROPE_BOX.north - 1.5
    && p[0] > EUROPE_BOX.west + 1.5 && p[0] < EUROPE_BOX.east - 1.5);
  const p = inside[Math.floor(inside.length * 0.15)] ?? path.points[Math.floor(path.points.length / 2)];
  return project(p[0], p[1]);
}

/** Static Europe map with every line of a chart and optional city markers. */
export function europeMapSvg(chart: Chart, markers: MapMarker[], title: string, theme: SvgTheme = "light", labels = true): string {
  const T = THEMES[theme];
  const paths = linePaths(subPoints(chart), EUROPE_BOX);
  const out: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP_WIDTH} ${MAP_HEIGHT}" role="img" aria-label="${escapeAttr(title)}" class="ea-map">`,
    `<rect width="${MAP_WIDTH}" height="${MAP_HEIGHT}" fill="${T.sea}"/>`,
    `<path d="${europeLandPath()}" fill="${T.land}" stroke="${T.coast}" stroke-width="0.6" stroke-linejoin="round"/>`,
  ];
  for (const path of paths) {
    const color = planetColor(path.planet, theme);
    const dash = path.angle === "ic" || path.angle === "dsc" ? ` stroke-dasharray="7 5"` : "";
    out.push(`<path d="${pathFromLonLat(path.points)}" fill="none" stroke="${color}" stroke-width="2.2"${dash} stroke-linecap="round"/>`);
    if (!labels) continue;
    const [lx, ly] = lineLabelPoint(path);
    out.push(`<circle cx="${lx}" cy="${ly}" r="11" fill="${T.halo}" stroke="${color}" stroke-width="1.2"/>`);
    out.push(`<text x="${lx}" y="${ly}" font-family="${SYMBOL_FONT}" font-size="15" fill="${color}" text-anchor="middle" dominant-baseline="central">${PLANET_GLYPH[path.planet]}</text>`);
  }
  for (const m of markers) {
    const [x, y] = project(m.lon, m.lat);
    out.push(`<circle cx="${x}" cy="${y}" r="5" fill="${m.color ?? T.label}" stroke="${T.halo}" stroke-width="1.5"/>`);
    out.push(`<text x="${x + 8}" y="${y}" font-family="Inter,sans-serif" font-size="13" font-weight="600" fill="${T.label}" dominant-baseline="central" paint-order="stroke" stroke="${T.halo}" stroke-width="3">${escapeText(m.name)}</text>`);
  }
  out.push("</svg>");
  return out.join("");
}

export function escapeText(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function escapeAttr(s: string): string {
  return escapeText(s).replace(/"/g, "&quot;");
}
