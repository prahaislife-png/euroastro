type HouseText = {
  name: string;
  /** Short noun phrase for the area of life. */
  area: string;
  /** "{Planet} in your ... house" reading; {planet} and {stands} are filled in. */
  placement: string;
  newMoon: string;
  fullMoon: string;
  /** The month when the Sun crosses this house, counted from your Sun sign. */
  season: string;
  retrograde: string;
};

export const houses: HouseText[] = [
  {
    name: "1st house", area: "identity and how you come across",
    placement: "{planet} in your 1st house puts {stands} right on the surface. People notice it in you at once, and you grow by owning it openly.",
    newMoon: "A fresh start for you personally: a new look, a new approach or a decision to put yourself first for once.",
    fullMoon: "Something about who you are and what you want becomes clear, often through another person's reaction.",
    season: "The Sun returns to your own sign. Energy and visibility come back; it is your personal new year and a good month to begin things under your own name.",
    retrograde: "you rethink how you present yourself and what you have been saying yes to",
  },
  {
    name: "2nd house", area: "values, belongings and self-worth",
    placement: "{planet} in your 2nd house ties {stands} to what you value and what makes you feel secure. You grow by trusting your own worth.",
    newMoon: "A good moment to decide what is worth your time and effort, and to start treating your skills as valuable.",
    fullMoon: "A question of worth comes to a head: what you give, what you get and whether the balance is right.",
    season: "The pace slows. This month is about consolidating: looking after what you have, enjoying it and deciding what is worth keeping.",
    retrograde: "you review what you value and tidy up loose ends around belongings and commitments",
  },
  {
    name: "3rd house", area: "communication, learning and everyday surroundings",
    placement: "{planet} in your 3rd house brings {stands} into how you think, talk and move through your neighbourhood. You grow by staying curious.",
    newMoon: "Start a course, a writing habit or a conversation you have been putting off. Short trips and new contacts go well.",
    fullMoon: "News arrives or a conversation reaches its point. Something you have been thinking over wants to be said.",
    season: "A busy, talkative month: messages, short trips, siblings and neighbours. Learn something and say what you think.",
    retrograde: "old conversations resurface and messages need a second read before you send them",
  },
  {
    name: "4th house", area: "home, family and roots",
    placement: "{planet} in your 4th house places {stands} at the base of your life: home, family and where you come from. You grow by making a place that is truly yours.",
    newMoon: "A new chapter at home: a move, a change in the household or a decision to put down roots.",
    fullMoon: "Family or home matters come to a head. You see what you need in order to feel settled.",
    season: "You turn inward. Home, family and rest need your attention this month, and time spent there pays back all year.",
    retrograde: "you revisit home and family questions and things from the past ask to be settled",
  },
  {
    name: "5th house", area: "romance, creativity and play",
    placement: "{planet} in your 5th house pours {stands} into romance, creative work and whatever you do for joy. You grow by taking play seriously.",
    newMoon: "Begin something for the pleasure of it: a creative project, a flirtation, a hobby. Children may bring news.",
    fullMoon: "A romance or creative project reaches a peak. Let yourself be seen and enjoy it.",
    season: "The most playful month of your year. Romance, creativity and fun are favoured; do things simply because you love them.",
    retrograde: "an old flame, an abandoned project or a forgotten pleasure comes back for a second look",
  },
  {
    name: "6th house", area: "daily work, routines and being useful",
    placement: "{planet} in your 6th house brings {stands} into your daily work and routines. You grow by caring about how the ordinary days are lived.",
    newMoon: "Reset a routine. A new way of organising your days, your work or your habits starts well now.",
    fullMoon: "Your workload or routine reaches a limit and shows what needs to change in the everyday.",
    season: "A month for getting organised. Work, habits and practical details ask for attention, and small improvements stick.",
    retrograde: "you rework routines and catch up on tasks that slipped through",
  },
  {
    name: "7th house", area: "partnership and close one-to-one bonds",
    placement: "{planet} in your 7th house means you meet {stands} through partners and close allies. You grow by choosing people who bring out your best.",
    newMoon: "A new start in partnership: meeting someone, renewing a commitment or beginning a collaboration.",
    fullMoon: "A relationship comes into sharp focus. What you need from the other person, and what they need from you, is plain to see.",
    season: "Other people take centre stage. Partnership, cooperation and honest one-to-one conversations define this month.",
    retrograde: "you renegotiate agreements and people from the past may get back in touch",
  },
  {
    name: "8th house", area: "intimacy, trust and deep change",
    placement: "{planet} in your 8th house draws {stands} into intimacy, trust and the things you share with others. You grow by letting someone all the way in.",
    newMoon: "A quiet beginning in trust and closeness. A good time to clear the air, share a burden or let an old chapter end.",
    fullMoon: "Something hidden comes to light in a close bond or a shared commitment. Honesty brings relief.",
    season: "A deeper, more private month. Trust, closeness and what you share with others matter more than outward progress.",
    retrograde: "you look again at shared commitments and at what you have been keeping to yourself",
  },
  {
    name: "9th house", area: "travel, study and belief",
    placement: "{planet} in your 9th house sends {stands} out towards travel, study and the search for meaning. You grow by going further than is comfortable.",
    newMoon: "Book the trip, start the course, widen the view. A new outlook begins with one step beyond the familiar.",
    fullMoon: "A journey, a study or a belief reaches a turning point. You see how far you have come.",
    season: "Your horizon widens. Travel, learning and big questions are favoured this month; plan something that stretches you.",
    retrograde: "travel plans change and you return to a subject or a belief you thought you had finished with",
  },
  {
    name: "10th house", area: "career, reputation and direction",
    placement: "{planet} in your 10th house lifts {stands} into public view. It shapes your work and what you are known for, and you grow by taking your ambitions seriously.",
    newMoon: "A new start in your work or public role. Set a goal that you would be proud to be known for.",
    fullMoon: "Your work is noticed. A result, a recognition or a decision about your direction arrives.",
    season: "The most visible month of your year. Work, recognition and long-term goals come first; step forward.",
    retrograde: "you reconsider your direction and unfinished work matters return to your desk",
  },
  {
    name: "11th house", area: "friends, community and hopes",
    placement: "{planet} in your 11th house carries {stands} into friendships, groups and your hopes for the future. You grow by finding your people.",
    newMoon: "Join, gather, invite. New friends and a new shared goal start small and grow.",
    fullMoon: "A friendship or group matter culminates. You see who is really on your side and what you are hoping for.",
    season: "A sociable month. Friends, networks and shared plans carry you; say yes to invitations.",
    retrograde: "old friends reappear and you rethink which groups and goals still fit",
  },
  {
    name: "12th house", area: "rest, solitude and the inner life",
    placement: "{planet} in your 12th house keeps {stands} in the background, working quietly. You grow through solitude, imagination and time away from the noise.",
    newMoon: "A quiet reset. Rest, retreat and let an intention form in private before you share it.",
    fullMoon: "Something you have been carrying quietly comes to the surface and can be released.",
    season: "The quiet month before your birthday season. Rest, reflect and finish things; you are clearing space for a new year.",
    retrograde: "you slow down, sleep on decisions and tie up things in private",
  },
];
