// Coaches for 1:1 sessions: plain data, safe to read at build time (static pages).
import type { Trainer } from "./coaching";

const tpl = (days: number[], hours: string[]): Record<number, string[]> =>
  Object.fromEntries(days.map((d) => [d, hours])) as Record<number, string[]>;

export const TRAINERS: Trainer[] = [
  {
    id: "omar-haddad",
    name: "Omar Haddad",
    title: "Strength & conditioning coach",
    specialties: ["strength", "powerlifting"],
    languages: ["ar", "en"],
    yearsExp: 9,
    rating: 4.9,
    reviewCount: 142,
    pricePerSession: 199,
    image: "/trainers/omar-haddad.jpg",
    bio: "Omar coached competitive powerlifters in Amman before moving to Dubai, and now helps people build strength they can feel in daily life. He teaches the squat, bench and deadlift with a calm, technical eye, and writes programmes around your equipment, whether that is a full gym or a pair of adjustable dumbbells at home. Expect clear cues, video form checks and a plan that gets heavier only when your technique is ready.",
    certifications: ["NASM-CPT", "USA Powerlifting Coach L1", "REPs UAE registered"],
    availability: {
      ...tpl([0, 1, 2, 3, 4], ["06:00", "07:00", "08:00", "17:00", "18:00", "19:00", "20:00"]),
      6: ["07:00", "08:00", "09:00", "10:00"],
    },
    reviews: [
      { id: "r1", name: "Khalid A.", rating: 5, date: "2026-10-28", text: "My squat form was the problem for two years. Omar fixed it in three sessions by watching my camera angle and giving one cue at a time." },
      { id: "r2", name: "Priya N.", rating: 5, date: "2026-10-11", text: "I train in a small home gym and he built a programme around my dumbbells. Hit my first bodyweight deadlift last month." },
      { id: "r3", name: "Dan R.", rating: 5, date: "2026-09-30", text: "Patient, precise and never rushes. The weekly video review is worth it on its own." },
      { id: "r4", name: "Fahad M.", rating: 4, date: "2026-09-14", text: "Great coaching. I would like a few more evening slots, but the ones he has fill up for a reason." },
    ],
  },
  {
    id: "sara-al-mansoori",
    name: "Sara Al Mansoori",
    title: "Women's strength & pilates coach",
    specialties: ["womens", "pilates", "prenatal"],
    languages: ["ar", "en"],
    yearsExp: 7,
    rating: 4.9,
    reviewCount: 118,
    pricePerSession: 199,
    image: "/trainers/sara-al-mansoori.jpg",
    bio: "Sara specialises in strength training and mat pilates for women, including pre and postnatal clients. Her sessions are private and relaxed: you choose the room, she brings the structure. She is especially good at rebuilding core and pelvic floor strength after pregnancy and at helping first-time lifters feel confident with weights.",
    certifications: ["NASM-CPT", "Pre/Postnatal Fitness Specialist", "Mat Pilates Instructor (Balanced Body)", "REPs UAE registered"],
    availability: {
      ...tpl([1, 2, 3, 4, 6], ["09:00", "10:00", "11:00", "16:00", "17:00", "18:00"]),
      0: ["10:00", "11:00", "16:00"],
    },
    reviews: [
      { id: "r1", name: "Mariam S.", rating: 5, date: "2026-11-02", text: "Twelve weeks postpartum and I finally feel strong again. Sara adjusts every session to how I slept and how I feel." },
      { id: "r2", name: "Noura K.", rating: 5, date: "2026-10-19", text: "Doing this from my living room means I actually show up. Great pilates sessions, no judgement." },
      { id: "r3", name: "Elena V.", rating: 5, date: "2026-10-03", text: "Clear, kind and organised. I went from never lifting to a goblet squat I am proud of." },
      { id: "r4", name: "Hessa T.", rating: 5, date: "2026-09-20", text: "She explained the why behind each exercise. My back pain has eased a lot." },
      { id: "r5", name: "Aisha B.", rating: 4, date: "2026-09-02", text: "Lovely coach. Sessions run exactly on time, which I appreciate with a toddler." },
    ],
  },
  {
    id: "ravi-menon",
    name: "Ravi Menon",
    title: "Fat loss & nutrition coach",
    specialties: ["fatloss", "nutrition", "diabetes"],
    languages: ["en", "hi", "ml"],
    yearsExp: 11,
    rating: 4.8,
    reviewCount: 203,
    pricePerSession: 199,
    image: "/trainers/ravi-menon.jpg",
    bio: "Ravi has spent 11 years helping busy professionals lose fat without crash diets. He pairs simple training blocks with practical nutrition coaching built around Indian, Arab and Western home cooking, and he has a special interest in diabetes-friendly training. Clients leave sessions with one or two clear actions for the week, not a 30-page plan.",
    certifications: ["Precision Nutrition L1", "ACE Certified Personal Trainer", "Diabetes Exercise Specialist (ACSM)", "REPs UAE registered"],
    availability: {
      ...tpl([0, 1, 2, 3, 4, 5], ["07:00", "08:00", "13:00", "19:00", "20:00", "21:00"]),
    },
    reviews: [
      { id: "r1", name: "Suresh P.", rating: 5, date: "2026-11-05", text: "Lost 11 kg in five months and my HbA1c came down. Ravi never made me give up rice, he just fixed the portions." },
      { id: "r2", name: "Anita J.", rating: 5, date: "2026-10-22", text: "Sessions in Malayalam made it easy to ask silly questions. Very practical meal advice." },
      { id: "r3", name: "Tom H.", rating: 5, date: "2026-10-08", text: "No shouting, no gimmicks. A realistic plan for a guy who travels every other week." },
      { id: "r4", name: "Rania D.", rating: 4, date: "2026-09-25", text: "Good accountability. The Friday check-in message keeps me honest." },
    ],
  },
  {
    id: "lena-fischer",
    name: "Lena Fischer",
    title: "HIIT, endurance & triathlon coach",
    specialties: ["hiit", "endurance", "cycling"],
    languages: ["en", "de"],
    yearsExp: 6,
    rating: 4.9,
    reviewCount: 97,
    pricePerSession: 199,
    image: "/trainers/lena-fischer.jpg",
    bio: "Lena is a former age-group triathlete who now coaches runners, cyclists and anyone who wants a fitter engine. Her sessions mix interval work with mobility and clear pacing targets, and she builds Gulf-aware plans that move the hard efforts to early mornings in summer. Training for a 10K, a gran fondo or an Ironman 70.3? She will get you to the start line healthy.",
    certifications: ["NASM-CPT", "USA Triathlon Coach L1", "RRCA Running Coach", "REPs UAE registered"],
    availability: {
      ...tpl([0, 1, 2, 4, 5, 6], ["06:00", "07:00", "17:00", "18:00", "19:00"]),
    },
    reviews: [
      { id: "r1", name: "Jonas W.", rating: 5, date: "2026-10-30", text: "Took 6 minutes off my half marathon. Lena's heat-adjusted pacing plan was the difference." },
      { id: "r2", name: "Maya L.", rating: 5, date: "2026-10-15", text: "Tough but fun. Each session ends with exactly what to do before the next one." },
      { id: "r3", name: "Carlos G.", rating: 5, date: "2026-09-27", text: "Great for cyclists who ignore strength work, like me. My climbing is noticeably better." },
    ],
  },
];
