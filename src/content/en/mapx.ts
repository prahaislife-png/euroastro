// Europe Map readings beyond the one-liners: what each planet's line does for
// each theme, and how to use it.
import type { PlanetId } from "@/lib/engine/core";
import type { Theme } from "@/lib/engine/lines";

export const lineTheme: Record<PlanetId, Record<Theme, string>> = {
  sun: {
    love: "You are confident and visible here, which makes you easy to notice and easy to like. Relationships that start here centre on you, so leave room for the other person.",
    career: "This is where you are seen. Leadership, a public role and recognition come more easily than at home.",
    rest: "The Sun energises rather than rests. Good for a holiday that recharges your sense of self, less for doing nothing.",
    growth: "Being here makes you more yourself. A good place to find out what you actually want.",
  },
  moon: {
    love: "People here feel familiar quickly, and bonds become family-like. Lovely for closeness, though moods run stronger.",
    career: "Work with the public, with care, food, homes or children suits this place. Your instinct for what people need is sharper here.",
    rest: "One of the best lines for rest. You sleep well, feel held and find it easy to belong.",
    growth: "Growth here is inward: you learn what you need and where your habits come from.",
  },
  mercury: {
    love: "You meet people through talk here: classes, work, messages. Good for friendship first.",
    career: "Writing, teaching, selling, coding, deals: anything that runs on words and contacts runs faster here.",
    rest: "Your mind stays busy here. Fine for a city break, poor for switching off.",
    growth: "A place to study, learn a language and collect new ideas.",
  },
  venus: {
    love: "The classic line for love. You are at your most attractive and relaxed, and affection finds you without effort.",
    career: "Work that depends on taste, charm or goodwill does well here: design, hospitality, anything client-facing.",
    rest: "Life is simply pleasant here. Good food, good company and an easy rhythm.",
    growth: "You learn to enjoy things here, and to value yourself. Gentle growth, not dramatic.",
  },
  mars: {
    love: "Attraction is strong and quick here, and so are arguments. Exciting, not peaceful.",
    career: "You work hard and compete well here. Good for a launch, a sport or a demanding job, with a risk of burning out.",
    rest: "Not a place to rest: you feel restless and on edge. Come here to do, not to recover.",
    growth: "You find courage here. A good place to prove something to yourself.",
  },
  jupiter: {
    love: "You meet generous, open people here, and relationships widen your world. Easy and optimistic.",
    career: "One of the best lines for work. Doors open, people help, and you think bigger.",
    rest: "You feel fortunate and at ease here. A good place for a long, happy stay.",
    growth: "The line of growth: study, travel, new beliefs and a larger life.",
  },
  saturn: {
    love: "Relationships here are serious and slow. What lasts here is solid, but it can feel lonely before it feels safe.",
    career: "Long, patient effort pays off here. You are given responsibility and judged by results. Good for building a reputation over years.",
    rest: "Not restful. You feel the weight of duty here; come with a task, not for a holiday.",
    growth: "You grow up here. It asks for discipline and gives self-respect in return.",
  },
  uranus: {
    love: "Exciting, unusual and unpredictable. Relationships here need plenty of freedom.",
    career: "Good for technology, independent work and sudden changes of direction. Not for stability.",
    rest: "Stimulating rather than restful. You may sleep less and think more.",
    growth: "A place to reinvent yourself. Expect to leave different from how you arrived.",
  },
  neptune: {
    love: "Romantic and dreamy. Feelings are tender and idealised, so let time show what is real.",
    career: "Good for art, music, care and anything inspired. Practical ambitions tend to drift.",
    rest: "Deeply restful, especially near water. A place to retreat and dream.",
    growth: "Spiritual and imaginative growth. Keep one foot on the ground.",
  },
  pluto: {
    love: "Intense and consuming. Relationships here change you; they are rarely light.",
    career: "A place for ambition at depth: influence is possible, and so is pressure.",
    rest: "Not restful. Things come to the surface here.",
    growth: "A place of deep change. Come when you are ready for a turning point.",
  },
};

export const lineUse: Record<PlanetId, string> = {
  sun: "Go when you need confidence or visibility: to present, to lead, to be chosen.",
  moon: "Go when you need to rest, to be looked after, or to decide where home is.",
  mercury: "Go to study, to write, to network or to close a deal.",
  venus: "Go for love, for pleasure and for anything that needs charm.",
  mars: "Go with a goal and a deadline. Keep visits short and active.",
  jupiter: "Go when you want luck on your side: applications, launches, long stays.",
  saturn: "Go to build something that must last. Bring patience and company.",
  uranus: "Go when you want change. Do not sign anything long-term on the first visit.",
  neptune: "Go to rest, create or heal. Leave the big practical decisions for home.",
  pluto: "Go when something has to end or begin. Not for a casual trip.",
};

export const cityVerdict = {
  goodFor: "Good for {themes}",
  demanding: "Demanding",
  neutral: "Neutral ground",
  both: "Suits you both for {theme}",
  reasonYou: "{name}: {lines}",
  none: "no lines nearby",
};
