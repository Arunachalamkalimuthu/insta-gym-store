// Class types and coaches: plain data, safe to read at build time (static pages).
import type { ClassType, Coach } from "./classes";

export const COACHES: Coach[] = [
  { id: "omar-haddad", name: "Omar Haddad", focus: "Strength and conditioning, powerlifting", focusAr: "القوة والتكييف البدني ورفع الأثقال" },
  { id: "sara-al-mansoori", name: "Sara Al Mansoori", focus: "Women's strength, pilates, pre and postnatal", focusAr: "قوة المرأة والبيلاتس ورياضة الحمل وما بعد الولادة" },
  { id: "ravi-menon", name: "Ravi Menon", focus: "Fat loss, nutrition coaching", focusAr: "خسارة الدهون والتغذية" },
  { id: "lena-fischer", name: "Lena Fischer", focus: "HIIT, endurance, cycling", focusAr: "التمارين المكثفة والتحمل وركوب الدراجات" },
];

export const CLASS_TYPES: ClassType[] = [
  {
    slug: "hiit-burn",
    name: "HIIT Burn",
    nameAr: "حرق مكثف HIIT",
    coachId: "lena-fischer",
    description:
      "Forty-five minutes of work and rest intervals that keep your heart rate high and your calorie burn up long after you finish. Every move has a lighter option, so you set the pace.",
    whatToExpect: ["Five-minute warm-up", "Six rounds of 40 seconds on, 20 seconds off", "Finisher circuit", "Guided cool-down and stretch"],
    level: "All levels",
    intensity: 5,
    durationMin: 45,
    equipment: ["Yoga mat", "Water bottle", "Towel", "Optional light dumbbells"],
    image: "/classes/hiit-burn.jpg",
  },
  {
    slug: "strength-lab",
    name: "Strength Lab",
    nameAr: "مختبر القوة",
    coachId: "omar-haddad",
    description:
      "Learn the big lifts with a coach who watches your form. Each session builds on one pattern, such as squat, hinge or press, with clear loading guidance for beginners and lifters alike.",
    whatToExpect: ["Mobility primer", "Main lift with coaching cues", "Accessory work in supersets", "Short conditioning finisher"],
    level: "Intermediate",
    intensity: 4,
    durationMin: 60,
    equipment: ["Dumbbells or kettlebell", "Resistance band", "Sturdy chair or bench", "Yoga mat"],
    image: "/classes/strength-lab.jpg",
  },
  {
    slug: "yoga-flow",
    name: "Yoga Flow",
    nameAr: "تدفق اليوغا",
    coachId: "sara-al-mansoori",
    description:
      "A steady vinyasa flow that links breath to movement. Build strength and flexibility, and finish with a calm floor sequence that helps you wind down.",
    whatToExpect: ["Breathing and centring", "Sun salutations", "Standing and balance sequence", "Long final relaxation"],
    level: "All levels",
    intensity: 2,
    durationMin: 60,
    equipment: ["Yoga mat", "Two yoga blocks or books", "Strap or towel"],
    image: "/classes/yoga-flow.jpg",
  },
  {
    slug: "boxing-conditioning",
    name: "Boxing Conditioning",
    nameAr: "لياقة الملاكمة",
    coachId: "omar-haddad",
    description:
      "Shadow boxing, footwork and bag-style combinations that build stamina and coordination. No contact and no experience needed.",
    whatToExpect: ["Skipping warm-up", "Stance, jab, cross and hook drills", "Three-minute rounds with short rests", "Core finisher"],
    level: "Beginner",
    intensity: 4,
    durationMin: 50,
    equipment: ["Trainers with grip", "Skipping rope (optional)", "Hand wraps (optional)", "Towel"],
    image: "/classes/boxing-conditioning.jpg",
  },
  {
    slug: "indoor-cycling",
    name: "Indoor Cycling",
    nameAr: "ركوب الدراجات الداخلي",
    coachId: "lena-fischer",
    description:
      "Rhythm-led rides with climbs, sprints and recovery spins. Follow along on a spin bike or a home trainer, with effort cues based on how you feel.",
    whatToExpect: ["Easy spin warm-up", "Rolling hills and seated climbs", "Sprint intervals", "Cool-down spin"],
    level: "All levels",
    intensity: 4,
    durationMin: 45,
    equipment: ["Spin bike or bike on a trainer", "Cycling shoes (optional)", "Towel", "Large water bottle"],
    image: "/classes/indoor-cycling.jpg",
  },
  {
    slug: "core-mobility",
    name: "Core and Mobility",
    nameAr: "الجذع والمرونة",
    coachId: "sara-al-mansoori",
    description:
      "A short, focused session for deep core strength, hips and spine. Ideal before work, after a heavy lifting day, or as a gentle way back to training.",
    whatToExpect: ["Gentle joint circles", "Pilates-style core work", "Hip and spine mobility", "Slow stretch finish"],
    level: "Beginner",
    intensity: 2,
    durationMin: 30,
    equipment: ["Yoga mat", "Small towel"],
    image: "/classes/core-mobility.jpg",
  },
];
