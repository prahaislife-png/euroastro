import type { AspectNature } from "@/lib/engine/chart";
import type { CoupleTheme } from "@/lib/engine/synastry";

/** What to do with a link between two charts, by the theme it belongs to and the kind of aspect. */
export const linkRemedy: Record<CoupleTheme, Record<AspectNature, string>> = {
  spark: {
    conjunction: "Keep some mystery: time apart is what keeps this strong.",
    soft: "Do not let ease turn into routine. Plan something new together every month.",
    hard: "Put the heat into something physical or playful before it turns into a quarrel.",
  },
  closeness: {
    conjunction: "You mirror each other's moods, so when one of you is low, the other should step out of it rather than join in.",
    soft: "Protect your small rituals: the shared meal, the walk, the goodnight. They are doing more than you think.",
    hard: "Say plainly what comforts you. The other person cannot guess, because it is not what comforts them.",
  },
  talk: {
    conjunction: "You finish each other's sentences. Make room for the thought that is not shared.",
    soft: "Use this for decisions: talk things through early, while it is still easy.",
    hard: "Repeat back what you heard before you answer. Most of your arguments are about wording, not substance.",
  },
  staying: {
    conjunction: "Agree out loud who is responsible for what, so that duty does not turn into silent resentment.",
    soft: "Make plans with dates. You are good at building together; give yourselves something to build.",
    hard: "One of you will feel judged. Replace criticism with a clear request, and praise what works.",
  },
  edge: {
    conjunction: "Notice the pattern, name it, and agree on a pause word for when it starts.",
    soft: "No remedy needed.",
    hard: "Agree your rules for a fair argument now, while you are calm: no raised voices, no old cases, a break after twenty minutes.",
  },
};

/** One action per theme, chosen by how high the theme scores. */
export const themeRemedy: Record<CoupleTheme, { low: string; mid: string; high: string }> = {
  spark: {
    low: "Create it deliberately: a regular evening that is only for the two of you, somewhere that is not home.",
    mid: "Feed it: try one new thing together each month.",
    high: "Give it somewhere to go: a shared sport, travel, a project. Idle, it turns into drama.",
  },
  closeness: {
    low: "Tell each other, in plain words, the three things that make you feel cared for. Then do them.",
    mid: "Keep one daily ritual that is yours alone, however small.",
    high: "You have the hard part. Use it as your base when everything else is difficult.",
  },
  talk: {
    low: "For anything important, write it down first and talk second.",
    mid: "Come back to unfinished conversations within a day; do not let them go stale.",
    high: "Make decisions together early. You are quick as a pair.",
  },
  staying: {
    low: "Build structure on purpose: a shared calendar, shared goals, agreed responsibilities.",
    mid: "Choose one long-term plan and put a date on it.",
    high: "You are steady together. Make sure steadiness leaves room for fun.",
  },
  edge: {
    low: "Do not avoid the rare hard conversation. Have it early and kindly.",
    mid: "When a button is pushed, say so with humour before it becomes a fight.",
    high: "Agree rules for arguments and keep them. Your friction is fuel if it stays fair.",
  },
};
