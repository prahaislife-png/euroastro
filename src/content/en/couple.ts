import type { Element } from "@/lib/engine/core";
import type { CoupleTheme } from "@/lib/engine/synastry";
import type { AspectNature, PointId } from "@/lib/engine/chart";

type Band = { low: string; mid: string; high: string };

export const coupleThemes: Record<CoupleTheme, { name: string; question: string } & Band> = {
  spark: {
    name: "Spark", question: "How strong is the pull between you?",
    low: "The charts show a quiet kind of attraction. What draws you together is likely to be friendship, timing or shared life rather than a lightning strike, and it can deepen steadily when you make room for play.",
    mid: "There is real chemistry here: enough difference to stay interested and enough ease to act on it. It benefits from attention, like any fire.",
    high: "The pull between you is strong and obvious. Your charts connect on the points that create desire and fascination, so boredom is unlikely; the task is to give all that energy somewhere good to go.",
  },
  closeness: {
    name: "Closeness", question: "Do you feel at home with each other?",
    low: "Your emotional rhythms differ. Neither of you is wrong; you simply feel safe in different ways, so comfort has to be asked for and explained rather than assumed.",
    mid: "You understand each other's moods reasonably well and can find your way back to warmth after a difficult day. Small daily rituals strengthen this.",
    high: "You feel at home with each other. Your charts link on the points that create tenderness and emotional safety, which is the quiet ground a long relationship stands on.",
  },
  talk: {
    name: "Conversation", question: "How do you think and talk together?",
    low: "You think in different styles and at different speeds. Misunderstandings are more often about pace and wording than about substance; summarising what you heard works wonders.",
    mid: "You talk well enough to solve problems and enjoy each other's company. Some subjects need a second attempt, and they are worth it.",
    high: "You get each other's minds. Conversation flows, humour lands and decisions are easy to make together. This is one of the best predictors of lasting friendship inside a relationship.",
  },
  staying: {
    name: "Staying power", question: "What holds you together over time?",
    low: "Few of the classic commitment links appear between your charts. That says nothing about how you feel; it means structure and shared plans have to be built on purpose rather than arriving by themselves.",
    mid: "There is a workable base for commitment: you take each other seriously and can rely on each other when it counts.",
    high: "Your charts show strong binding links. You bring out responsibility and loyalty in each other, and the relationship tends to grow more solid with time.",
  },
  edge: {
    name: "Growing edge", question: "Where will you challenge each other?",
    low: "There is little built-in friction between your charts. Life together should feel easy; the risk is avoiding the few hard conversations because you are not used to having them.",
    mid: "You push each other's buttons now and then. Handled with humour and honesty, these are the places where each of you grows.",
    high: "You challenge each other strongly. The same contacts that cause arguments also keep you both awake and changing; clear rules for fair fighting will serve you well.",
  },
};

const el = (a: Element, b: Element) => [a, b].sort().join("-");
export const elementPairs: Record<string, string> = {
  [el("fire", "fire")]: "Two fire Suns: enthusiasm doubled. You inspire each other and move fast; someone has to remember to slow down and listen.",
  [el("fire", "air")]: "Fire and air feed each other. One brings the spark, the other the ideas, and together you keep things lively and light.",
  [el("fire", "earth")]: "Fire and earth work at different speeds. One wants to leap, the other to build; together you can turn inspiration into something real.",
  [el("fire", "water")]: "Fire and water make steam. One acts, the other feels; when you respect the difference you bring each other both courage and depth.",
  [el("earth", "earth")]: "Two earth Suns: steady, loyal and practical. You build well together and should plan some adventure so that routine does not take over.",
  [el("earth", "air")]: "Earth and air see the world differently. One trusts what works, the other what could be; you balance each other when you stay curious.",
  [el("earth", "water")]: "Earth and water nourish each other. One offers stability, the other feeling, and together you make a secure, caring home.",
  [el("air", "air")]: "Two air Suns: a meeting of minds. You talk about everything and give each other space; remember to feel things as well as discuss them.",
  [el("air", "water")]: "Air and water speak different languages, thought and feeling. When each learns a little of the other's, you gain understanding that neither had alone.",
  [el("water", "water")]: "Two water Suns: deep, intuitive and protective. You understand each other without words and need some fresh air from outside now and then.",
};

/** Pair readings: {a} is the first person's point, {b} the second's; {A}/{B} are their names. */
export const pairAspect: Record<AspectNature, string> = {
  conjunction: "{A}'s {a} sits on {B}'s {b}. These parts of you merge: {an} and {bn} are felt together, which makes this one of the strongest links between you.",
  soft: "{A}'s {a} flows easily with {B}'s {b}. {an} supports {bn}, a natural ease that you can lean on.",
  hard: "{A}'s {a} pulls against {B}'s {b}. {an} has to make room for {bn}; this is a place of friction, attraction and growth.",
};

export const pairNoun: Record<PointId, string> = {
  sun: "sense of self", moon: "feelings", mercury: "way of thinking", venus: "way of loving", mars: "drive",
  jupiter: "optimism", saturn: "sense of duty", uranus: "need for freedom", neptune: "imagination", pluto: "intensity",
  asc: "outward manner", mc: "ambition",
};

export const couple = {
  title: "Couple report",
  subtitle: "{a} and {b}",
  intro: "This report compares your two birth charts. It shows where you meet easily, where you differ and what each of you brings to the other. It describes tendencies, not a verdict: two people decide what a relationship becomes.",
  signsTitle: "The two of you at a glance",
  sunLine: "{name}: Sun in {sun}, Moon in {moon}{rising}.",
  risingPart: ", {rising} rising",
  moonUnknown: "Moon sign needs a birth time",
  scoresTitle: "Five themes",
  scoresIntro: "Each theme is scored from 0 to 100 from the contacts between your charts. The growing edge works the other way round: a high score means more to work with.",
  linksTitle: "Your strongest links",
  linksIntro: "These are the closest contacts between your charts, strongest first.",
  noTime: "A birth time was missing for {names}, so the Moon and rising sign of that chart are left out of the comparison. The other contacts are unaffected.",
  adviceTitle: "Making the most of it",
  advice: [
    "Lean on your strongest theme when things are hard. It is the part of the relationship that works without effort.",
    "Name your growing edge out loud and agree how you want to handle it before the next disagreement, not during it.",
    "Charts show tendencies. Kindness, honesty and time spent together matter more than any aspect.",
  ],
};
