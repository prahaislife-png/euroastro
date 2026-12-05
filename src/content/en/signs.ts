import type { SignId, Element, Mode } from "@/lib/engine/core";

type SignText = {
  name: string;
  glyph: string;
  dates: string;
  keywords: string;
  /** One line for teasers and share cards. */
  sunShort: string;
  moonShort: string;
  risingShort: string;
  sun: string;
  moon: string;
  rising: string;
  mercury: string;
  venus: string;
  mars: string;
  /** How a new or full moon in this sign feels, used when the birth time is unknown. */
  lunation: string;
  /** How a point in this sign meets a transit: completes "a sign that ...". */
  style: string;
};

export const signs: Record<SignId, SignText> = {
  aries: {
    name: "Aries", glyph: "♈︎", dates: "21 March to 19 April", keywords: "direct, brave, quick to start",
    sunShort: "You come alive when you go first.",
    moonShort: "You feel safe when you can act on a feeling straight away.",
    risingShort: "People meet your energy before they meet you.",
    sun: "With the Sun in Aries you are at your best at the start of things. You would rather try and adjust than plan and wait, and your honesty is a kind of generosity: people always know where they stand with you. Your growing edge is patience with slower rhythms, including your own on the days when the spark is low.",
    moon: "An Aries Moon feels everything fast and wants to do something about it at once. You recover quickly from upsets, rarely hold grudges and need room to move when emotions run high. Comfort for you looks like freedom: a walk, a challenge, a clean decision.",
    rising: "Aries rising gives you a brisk, open manner. You enter rooms head first, speak plainly and tend to be handed the lead whether or not you asked for it. Life keeps teaching you that courage and consideration can travel together.",
    mercury: "You think on your feet and say it straight. Debate sharpens you; long preambles lose you.",
    venus: "You love with enthusiasm and like a little chase. Affection is shown by doing, daring and showing up.",
    mars: "Your drive is at home here: fast, competitive and honest. You work best in bursts with a clear target.",
    lunation: "the urge to begin, speak up and move",
    style: "meets things head-on, so you are likely to respond fast and directly",
  },
  taurus: {
    name: "Taurus", glyph: "♉︎", dates: "20 April to 20 May", keywords: "steady, sensual, loyal",
    sunShort: "You build things that last, at your own pace.",
    moonShort: "You feel safe when life is calm, warm and well fed.",
    risingShort: "You come across as calm, grounded and hard to rush.",
    sun: "With the Sun in Taurus you are patient, practical and deeply loyal to what you love. You trust what you can touch and taste, and you have a gift for making ordinary life feel rich. Change is not your enemy, but you want to choose its timing; the growing edge is knowing when holding on has become holding back.",
    moon: "A Taurus Moon needs steadiness: familiar places, good food, physical closeness and time. You are slow to upset and slow to forgive, and your presence calms other people. Comfort for you is sensory and simple.",
    rising: "Taurus rising gives you an unhurried, reassuring presence. People sense that you mean what you say and will still be here tomorrow. Life asks you to stay open to change that you did not plan.",
    mercury: "You think things through and rarely change your mind once it is made. Your words are plain, practical and trusted.",
    venus: "Venus is at home here: you love through touch, loyalty and shared comfort, and you take your time committing.",
    mars: "Your drive is slow to start and very hard to stop. You win by endurance rather than speed.",
    lunation: "slowing down, enjoying what you have and making something solid",
    style: "moves at its own pace, so you will want to hold your ground and change only what you choose",
  },
  gemini: {
    name: "Gemini", glyph: "♊︎", dates: "21 May to 20 June", keywords: "curious, quick, sociable",
    sunShort: "You stay young by staying curious.",
    moonShort: "You feel safe when you can talk it through.",
    risingShort: "You come across as bright, chatty and interested in everything.",
    sun: "With the Sun in Gemini you live through questions, conversations and connections. You learn fast, link ideas that nobody else would put together and can speak to almost anyone. Variety feeds you; the growing edge is staying with one thing long enough to find its depth.",
    moon: "A Gemini Moon processes feelings by naming them. You need news, messages, humour and mental movement, and you can feel two things at once without contradiction. Comfort for you is a good talk with someone who keeps up.",
    rising: "Gemini rising gives you a light, alert, youthful manner. You ask questions, gather stories and make introductions wherever you go. Life invites you to let people see the quieter mind behind the quick one.",
    mercury: "Mercury is at home here: quick, witty and endlessly interested. You learn by talking and reading widely.",
    venus: "You love with words and wit. Shared jokes and good conversation matter more to you than grand gestures.",
    mars: "Your energy scatters across many projects and is at its best when it can switch between them.",
    lunation: "conversations, short trips and fresh information",
    style: "handles change by talking, learning and keeping its options open",
  },
  cancer: {
    name: "Cancer", glyph: "♋︎", dates: "21 June to 22 July", keywords: "caring, protective, intuitive",
    sunShort: "You make a home wherever you care.",
    moonShort: "You feel safe when your people are close and looked after.",
    risingShort: "You come across as gentle, watchful and kind.",
    sun: "With the Sun in Cancer you lead with feeling and memory. You look after people almost by reflex and you read a room before a word is spoken. Your strength is loyalty to those you call family, chosen or given; the growing edge is letting yourself be looked after too.",
    moon: "The Moon is at home in Cancer: your emotional life is deep, tidal and closely tied to home and family. You remember how things felt, and you need a private place to return to. Comfort for you is belonging.",
    rising: "Cancer rising gives you a soft, approachable manner with a protective shell that opens slowly. People confide in you. Life asks you to build a base that is truly yours.",
    mercury: "You think with your feelings and remember everything. You speak carefully and listen even better.",
    venus: "You love by caring: cooking, remembering, protecting. You need to feel safe before you open up.",
    mars: "Your drive is indirect and persistent, and fiercest when someone you love needs defending.",
    lunation: "home, family and what makes you feel safe",
    style: "protects what it loves first, so home and the people close to you colour how this feels",
  },
  leo: {
    name: "Leo", glyph: "♌︎", dates: "23 July to 22 August", keywords: "warm, proud, creative",
    sunShort: "You are generous with your light, and it shows.",
    moonShort: "You feel safe when you are seen and appreciated.",
    risingShort: "You come across as warm, confident and hard to overlook.",
    sun: "The Sun is at home in Leo: you are warm, expressive and happiest when you can put your whole heart into something. You give generously and expect loyalty in return. Your growing edge is trusting that you matter even when no one is clapping.",
    moon: "A Leo Moon needs warmth, play and recognition. Your feelings are big and sincere, and you are deeply hurt by being ignored. Comfort for you is being celebrated by people you love, and celebrating them back.",
    rising: "Leo rising gives you presence. You carry yourself with a natural dignity and people look to you without quite knowing why. Life asks you to lead from the heart rather than from pride.",
    mercury: "You speak with colour and conviction, and you tell a story well. You think in big pictures.",
    venus: "You love grandly and loyally. Romance, attention and generous gestures are your language.",
    mars: "Your drive is proud and steady. You work hardest for things you can put your name to.",
    lunation: "play, creativity and letting yourself be seen",
    style: "needs to stay true to its heart, so pride and self-expression are part of the story",
  },
  virgo: {
    name: "Virgo", glyph: "♍︎", dates: "23 August to 22 September", keywords: "precise, helpful, thoughtful",
    sunShort: "You make things better by paying attention.",
    moonShort: "You feel safe when things are in order and you are useful.",
    risingShort: "You come across as neat, modest and quietly capable.",
    sun: "With the Sun in Virgo you notice what others miss and you care about doing things properly. You show love by being useful, and your standards are high because you see what is possible. The growing edge is offering yourself the same kindness you give everyone else.",
    moon: "A Virgo Moon settles through order, routine and small acts of care. You worry because you care, and you feel better once you have a plan. Comfort for you is a tidy space, a clear task and someone who notices the details too.",
    rising: "Virgo rising gives you a composed, observant, helpful manner. People trust you with the fine print. Life asks you to let good enough be good enough.",
    mercury: "Mercury is strong here: analytical, exact and practical. You edit as you think.",
    venus: "You love through thoughtful acts and reliability. You notice what your partner needs before they ask.",
    mars: "Your energy is methodical. You get a great deal done by doing it properly, step by step.",
    lunation: "sorting, refining and looking after the daily routine",
    style: "copes by analysing and improving, so the temptation is to fix every detail",
  },
  libra: {
    name: "Libra", glyph: "♎︎", dates: "23 September to 22 October", keywords: "fair, charming, relational",
    sunShort: "You find yourself in good company.",
    moonShort: "You feel safe when there is harmony around you.",
    risingShort: "You come across as gracious, agreeable and easy to like.",
    sun: "With the Sun in Libra you think in pairs: you weigh both sides, look for what is fair and are at your best in partnership. You have an eye for beauty and a gift for putting people at ease. The growing edge is saying what you want before the scales have finished moving.",
    moon: "A Libra Moon needs peace, beauty and companionship. Conflict unsettles you physically, and you will work hard to restore balance. Comfort for you is a calm room and a person who meets you halfway.",
    rising: "Libra rising gives you charm and tact. You adapt to others smoothly and people feel considered around you. Life asks you to keep your own centre while you do it.",
    mercury: "You think by comparing and you speak diplomatically. You see every side, which can slow a decision.",
    venus: "Venus is at home here: you love with grace, fairness and romance, and you bloom in a committed pair.",
    mars: "Your drive works through cooperation and persuasion. You fight best for fairness.",
    lunation: "partnership, fairness and restoring balance",
    style: "looks for balance and for the other person's view, so decisions may take time",
  },
  scorpio: {
    name: "Scorpio", glyph: "♏︎", dates: "23 October to 21 November", keywords: "intense, private, perceptive",
    sunShort: "You go deep or you do not go at all.",
    moonShort: "You feel safe when you can trust completely.",
    risingShort: "You come across as magnetic, reserved and hard to read.",
    sun: "With the Sun in Scorpio you want the truth under the surface. You commit completely, feel intensely and keep your own counsel. You are remarkably resilient: endings do not frighten you, because you know how to begin again. The growing edge is trusting without testing.",
    moon: "A Scorpio Moon feels in absolutes and shares slowly. You sense what is unsaid and you need privacy and loyalty in equal measure. Comfort for you is a bond where nothing has to be hidden.",
    rising: "Scorpio rising gives you a quiet intensity. You watch before you speak and people sense depth, even when you say little. Life asks you to let others in before they have proved everything.",
    mercury: "You think like an investigator and say less than you know. You are hard to fool.",
    venus: "You love all or nothing. Depth, loyalty and honesty matter far more to you than charm.",
    mars: "Mars is strong here: focused, strategic and unstoppable once committed.",
    lunation: "honesty, letting go and what lies under the surface",
    style: "feels things intensely and in private, so much of this happens below the surface",
  },
  sagittarius: {
    name: "Sagittarius", glyph: "♐︎", dates: "22 November to 21 December", keywords: "free, hopeful, frank",
    sunShort: "You need a horizon to walk towards.",
    moonShort: "You feel safe when you are free to roam.",
    risingShort: "You come across as cheerful, open and ready for anything.",
    sun: "With the Sun in Sagittarius you are a seeker. You want to understand how the world fits together, and you learn it by travelling, studying and saying yes. Your optimism is contagious and your honesty is blunt. The growing edge is following through once the adventure becomes routine.",
    moon: "A Sagittarius Moon needs space, movement and meaning. You bounce back by finding the lesson or the joke, and you feel trapped by heaviness. Comfort for you is an open road or an open book.",
    rising: "Sagittarius rising gives you a friendly, restless, outspoken manner. You make strangers feel like travelling companions. Life asks you to aim your arrow rather than scatter it.",
    mercury: "You think in big ideas and speak with enthusiasm. Details can wait; the point cannot.",
    venus: "You love with humour and freedom. A partner is a fellow traveller, not a keeper.",
    mars: "Your drive is adventurous and comes in gallops. You need a goal worth believing in.",
    lunation: "travel, learning and the bigger picture",
    style: "looks for the meaning and for the way out, so you will want room to move",
  },
  capricorn: {
    name: "Capricorn", glyph: "♑︎", dates: "22 December to 19 January", keywords: "responsible, ambitious, dry-witted",
    sunShort: "You climb steadily, and you get there.",
    moonShort: "You feel safe when you are in control of the plan.",
    risingShort: "You come across as composed, capable and older than your years.",
    sun: "With the Sun in Capricorn you take life seriously and yourself with a dry smile. You are patient, disciplined and willing to work for what matters over years, not weeks. People lean on you. The growing edge is measuring your life by more than what you have achieved.",
    moon: "A Capricorn Moon keeps feelings contained and shows love through responsibility. You steady yourself by getting on with things. Comfort for you is competence, structure and someone who keeps their word.",
    rising: "Capricorn rising gives you a reserved, reliable, professional manner. You are trusted with responsibility early and you grow lighter as you age. Life asks you to let ease in.",
    mercury: "You think in structures and plans. You speak when you have something worth saying.",
    venus: "You love seriously and for the long term. Commitment and respect are your romance.",
    mars: "Mars is strong here: disciplined, strategic and tireless on a long climb.",
    lunation: "responsibility, long-term plans and what you are building",
    style: "answers with discipline and a plan, so you are likely to take this seriously and get to work",
  },
  aquarius: {
    name: "Aquarius", glyph: "♒︎", dates: "20 January to 18 February", keywords: "independent, inventive, humane",
    sunShort: "You belong by being unmistakably yourself.",
    moonShort: "You feel safe when you have space and friends who get you.",
    risingShort: "You come across as friendly, original and a little detached.",
    sun: "With the Sun in Aquarius you think for yourself and care about the group. You are drawn to ideas ahead of their time and to people on the edges. Friendship is sacred to you. The growing edge is letting the heart have a say alongside the principle.",
    moon: "An Aquarius Moon needs freedom and friendship. You handle feelings by stepping back to understand them, which can look cooler than it is. Comfort for you is being accepted exactly as odd as you are.",
    rising: "Aquarius rising gives you an open, unconventional, egalitarian manner. You treat everyone the same and surprise people who thought they had you figured out. Life asks you to come closer.",
    mercury: "You think originally and in systems. You enjoy an idea most when it overturns an assumption.",
    venus: "You love as a friend first. Freedom, honesty and shared ideals keep you close.",
    mars: "Your drive is stubborn and principled, and strongest in a cause or a team.",
    lunation: "friends, community and doing things differently",
    style: "steps back to think for itself, so you will want to handle this in your own way",
  },
  pisces: {
    name: "Pisces", glyph: "♓︎", dates: "19 February to 20 March", keywords: "sensitive, imaginative, kind",
    sunShort: "You feel the whole room, and you answer with kindness.",
    moonShort: "You feel safe when you can drift, dream and be gentle.",
    risingShort: "You come across as soft, dreamy and easy to open up to.",
    sun: "With the Sun in Pisces you are porous to the world: moods, music and other people's stories move through you. Your imagination is vast and your compassion is real. The growing edge is drawing a shoreline, so that caring for everyone does not mean losing yourself.",
    moon: "A Pisces Moon feels without borders. You pick up what others carry and you need solitude, water, music or sleep to rinse it out. Comfort for you is gentleness and a little magic.",
    rising: "Pisces rising gives you a gentle, adaptable, hard-to-pin-down manner. People project their hopes onto you and tell you their secrets. Life asks you to say clearly what is and is not yours.",
    mercury: "You think in images and feelings. You understand what is meant, not just what is said.",
    venus: "Venus is at her most romantic here: you love tenderly, forgivingly and with great imagination.",
    mars: "Your drive flows rather than pushes. You act on inspiration and for people you care about.",
    lunation: "rest, imagination and letting things dissolve",
    style: "absorbs everything around it, so your sensitivity is high and rest matters",
  },
};

export const elements: Record<Element, { name: string; dominant: string }> = {
  fire: { name: "Fire", dominant: "Fire leads in your chart: you run on enthusiasm, act on instinct and warm up the people around you. You need projects that excite you, and rest that is real rest." },
  earth: { name: "Earth", dominant: "Earth leads in your chart: you are practical, patient and at ease in the physical world. You trust results more than promises and you build things to last." },
  air: { name: "Air", dominant: "Air leads in your chart: you live through ideas, words and people. You need conversation and perspective, and you understand a feeling best once you have named it." },
  water: { name: "Water", dominant: "Water leads in your chart: you read atmospheres, remember how things felt and bond deeply. You need privacy and people you can trust with the real story." },
};

export const modes: Record<Mode, { name: string; dominant: string }> = {
  cardinal: { name: "Cardinal", dominant: "Cardinal signs are strongest, so you are an initiator: you like to set things in motion and move on to the next beginning." },
  fixed: { name: "Fixed", dominant: "Fixed signs are strongest, so you are a sustainer: once you commit you stay, and you finish what others start." },
  mutable: { name: "Mutable", dominant: "Mutable signs are strongest, so you are an adapter: you adjust quickly, see alternatives and keep things moving when plans change." },
};
