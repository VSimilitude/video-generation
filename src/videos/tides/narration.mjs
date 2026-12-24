// "Nipper and the Hundredth Ball". Source of truth for every spoken word; staging in script.md.
const n = (text, speed = 0.95) => ({ text, voice: "af_heart", speed });
const sunny = (text) => ({ text, voice: "am_puck", speed: 1.0 });
/** A finished recording, used as it is. */
const take = (key, text) => ({ engine: "take", file: `tides/takes/${key}.mp3`, text });
const mm = (cast) => (text, over = {}) => ({ text, engine: "minimax", ...cast, ...over });
export const NIPPER_VOICE = "English_Strong-WilledBoy"; // Mike, 2026-12-23. Not the Aussie: his "beach" sounds like a swear word
const nipper = mm({ voiceId: NIPPER_VOICE, emotion: "happy", speed: 1.1 });
const moon = mm({ voiceId: "English_Wiselady", emotion: "auto", speed: 0.95 });
const drip = mm({ voiceId: "Lively_Girl", emotion: "happy", speed: 1.0 });
const rock = mm({ voiceId: "Deep_Voice_Man", emotion: "happy", speed: 0.85 });
const ember = mm({ voiceId: "Playful_Girl", emotion: "auto", speed: 1.0 });

export default {
  voice: "af_heart",
  speed: 0.95,
  lines: {
    co_01_nipper: nipper("Sea's out! Shop's open!"),
    co_02_narrator: n("This is Nipper. He is about as big as your thumbnail, he is very busy, and he is new on this beach."),
    co_03_narrator: n("He eats the tasty bits off the sand, and rolls what is left into a little ball of sand."),
    co_04_nipper: nipper("One ball. Ten steps. One ball. Ten steps. I am doing a hundred, all in one line!"),
    co_05_narrator: n("Rock is on holiday."),
    co_06_rock: rock("It is very like home."),
    co_07_nipper: nipper("Ninety-seven. Ninety-eight. Ninety-nine."),
    co_08_drip: drip("Hi! It's me! I'm the tide!"),
    co_09_nipper: take("co_09_nipper", "Righto. One."), // picked for its T: most takes say "Rido"
    co_10_narrator: n("Nipper and the Hundredth Ball."),
    a1_01_drip: drip("Nobody ever notices me! They only notice the"),
    a1_02_drip: drip("waves."),
    a1_03_narrator: n("The wind makes those. They are not the tide. They only ride on top of it."),
    a1_04_drip: drip("I am the big slow one underneath."),
    a1_05_nipper: nipper("Oi. Tide. Why do you keep coming up my beach?"),
    a1_06_drip: drip("I cannot help it! Somebody is pulling me!"),
    a1_07_nipper: nipper("And where do you go when you go? Is there a plughole?"),
    a1_08_rock: rock("There is no plughole."),
    a1_09_narrator: n("Big myth. Busted. Nothing drains away, and nothing new comes in. The sea only slides along. When it is high on our beach, it is low on somebody else's."),
    a1_10_nipper: nipper("Then who is pulling it?"),
    a1_11_sunny: take("a1_11_sunny", "That one is me! All of it! HA! HA!"), // moon/rc_09_sunny
    a1_12_narrator: take("a1_12_narrator", "About a third of it is you."), // moon/rc_10_narrator
    a1_13_moon: take("a1_13_moon", "The rest is mine."), // moon/rc_11_moon
    a1_14_nipper: nipper("You! Up there! You washed away my ninety-nine!"),
    a1_15_moon: moon("I do it twice a day. Nobody ever says thank you."),
    a1_16_nipper: nipper("How do you pull a whole sea from all the way up there?"),
    a1_17_moon: moon("I pull on everything. A little."),
    a1_18_nipper: nipper("Pull me, then."),
    a1_19_nipper: nipper("Pull the bucket."),
    a1_20_rock: rock("Now me."),
    a1_21_rock: take("a1_21_rock", "Ohh yeah. That is the stuff."), // wind/a2_08_narrator
    a1_22_narrator: n("Her pull is tiny. She cannot lift a crab, or a bucket. She does not even lift the sea."),
    a1_23_narrator: n("But the sea is enormous, and it is all joined up, and water can slide. So the whole ocean leans her way, all at once."),
    a1_24_drip: drip("I am not going up! I am going along!"),
    a1_25_nipper: nipper("Right. So. Moon up, sea in. No Moon, no sea. Easy."),
    a2_01_sunny: sunny("GOOD MORNING, EVERYBODY!"),
    a2_02_sunny: sunny("I invented mornings!"),
    a2_03_narrator: n("So in the morning, he waited for the Moon to go away."),
    a2_04_moon: moon("Good night."),
    a2_05_nipper: nipper("No Moon! It is all mine!"),
    a2_06_drip: { sameAs: "co_08_drip" },
    a2_07_nipper: nipper("Righto. Hang on. There is no Moon! Who did that?"),
    a2_08_moon: moon("I did."),
    a2_09_nipper: nipper("From down there? But that is the wrong way! You should be pulling it off me!"),
    a2_10_narrator: n("Come up here, and I will show you. I have drawn the sea much too thick, so that you can see it."),
    a2_11_narrator: n("Remember the walk to the beach? Somebody ran ahead. And somebody got left behind."),
    a2_12_rock: rock("I am still coming."),
    a2_13_narrator: n("The sea on her side is nearest. She pulls it the most. It runs ahead."),
    a2_14_narrator: n("Our world is in the middle. She pulls that a bit less."),
    a2_15_narrator: n("And the sea on the far side is furthest away. She pulls it the least."),
    a2_16_drip: drip("Wait for me!"),
    a2_17_narrator: n("So there is a pile of sea in front. And there is a pile left behind. That one came up your beach today, Nipper."),
    a2_18_narrator: n("The piles stay in line with the Moon. And our world turns round underneath them, once a day. So most beaches meet both. Watch Nipper's flag."),
    a2_19_nipper: nipper("In. Out. In. Out."),
    a2_20_narrator: n("When your beach turns into a pile, the sea comes in. When it turns out again, the sea goes out. About six hours each. That is called the tide."),
    a2_21_nipper: nipper("So the sea is not coming to me. I am going to the sea!"),
    a2_22_nipper: nipper("Then how do I get my hundred?"),
    a3_01_narrator: n("He tried again the next day."),
    a3_02_nipper: nipper("Ninety-six?"),
    a3_03_narrator: n("Every day, the sea went out a little less."),
    a3_04_nipper: nipper("Eighty! Somebody is folding up my beach!"),
    a3_05_sunny: sunny("I am helping!"),
    a3_06_narrator: n("Sunny pulls the sea as well. But today he pulls from the side. His piles fill in her dips. So the tides are small."),
    a3_07_moon: moon("He is not helping."),
    a3_08_nipper: nipper("When does he stop?"),
    a3_09_moon: moon("When we pull in one line. Look for me. When I am round, or when you cannot find me at all."),
    a3_10_narrator: n("Then his piles go on top of hers. The fat parts get fatter. So the thin parts get thinner."),
    a3_11_nipper: take("a3_11_nipper", "So, more beach?"),
    a3_12_narrator: n("It goes out further than you have ever seen."),
    a3_13_narrator: n("So Nipper stopped shouting at the sea, and started reading it."),
    a3_14_narrator: n("And every morning he looked for the Moon. Thin. Thinner. And then, nothing at all."),
    a3_15_moon: take("a3_15_moon", "I am all here."), // moon/co_05_moon
    a3_16_narrator: n("That evening, the two of them pulled in one line. And the sea went out, and out, and out."),
    a3_17_narrator: n("One rule. The sea always comes back. So watch it, and stay with a grown-up."),
    a3_18_drip: drip("I am going out! And you are all still"),
    a3_19_drip: drip("coming in."),
    a3_20_narrator: n("The waves kept coming in. The tide went out anyway. Nobody tells waves anything."),
    a3_21_nipper: { sameAs: "co_07_nipper" },
    a3_22_nipper: nipper("A hundred."),
    a3_23_nipper: nipper("Thank you for the beach."),
    a3_24_moon: moon("You are welcome."),
    a3_25_sunny: sunny("That is MY line!"),
    a3_26_drip: { sameAs: "co_08_drip" },
    a3_27_drip: drip("I brought you something!"),
    a3_28_nipper: nipper("Black sand!"),
    a3_29_ember: ember("That is mine. He can keep it."),
    a3_30_nipper: nipper("Righto. A hundred and one."),
    a3_31_narrator: n("And then the sea came back. It always does."),
    a3_32_nipper: { sameAs: "co_09_nipper" },
    rc_01_nipper: take("rc_01_nipper", "One. Two. Three."), // as approved in the sketch
    rc_02_nipper: take("rc_02_nipper", "Oi! I was here first!"), // as approved in the sketch
    rc_03_narrator: n("Now here's something amazing.", 1),
    rc_04_narrator: n("Horseshoe crabs were here first. More than four hundred million years ago.", 1),
    rc_05_narrator: n("Then came trees. Then dinosaurs. Then birds.", 1),
    rc_06_nipper: take("rc_06_nipper", "Then me."), // as approved in the sketch
    rc_07_rock: take("rc_07_rock", "Hello again."), // as approved in the sketch
    rc_08_narrator: n("She came for the big tide, same as Nipper. Every May and June, horseshoe crabs ride the highest tides up the sand to lay their eggs.", 1),
    rc_09_narrator: n("And more of them come to Delaware Bay, between New Jersey and Delaware, than anywhere else in the world.", 1),
    rc_10_nipper: take("rc_10_nipper", "I am never going there."), // as approved in the sketch
    rc_11_narrator: n("Next time you are by the sea, put a stone at the edge of the water. Come back in an hour, and see where the edge is now. Real beaches run early or late, because the land gets in the way."),
    rc_12_rock: rock("Not me. I am on holiday."),
    rc_13_drip: drip("Nipper. The bottom keeps going."),
    rc_14_narrator: n("Next time. What is at the bottom of the sea?"),
    rc_15_sunny: sunny("Not me! My light has never been down there!"),
    rc_16_narrator: n("Then whose light is that?"),
  },
};
