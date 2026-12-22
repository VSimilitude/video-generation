// Ep 7, "The Case of the Missing Moon". Source of truth for every spoken word.
// Merged from scripts/A-opus.md and scripts/B-fable.md; staging in script.md.
//
// STAND-IN VOICES: without a Replicate key in .env the character lines are read
// by local kokoro voices so the film can be animated. Add the key, run
//   npm run narration -- --video moon && node scripts/build-mouths.mjs moon
// and every line becomes its real casting; timings follow by themselves.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
const env = path.resolve(import.meta.dirname, "../../../.env");
const LIVE = existsSync(env) && /^REPLICATE_API_TOKEN=\S+/m.test(readFileSync(env, "utf8"));

const n = (text, speed = 0.95) => ({ text, voice: "af_heart", speed });
const sunny = (text) => ({ text, voice: "am_puck", speed: 1.0 });
const mm = (cast, standIn) => (text, over = {}) =>
  LIVE ? { text, engine: "minimax", ...cast, ...over } : { text, ...standIn };
export const MOON_VOICE = "English_Wiselady"; // approved by Mike 2026-12-22; picked by measurement 2026-12-22 of eight; 152 Hz, clear of Cloudia and the Narrator (~190) and Sunny (~113)
const moon = mm({ voiceId: MOON_VOICE, emotion: "auto", speed: 0.95 }, { voice: "bf_isabella", speed: 0.88 });
const drip = mm({ voiceId: "Lively_Girl", emotion: "happy", speed: 1.0 }, { voice: "af_bella", speed: 1.1 });
const cloudia = mm({ voiceId: "Abbess", emotion: "auto", speed: 1.0 }, { voice: "bf_emma", speed: 1.0 });
const rock = mm({ voiceId: "Deep_Voice_Man", emotion: "happy", speed: 0.85 }, { voice: "bm_george", speed: 0.8 });
const HERE = { sameAs: "co_05_moon" }; // "I am all here." One recording, always.

export default {
  voice: "af_heart",
  speed: 0.95,
  lines: {
    // COLD OPEN
    co_01_narrator: n("This is bedtime. And that is the moon."),
    co_02_moon: moon("Good evening."),
    // the standing entrance; becomes the sky-blue recording by cache migration
    co_03_drip: drip("Hi! It's me! I'm the weather!"),
    co_03b_drip: drip("Hi, Moon! You are so round!"),
    co_04_moon: moon("Thank you."),
    co_05_moon: moon("I am all here."),
    co_06_narrator: n("Everybody waves at the full one."),
    co_07_drip: drip("Hi, Crater! Hi, little Crater! Hi, other Crater! Hi, Crater the third!", { speed: 0.92 }),
    co_08_drip: drip("Hi, Doug."),
    co_09_narrator: n("They are nearly all called Crater. Big rocks fell on the moon, long ago, and dug them. That one is Doug."),
    co_11_narrator: n("Three nights later."),
    co_12_drip: drip("Moon? There is a bite in you."),
    co_13_moon: HERE,
    co_14_drip: drip("Somebody is eating the moon!"),
    co_15_moon: moon("No crime has taken place. Good night."),
    co_17_drip: drip("Hi! It's me! I'm the detective!"),
    co_18_narrator: n("The Case of the Missing Moon.", 0.9),
    // ACT ONE
    a1_01_drip: drip("I even brought my own magnifying glass."),
    a1_02_narrator: n("She did. A drop of water makes small things look big."),
    a1_03_drip: drip("Cloudia. Where were you last night?"),
    a1_04_cloudia: cloudia("In front of the moon, darling. Then beside it. I was passing."),
    a1_05_drip: drip("Did you eat her?"),
    a1_06_cloudia: cloudia("Darling. I can hide her. I cannot chew her."),
    a1_07_drip: drip("Rock. Where were you on Monday?"),
    a1_08_rock: rock("Right here."),
    a1_09_drip: drip("And on Tuesday?"),
    a1_10_rock: { sameAs: "a1_08_rock" },
    a1_11_drip: drip("And ten thousand years ago?"),
    a1_12_rock: rock("A bit to the left."),
    a1_12b_drip: drip("Hmm. Then who is eating the moon?"),
    a1_13_sunny: sunny("I CAN ANSWER THAT ONE!"),
    a1_14_drip: drip("Not now, Sunny! I am busy detecting!"),
    a1_15_narrator: n("A few mornings later."),
    a1_15c_narrator: n("Sunny came up. And she was still there."),
    a1_15a_sunny: sunny("GOOD MORNING, EVERYBODY!"),
    a1_15b_sunny: sunny("I invented mornings!"),
    a1_16_drip: drip("Half! Somebody ate half! On my shift!"),
    a1_17_moon: HERE,
    a1_18_drip: drip("You are only half here!"),
    a1_19_moon: moon("I work days as well. Nobody looks up."),
    a1_20_drip: drip("Wait. I know! It is our shadow! Our whole world is standing in her light!"),
    a1_21_narrator: n("That is a clever idea. Plenty of grown-ups have it. Let us look."),
    a1_22_narrator: n("Sunny is over there. So our shadow goes out the back, that way."),
    a1_22b_sunny: sunny("It is over there! She is over here!"),
    a1_23_narrator: n("Sometimes she does walk through our shadow. That is called an eclipse, and it only lasts a few hours. This is not that."),
    a1_24_drip: drip("Then who is eating her?"),
    a1_25_sunny: { sameAs: "a1_13_sunny" },
    a1_26_drip: drip("Sunny. Please. I am working."),
    // ACT TWO
    a2_01_narrator: n("Every morning, there was less of her."),
    a2_02_drip: drip("There is hardly any of you."),
    a2_03_moon: HERE,
    a2_04_drip: drip("You are a banana."),
    a2_05_moon: moon("I have been called worse."),
    a2_06_narrator: n("And then, one day, there was nothing. Not at night. Not in the morning. Not at all."),
    a2_07_drip: drip("She was so round.", { speed: 0.92 }),
    a2_08_moon: HERE,
    a2_09_drip: drip("Moon? Where are you?"),
    a2_10_moon: moon("Where I always am. Good afternoon."),
    a2_11_drip: drip("The moon is missing. And the moon says she is fine."),
    a2_12_drip: drip("Rock! Not you as well! Somebody ate your front!"),
    a2_13_rock: rock("I am all here."),
    a2_14_drip: drip("That is what she said."),
    a2_15_narrator: n("Go on, then. Walk around him."),
    a2_16_drip: drip("Dark Rock."),
    a2_17_drip: drip("Banana Rock."),
    a2_18_drip: drip("Now, half of Rock."),
    a2_19_drip: drip("Nearly Rock."),
    a2_20_drip: drip("And now, all of Rock!"),
    a2_21_rock: rock("Did I move."),
    a2_22_drip: drip("No. I did."),
    a2_23_narrator: n("Nobody took a bite out of Rock. Half of him is in the light, and half of him is in the dark. What you see depends on where you stand."),
    a2_24_drip: drip("So the moon has a bright half and a dark half. And the light comes from..."),
    a2_25_sunny: sunny("May I?"),
    a2_26_drip: drip("Yes, Sunny."),
    a2_27_sunny: sunny("The light is me! I light her! Half of her! Always half!"),
    a2_27b_sunny: sunny("You're welcome! HA! HA!"),
    a2_28_narrator: n("He has been trying to tell us for two weeks.", 0.92),
    a2_29_sunny: sunny("And who are all these?"),
    a2_30_narrator: n("Those are her. They are all her."),
    a2_31_sunny: sunny("I have never met the others. Only the round one."),
    a2_32_narrator: n("Come up here. Nothing is really this close together, but this part is true."),
    a2_33_narrator: n("The moon is a ball. Sunny lights half of it. And she walks all the way around us, about once a month."),
    a2_34_narrator: n("Over here, we see her whole bright half."),
    a2_35_narrator: n("From the side, we see half of it."),
    a2_36_narrator: n("And on Sunny's side, her bright half faces away from us. Nothing is ever taken off the moon."),
    a2_37_moon: HERE,
    a2_38_sunny: sunny("I am lighting the back of her head! It is lovely!"),
    a2_39_moon: moon("Stop describing it."),
    a2_40_narrator: n("Every one of those shapes is called a phase."),
    a2_41_narrator: n("Phase.", 0.85),
    a2_42_narrator: n("That was the whole chant. It is a short word."),
    a2_42b_narrator: n("One rule. Never look straight at Sunny. He is too bright for eyes."),
    a2_43_drip: drip("So she is up there. Right now. Next to Sunny."),
    a2_44_moon: moon("Nobody has ever waved at this one before."),
    a2_45_rock: rock("I would wave."),
    // ACT THREE
    a3_01_narrator: n("Two evenings later."),
    a3_02_drip: drip("She is back! And she is the other way round!"),
    a3_03_narrator: n("Her bright edge points at Sunny. It always does. Now look hard at a thin moon. You can see the rest of her, very faintly. That is sunshine that bounced off our world and landed on her."),
    a3_04_drip: drip("Then I can count them! Crater. Little Crater. Other Crater. Crater the third."),
    a3_05_drip: drip("Doug?"),
    a3_06_drip: { sameAs: "a3_05_drip" },
    a3_07_moon: moon("He is shy."),
    a3_08_drip: drip("Doug! Hi, Doug!"),
    a3_09_narrator: n("Nothing missing. Not even a hole."),
    a3_10_narrator: n("After that, the kid waved every night. At the thin one. At the half one. At the lumpy one."),
    a3_11_moon: { sameAs: "co_02_moon" },
    a3_12_moon: HERE,
    a3_13_drip: drip("I know."),
    // RECAP
    rc_01_narrator: n("Now here is the amazing part."),
    rc_01b_narrator: n("Somebody did take a piece of the moon."),
    rc_02_narrator: n("Twelve people have walked up here."),
    rc_02b_narrator: n("And they carried home three hundred and eighty-two kilograms of moon rock."),
    // 382 kg over about 180 g for a whole banana is a little over 2,100
    rc_02c_narrator: n("That is more than two thousand bananas."),
    rc_03_moon: moon("They were very polite."),
    rc_04_narrator: n("Their footprints are still there. There is no wind, and no rain, so they could last for millions of years."),
    // true: the Smithsonian (Washington), Space Center Houston and a few others
    rc_04b_narrator: n("And in a few museums, you can touch a real piece of the moon yourself."),
    rc_05_drip: drip("This case. Is open again."),
    rc_05b_narrator: n("And try this. When the moon and Sunny are both out, hold a ball up beside her. The ball will be her shape exactly."),
    rc_06_narrator: n("Go and find her. If she is round, wave."),
    rc_06b_narrator: n("If she is thin, wave."),
    // (Drip holds up a banana. Nobody mentions it.)
    rc_06c_narrator: n("And if you cannot see her at all..."),
    rc_07_moon: HERE,
    rc_08_narrator: n("Next time. Why does the sea go in and out?"),
    // Mike, 2026-12-22: Sunny claims it all and is corrected (his one untrue claim since ep 5)
    rc_09_sunny: sunny("That one is me! All of it! HA! HA!"),
    rc_10_narrator: n("About a third of it is you.", 0.92),
    rc_11_moon: moon("The rest is mine."),
  },
};
