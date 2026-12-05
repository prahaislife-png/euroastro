// Transit readings for "Your 2027": one dedicated text for every slow planet
// meeting every personal point, by kind of aspect.
import type { AspectNature } from "@/lib/engine/chart";

export type TransitPlanetId = "jupiter" | "saturn" | "uranus" | "neptune" | "pluto";
export type PersonalPointId = "sun" | "moon" | "mercury" | "venus" | "mars" | "asc" | "mc";
type Reading = { text: string; advice: string };
type ByNature = Record<AspectNature, Reading>;

export const transitTexts: Record<TransitPlanetId, Record<PersonalPointId, ByNature>> = {
  jupiter: {
    sun: {
      conjunction: { text: "Jupiter reaches your Sun once every twelve years, and it is the clearest green light a year can give. Confidence returns, people notice you, and what you begin now has room to grow for a long time.", advice: "Start the thing you have been putting off, and say yes to being more visible." },
      soft: { text: "Jupiter supports your Sun, so being yourself gets easier and is better received. Plans move with less friction, and help tends to appear when you ask for it.", advice: "Use the goodwill: apply, pitch, publish or simply ask." },
      hard: { text: "Jupiter challenges your Sun, which feels like restlessness with your current size. You want more scope, more freedom and more recognition, and you may promise more than one person can deliver.", advice: "Choose one ambition to grow and let the others wait." },
    },
    moon: {
      conjunction: { text: "Jupiter crosses your Moon and widens your emotional life. Home, family and your sense of belonging can expand: a move, a new face in the household, or simply feeling more at ease in your own skin.", advice: "Make your home life more generous: invite people in, and let yourself be looked after." },
      soft: { text: "Jupiter supports your Moon and brings emotional ease. Things soften at home, your mood lifts, and it is easier to trust that matters will work out.", advice: "Mend what is easy to mend while goodwill is high." },
      hard: { text: "Jupiter stirs your Moon and feelings run large. You may overcommit to people, overindulge to feel better, or outgrow a home situation that used to fit.", advice: "Ask what you actually need before you say yes to more." },
    },
    mercury: {
      conjunction: { text: "Jupiter meets your Mercury and your mind opens. Ideas come quickly, study and writing go well, and conversations lead somewhere.", advice: "Learn something substantial, or put your ideas in front of more people." },
      soft: { text: "Jupiter supports your Mercury: a good period for learning, negotiating and planning. You see the bigger picture without losing the thread.", advice: "Have the important conversation, sign up for the course, make the plan." },
      hard: { text: "Jupiter stretches your Mercury. There is too much to think about, and a tendency to promise, exaggerate or skip the details.", advice: "Write things down, check the facts and finish one idea before chasing the next." },
    },
    venus: {
      conjunction: { text: "Jupiter meets your Venus, one of the most pleasant contacts there is. Affection, social life and enjoyment grow; existing bonds warm up and new ones start easily.", advice: "Be sociable and generous, and let yourself enjoy what you have." },
      soft: { text: "Jupiter supports your Venus and brings ease in love and friendship. People are kind, invitations arrive, and it is a good time to make peace or to make plans together.", advice: "Say yes to invitations and tell people what they mean to you." },
      hard: { text: "Jupiter inflates your Venus. You want more pleasure, more romance, more of everything nice, and you may expect more from a partner than is fair.", advice: "Enjoy yourself, but do not confuse more with better." },
    },
    mars: {
      conjunction: { text: "Jupiter meets your Mars and your energy surges. You feel bold, competitive and ready to take a chance; anything that needs courage gets a strong start.", advice: "Aim the energy at one worthwhile goal and train for it." },
      soft: { text: "Jupiter supports your Mars: effort pays off and action comes easily. You have stamina, and what you start meets little resistance.", advice: "Act on what you have been planning; momentum is on your side." },
      hard: { text: "Jupiter overcharges your Mars. Impatience, overconfidence and taking on too much are the risks, and so is a short fuse.", advice: "Pick your battles and leave a margin in every plan." },
    },
    asc: {
      conjunction: { text: "Jupiter crosses your Ascendant and opens a new twelve-year chapter for you personally. You come across as more confident and open, and life offers you a wider stage.", advice: "Refresh how you present yourself and step into new circles." },
      soft: { text: "Jupiter supports your Ascendant, so you make a good impression with little effort. Meetings go well and people are inclined to help.", advice: "Introduce yourself, widen your circle and let yourself be seen." },
      hard: { text: "Jupiter is at an angle to your Ascendant that brings growth through other people. Partners and allies widen your world, though you may promise each other too much.", advice: "Welcome the new people, and keep agreements realistic." },
    },
    mc: {
      conjunction: { text: "Jupiter reaches your Midheaven, the top of your chart: a peak year for your work and public standing. Recognition or a larger role is within reach.", advice: "Go for the bigger role and let your work be seen." },
      soft: { text: "Jupiter supports your Midheaven and smooths your path at work. People with influence look on you kindly, and steady progress is possible.", advice: "Ask for what you have earned and plan your next step." },
      hard: { text: "Jupiter is at a testing angle to your Midheaven. Growth at home competes with work, or your ambitions outrun what the situation can carry.", advice: "Balance the public push with what your private life needs." },
    },
  },
  saturn: {
    sun: {
      conjunction: { text: "Saturn reaches your Sun, which happens about every 29 years. It is a serious, defining time: you are asked who you are once the extras are stripped away, and energy can run low while you rebuild.", advice: "Do fewer things, carry them well, and decide what you will stand for from here." },
      soft: { text: "Saturn supports your Sun and lends you discipline and authority. You can work steadily, people take you seriously, and what you commit to now tends to hold.", advice: "Take on a responsibility you actually want; it will suit you." },
      hard: { text: "Saturn tests your Sun. Obstacles, criticism or tiredness show where your plans or your confidence are not yet solid, and it can feel as if you have to prove yourself all over again.", advice: "Lower the load, keep going, and fix the weak point rather than the symptom." },
    },
    moon: {
      conjunction: { text: "Saturn crosses your Moon, a sober passage for the emotions. You may feel more alone or more responsible for others, and old feelings ask to be dealt with rather than put off.", advice: "Build routines that steady you, and tell someone how you really are." },
      soft: { text: "Saturn supports your Moon and steadies your feelings. You handle emotions with maturity, and it is a good time to put home and family matters on a firm footing.", advice: "Settle a practical question at home that has been left open." },
      hard: { text: "Saturn presses on your Moon. Duties at home, distance from people you love or a low mood can weigh on you, and your own needs are easily pushed to the back of the queue.", advice: "Protect your rest and your contact with people who are good for you; ask for help early." },
    },
    mercury: {
      conjunction: { text: "Saturn meets your Mercury and your thinking turns serious. Concentration deepens, though the mind can become critical or worried; it is excellent for study, writing and exact work.", advice: "Commit to one demanding piece of mental work and finish it." },
      soft: { text: "Saturn supports your Mercury: clear thinking, good judgement and patience with detail. Plans made now are realistic.", advice: "Organise, document and decide; your judgement is sound." },
      hard: { text: "Saturn blocks your Mercury at times. Conversations stall, paperwork drags, and you may doubt your own ideas or meet a firm no.", advice: "Slow down, prepare thoroughly and put important things in writing." },
    },
    venus: {
      conjunction: { text: "Saturn meets your Venus and relationships turn serious. Bonds are tested for substance: some deepen into commitment, others show that they have run their course.", advice: "Be honest about what you want from the people closest to you." },
      soft: { text: "Saturn supports your Venus and favours loyalty and lasting bonds. It suits commitments, repairing trust, and friendships with steadier or older people.", advice: "Make a relationship more definite, or keep a promise you have made." },
      hard: { text: "Saturn tests your Venus. You may feel less appreciated or more alone, and a relationship has to work through distance, duty or doubt.", advice: "Do not judge your worth by one cool period; talk plainly and give it time." },
    },
    mars: {
      conjunction: { text: "Saturn meets your Mars: energy under discipline. Progress is slow and effortful, but you can achieve hard things if you pace yourself and accept limits.", advice: "Work steadily, force nothing, and rest properly." },
      soft: { text: "Saturn supports your Mars and gives you endurance and control. You can work long and well, and your effort is well aimed.", advice: "Tackle the long, difficult task; you have the stamina for it." },
      hard: { text: "Saturn brakes your Mars. You push and meet resistance, and frustration builds when plans are blocked or others set the pace.", advice: "Go around rather than through, and keep your temper for things that matter." },
    },
    asc: {
      conjunction: { text: "Saturn crosses your Ascendant and begins a long cycle of rebuilding yourself. You become more serious and self-reliant, and may shed roles and habits that no longer fit.", advice: "Simplify your life and start as you mean to go on." },
      soft: { text: "Saturn supports your Ascendant: you come across as reliable and composed, and you manage yourself well.", advice: "Set yourself a standard or a routine and keep to it." },
      hard: { text: "Saturn is at a testing angle to your Ascendant. Relationships and outside demands test you: a partner, a home or a job asks for more commitment than before.", advice: "Decide which commitments are truly yours and honour those." },
    },
    mc: {
      conjunction: { text: "Saturn reaches your Midheaven, a summit that comes about every 29 years. Responsibility peaks: you are judged on what you have built, and rewarded or corrected accordingly.", advice: "Accept the responsibility you have earned and carry it properly." },
      soft: { text: "Saturn supports your Midheaven and brings steady progress in your work. Your reliability is noticed, and the structures you build now hold.", advice: "Consolidate your position and plan for the long term." },
      hard: { text: "Saturn is at a testing angle to your Midheaven. Work and home pull against each other, or the foundations under your public life need attention.", advice: "Sort out the base, your home and private life, so the public side can stand." },
    },
  },
  uranus: {
    sun: {
      conjunction: { text: "Uranus reaches your Sun once in a lifetime. You feel an urgent need to live more truly, and circumstances may change suddenly to make room for it.", advice: "Make changes deliberately and in steps, before restlessness makes them for you." },
      soft: { text: "Uranus supports your Sun and lets in fresh air. New interests, people and options appear, and change comes without much upheaval.", advice: "Try the new thing; this is the easy window for it." },
      hard: { text: "Uranus jolts your Sun. You may rebel against a role, an authority or a routine, or be surprised by events outside your control.", advice: "Find out what freedom you actually need, and negotiate for that." },
    },
    moon: {
      conjunction: { text: "Uranus crosses your Moon and your emotional life wakes up. Home, family patterns or living arrangements can change quickly, and moods are less predictable.", advice: "Give yourself more space and flexibility at home." },
      soft: { text: "Uranus supports your Moon: a welcome loosening of habits. You feel freer emotionally and open to a different way of living.", advice: "Change one domestic routine that has gone stale." },
      hard: { text: "Uranus unsettles your Moon. Sleep, mood and home life can be disrupted, and you may want to break out of emotional obligations.", advice: "Keep a few steady anchors while everything else moves." },
    },
    mercury: {
      conjunction: { text: "Uranus meets your Mercury: flashes of insight and a faster mind. You think in new ways, though attention scatters and plans change at short notice.", advice: "Capture ideas at once, and test them before you announce them." },
      soft: { text: "Uranus supports your Mercury and makes you inventive and quick to learn. New tools and subjects come easily.", advice: "Learn a new skill or change how you work." },
      hard: { text: "Uranus scrambles your Mercury. Nerves, interruptions and sudden changes of mind are likely, and you may say something more bluntly than you meant.", advice: "Pause before you reply, and build slack into your schedule." },
    },
    venus: {
      conjunction: { text: "Uranus meets your Venus and your love life wakes up. Sudden attractions, a need for more freedom in a relationship, or a change of taste and style are typical.", advice: "Bring novelty into what you have before you look for it elsewhere." },
      soft: { text: "Uranus supports your Venus: new friends, a lighter mood in love and a taste for the unusual.", advice: "Say yes to people and pleasures outside your usual type." },
      hard: { text: "Uranus disrupts your Venus. A relationship feels confining or becomes unsteady, and attractions arrive that do not fit your life.", advice: "Name the freedom you need rather than acting it out." },
    },
    mars: {
      conjunction: { text: "Uranus meets your Mars: sudden energy and a strong will to break free. You act fast and may surprise yourself.", advice: "Put it into something physical or inventive, and avoid haste." },
      soft: { text: "Uranus supports your Mars and gives you the initiative to do things differently.", advice: "Start the bold project; you will find a fresh way through." },
      hard: { text: "Uranus provokes your Mars. Impatience, sudden conflicts and rash moves are the dangers.", advice: "Slow down whenever you feel the urge to force an issue." },
    },
    asc: {
      conjunction: { text: "Uranus crosses your Ascendant and you reinvent yourself. Appearance, manner and direction can change markedly, and others may not recognise the new you at first.", advice: "Experiment openly; this is a new chapter, not a phase." },
      soft: { text: "Uranus supports your Ascendant and brings a freer, more original way of presenting yourself.", advice: "Update your style or your approach." },
      hard: { text: "Uranus is at a testing angle to your Ascendant. Change arrives through others: a partner wants something different, or unusual people enter your life.", advice: "Stay flexible in partnerships and be honest about what has changed." },
    },
    mc: {
      conjunction: { text: "Uranus reaches your Midheaven: a turning point in your work and direction. A sudden change of role, field or ambition is possible.", advice: "Follow the direction that feels alive, with a second plan in place." },
      soft: { text: "Uranus supports your Midheaven and opens unconventional openings in your work.", advice: "Propose the new idea; innovation is welcome now." },
      hard: { text: "Uranus is at a testing angle to your Midheaven. Changes at home affect your public life, or you chafe at your current role.", advice: "Change what you can inside the role before you leave it." },
    },
  },
  neptune: {
    sun: {
      conjunction: { text: "Neptune reaches your Sun, a once-in-a-lifetime softening. Old ambitions fade, sensitivity grows, and you may feel unsure who you are for a while as a truer direction forms.", advice: "Be patient with not knowing; protect your energy and follow what has meaning." },
      soft: { text: "Neptune supports your Sun and brings inspiration and compassion. Creative and contemplative interests flourish.", advice: "Give time to art, music, nature or helping someone." },
      hard: { text: "Neptune clouds your Sun. Energy and confidence dip, goals blur, and you may idealise a person or a plan.", advice: "Keep commitments modest, and check that what you see is really there." },
    },
    moon: {
      conjunction: { text: "Neptune crosses your Moon and you feel everything. Empathy and intuition are strong, and so is the pull to escape or to rescue others.", advice: "Guard your boundaries and give yourself quiet time." },
      soft: { text: "Neptune supports your Moon: gentle, imaginative and forgiving feelings.", advice: "Let an old hurt go, and make room for beauty at home." },
      hard: { text: "Neptune confuses your Moon. Moods are vague, family matters unclear, and you may give more of yourself than you can spare.", advice: "Say no kindly, and rest more than you think you need." },
    },
    mercury: {
      conjunction: { text: "Neptune meets your Mercury and imagination floods the mind. Wonderful for poetry, music and intuition; less so for facts, deadlines and directions.", advice: "Double-check the details and let the creative work flow." },
      soft: { text: "Neptune supports your Mercury and blends intuition with thought. You sense what others mean before they say it.", advice: "Write, compose or study something that moves you." },
      hard: { text: "Neptune fogs your Mercury. Misunderstandings, forgetfulness and wishful thinking are likely.", advice: "Confirm arrangements, and read everything twice before you agree." },
    },
    venus: {
      conjunction: { text: "Neptune meets your Venus, the most romantic contact of all. Love feels fated and beautiful; the risk is seeing an ideal rather than a person.", advice: "Enjoy the romance and let time show what is real." },
      soft: { text: "Neptune supports your Venus: tenderness, artistic inspiration and kindness in love.", advice: "Do something beautiful for someone." },
      hard: { text: "Neptune blurs your Venus. Longing, disappointment or unclear situations in love are common.", advice: "Ask direct questions and believe the answers." },
    },
    mars: {
      conjunction: { text: "Neptune meets your Mars and your drive becomes diffuse. You work best for a cause or on inspiration; forcing things drains you.", advice: "Follow the motivation that comes from meaning, and rest when energy ebbs." },
      soft: { text: "Neptune supports your Mars and lets intuition guide what you do.", advice: "Act for something larger than yourself." },
      hard: { text: "Neptune weakens your Mars at times. Effort seems to go nowhere, motives get confused, and you may avoid a confrontation that is needed.", advice: "Set small, clear goals and be straightforward." },
    },
    asc: {
      conjunction: { text: "Neptune crosses your Ascendant: your sense of self becomes more fluid and your presence gentler. You are more open to others and more easily influenced.", advice: "Choose your company with care." },
      soft: { text: "Neptune supports your Ascendant and adds grace and sympathy to how you come across.", advice: "Trust your first impressions of people." },
      hard: { text: "Neptune is at a testing angle to your Ascendant. A relationship is idealised or unclear, and someone may not be what they seem.", advice: "Keep agreements explicit and take your time." },
    },
    mc: {
      conjunction: { text: "Neptune reaches your Midheaven: your direction dissolves and re-forms. A calling may emerge in art, care or service.", advice: "Let your work move towards what you believe in, gradually." },
      soft: { text: "Neptune supports your Midheaven and brings inspiration into your work.", advice: "Add imagination or purpose to what you do." },
      hard: { text: "Neptune is at a testing angle to your Midheaven. Your direction feels uncertain, or a situation at work or at home is hard to read.", advice: "Do not decide in the fog; gather facts first." },
    },
  },
  pluto: {
    sun: {
      conjunction: { text: "Pluto reaches your Sun, a once-in-a-lifetime remaking. Over a year or two, who you are and what you want is taken apart and rebuilt, often through an ending you would not have chosen.", advice: "Let the old identity go and invest in what feels unmistakably yours." },
      soft: { text: "Pluto supports your Sun with quiet strength. You can change yourself on purpose and gain real influence.", advice: "Take charge of something that matters to you." },
      hard: { text: "Pluto presses on your Sun. Power struggles, pressure from above or a crisis of purpose force you to find firmer ground.", advice: "Avoid contests of will; change what is in your own hands." },
    },
    moon: {
      conjunction: { text: "Pluto crosses your Moon: an emotional rebirth. Deep feelings and old family patterns surface, and home life may change fundamentally.", advice: "Feel it through with support, and let outdated attachments end." },
      soft: { text: "Pluto supports your Moon and gives you emotional depth and resilience.", advice: "Deal with an old matter while you have the strength." },
      hard: { text: "Pluto stirs your Moon. Intense feelings, jealousy or family tension can erupt.", advice: "Name what you feel before it drives you." },
    },
    mercury: {
      conjunction: { text: "Pluto meets your Mercury and your thinking goes deep. You research, question and may change your mind fundamentally; your words carry weight.", advice: "Study what fascinates you, and speak with care." },
      soft: { text: "Pluto supports your Mercury and sharpens insight and persuasion.", advice: "Investigate, negotiate, get to the bottom of things." },
      hard: { text: "Pluto pressures your Mercury. Circling thoughts, heated arguments or a battle of opinions are possible.", advice: "You do not have to win; say your piece once and listen." },
    },
    venus: {
      conjunction: { text: "Pluto meets your Venus and love becomes intense. A relationship transforms, deepens or ends, and attractions are compelling.", advice: "Be honest about what you want, and do not try to control the other person." },
      soft: { text: "Pluto supports your Venus: deeper bonds and renewed closeness.", advice: "Risk more honesty with someone you love." },
      hard: { text: "Pluto tests your Venus. Jealousy, possessiveness or an imbalance of power comes to light.", advice: "Address the imbalance directly." },
    },
    mars: {
      conjunction: { text: "Pluto meets your Mars: enormous drive. You can accomplish a great deal, but ruthlessness and conflict are close by.", advice: "Work hard on something constructive and stay out of fights." },
      soft: { text: "Pluto supports your Mars with stamina and resolve.", advice: "Commit to a demanding goal." },
      hard: { text: "Pluto provokes your Mars. Anger, confrontation or pushing too hard are the risks.", advice: "Find a physical outlet and walk away from provocation." },
    },
    asc: {
      conjunction: { text: "Pluto crosses your Ascendant and you are remade. People notice a stronger, more intense presence, and your approach to life changes for good.", advice: "Take your own strength seriously and use it cleanly." },
      soft: { text: "Pluto supports your Ascendant and strengthens your presence and self-command.", advice: "Step into a stronger version of yourself." },
      hard: { text: "Pluto is at a testing angle to your Ascendant. Intense encounters change you, and questions of control surface in close relationships.", advice: "Notice who holds the power in your partnerships." },
    },
    mc: {
      conjunction: { text: "Pluto reaches your Midheaven: your work and public role are transformed. Old ambitions end and real influence becomes possible.", advice: "Aim for work with depth, and let the outgrown role go." },
      soft: { text: "Pluto supports your Midheaven and brings influence and staying power in your work.", advice: "Take on something with real responsibility." },
      hard: { text: "Pluto is at a testing angle to your Midheaven. Upheaval at home or pressure from above reshapes your direction.", advice: "Rebuild from the foundations rather than patching." },
    },
  },
};

/** A slow planet meeting its own birth position: the age-related cycles everyone goes through. */
export const cycleTexts: Record<TransitPlanetId, ByNature> = {
  jupiter: {
    conjunction: { text: "Jupiter returns to where it stood when you were born. This happens every twelve years, around ages 12, 24, 36, 48, 60 and 72, and it opens a new chapter of growth: you renew your aims and your optimism.", advice: "Set a goal for the next twelve years, not just the next twelve months." },
    soft: { text: "Jupiter is in harmony with its birth position, a favourable stretch in your twelve-year cycle of growth. What you began at your last Jupiter return is bearing fruit.", advice: "Build on what is already working." },
    hard: { text: "Jupiter is a quarter or half way round its twelve-year cycle from where it stood at your birth. You review what you have been aiming for since the last fresh start; some goals have grown too big, others too small.", advice: "Adjust your aims to the person you are now." },
  },
  saturn: {
    conjunction: { text: "Saturn returns to its birth position: the Saturn return, which comes around ages 29 and 58. It closes one chapter of life and opens the next, and asks you to take full responsibility for your own path.", advice: "Decide what kind of adult life you are building, and commit to it." },
    soft: { text: "Saturn is in harmony with its birth position. In your long cycle of maturing this is a steady stretch: what you have built holds, and effort is rewarded.", advice: "Strengthen the structures that serve you." },
    hard: { text: "Saturn is at a checkpoint in its 29-year cycle, a quarter or half way round from its birth position. What you committed to about seven years ago is tested: keep and strengthen what works, release what does not.", advice: "Ask what still deserves your effort, and recommit or let go." },
  },
  uranus: {
    conjunction: { text: "Uranus returns to its birth position after 84 years: a full circle, and a rare freedom to be entirely yourself.", advice: "Do what you have always wanted to do." },
    soft: { text: "Uranus is in harmony with its birth position, a stage in life when change comes naturally and you can renew yourself without a crisis.", advice: "Take up the new direction that has been calling you." },
    hard: { text: "Uranus is at a turning point in its 84-year cycle. The opposition, around ages 40 to 42, is the classic midlife call for freedom; the squares come around 21 and 63. You want to stop living by other people's scripts.", advice: "Make room for the part of you that has been waiting." },
  },
  neptune: {
    conjunction: { text: "Neptune returns to its birth position only after about 165 years, so this contact is a calculation curiosity rather than a lived event.", advice: "Nothing to do here." },
    soft: { text: "Neptune is in harmony with its birth position, a stage when ideals and experience come together and imagination deepens.", advice: "Give your inner life some time and attention." },
    hard: { text: "Neptune squares its birth position, which happens once, around age 41. Ideals you have carried since youth are tested against real life, and some illusions fall away.", advice: "Keep the dreams that still ring true and gently drop the rest." },
  },
  pluto: {
    conjunction: { text: "Pluto does not return to its birth position within a human lifetime.", advice: "Nothing to do here." },
    soft: { text: "Pluto is in harmony with its birth position, a stage when you can use hard-won strength constructively.", advice: "Put your experience to work." },
    hard: { text: "Pluto squares its birth position, a once-in-a-lifetime stage that arrives in midlife. You are confronted with what you want to keep power over and what you must let go.", advice: "Release what you have outgrown, and claim what is truly yours." },
  },
};

/** What each slow planet is asking, in a few words. */
export const transitTheme: Record<TransitPlanetId, string> = {
  jupiter: "the question of how to grow",
  saturn: "the question of what you commit to",
  uranus: "the wish for change",
  neptune: "the need to let go",
  pluto: "the pressure to change at the root",
};
