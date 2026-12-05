import type { PlanetId } from "@/lib/engine/core";
import type { LineAngle, Theme } from "@/lib/engine/lines";

export const themes: Record<Theme, { name: string; question: string; intro: string }> = {
  love: { name: "Love", question: "Where is love easiest?", intro: "Places where your chart favours warmth, attraction and partnership." },
  career: { name: "Career", question: "Where are you noticed?", intro: "Places where your chart favours ambition, visibility and getting things done." },
  rest: { name: "Rest", question: "Where can you exhale?", intro: "Places where your chart favours ease, comfort and feeling at home." },
  growth: { name: "Growth", question: "Where do you expand?", intro: "Places where your chart favours learning, adventure and personal change." },
};

export const angleNames: Record<LineAngle, { name: string; short: string; frame: string }> = {
  asc: { name: "Ascendant line", short: "Rising", frame: "On a rising line the planet colours you: how you feel in your body there and how people see you." },
  dsc: { name: "Descendant line", short: "Setting", frame: "On a setting line the planet colours your relationships: who you meet there and what partnership is like." },
  mc: { name: "Midheaven line", short: "Overhead", frame: "On an overhead line the planet colours your public life: work, reputation and direction." },
  ic: { name: "IC line", short: "Underfoot", frame: "On an underfoot line the planet colours your private life: home, belonging and your inner base." },
};

/** What each planet's lines feel like in general. */
export const linePlanet: Record<PlanetId, string> = {
  sun: "Sun lines are places where you feel more like yourself. Confidence, vitality and a sense of purpose come more easily, and you tend to be noticed.",
  moon: "Moon lines feel familiar, even on a first visit. Emotions run closer to the surface, and the place tends to offer care, comfort and a sense of belonging.",
  mercury: "Mercury lines are lively and talkative. Ideas, contacts, study and trade flow; it is a good place to learn, write and make connections.",
  venus: "Venus lines are the classic lines of pleasure and affection. Life feels more beautiful, people are kinder, and romance and friendship are easy to find.",
  mars: "Mars lines run hot. You have more energy and courage and get a great deal done, but tempers and competition rise too. Good for effort, less good for rest.",
  jupiter: "Jupiter lines are generous. Opportunities, optimism and helpful people appear, and you feel free to think bigger. The most widely loved lines on any map.",
  saturn: "Saturn lines are serious. Life there asks for discipline and patience and can feel lonely at first, but what you build lasts. Better for a project than for a holiday.",
  uranus: "Uranus lines are electric and unpredictable. They bring freedom, unusual people and sudden change: exciting for reinvention, restless for routine.",
  neptune: "Neptune lines are dreamy. Imagination, spirituality and compassion grow, while practical matters blur. Lovely for art and retreat, vague for firm plans.",
  pluto: "Pluto lines are intense. They strip things back to what matters and can change you deeply. Powerful for a turning point, heavy for everyday ease.",
};

/** One-line reading for each planet on each angle. */
export const lineCombo: Record<PlanetId, Record<LineAngle, string>> = {
  sun: {
    asc: "You shine here: more confident, more energetic and more visibly yourself.",
    dsc: "You attract confident, generous people here, and partners help you see your own worth.",
    mc: "A place to be recognised. Leadership and a public role come naturally here.",
    ic: "You feel proud and at home here, a strong base for a life centred on what matters to you.",
  },
  moon: {
    asc: "You are softer and more open here, and people respond by looking after you.",
    dsc: "You meet caring, familiar-feeling people here; bonds form quickly and feel like family.",
    mc: "Your caring side becomes your public face here. Work with people and the public is favoured.",
    ic: "One of the best lines for a home. You feel rooted, safe and emotionally fed here.",
  },
  mercury: {
    asc: "Your mind speeds up here. You are witty, curious and good at making contacts.",
    dsc: "You meet clever, talkative people here. Good for partnerships built on ideas.",
    mc: "A place for writing, teaching, trading and being heard. Your words carry further.",
    ic: "A stimulating base: a home full of books, visitors and conversation.",
  },
  venus: {
    asc: "You are at your most attractive and at ease here. People warm to you without effort.",
    dsc: "The classic love line. Romance, good company and lasting partnership are favoured here.",
    mc: "Charm helps your work here. Good for art, design and anything that depends on being liked.",
    ic: "A beautiful, peaceful home life. A place to live well and be content.",
  },
  mars: {
    asc: "You feel strong and bold here, with energy to spare. Channel it or it turns into impatience.",
    dsc: "Relationships here are passionate and direct, with more sparks and more arguments.",
    mc: "A place to compete and achieve. Ambition is rewarded, and so is hard work.",
    ic: "Home life is busy and can be tense here. Better for a renovation than for a rest.",
  },
  jupiter: {
    asc: "You feel lucky, generous and optimistic here. Life opens up and so do you.",
    dsc: "You meet helpful, big-hearted people here. Partnerships bring growth and good fortune.",
    mc: "One of the best lines for work. Opportunities and recognition come more easily.",
    ic: "A happy, spacious home. You feel fortunate and at peace here.",
  },
  saturn: {
    asc: "You take yourself seriously here. Lonely at times, but strong for building discipline.",
    dsc: "Relationships here are serious and tested. Commitment lasts, lightness takes effort.",
    mc: "A place for long, hard, lasting work. Authority comes with responsibility.",
    ic: "Home here can feel heavy or duty-bound. Good for putting down careful, permanent roots.",
  },
  uranus: {
    asc: "You feel free to reinvent yourself here. Expect to surprise people, including yourself.",
    dsc: "You meet unusual, independent people here. Exciting bonds, with plenty of space in them.",
    mc: "A place for unconventional work and sudden changes of direction.",
    ic: "A restless home. Good for a fresh start, less good for settling down.",
  },
  neptune: {
    asc: "You are more sensitive and imaginative here. Inspiring, though you can lose focus.",
    dsc: "Romance is dreamy and idealised here. Enchanting, and worth a reality check.",
    mc: "A place for art, healing work and ideals. Practical ambitions can drift.",
    ic: "A peaceful retreat, ideally near water. A place to rest and dream.",
  },
  pluto: {
    asc: "You feel powerful and exposed here. A place that changes how you see yourself.",
    dsc: "Relationships here are intense and transforming. Nothing stays on the surface.",
    mc: "A place for ambition at full depth. Influence comes, along with pressure.",
    ic: "A place to face the past and rebuild your foundations. Deep, not easy.",
  },
};
