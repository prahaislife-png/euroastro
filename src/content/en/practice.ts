// Remedies: one simple, repeatable practice for each planet. Used wherever a
// reading names a planet that needs attention.
import type { PointId } from "@/lib/engine/chart";
import type { Element } from "@/lib/engine/core";

export const practice: Record<PointId, string> = {
  sun: "Sunday is the Sun's day. Start it with ten minutes outdoors in the morning light, and do one thing that is purely your own choice.",
  moon: "Monday is the Moon's day. Keep one evening a week quiet: cook something simple, call family, sleep early.",
  mercury: "Wednesday is Mercury's day. Write down what is on your mind for ten minutes, then send the one message you have been putting off.",
  venus: "Friday is Venus's day. Do one thing for beauty or affection: flowers on the table, a sincere compliment, unhurried time with someone you love.",
  mars: "Tuesday is Mars's day. Move your body hard for twenty minutes before you answer anything that made you angry.",
  jupiter: "Thursday is Jupiter's day. Learn something for half an hour, or give your time or knowledge to someone who needs it.",
  saturn: "Saturday is Saturn's day. Finish one task you have been avoiding, and do something useful for an older person.",
  uranus: "Change one small routine each week: a new route, a new tool, a new person to talk to. Small freedoms prevent big ruptures.",
  neptune: "Give yourself fifteen minutes of quiet every day: water, music, or a walk without your phone.",
  pluto: "Once a month, write down what you are ready to let go of, then get rid of the page and one object that belongs to that chapter.",
  asc: "Once a week, do something visible that is fully your own choice: how you dress, what you say, where you go.",
  mc: "Once a week, spend an hour on the work you want to be known for, not the work that is merely urgent.",
};

/** When one element is thin in a chart: how to add it on purpose. */
export const elementRemedy: Record<Element, { lack: string; remedy: string }> = {
  fire: { lack: "Fire is the thinnest element in your chart, so enthusiasm and quick starts do not come by themselves.", remedy: "Add fire on purpose: begin before you feel ready, exercise in the morning, and spend time with people who say yes quickly." },
  earth: { lack: "Earth is the thinnest element in your chart, so routine and follow-through take effort.", remedy: "Add earth on purpose: fixed mealtimes, one list a day, and finishing small things before starting new ones." },
  air: { lack: "Air is the thinnest element in your chart, so stepping back to think things through takes effort.", remedy: "Add air on purpose: talk a decision through with someone neutral, write the pros and cons, and sleep on it." },
  water: { lack: "Water is the thinnest element in your chart, so naming feelings, yours and other people's, takes effort.", remedy: "Add water on purpose: ask people how they feel and wait for the answer, and note one feeling of your own each evening." },
};

export const labels = {
  means: "What this means",
  todo: "What to do",
  remedy: "Remedy",
  remedies: "Your remedies",
  remediesIntro: "Simple practices for the planets that ask most of you. They work by repetition, not by magic: pick one and keep it for a month.",
};
