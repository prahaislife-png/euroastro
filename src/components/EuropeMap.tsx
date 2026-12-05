"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Messages } from "@/i18n";
import type { FreeCity, FreeLine, FreeMap } from "@/lib/free-types";
import { MAP_HEIGHT, MAP_WIDTH } from "@/lib/geo";
import { Explain } from "./Explain";
import type { Theme } from "@/lib/engine/lines";

export type MapText = { map: Messages["map"]; themes: Record<Theme, string>; cityBase: string; result: Messages["result"] };
type Layer = { name: string; data: FreeMap; faint?: boolean };
type View = { x: number; y: number; w: number };

const THEMES: Theme[] = ["love", "career", "rest", "growth"];
const THEME_COLOR: Record<Theme, string> = { love: "#ef7f9d", career: "#e8bb6a", rest: "#6ccdc0", growth: "#9d94ff" };
const FULL: View = { x: 0, y: 0, w: MAP_WIDTH };
const RATIO = MAP_HEIGHT / MAP_WIDTH;
const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k: string) => v[k] ?? "");

function clamp(v: View): View {
  const w = Math.min(MAP_WIDTH, Math.max(MAP_WIDTH / 8, v.w));
  const h = w * RATIO;
  return { w, x: Math.min(MAP_WIDTH - w, Math.max(0, v.x)), y: Math.min(MAP_HEIGHT - h, Math.max(0, v.y)) };
}

let landCache: string | null = null;

/** Pan-and-zoom Europe map with one or two people's lines. */
export function EuropeMap({ layers, text }: { layers: Layer[]; text: MapText }) {
  const t = text.map;
  const svgRef = useRef<SVGSVGElement>(null);
  const [land, setLand] = useState(landCache ?? "");
  const [view, setView] = useState<View>(FULL);
  const [theme, setTheme] = useState<Theme | "all">("all");
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<string | null>(null);
  const [widthPx, setWidthPx] = useState(360);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ view: View; cx: number; cy: number; dist: number; moved: boolean } | null>(null);

  useEffect(() => {
    if (landCache) return;
    let live = true;
    fetch("/map/land.txt").then((r) => r.text()).then((d) => { landCache = d; if (live) setLand(d); }).catch(() => {});
    return () => { live = false; };
  }, []);

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => setWidthPx(Math.max(200, entries[0].contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const planets = useMemo(() => {
    const seen = new Map<string, FreeLine>();
    for (const l of layers) for (const line of l.data.lines) if (!seen.has(line.planet)) seen.set(line.planet, line);
    return [...seen.values()];
  }, [layers]);

  const visible = (line: FreeLine) => !hidden.has(line.planet) && (theme === "all" || line.themes.includes(theme));
  // Map units per CSS pixel: marks and labels are sized in pixels so they stay readable at any zoom.
  const zoom = view.w / MAP_WIDTH;
  const scale = view.w / widthPx;
  const cities = layers[0].data.cities;

  // Which cities have a visible line within the orb (in any layer).
  const active = useMemo(() => {
    const set = new Set<string>();
    for (const layer of layers) {
      const keys = new Set(layer.data.lines.filter((l) => !hidden.has(l.planet) && (theme === "all" || l.themes.includes(theme))).map((l) => `${l.planet}-${l.angle}`));
      for (const c of layer.data.cities) if (c.hits.some(([k]) => keys.has(k))) set.add(c.slug);
    }
    return set;
  }, [layers, hidden, theme]);

  const toSvg = (clientX: number, clientY: number, v: View) => {
    const rect = svgRef.current!.getBoundingClientRect();
    return { x: v.x + ((clientX - rect.left) / rect.width) * v.w, y: v.y + ((clientY - rect.top) / rect.height) * v.w * RATIO, k: v.w / rect.width };
  };
  const zoomAt = (factor: number, clientX?: number, clientY?: number) => {
    setView((v) => {
      const rect = svgRef.current?.getBoundingClientRect();
      const px = rect && clientX !== undefined ? (clientX - rect.left) / rect.width : 0.5;
      const py = rect && clientY !== undefined ? (clientY - rect.top) / rect.height : 0.5;
      const w = v.w * factor;
      return clamp({ w, x: v.x + (v.w - w) * px, y: v.y + (v.w - w) * RATIO * py });
    });
  };

  const onPointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    gesture.current = {
      view, moved: false,
      cx: pts.reduce((s, p) => s + p.x, 0) / pts.length, cy: pts.reduce((s, p) => s + p.y, 0) / pts.length,
      dist: pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0,
    };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId) || !gesture.current) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current, pts = [...pointers.current.values()];
    const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length, cy = pts.reduce((s, p) => s + p.y, 0) / pts.length;
    if (Math.hypot(cx - g.cx, cy - g.cy) > 4) g.moved = true;
    const rect = svgRef.current!.getBoundingClientRect();
    let w = g.view.w;
    if (pts.length > 1 && g.dist > 0) { w = g.view.w * (g.dist / Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)); g.moved = true; }
    const anchor = toSvg(g.cx, g.cy, g.view);
    setView(clamp({ w, x: anchor.x - ((cx - rect.left) / rect.width) * w, y: anchor.y - ((cy - rect.top) / rect.height) * w * RATIO }));
  };
  const onPointerUp = (e: React.PointerEvent) => {
    // A tap (no drag) selects the nearest city within reach of a fingertip.
    if (e.type === "pointerup" && pointers.current.size === 1 && gesture.current && !gesture.current.moved) {
      const p = toSvg(e.clientX, e.clientY, view);
      let best: FreeCity | null = null, bestD = 18 * p.k;
      for (const c of cities) {
        const d = Math.hypot(c.x - p.x, c.y - p.y);
        if (d < bestD) { best = c; bestD = d; }
      }
      if (best) setSelected(best.slug);
    }
    pointers.current.delete(e.pointerId);
    if (pointers.current.size > 0) {
      const pts = [...pointers.current.values()];
      gesture.current = { view, moved: true, cx: pts[0].x, cy: pts[0].y, dist: 0 };
    }
  };

  const chosen = selected ? cities.find((c) => c.slug === selected) ?? null : null;
  const chosenInfo = chosen ? layers[0].data.cities.find((c) => c.slug === chosen.slug) ?? null : null;
  const firstHit = chosenInfo?.hits[0] ? layers[0].data.lines.find((l) => `${l.planet}-${l.angle}` === chosenInfo.hits[0][0]) ?? null : null;
  const hitsOf = (layer: Layer, city: FreeCity) => {
    const lc = layer.data.cities.find((c) => c.slug === city.slug);
    return (lc?.hits ?? []).map(([key, km]) => ({ line: layer.data.lines.find((l) => `${l.planet}-${l.angle}` === key), km }))
      .filter((h): h is { line: FreeLine; km: number } => !!h.line);
  };

  return (
    <div className="map-ui">
      <div className="map-main">
      <div className="chips" role="group" aria-label={t.filterAll}>
        <button type="button" className="chip" aria-pressed={theme === "all"} onClick={() => setTheme("all")}>{t.filterAll}</button>
        {THEMES.map((th) => (
          <button key={th} type="button" className="chip" aria-pressed={theme === th} onClick={() => setTheme(th)}
            style={theme === th ? { background: THEME_COLOR[th], borderColor: THEME_COLOR[th], color: "#0b0a22" } : undefined}>{text.themes[th]}</button>
        ))}
      </div>
      <div className="map-frame">
        <svg ref={svgRef} viewBox={`${view.x} ${view.y} ${view.w} ${view.w * RATIO}`} role="img" aria-label={t.title.replace(/\*/g, "")}
          onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
          onWheel={(e) => zoomAt(e.deltaY > 0 ? 1.2 : 1 / 1.2, e.clientX, e.clientY)}>
          <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill="#060516" />
          {land ? <path d={land} fill="#1f1c52" stroke="rgba(255,255,255,0.3)" strokeWidth="0.7" vectorEffect="non-scaling-stroke" strokeLinejoin="round" /> : null}
          {layers.map((layer, li) => layer.data.lines.filter(visible).map((line) => (
            <g key={`${li}-${line.key}`} opacity={layer.faint ? 0.55 : 1}>
              <path d={line.d} fill="none" stroke={line.color} strokeWidth={layer.faint ? 2 : 2.6} vectorEffect="non-scaling-stroke"
                strokeDasharray={line.angle === "dsc" || line.angle === "ic" ? "7 5" : undefined} strokeLinecap="round" />
              <g transform={`translate(${line.label[0]} ${line.label[1] - (layer.faint ? 26 * scale : 0)}) scale(${scale})`} pointerEvents="none">
                <circle r="11" fill="#0b0a22" stroke={line.color} strokeWidth="1.3" />
                <text className="glyph" fontSize="15" fill={line.color} textAnchor="middle" dominantBaseline="central">{line.glyph}</text>
              </g>
            </g>
          )))}
          {[...cities].sort((a, b) => Number(a.slug === selected) - Number(b.slug === selected)).map((c) => {
            const on = active.has(c.slug), sel = c.slug === selected;
            return (
              <g key={c.slug} transform={`translate(${c.x} ${c.y}) scale(${scale})`} className="map-city">
                <circle r={sel ? 6.5 : on ? 3.4 : 2} fill={sel ? "#e8bb6a" : on ? "#f5f0e6" : "#5d5a85"} stroke="#060516" strokeWidth={sel ? 2.5 : 0.8} />
                {sel || zoom <= 0.3 || (c.rank >= 1 && zoom <= 0.6) || (c.rank === 2 && widthPx >= 640) ? (
                  <text x="9" y="0" fontSize={sel ? 14 : 11.5} fontWeight={sel ? 700 : 500} fill="#f5f0e6" dominantBaseline="central"
                    paintOrder="stroke" stroke="#060516" strokeWidth="3.5">{c.name}</text>
                ) : null}
              </g>
            );
          })}
        </svg>
        <div className="map-zoom">
          <button type="button" aria-label={t.zoomIn} onClick={() => zoomAt(1 / 1.5)}>+</button>
          <button type="button" aria-label={t.zoomOut} onClick={() => zoomAt(1.5)}>{"−"}</button>
          <button type="button" aria-label={t.reset} onClick={() => setView(FULL)}>{"↺"}</button>
        </div>
      </div>
      {theme !== "all" && !layers.some((l) => l.data.lines.some(visible)) ? <p className="notice" style={{ margin: "8px 0 0" }}>{t.themeNone}</p> : null}
      <p className="muted small" style={{ margin: "8px 0 0" }}>{t.legendSolid}. {t.legendDashed}.</p>
      </div>

      <div className="map-side">
      <div className="panel" aria-live="polite">
        {chosen ? (
          <>
            <h3>{chosen.name}</h3>
            {layers.length === 1 ? (
              <>
                <div className="verdict">
                  {chosenInfo?.good.map((th) => <span key={th} className={`tag ${th}`}>{text.themes[th]}</span>)}
                  {chosenInfo?.hard ? <span className="tag hard">{t.demanding}</span> : null}
                  {chosenInfo && !chosenInfo.good.length && !chosenInfo.hard ? <span className="tag">{t.neutral}</span> : null}
                </div>
                <p>{chosenInfo?.hard ? fill(t.verdictHard, { city: chosen.name })
                  : chosenInfo?.good.length ? fill(t.verdictGood, { city: chosen.name, themes: chosenInfo.good.map((th) => text.themes[th].toLowerCase()).join(", ") })
                  : chosenInfo?.hits.length ? fill(t.verdictMixed, { city: chosen.name }) : t.cityNone}</p>
              </>
            ) : null}
            {layers.map((layer) => {
              const hits = hitsOf(layer, chosen);
              return (
                <div key={layer.name} style={{ marginBottom: 10 }}>
                  {layers.length > 1 ? <p className="kicker" style={{ marginBottom: 4 }}>{layer.name}</p> : null}
                  {hits.length ? (
                    <ul className="hit-list">
                      {hits.map((h) => (
                        <li key={h.line.key}>
                          <span className={`orb ${h.line.planet}`} aria-hidden="true" />
                          <span><b>{h.line.planetName}</b> {h.line.angleName.toLowerCase()}<br /><span className="muted small">{h.line.meaning}</span></span>
                          <span className="muted">{fill(t.km, { km: String(h.km) })}</span>
                        </li>
                      ))}
                    </ul>
                  ) : <p className="muted" style={{ margin: 0 }}>{t.cityNone}</p>}
                </div>
              );
            })}
            {layers.length === 1 && firstHit ? <Explain todo={firstHit.use} labels={text.result} /> : null}
            <p style={{ margin: "14px 0 0" }}><Link href={`${text.cityBase}/${chosen.slug}`} prefetch={false}>{fill(t.cityPage, { city: chosen.name })}</Link></p>
          </>
        ) : (
          <>
            <p className="kicker">{t.howTitle}</p>
            <ul className="reasons">{t.how.map((x) => <li key={x}>{x}</li>)}</ul>
          </>
        )}
      </div>

      <details className="line-toggles" open={widthPx >= 560}>
        <summary>{t.linesTitle}: {t.linesHelp}</summary>
        <div className="chips">
          {planets.map((p) => (
            <button key={p.planet} type="button" className="chip toggle" aria-pressed={!hidden.has(p.planet)}
              onClick={() => setHidden((h) => { const n = new Set(h); if (n.has(p.planet)) n.delete(p.planet); else n.add(p.planet); return n; })}>
              <span className={`orb ${p.planet}`} style={{ fontSize: 14 }} aria-hidden="true" /> {p.planetName}
            </button>
          ))}
        </div>
      </details>
      </div>
    </div>
  );
}
