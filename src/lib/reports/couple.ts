import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n";
import { getContent } from "@/content";
import type { BirthInput } from "../birth";
import { buildChart, natureOf, risingSign, type Chart } from "../engine/chart";
import { COUPLE_THEMES, synastry } from "../engine/synastry";
import { esc, fill, h2, h3, joinList, note, p, section, todo } from "./html";
import { birthLine, disclaimer, reportHead, wheelFigure, wrap } from "./common";
import { COLORS } from "./svg";
import type { RenderedReport } from "./index";

const THEME_COLOR = { spark: COLORS.love, closeness: COLORS.rest, talk: COLORS.growth, staying: COLORS.ink, edge: COLORS.gold };

export function buildCouple(a: BirthInput, b: BirthInput, locale: Locale): RenderedReport {
  const c = getContent(locale), m = getMessages(locale), t = c.couple;
  const ca = buildChart(a), cb = buildChart(b);
  const syn = synastry(ca, cb);
  const parts: string[] = [];
  // Running text uses first names; the cover keeps the names as entered.
  const an0 = a.name.split(" ")[0], bn0 = b.name.split(" ")[0];
  const first = { a: an0, b: bn0 === an0 ? b.name : bn0 };

  parts.push(reportHead({
    kicker: m.report.kickerCouple, title: t.title, subtitle: fill(t.subtitle, { a: a.name, b: b.name }),
    lines: [`${a.name}: ${birthLine(a, locale)}`, `${b.name}: ${birthLine(b, locale)}`],
  }, locale));

  const signLine = (name: string, chart: Chart) => {
    const rising = risingSign(chart);
    return fill(t.sunLine, {
      name, sun: c.signs[chart.planets.sun.sign].name,
      moon: chart.moonSignUncertain ? t.moonUnknown : c.signs[chart.planets.moon.sign].name,
    }).replace("{rising}", rising ? fill(t.risingPart, { rising: c.signs[rising].name }) : "").replace(/Moon in Moon sign/, "Moon sign");
  };
  const missing = [ca.timeKnown ? null : a.name, cb.timeKnown ? null : b.name].filter((x): x is string => !!x);
  parts.push(section("", p(esc(t.intro), "ea-lead") + (missing.length ? note(t.noTime.replace("{names}", joinList(missing, locale))) : "")));

  parts.push(section("", h2(t.signsTitle) + p(signLine(first.a, ca)) + p(signLine(first.b, cb))
    + p(esc(c.elementPairs[[syn.elements.a, syn.elements.b].sort().join("-")]))
    + `<div class="ea-pair">${wheelFigure(ca, a.name, locale)}${wheelFigure(cb, b.name, locale)}</div>`));

  // Theme scores
  const scores = COUPLE_THEMES.map((theme) => {
    const text = c.coupleThemes[theme], score = syn.scores[theme];
    const band = score >= 67 ? text.high : score >= 40 ? text.mid : text.low;
    return `<div class="ea-card"><div class="ea-score"><h3>${esc(text.name)}</h3><b>${score}</b></div><div class="ea-bar"><i style="width:${score}%;background:${THEME_COLOR[theme]}"></i></div><p class="ea-meta">${esc(text.question)}</p>${p(esc(band))}${todo(c.labels.todo, score >= 67 ? c.themeRemedy[theme].high : score >= 40 ? c.themeRemedy[theme].mid : c.themeRemedy[theme].low)}</div>`;
  });
  parts.push(section("", h2(t.scoresTitle) + p(esc(t.scoresIntro)) + scores.join("")));

  // Strongest links, one per pair of points
  const seen = new Set<string>();
  const links: string[] = [];
  for (const s of syn.aspects) {
    const k = `${s.a}-${s.b}`;
    if (seen.has(k)) continue;
    seen.add(k);
    const A = c.points[s.a], B = c.points[s.b];
    const nature = natureOf(s.aspect);
    const core = c.pairCore(s.a, s.b);
    const names = { A: first.a, B: first.b, a: A.name, b: B.name };
    links.push(h3(`${first.a}\u2019s ${A.name} ${c.aspectNames[s.aspect].name} ${first.b}\u2019s ${B.name}`)
      + p(core
        ? `${esc(core)} ${fill(c.coupleNature[nature], names)}`
        : fill(c.pairAspect[nature], { ...names, an: `${first.a}\u2019s ${c.pairNoun[s.a]}`, bn: `${first.b}\u2019s ${c.pairNoun[s.b]}` }))
      + (s.theme === "edge" && nature === "soft" ? "" : todo(c.labels.todo, c.linkRemedy[s.theme][nature])));
    if (links.length >= 8) break;
  }
  if (links.length) parts.push(section("", h2(t.linksTitle) + p(esc(t.linksIntro)) + links.join("")));

  parts.push(section("", h2(t.adviceTitle) + `<ul>${t.advice.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` + disclaimer(locale)));
  return { title: `${t.title}: ${a.name} & ${b.name}`, body: wrap(parts.join("")) };
}
