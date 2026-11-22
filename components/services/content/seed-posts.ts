import type { BlogPost } from "@/lib/content";
import { readMinutes, textToBody } from "./body";

interface Draft extends Omit<BlogPost, "body" | "readMin" | "status"> {
  text: string;
}

// Article bodies are written in the same markdown-ish format the admin editor uses:
// "## heading", blank-line separated paragraphs, "- list", "> tip", "[[product:id]]".
const drafts: Draft[] = [
  {
    slug: "whey-vs-isolate",
    title: "Whey vs isolate: which protein powder should you buy?",
    excerpt: "Both come from milk and both build muscle. Here is what actually differs, and when paying more for isolate makes sense.",
    category: "Supplements",
    authorTrainerId: "ravi-menon",
    date: "2026-11-18T06:00:00.000Z",
    cover: "/blog/whey-vs-isolate.jpg",
    relatedProductIds: ["insta-whey-isolate", "forgeline-gold-whey", "pureform-vegan-protein"],
    text: `Walk into any supplement store and you will find two shelves of milk protein: whey concentrate (often sold simply as "whey") and whey isolate. The labels make isolate sound like a different class of product. It is not. It is the same protein, filtered further.

## What the difference actually is

Whey is a by-product of cheese making. Concentrate is dried after a basic filtering step and usually contains 70 to 80 percent protein by weight, with the rest made up of lactose, some fat and minerals. Isolate goes through extra filtering and reaches 90 percent protein or more, with very little lactose and fat.

Per 30 g scoop that works out roughly as follows:

- Concentrate: 21 to 24 g protein, 2 to 4 g carbohydrate, 1 to 2 g fat, 120 to 140 kcal
- Isolate: 25 to 27 g protein, under 1 g carbohydrate, under 1 g fat, 110 to 120 kcal

## Does isolate build more muscle?

No. When total daily protein, calories and training are equal, studies show similar muscle gain from both. What matters is hitting your daily protein target, which for most lifters is around 1.6 to 2.2 g per kilo of body weight. The few extra grams per scoop from isolate do not change that.

> Pick the powder you will actually drink every day. A cheaper concentrate you use consistently beats an expensive isolate that sits in the cupboard.

## When isolate is worth it

- You are lactose sensitive. Isolate has far less lactose, so it often sits better. If you have a true milk allergy, neither is safe.
- You are cutting. The lower calories and carbs per scoop add up when you are eating 1,600 to 1,900 kcal a day.
- You drink it with water. Isolate mixes thinner and tastes cleaner, which many people prefer over milk-free shakes.
- You use more than one scoop a day. The small differences compound.

## When concentrate is the better buy

- You are bulking and the extra fat and carbs do not matter.
- Budget matters. Concentrate usually costs 20 to 30 percent less per gram of protein.
- You like a creamier texture and mix it with milk, oats or banana.

## What to check on the label

Look at protein per serving, but also at the serving size. Some brands quote protein per 40 g scoop and compare it against a 30 g competitor. Divide protein by scoop weight to compare fairly. Prefer products with a short ingredient list and third-party batch testing, especially in a market with many imports.

Be wary of "protein spiking", where cheaper amino acids like glycine are added to push up the nitrogen count. A transparent label lists the protein source and amino acid profile.

[[product:insta-whey-isolate]]

## How much and when

One scoop after training, or any time you are short of protein, is plenty. Aim for 20 to 40 g of protein per meal spread over the day. Timing is far less important than your daily total, so do not rush out of the gym to drink it.

## The short version

Choose isolate if you are lactose sensitive, cutting, or want the leanest option. Choose concentrate if you want the best value and tolerate milk well. If you avoid dairy entirely, a pea and rice blend is a solid alternative.

[[product:forgeline-gold-whey]]

If you are not sure how much protein you need in total, our diet plans calculator gives you a target in a minute.`,
  },
  {
    slug: "training-in-uae-heat",
    title: "Training in UAE heat: hydration, timing and warning signs",
    excerpt: "Summer here can pass 45 degrees with high humidity. How to train outdoors safely, what to drink, and when to stop.",
    category: "Training",
    authorTrainerId: "lena-fischer",
    date: "2026-11-04T06:00:00.000Z",
    cover: "/blog/training-in-uae-heat.jpg",
    relatedProductIds: ["dune-eaa-hydrate", "pureform-magnesium", "northpeak-bcaa"],
    text: `Running, cycling or doing boot camp outdoors is part of life in the UAE, but the heat changes the rules. In summer, temperatures regularly pass 40 degrees and coastal humidity can push the feels-like temperature higher. The same session that feels fine in February can become risky in July.

## Why heat makes training harder

When you exercise, your body produces heat and cools itself by sweating. In humid air sweat does not evaporate well, so your core temperature climbs faster and your heart rate drifts up for the same pace. Expect to run slower or lift lighter at the same effort. That is normal, not a loss of fitness.

## Choose the right time

- Train outdoors between about 5 and 7 am, or after sunset. Surface temperatures stay high long after sundown, so check how hot the ground feels.
- Keep midday sessions (11 am to 4 pm) indoors in summer.
- Shift to shorter intervals on the hottest days. Repeated 30 to 60 second efforts with rest are easier to manage than a long hard run.

## Hydration that actually works

Thirst is a late signal. Start sessions well hydrated and drink steadily.

- Drink 500 ml of water 2 hours before you train.
- Take small sips of 150 to 250 ml every 15 to 20 minutes during exercise.
- For sessions longer than 60 minutes, or very sweaty ones, add electrolytes, mainly sodium.
- Weigh yourself before and after. For each kilo lost, drink about 1.2 to 1.5 litres over the next few hours.
- Pale yellow urine is a good simple guide. Dark amber means drink more.

> Do not overdo it. Drinking litres of plain water without salt can dilute your blood sodium. Match fluids to what you lose.

[[product:dune-eaa-hydrate]]

## Acclimatise slowly

Your body adapts to heat over 10 to 14 days of regular exposure by sweating earlier and losing less salt. If you are new to the country or back from a holiday in a cooler place, cut your usual volume by a third in week one and build up.

## What to wear

Light-coloured, loose, breathable fabric. A cap and sunglasses for outdoor runs. Sunscreen on exposed skin, even early in the morning.

## Warning signs: stop and cool down

Stop training and move to shade or air conditioning if you feel any of these:

- Dizziness, headache, nausea or goosebumps while hot
- Heavy cramps or sudden fatigue
- Confusion, slurred speech or stumbling
- A heart rate that stays very high when you slow down
- You stop sweating while still hot

Heat exhaustion is treated by resting, cooling the body with water and fans, and sipping fluids. Heat stroke, which includes confusion, hot dry skin or collapse, is a medical emergency. Call 998 or 999 immediately.

## Recover well

Eat a meal with protein, carbohydrate and some salt within a couple of hours. Cool showers help lower your core temperature. Sleep in a cool room, because poor sleep makes heat harder the next day.

[[product:pureform-magnesium]]

If you have a heart condition, take medication that affects hydration, or are pregnant, check with your doctor before training in extreme heat.`,
  },
  {
    slug: "creatine-beginners-guide",
    title: "Creatine for beginners: dose, safety and myths",
    excerpt: "It is the most studied sports supplement there is. How much to take, whether you need to load, and what it will not do.",
    category: "Supplements",
    authorTrainerId: "omar-haddad",
    date: "2026-10-28T06:00:00.000Z",
    cover: "/blog/creatine-beginners-guide.jpg",
    relatedProductIds: ["insta-creatine-monohydrate", "forgeline-gold-whey", "insta-ignite-pre-workout"],
    text: `Creatine monohydrate has been studied for over 30 years. It is one of the few supplements with strong evidence for improving strength, power output and lean mass when you train. It is also cheap. If you lift weights and want one supplement beyond protein, this is the usual first answer.

## What creatine does

Your muscles store creatine as phosphocreatine, which helps regenerate ATP, the fuel for short, hard efforts like heavy sets and sprints. Higher stores let you squeeze out an extra rep or two, and over weeks those extra reps add up to more strength and muscle. It also pulls some water into muscle cells, which is why scale weight can rise by 1 to 2 kg early on.

## How much to take

The simple version works: 3 to 5 g of creatine monohydrate per day, every day.

- Take it at any time. Consistency matters more than timing.
- Mix it into water, a shake or a coffee-free drink. It dissolves better in warm liquid.
- Take it on rest days too.
- Stores take about 3 to 4 weeks to saturate at this dose.

> A loading phase is optional. Taking 20 g a day for 5 to 7 days (in four portions) fills stores faster, but it can upset your stomach and gives the same result after a month.

[[product:insta-creatine-monohydrate]]

## Which type to buy

Choose creatine monohydrate. Other forms, such as hydrochloride, buffered or ethyl ester, cost more and have not been shown to work better. Look for a product labelled with the pharmaceutical-grade or Creapure mark, or one with third-party testing, and a plain ingredient list: just creatine.

## Is it safe?

In healthy adults, creatine at 3 to 5 g a day has a strong safety record in studies lasting years. Common claims need correcting:

- Kidneys: no harm has been shown in healthy people. Creatine can raise creatinine in blood tests without kidney damage, so tell your doctor you take it.
- Hair loss: based on one small study, not confirmed since.
- Dehydration and cramps: research does not support this. Keep drinking enough, especially in hot weather.
- Steroids: creatine is a natural compound, not a hormone.

Talk to your doctor first if you have kidney disease, are pregnant or breastfeeding, are under 18, or take medication.

## What to expect

Most people notice nothing in the first week. After 3 to 4 weeks, you may add a rep on your main lifts or feel you recover faster between sets. It does not burn fat, and it will not build muscle without training and enough protein.

Some people, called non-responders, see a smaller effect. This is more common in people who already eat a lot of red meat and fish, which contain creatine. Vegetarians often see larger gains.

## Simple routine

- 3 to 5 g every day
- Eat enough protein, around 1.6 to 2.2 g per kilo of body weight
- Train progressively, adding weight or reps over time
- Give it 4 weeks before you judge it

[[product:forgeline-gold-whey]]

That is all it takes. No cycling, no loading, no complicated stack.`,
  },
  {
    slug: "ramadan-training-guide",
    title: "Training during Ramadan: what to do, when and how hard",
    excerpt: "Keep your strength while fasting. When to train, what to eat at suhoor and iftar, and how to adjust your programme.",
    category: "Lifestyle",
    authorTrainerId: "sara-al-mansoori",
    date: "2026-10-21T06:00:00.000Z",
    cover: "/blog/ramadan-training-guide.jpg",
    relatedProductIds: ["dune-eaa-hydrate", "pureform-magnesium", "dune-casein-night", "insta-whey-isolate"],
    text: `Many members worry that training during Ramadan means losing everything they built. It does not have to. With a few changes to timing, volume and food, most people can maintain strength and muscle through the month. Aim to maintain, not to hit personal bests.

## When to train

There are three good options. Pick the one that fits your work and family routine.

- After iftar, 1.5 to 2 hours later: best for hard sessions. You have eaten and have fluids on board. Many gyms run late hours in Ramadan.
- After taraweeh: works if you can still sleep afterwards. Keep it shorter so your sleep does not suffer.
- Before iftar, in the final hour: only for light work such as mobility or a walk. Hard training while dehydrated is not a good idea.

## How to adjust your programme

- Cut volume by 20 to 30 percent, for example 3 sets instead of 4.
- Keep intensity reasonable. Heavy sets with fewer reps are fine, but stop 1 to 2 reps short of failure.
- Train 3 times a week instead of 5 if you feel flat.
- Keep sessions to 45 to 60 minutes.
- Skip high-intensity cardio during fasting hours.

> If you feel dizzy, faint or unwell during a fast, stop and break your fast if needed. Your health comes first.

## Iftar: break the fast gently

Start with water and 2 to 3 dates, which give quick carbohydrate and minerals. Follow with soup, then pause for prayer. Eat a proper meal afterwards, with protein, carbohydrates and vegetables. Grilled fish or chicken with rice and salad is a good plate. Avoid filling up on fried food and sweets, which leave you sluggish.

## Suhoor: eat for the long day

A good suhoor makes the fast easier.

- Include protein: eggs, labneh, foul or Greek yoghurt.
- Add slow-digesting carbohydrate: oats, wholegrain bread.
- Add healthy fat: nuts, avocado, olive oil.
- Go easy on salty foods and caffeine, which increase thirst.

A slow-digesting casein shake before suhoor can help if you struggle to eat enough protein.

[[product:dune-casein-night]]

## Hydration plan

Between iftar and suhoor, aim for around 2.5 to 3 litres of fluid in total. Spread it out: 2 glasses at iftar, 1 glass every hour in the evening, 2 glasses at suhoor. Water, laban, soup and fruit all count. Add electrolytes if you train after iftar and sweat heavily.

[[product:dune-eaa-hydrate]]

## Protein and calories

Keep protein at 1.6 to 2.0 g per kilo of body weight. That is hard to eat across a short window, so split it into three to four feedings: iftar meal, post-workout shake, late snack and suhoor. If you are trying to lose weight, a small deficit is fine, but avoid aggressive cutting in this month.

## Sleep matters

Short sleep raises hunger and lowers your recovery. If you can, take a 20 to 30 minute nap in the afternoon and keep a regular bedtime between sessions.

## After Ramadan

Return to your full programme gradually over 1 to 2 weeks. Increase volume first, then weight. Our Ramadan fit diet plan includes a full 7-day suhoor, iftar and post-workout meal plan.

If you have a medical condition, take medication, or are pregnant, ask your doctor whether fasting and training are right for you.`,
  },
  {
    slug: "high-protein-breakfasts",
    title: "Six high-protein breakfasts with Gulf flavours",
    excerpt: "Start the day with 25 to 40 g of protein using foul, labneh, eggs and other ingredients you can find in any local supermarket.",
    category: "Nutrition",
    authorTrainerId: "ravi-menon",
    date: "2026-10-14T06:00:00.000Z",
    cover: "/blog/high-protein-breakfasts.jpg",
    relatedProductIds: ["insta-whey-isolate", "insta-protein-bar", "pureform-vegan-protein"],
    text: `Most people eat a breakfast that is mostly carbohydrate: cereal, toast, juice or a croissant. It is quick, but it leaves you hungry by 10 am and short on protein for the day. Moving 25 to 40 g of protein to the morning keeps you fuller and makes it easier to hit your daily target.

## Why breakfast protein helps

Protein is the most filling macronutrient. Studies show that higher-protein breakfasts reduce hunger later in the day and help people eat less at snack time. For anyone training, spreading protein across meals also supports muscle repair. You do not need a specific "anabolic window", just regular protein throughout the day.

## Six ideas that work in the UAE

- Foul medames with eggs. A cup of foul has about 12 g protein. Add two boiled eggs and you reach roughly 25 g. Add lemon, olive oil and tomato, with half a khubz.
- Shakshuka. Three eggs in a spiced tomato sauce gives 18 g protein. Serve with labneh on the side to add another 6 to 8 g.
- Labneh bowl. 150 g labneh with cucumber, olives and za'atar, plus a boiled egg and a wholegrain wrap. Around 22 g protein.
- Greek yoghurt power bowl. 250 g Greek yoghurt, 30 g oats, berries and a scoop of whey stirred in. Around 40 g protein.
- Protein oats. 50 g oats cooked in milk with a scoop of whey and a spoon of peanut butter. About 38 g protein and ready in five minutes.
- Spinach and feta omelette. Three eggs, a handful of spinach and 30 g feta gives about 26 g protein. Add a slice of wholegrain toast.

[[product:insta-whey-isolate]]

## Make it fit your morning

> Prepare once, eat all week. Boil six eggs on Sunday, portion yoghurt bowls into jars and mix dry oats with whey in containers.

Short on time? Keep a few fast options in the bag:

- A protein bar with at least 15 g protein and low sugar
- A ready-to-drink shake
- Two boiled eggs and a piece of fruit

[[product:insta-protein-bar]]

## Plant-based or dairy-free

Tofu scramble with spices and vegetables gives about 20 g protein per 150 g tofu. Soy yoghurt with chia and a plant protein shake works well too. Pea and rice blends offer a complete amino acid profile.

[[product:pureform-vegan-protein]]

## Watch the extras

Protein breakfasts can still be heavy on calories if you add lots of oil, cheese, honey or fried bread. For fat loss, measure the oil with a teaspoon and choose wholegrain bread in small portions.

## How much protein do you need?

For most active adults, 1.6 to 2.2 g per kilo of body weight a day is a good range. A 75 kg person needs roughly 120 to 165 g. Dividing across 4 meals gives 30 to 40 g each, which is easy with a protein breakfast.

If you have kidney disease, ask your doctor before raising protein intake. Healthy kidneys handle these amounts without problems.

Want a full week planned for you? The diet plans include all meals with portions, calories and protein per meal.`,
  },
  {
    slug: "whats-in-pre-workout",
    title: "What is actually in your pre-workout?",
    excerpt: "Caffeine, citrulline, beta-alanine and the rest, explained: what each does, sensible doses, and who should skip it.",
    category: "Supplements",
    authorTrainerId: "omar-haddad",
    date: "2026-10-07T06:00:00.000Z",
    cover: "/blog/whats-in-pre-workout.jpg",
    relatedProductIds: ["insta-ignite-pre-workout", "insta-creatine-monohydrate", "northpeak-bcaa"],
    text: `Open a tub of pre-workout and you will find a long list of ingredients and a "proprietary blend" that hides the doses. Most of the effect comes from a few well-studied ingredients. Here is what they do and how much is sensible.

## Caffeine

This is the main active ingredient. It improves alertness, reduces perceived effort and can increase strength and endurance performance.

- Effective dose: 3 to 6 mg per kilo of body weight, taken 30 to 60 minutes before training. For most people that is 150 to 300 mg.
- Upper limit: health authorities suggest up to 400 mg a day from all sources, and no more than about 200 mg in a single dose for general use. Coffee, tea, energy drinks and chocolate all count.
- Pregnant women should stay under 200 mg a day.
- Avoid caffeine in the 8 hours before bed. Poor sleep undoes any training benefit.

> If you are new to pre-workout, start with half a scoop and see how you feel. Jitters, a racing heart or stomach upset mean the dose is too high.

## Citrulline malate

An amino acid that increases nitric oxide production and may reduce fatigue. Studies use 6 to 8 g of citrulline malate. Many products include only 1 to 3 g, which is too low to notice.

## Beta-alanine

Taken daily, beta-alanine builds up carnosine in muscle and can help with efforts lasting 1 to 4 minutes. The usual dose is 3.2 to 6.4 g a day. It causes a harmless tingling feeling, called paraesthesia, that fades with time. The benefit comes from daily use, not from a single dose.

## Creatine

Some pre-workouts include creatine monohydrate, but often at under 3 g. If you want creatine, taking 3 to 5 g separately is cheaper and more reliable.

[[product:insta-creatine-monohydrate]]

## Other ingredients you will see

- Tyrosine and taurine: little evidence for performance benefits at common doses.
- B vitamins: fine, but you rarely need extra from a pre-workout.
- Betaine: some evidence for strength and power at around 2.5 g.
- Nootropic extracts: usually in tiny amounts. Treat as marketing.

## How to read the label

- Avoid products that hide doses in a proprietary blend. You cannot judge what you cannot see.
- Check the caffeine per serving. Some tubs contain 300 to 400 mg in one scoop.
- Look for third-party testing for banned substances if you compete.
- Be cautious of products promising extreme effects.

[[product:insta-ignite-pre-workout]]

## Who should skip it

Avoid pre-workout, or ask your doctor first, if you:

- Have high blood pressure, a heart condition or palpitations
- Are pregnant or breastfeeding
- Are under 18
- Are sensitive to caffeine or have anxiety
- Take stimulant medication

## Do you need it at all?

No. A good night's sleep, a meal with carbohydrate 2 to 3 hours before training, and a cup of coffee will give you most of the same benefit. Pre-workout is a convenience, not a requirement. If you do use it, save it for your hardest sessions rather than every day, so tolerance does not build.

Hydrate well, especially in the heat. Our heat training guide covers fluids and electrolytes in detail.`,
  },
];

export const SEED_POSTS: BlogPost[] = drafts.map(({ text, ...rest }) => {
  const body = textToBody(text);
  return { ...rest, body, readMin: Math.max(3, readMinutes(body)), status: "published" as const };
});
