import { cacheLife } from "next/cache";
import { getContent } from "@/content";
import { getMessages, type Locale } from "@/i18n";
import { PLANETS, SIGNS, dailyMotion, position, signOf, type PlanetId } from "@/lib/engine/core";

// The real sky at this moment, recalculated about once an hour.
async function skyNow() {
  "use cache";
  cacheLife("hours");
  const now = new Date();
  return {
    iso: now.toISOString(),
    planets: PLANETS.map((id) => {
      const lon = position(id, now).lon;
      return { id, lon: Math.round(lon * 100) / 100, sign: signOf(lon), retro: id !== "sun" && id !== "moon" && dailyMotion(id, now) < 0 };
    }),
  };
}

const C = 260;
const ORBIT: Record<PlanetId, number> = {
  moon: 58, mercury: 76, venus: 94, sun: 114, mars: 134, jupiter: 152, saturn: 170, uranus: 186, neptune: 200, pluto: 212,
};
const SIZE: Record<PlanetId, number> = {
  sun: 13, moon: 8.5, mercury: 5.5, venus: 7.5, mars: 6.5, jupiter: 11, saturn: 9.5, uranus: 7.5, neptune: 7.5, pluto: 5,
};
const FILL: Record<PlanetId, [string, string]> = {
  sun: ["#fff1c4", "#f29a2e"], moon: ["#ffffff", "#a6aec4"], mercury: ["#e2e9d6", "#7c8f73"], venus: ["#fff0d9", "#e09a78"],
  mars: ["#ffb49a", "#c1432f"], jupiter: ["#fbe0b8", "#c07a45"], saturn: ["#f4e6bb", "#b3924f"], uranus: ["#d3fbfa", "#3fb0c2"],
  neptune: ["#b9ccff", "#4160d6"], pluto: ["#e2c3da", "#6d3963"],
};
// 0 degrees Aries on the left, signs running anticlockwise, as on a chart.
const at = (lon: number, r: number): [number, number] => {
  const t = ((180 + lon) * Math.PI) / 180;
  return [Math.round((C + r * Math.cos(t)) * 10) / 10, Math.round((C - r * Math.sin(t)) * 10) / 10];
};

/** Hero graphic: where every planet stands in the zodiac right now. */
export async function LiveSky({ locale }: { locale: Locale }) {
  const sky = await skyNow();
  const c = getContent(locale), m = getMessages(locale);
  const sun = sky.planets[0], moon = sky.planets[1];
  const retro = sky.planets.filter((p) => p.retro && ["mercury", "venus", "mars"].includes(p.id));
  const date = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(sky.iso));
  const label = `${m.livesky.title}: ${sky.planets.map((p) => `${c.points[p.id].name} ${c.signs[p.sign].name}`).join(", ")}`;
  return (
    <div className="livesky">
      <svg viewBox="0 0 520 520" role="img" aria-label={label}>
        <defs>
          {PLANETS.map((id) => (
            <radialGradient key={id} id={`ls-${id}`} cx="34%" cy="30%" r="75%">
              <stop offset="0" stopColor={FILL[id][0]} />
              <stop offset="0.62" stopColor={FILL[id][1]} />
              <stop offset="1" stopColor="#0a0820" />
            </radialGradient>
          ))}
          <radialGradient id="ls-core" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="rgba(245,161,74,0.55)" />
            <stop offset="0.45" stopColor="rgba(217,88,127,0.2)" />
            <stop offset="1" stopColor="rgba(124,92,242,0)" />
          </radialGradient>
          <filter id="ls-glow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        <circle cx={C} cy={C} r="150" fill="url(#ls-core)" className="pulse" />
        <g className="halo">
          <circle cx={C} cy={C} r="256" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="0.8" strokeDasharray="1 7" />
        </g>
        <circle cx={C} cy={C} r="248" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="0.8" />
        <circle cx={C} cy={C} r="222" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="0.8" />
        {Array.from({ length: 72 }, (_, i) => {
          const d = i * 5, major = d % 30 === 0;
          const [x1, y1] = at(d, 222), [x2, y2] = at(d, major ? 248 : 227);
          return <line key={d} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(255,255,255,0.3)" strokeWidth={major ? 0.8 : 0.6} />;
        })}
        {SIGNS.map((sign, i) => {
          const [x, y] = at(i * 30 + 15, 235);
          const here = sign === sun.sign;
          return (
            <text key={sign} x={x} y={y} className="glyph" fontSize="15" fill={here ? "#e8bb6a" : "rgba(255,255,255,0.62)"} textAnchor="middle" dominantBaseline="central">
              {String.fromCodePoint(0x2648 + i)}
            </text>
          );
        })}
        {PLANETS.map((id) => (
          <circle key={id} cx={C} cy={C} r={ORBIT[id]} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="0.7" />
        ))}
        <circle cx={C} cy={C} r="2.2" fill="#fff" opacity="0.9" />
        {sky.planets.map((p) => {
          const [x, y] = at(p.lon, ORBIT[p.id]);
          const [lx, ly] = at(p.lon, 222);
          return (
            <g key={p.id}>
              <line x1={x} y1={y} x2={lx} y2={ly} stroke={FILL[p.id][1]} strokeWidth="0.6" opacity="0.45" />
              <circle cx={x} cy={y} r={SIZE[p.id] * 1.5} fill={FILL[p.id][1]} opacity="0.55" filter="url(#ls-glow)" />
              <circle cx={x} cy={y} r={SIZE[p.id]} fill={`url(#ls-${p.id})`} />
              {p.id === "saturn" ? <ellipse cx={x} cy={y} rx={SIZE[p.id] * 1.75} ry={SIZE[p.id] * 0.45} fill="none" stroke="rgba(244,230,187,0.85)" strokeWidth="1" transform={`rotate(-18 ${x} ${y})`} /> : null}
            </g>
          );
        })}
      </svg>
      <p className="livesky-caption">
        <span className="live">{m.livesky.title}</span>
        <span>{date}</span>
        <span>{m.report.sun} <b>{c.signs[sun.sign].name}</b></span>
        <span>{m.report.moon} <b>{c.signs[moon.sign].name}</b></span>
        {retro.map((p) => <span key={p.id}>{c.points[p.id].name} <b>{m.report.retrograde}</b></span>)}
      </p>
    </div>
  );
}
