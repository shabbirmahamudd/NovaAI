export interface WatchRoast {
  id: string;
  bangla: string;
  english: string;
  triggerContext: string;
  heartRateBpm: number;
  idleMinutes: number;
  voiceTone: string;
}

export interface WatchModeConfig {
  id: 'study' | 'office' | 'desimom';
  name: string;
  shortLabel: string;
  tagline: string;
  accentHex: string;
  detectionRule: string;
  roasts: WatchRoast[];
}

export const PRODUCT_INFO = {
  company: 'NovaTech Wearables Ltd.',
  productName: 'NovaWatch AI',
  model: 'NW-01',
  priceUsd: '$149',
  priceBdt: '৳17,500',
  priceCombined: '$149 / ৳17,500',
  caseMaterial: 'Aerospace-grade Titanium',
  glassMaterial: 'Sapphire Crystal Glass',
  display: '1.45-inch LTPO AMOLED',
  waterResistance: 'IP68 Water Resistance',
  charging: 'Magnetic Fast Charging',
  battery: 'Up to 12 Days Battery Life',
} as const;

export const WATCH_IMAGES = {
  heroShowcase: '/src/assets/images/hero_novawatch_showcase_1795842758371.jpg',
  titaniumMacro: '/src/assets/images/novawatch_titanium_macro_1795842758882.jpg',
  chargingDock: '/src/assets/images/novawatch_charging_dock_1795842759299.jpg',
  lifestyleWrist: '/src/assets/images/novawatch_lifestyle_wrist_1795842759961.jpg',
} as const;

export const HERO_KEY_SPECS = [
  { label: 'Chassis', value: 'Aerospace Titanium', detail: 'Grade-5 brushed bezel' },
  { label: 'Display', value: '1.45" LTPO AMOLED', detail: 'Sapphire crystal dome' },
  { label: 'Endurance', value: 'Up to 12 Days', detail: 'Magnetic fast charging' },
  { label: 'Protection', value: 'IP68 Rated', detail: 'Rain, sweat & submersion' },
] as const;

export const MEETING_SUMMARIES = [
  {
    id: 'lecture',
    label: 'University Lecture',
    duration: '52 min audio · 142 KB transcript',
    title: 'Data Structures — Graph Traversal & Dijkstra Recap',
    bullets: [
      'Priority queue with binary heap reduces Dijkstra complexity to O((V + E) log V).',
      'Lab assignment 04 due Thursday 11:59 PM; weighted adjacency list required.',
      'Midterm Section B covers BFS shortest-path proofs and cycle detection.',
    ],
  },
  {
    id: 'standup',
    label: 'Product Standup',
    duration: '18 min audio · 4 speakers',
    title: 'Q4 Mobile Checkout Release Sync',
    bullets: [
      'Payment retry webhook moves to staging tomorrow at 10:00 AM.',
      'Design team finalized OTP timeout state; QA regression starts Wednesday.',
      'Action item for you: benchmark checkout latency below 350ms before deploy.',
    ],
  },
] as const;

export const TECHNICAL_SPECIFICATIONS = [
  { category: 'Model Identifier', value: 'NovaWatch AI — NW-01' },
  { category: 'Pricing (Launch)', value: '$149 / ৳17,500' },
  { category: 'Case Architecture', value: 'Aerospace-grade Titanium Case' },
  { category: 'Lens Protection', value: 'Domed Sapphire Crystal Glass' },
  { category: 'Display Panel', value: '1.45-inch LTPO AMOLED (1Hz–60Hz Adaptive)' },
  { category: 'Battery Endurance', value: 'Up to 12 Days Battery Life (Typical AI + Bio Use)' },
  { category: 'Charging System', value: 'Magnetic Fast Charging Puck (0–80% in ~35 min)' },
  { category: 'Ingress Protection', value: 'IP68 Water Resistance (Dust & 1.5m Water Rated)' },
  { category: 'AI Voice & Alerts', value: 'Excuse Detector & AI Roast Engine (Bangla + English)' },
  { category: 'Productivity Suite', value: 'Smart Meeting & Lecture Summarizer · Bio-Focus & Nap Blocker' },
] as const;

export const WATCH_MODES: WatchModeConfig[] = [
  {
    id: 'study',
    name: 'Study Mode',
    shortLabel: 'Study',
    tagline: 'Detects desk stagnation, page-staring, and midnight phone detours.',
    accentHex: '#2F7BFF',
    detectionRule: 'Wrist stillness + repetitive thumb flick pattern detected',
    roasts: [
      {
        id: 'study-1',
        bangla: '৩ ঘণ্টা ধরে বই খুলে বসে আছো, পড়েছো শুধু সূচিপত্র!',
        english: 'Three hours with the book open, and you have only read the table of contents.',
        triggerContext: 'Page inactivity · 38m',
        heartRateBpm: 68,
        idleMinutes: 38,
        voiceTone: 'Deadpan Mentor',
      },
      {
        id: 'study-2',
        bangla: 'কাল সকালে পরীক্ষা, আর তুমি এখন YouTube-এ "10-hour study motivation" দেখছো?',
        english: 'Exam at 8 AM and you are watching study motivation videos instead of studying?',
        triggerContext: 'Scroll wrist cadence detected',
        heartRateBpm: 74,
        idleMinutes: 24,
        voiceTone: 'Sharp Sarcasm',
      },
      {
        id: 'study-3',
        bangla: 'ব্রেক নেওয়ার নাম করে ৪৫ মিনিট Reels দেখলে Syllabus নিজে নিজে শেষ হবে না।',
        english: 'A 5-minute break that turns into 45 minutes of Reels will not finish your syllabus.',
        triggerContext: 'Break timer exceeded 9x',
        heartRateBpm: 71,
        idleMinutes: 45,
        voiceTone: 'Strict Coach',
      },
    ],
  },
  {
    id: 'office',
    name: 'Office Meeting Mode',
    shortLabel: 'Office Meeting',
    tagline: 'Catches zoned-out nodding while capturing real meeting bullets.',
    accentHex: '#60A5FA',
    detectionRule: 'Heart rate dip + micro-nod pattern during active meeting audio',
    roasts: [
      {
        id: 'office-1',
        bangla: 'Meeting চলছে, কিন্তু তোমার brain এখনও on leave!',
        english: 'The meeting is live, but your brain is still out on approved leave.',
        triggerContext: 'HR dip to 59 BPM · Focus drop',
        heartRateBpm: 59,
        idleMinutes: 19,
        voiceTone: 'Corporate Dry Wit',
      },
      {
        id: 'office-2',
        bangla: 'Boss জিজ্ঞেস করলে "Network issue ছিল" বলার রিহার্সাল বন্ধ করো—আমি summary লিখে দিয়েছি।',
        english: 'Stop rehearsing your Wi-Fi excuse—I already wrote the 3-bullet summary on your wrist.',
        triggerContext: 'Speaker turn alert',
        heartRateBpm: 77,
        idleMinutes: 12,
        voiceTone: 'Executive Wingman',
      },
      {
        id: 'office-3',
        bangla: 'Camera off করে চা বানাতে গেছো? তোমার নাম ধরে ডাকছে এখনই!',
        english: 'Stepped away with your camera off? Someone just said your name on the call.',
        triggerContext: 'Voice keyword ping',
        heartRateBpm: 88,
        idleMinutes: 6,
        voiceTone: 'Urgent Alert',
      },
    ],
  },
  {
    id: 'desimom',
    name: 'Desi Mom Mode',
    shortLabel: 'Desi Mom',
    tagline: 'Unfiltered household accountability straight to your wrist.',
    accentHex: '#93C5FD',
    detectionRule: 'Late-night screen posture or prolonged horizontal couch stillness',
    roasts: [
      {
        id: 'mom-1',
        bangla: 'ফোন নামাও! সারাদিন শুধু স্ক্রল করলে হবে?',
        english: 'Put the phone down! Will scrolling all day pay the bills?',
        triggerContext: 'Late-night wrist tilt · 1:42 AM',
        heartRateBpm: 73,
        idleMinutes: 52,
        voiceTone: 'Classic Ammu',
      },
      {
        id: 'mom-2',
        bangla: 'পাশের বাসার ছেলেটা এর মধ্যে দুইটা internship করে ফেলল, আর তুমি এখনও "পড়তে বসছি" বলছো!',
        english: 'The neighbor already finished two internships while you are still saying you will start in five minutes.',
        triggerContext: 'Procrastination loop · 3rd snooze',
        heartRateBpm: 79,
        idleMinutes: 31,
        voiceTone: 'Maximum Guilt',
      },
      {
        id: 'mom-3',
        bangla: 'চোখে চশমা উঠেছে তাও অন্ধকারে ফোন টিপছো? এখনই ঘুমাও অথবা টেবিলে বসো!',
        english: 'Sitting in the dark staring at a screen again? Either get to your desk or go to sleep.',
        triggerContext: 'Ambient light low · 2:10 AM',
        heartRateBpm: 66,
        idleMinutes: 40,
        voiceTone: 'Zero-Excuse Mode',
      },
    ],
  },
];

export const FAQ_ITEMS = [
  {
    question: 'How does the Bangla and English AI Roast Engine work on the watch?',
    answer:
      'NovaWatch AI (NW-01) combines wrist posture, idle stillness, heart-rate dips, and active schedule context to detect when you are zoning out or doomscrolling. Depending on your selected mode—Study, Office Meeting, or Desi Mom—it fires crisp bilingual Bangla and English voice alerts or discreet haptic nudges directly from the watch speaker.',
  },
  {
    question: 'Does the Smart Meeting & Lecture Summarizer require an internet connection?',
    answer:
      'The watch captures and buffers lecture or meeting audio locally during your session and syncs cleanly with your paired smartphone app to generate concise bullet-point summaries and action items. Essential focus timers, nap-blocker alerts, and cached roast voice lines run directly on-device.',
  },
  {
    question: 'How long does the battery actually last, and how fast does it charge?',
    answer:
      'Thanks to the low-power 1.45-inch LTPO AMOLED display and adaptive sensor polling, NW-01 delivers up to 12 days of battery life on a single charge under typical daily productivity use. The included Magnetic Fast Charging puck restores 0 to 80% in roughly 35 minutes.',
  },
  {
    question: 'Is NovaWatch AI compatible with both Android and iPhone?',
    answer:
      'Yes. NovaWatch AI pairs via Bluetooth 5.3 with both Android (Android 10 or newer) and iOS (iOS 15 or newer) through the NovaTech Companion app for transcript sync, custom roast tone tuning, and notification routing.',
  },
  {
    question: 'Can I wear NW-01 in heavy monsoon rain or during intense workouts?',
    answer:
      'Yes. NW-01 pairs an aerospace-grade titanium case and domed sapphire crystal glass with an IP68 water resistance rating, protecting it against sweat, dust, handwashing, and sudden downpours.',
  },
  {
    question: 'What is the launch price, and how do Student / Early-Bird registrations work?',
    answer:
      'NovaWatch AI (Model NW-01) launches at $149 / ৳17,500. Submitting the Early-Bird registration form reserves your priority allocation batch and notifies you when unit checkout opens—no upfront card charge is taken on this registration page.',
  },
] as const;

export const DEPARTMENT_TRACKS = [
  'CSE / Software Engineering',
  'EEE / Hardware & Robotics',
  'BBA / Finance & Management',
  'Medical / Life Sciences',
  'Design / Media & Content',
  'Working Professional / Tech',
  'Other Academic Track',
] as const;

export const DAILY_STRUGGLES = [
  'Doomscrolling instead of studying',
  'Zoning out during long lectures or meetings',
  'Afternoon drowsiness and accidental naps',
  'Procrastinating until midnight deadlines',
  'Forgetting key takeaways from spoken meetings',
] as const;
