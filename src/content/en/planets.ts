import type { PlanetId } from "@/lib/engine/core";
import type { PointId, AspectId, AspectNature } from "@/lib/engine/chart";

type PointText = {
  name: string;
  glyph: string;
  /** "your ..." phrase naming what the point stands for. */
  stands: string;
  /** Area of life touched when a transit reaches this point. */
  transitArea: string;
};

export const points: Record<PointId, PointText> = {
  sun: { name: "Sun", glyph: "☉", stands: "your sense of self and purpose", transitArea: "Your identity, confidence and direction are in focus: who you are becoming matters more than what you have been." },
  moon: { name: "Moon", glyph: "☽", stands: "your feelings and need for safety", transitArea: "Your emotional life, home and closest bonds are in focus: needs you usually manage quietly ask to be heard." },
  mercury: { name: "Mercury", glyph: "☿", stands: "your thinking and way of speaking", transitArea: "Your thinking, plans and conversations are in focus: how you learn, decide and make yourself understood." },
  venus: { name: "Venus", glyph: "♀", stands: "your way of loving and what you value", transitArea: "Love, friendship and what you find worth having are in focus: who you choose and how you let yourself be chosen." },
  mars: { name: "Mars", glyph: "♂", stands: "your drive and how you go after things", transitArea: "Your energy, desire and willingness to act are in focus: where you push, compete and stand your ground." },
  jupiter: { name: "Jupiter", glyph: "♃", stands: "your optimism and appetite for growth", transitArea: "Your hopes, beliefs and sense of opportunity are in focus: what you trust and where you want to expand." },
  saturn: { name: "Saturn", glyph: "♄", stands: "your sense of duty and long-term structure", transitArea: "Your commitments, limits and long-term structures are in focus: what you are responsible for and what you are building." },
  uranus: { name: "Uranus", glyph: "♅", stands: "your need for freedom and change", transitArea: "Your independence and appetite for change are in focus: where you refuse to keep doing things the old way." },
  neptune: { name: "Neptune", glyph: "♆", stands: "your imagination and ideals", transitArea: "Your ideals, imagination and longing are in focus: what you dream of and where you may be seeing what you wish for." },
  pluto: { name: "Pluto", glyph: "♇", stands: "your capacity for deep change", transitArea: "Your relationship with power, control and renewal is in focus: what must end so that something truer can start." },
  asc: { name: "Ascendant", glyph: "Asc", stands: "the way you meet the world", transitArea: "The way you present yourself and approach life is in focus: your appearance, your manner and your first moves." },
  mc: { name: "Midheaven", glyph: "MC", stands: "your public role and direction", transitArea: "Your work, reputation and direction in the world are in focus: what you are known for and where you are heading." },
};

export const planetIds = Object.keys(points).filter((k) => k !== "asc" && k !== "mc") as PlanetId[];

export const aspectNames: Record<AspectId, { name: string; verb: string; glyph: string }> = {
  conjunction: { name: "conjunction", verb: "joins", glyph: "☌" },
  opposition: { name: "opposition", verb: "opposes", glyph: "☍" },
  trine: { name: "trine", verb: "trines", glyph: "△" },
  square: { name: "square", verb: "squares", glyph: "□" },
  sextile: { name: "sextile", verb: "sextiles", glyph: "✶" },
};

/** Natal aspects: {a} and {b} are "your ..." phrases from points[].stands. */
export const natalAspect: Record<AspectNature, string> = {
  conjunction: "{A} and {B} sit together in your chart, so {a} and {b} act as one. You rarely experience one without the other, which gives this part of you unusual force and focus.",
  soft: "{A} and {B} support each other in your chart: {a} flows easily into {b}. This is a talent you may take for granted because it has never cost you effort.",
  hard: "{A} and {B} pull against each other in your chart: {a} has to negotiate with {b}. The friction is real, and it is also where much of your drive and character comes from.",
};

/** What each slow planet does by transit, by aspect nature. */
export const transitAction: Record<"jupiter" | "saturn" | "uranus" | "neptune" | "pluto", Record<AspectNature, { does: string; advice: string }>> = {
  jupiter: {
    conjunction: { does: "Jupiter arrives with a once-in-twelve-years push to grow here. Doors open, confidence rises and things you start now tend to expand.", advice: "Say yes to the bigger version, and keep an eye on over-promising." },
    soft: { does: "Jupiter lends an easy tailwind: goodwill, luck in timing and a wider view. It will not force anything, so it rewards those who reach for it.", advice: "Ask, apply, travel, learn. Opportunities come to those who make a move." },
    hard: { does: "Jupiter stretches you: restlessness, big ideas and a pull towards more than fits. It is growth with a risk of overdoing it.", advice: "Take the opportunity, but check the size. More is not always better." },
  },
  saturn: {
    conjunction: { does: "Saturn sits down beside you and asks for a serious look. Things feel heavier and more real; what is built now is built to last.", advice: "Commit to less and do it properly. Decide what deserves your next few years." },
    soft: { does: "Saturn steadies you: effort pays off, routines hold and people trust your reliability. It is quiet, productive time.", advice: "Put structure around something you care about. Small, regular work compounds now." },
    hard: { does: "Saturn tests the structure: delays, extra responsibility and honest feedback show where something is not solid enough.", advice: "Do not force it and do not quit. Fix the foundations, set limits and pace yourself." },
  },
  uranus: {
    conjunction: { does: "Uranus brings a jolt of change. Something you thought was settled wakes up, and the urge to live more truly becomes hard to ignore.", advice: "Leave room in your plans. Experiment in small steps before you overturn everything." },
    soft: { does: "Uranus refreshes you: new people, new tools and unexpected openings arrive without much disruption.", advice: "Try the new approach. This is change you can choose rather than change that chooses you." },
    hard: { does: "Uranus shakes the routine. Restlessness and surprises push you to break a pattern that has grown too tight.", advice: "Notice what you are bored of or fighting against. Change it deliberately before it changes abruptly." },
  },
  neptune: {
    conjunction: { does: "Neptune washes over this part of your life. Certainties soften, imagination and sensitivity rise, and old goals may lose their grip.", advice: "Give yourself time and quiet. Avoid binding decisions while the picture is still foggy." },
    soft: { does: "Neptune brings inspiration and gentleness: creativity, empathy and a sense of meaning come more easily.", advice: "Make art, rest more, help someone. Follow what moves you." },
    hard: { does: "Neptune blurs the lines. Confusion, wishful thinking or tiredness show where you have been running on an ideal rather than on what is real.", advice: "Check facts, ask plainly and keep promises small. Clarity returns; do not chase it." },
  },
  pluto: {
    conjunction: { does: "Pluto works slowly and thoroughly. Something central is being remade: what no longer fits falls away, and you find out what you are made of.", advice: "Let go of what is already ending. Put your energy into what is still alive." },
    soft: { does: "Pluto gives you depth and staying power. You can change a habit, a role or a situation at the root, without a crisis to force it.", advice: "Use the strength. Tackle the thing you have been circling for years." },
    hard: { does: "Pluto applies pressure. Power struggles, strong feelings or a situation you cannot control push you to change from the inside.", advice: "Do not grip harder. Be honest about what you want and what you fear, and release the rest." },
  },
};

/** The planet's own cycle (for example Saturn returning to its birth position). */
export const cycleNote: Record<"jupiter" | "saturn" | "uranus" | "neptune" | "pluto", string> = {
  jupiter: "This is part of your own Jupiter cycle, the twelve-year rhythm of growth and new horizons.",
  saturn: "This is part of your own Saturn cycle, the roughly seven-year checkpoints at which life asks what you are building and whether it still fits.",
  uranus: "This is part of your own Uranus cycle, a once-in-a-lifetime stage that asks for more freedom and honesty with yourself.",
  neptune: "This is part of your own Neptune cycle, a slow turning point in what you believe in and long for.",
  pluto: "This is part of your own Pluto cycle, a slow turning point in how you hold power and let things go.",
};
