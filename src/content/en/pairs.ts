// What each pair of planets is about, whether inside one chart or between two people.
import type { AspectNature } from "@/lib/engine/chart";

const k = (a: string, b: string) => [a, b].sort().join("-");
const P: Record<string, string> = {};
const add = (a: string, b: string, text: string) => { P[k(a, b)] = text; };

add("sun", "moon", "Sun and Moon are will and need: what you set out to do, and what makes you feel safe.");
add("sun", "mercury", "Sun and Mercury are identity and voice: who you are, and how you say it.");
add("sun", "venus", "Sun and Venus are self and affection: being admired, and knowing how to please.");
add("sun", "mars", "Sun and Mars are purpose and drive: wanting something, and going after it.");
add("sun", "jupiter", "Sun and Jupiter are confidence and luck: faith in yourself, and the generosity that follows.");
add("sun", "saturn", "Sun and Saturn are confidence and duty: the wish to shine, and the weight of responsibility.");
add("sun", "uranus", "Sun and Uranus are identity and freedom: being yourself, and refusing to be like anyone else.");
add("sun", "neptune", "Sun and Neptune are self and dream: a clear will, and a longing to dissolve into something larger.");
add("sun", "pluto", "Sun and Pluto are self and power: who you are, and the urge to remake it completely.");
add("moon", "moon", "Moon and Moon are two ways of feeling safe: habits, moods and the pace of home life.");
add("moon", "mercury", "Moon and Mercury are feeling and words: what is felt, and whether it can be said.");
add("moon", "venus", "Moon and Venus are comfort and affection: being cared for, and being cherished.");
add("moon", "mars", "Moon and Mars are feeling and action: moods that want to do something at once.");
add("moon", "jupiter", "Moon and Jupiter are feeling and generosity: warmth, hospitality and big-hearted moods.");
add("moon", "saturn", "Moon and Saturn are need and duty: the wish to be held, and the habit of coping alone.");
add("moon", "uranus", "Moon and Uranus are closeness and space: needing people, and needing to be free of them.");
add("moon", "neptune", "Moon and Neptune are feeling and imagination: deep sympathy, and moods that pick up everything around.");
add("moon", "pluto", "Moon and Pluto are feeling and intensity: emotions that go all the way down.");
add("mercury", "mercury", "Mercury and Mercury are two minds: how each of you thinks, jokes and decides.");
add("mercury", "venus", "Mercury and Venus are words and charm: a pleasant way of speaking, and a love of good conversation.");
add("mercury", "mars", "Mercury and Mars are thought and edge: a quick mind, and a sharp tongue.");
add("mercury", "jupiter", "Mercury and Jupiter are detail and vision: facts, and the big idea they add up to.");
add("mercury", "saturn", "Mercury and Saturn are thought and discipline: careful thinking, and a serious way of speaking.");
add("mercury", "uranus", "Mercury and Uranus are thought and lightning: original ideas that arrive all at once.");
add("mercury", "neptune", "Mercury and Neptune are logic and imagination: the fact, and the poem.");
add("mercury", "pluto", "Mercury and Pluto are thought and depth: a mind that digs until it finds the truth.");
add("venus", "venus", "Venus and Venus are two ways of loving: taste, pleasure and what each of you finds beautiful.");
add("venus", "mars", "Venus and Mars are attraction itself: the one who draws, and the one who pursues.");
add("venus", "jupiter", "Venus and Jupiter are love and abundance: generosity, pleasure and an easy charm.");
add("venus", "saturn", "Venus and Saturn are love and commitment: affection that wants to last, and fears it may not.");
add("venus", "uranus", "Venus and Uranus are love and freedom: excitement, novelty and a dislike of being tied down.");
add("venus", "neptune", "Venus and Neptune are love and ideal: romance, devotion and the risk of loving a dream.");
add("venus", "pluto", "Venus and Pluto are love and intensity: all-or-nothing attachment.");
add("mars", "mars", "Mars and Mars are two drives: how each of you fights, competes and gets things done.");
add("mars", "jupiter", "Mars and Jupiter are drive and scale: energy that wants to go big.");
add("mars", "saturn", "Mars and Saturn are drive and brakes: effort, and the discipline or frustration that shapes it.");
add("mars", "uranus", "Mars and Uranus are drive and shock: sudden moves and a taste for risk.");
add("mars", "neptune", "Mars and Neptune are drive and dream: action led by inspiration, or diluted by doubt.");
add("mars", "pluto", "Mars and Pluto are drive and force: enormous willpower, and a hard time letting go.");
add("jupiter", "jupiter", "Jupiter and Jupiter are two kinds of faith: what each of you believes in and hopes for.");
add("jupiter", "saturn", "Jupiter and Saturn are growth and limits: the wish to expand, and the need to build properly.");
add("saturn", "saturn", "Saturn and Saturn are two sets of rules: what each of you considers responsible.");
add("asc", "sun", "The Ascendant and the Sun are appearance and essence: how someone comes across, and who they are.");
add("asc", "moon", "The Ascendant and the Moon are manner and need: first impressions, and what lies under them.");
add("asc", "venus", "The Ascendant and Venus are presence and charm: one finds the other simply attractive.");
add("asc", "mars", "The Ascendant and Mars are presence and drive: one stirs the other into action.");
add("asc", "saturn", "The Ascendant and Saturn are manner and seriousness: one steadies the other, or weighs on them.");
add("asc", "jupiter", "The Ascendant and Jupiter are manner and goodwill: one makes the other feel larger and more confident.");
add("mc", "sun", "The Midheaven and the Sun are public role and identity: what you are known for, and who you are.");
add("mc", "saturn", "The Midheaven and Saturn are public role and responsibility: ambition that takes its time.");
add("mc", "jupiter", "The Midheaven and Jupiter are public role and opportunity: recognition tends to find you.");

export function pairCore(a: string, b: string): string | null {
  return P[k(a, b)] ?? null;
}

/** Second sentence for a pair inside one chart. */
export const natalNature: Record<AspectNature, string> = {
  conjunction: "In your chart the two are joined, so you rarely have one without the other. It is one of your strongest traits.",
  soft: "In your chart the two cooperate. This is a talent you may take for granted because it never cost you effort.",
  hard: "In your chart the two are at odds. The friction is real, and it is also where much of your drive comes from.",
};

/** Second sentence for a pair between two people; {A} and {B} are first names, {a} and {b} planet names. */
export const coupleNature: Record<AspectNature, string> = {
  conjunction: "Between you they sit together: {A}'s {a} lands right on {B}'s {b}, so this theme is always switched on.",
  soft: "Between you they cooperate: {A}'s {a} supports {B}'s {b}, an ease you can lean on.",
  hard: "Between you they clash: {A}'s {a} presses on {B}'s {b}, which brings both friction and fascination.",
};
