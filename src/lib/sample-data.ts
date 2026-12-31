import type { Locale } from "./i18n";

/**
 * Phase 1 sample/seed data supplied by the temple committee (29 Dec 2026).
 * Later phases replace this with Supabase queries; the shape stays the same.
 * Temple history and long religious texts are intentionally NOT invented here.
 */

export type LocalizedText = Record<Locale, string>;

export const TEMPLE = {
  name: {
    te: "శ్రీ వీరాంజనేయ స్వామి దేవాలయం",
    en: "Sri Veeranjaneya Swamy Devalayam",
  } satisfies LocalizedText,
  committee: "Vaidehinagar Sri Veeranjaneya Swami Devalaya Committee",
  regdNo: "463 / 2015",
  addressLines: [
    "Sri Veeranjaneya Swami Devalayam,",
    "Road No. 9/7 and 3/7, Vaidehinagar,",
    "Vanasthalipuram, Hyderabad - 500070",
  ],
  email: "vvanjaneyatemple@gmail.com",
  phoneDisplay: "+91 94400 57817",
  phoneHref: "tel:+919440057817",
  mapUrl: "https://share.google/ZruLhOq6pCkK8QY33",
  youtubeUrl: "https://www.youtube.com/channel/UCm9pzI2_NocCtk6hXOpVi7g",
  domain: "sriveeranjaneya.org.in",
};

export interface DayHours {
  /** JS getDay() indexes: 0 = Sunday .. 6 = Saturday */
  days: number[];
  morning: [string, string];
  evening: [string, string];
}

export const WEEKLY_HOURS: DayHours[] = [
  { days: [0, 1, 3, 4, 5], morning: ["06:00", "11:00"], evening: ["18:00", "20:00"] },
  { days: [2, 6], morning: ["06:00", "12:30"], evening: ["18:00", "20:30"] },
];

export function hoursForWeekday(weekday: number): DayHours {
  return WEEKLY_HOURS.find((entry) => entry.days.includes(weekday)) ?? WEEKLY_HOURS[0];
}

export const WEEKDAY_NAMES: Record<Locale, string[]> = {
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  te: ["ఆదివారం", "సోమవారం", "మంగళవారం", "బుధవారం", "గురువారం", "శుక్రవారం", "శనివారం"],
};

export interface WeeklyPooja {
  name: LocalizedText;
  weekday: number;
  time: string;
}

export const WEEKLY_POOJAS: WeeklyPooja[] = [
  {
    name: { te: "శ్రీ వీరాంజనేయ స్వామి అభిషేకం", en: "Abhishekam to Lord Veeranjaneya" },
    weekday: 2,
    time: "05:30",
  },
  {
    name: { te: "శ్రీ వల్లభ గణపతి అభిషేకం", en: "Abhishekam to Lord Vallabha Ganapathi" },
    weekday: 3,
    time: "05:30",
  },
];

export interface MonthlyPooja {
  name: LocalizedText;
  occasion: LocalizedText;
  time?: string;
}

export const MONTHLY_POOJAS: MonthlyPooja[] = [
  {
    name: { te: "విశేష అభిషేకం — శ్రీ వీరాంజనేయ స్వామి", en: "Vishesha Abhishekam — Lord Veeranjaneya" },
    occasion: { te: "ప్రతి నెలా పూర్వాభాద్ర నక్షత్రం", en: "Every month on Poorvabhadra Nakshatram" },
    time: "17:00",
  },
  {
    name: { te: "గణపతి హోమం & విశేష అభిషేకం", en: "Ganapathi Homam & Vishesha Abhishekam" },
    occasion: { te: "ప్రతి నెలా సంకష్టహర చతుర్థి", en: "Every month on Sankatahara Chathurthi" },
    time: "16:30",
  },
  {
    name: { te: "సామూహిక సత్యనారాయణ వ్రతం", en: "Saamoohika Satyanarayana Vratam" },
    occasion: { te: "ప్రతి నెలా పౌర్ణమి", en: "Every month on Pournami" },
  },
];

export interface PoojaCostItem {
  nameTe: string;
  nameEn: string;
  amount: number;
  noteTe?: string;
  noteEn?: string;
}

export const DEFAULT_POOJA_COSTS: PoojaCostItem[] = [
  { nameTe: "అర్చన", nameEn: "Archana", amount: 100 },
  { nameTe: "అభిషేకం", nameEn: "Abhishekam", amount: 200 },
  { nameTe: "వాహన పూజ", nameEn: "Vahana Pooja", amount: 200 },
  { nameTe: "సామూహిక సత్యనారాయణ వ్రతం", nameEn: "Saamoohika Satyanarayana Vratam", amount: 500, noteTe: "ప్రతి నెలా పౌర్ణమి", noteEn: "Every month on Pournami" },
  { nameTe: "గణపతి హోమం", nameEn: "Ganapathi Homam", amount: 500, noteTe: "సంకష్టహర చతుర్థి", noteEn: "Sankatahara Chathurthi" },
  { nameTe: "విశేష అభిషేకం", nameEn: "Vishesha Abhishekam", amount: 500, noteTe: "పూర్వాభాద్ర నక్షత్రం", noteEn: "Poorvabhadra Nakshatram" },
];

export interface Deity {
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  image: string;
  isMain: boolean;
}

export const DEITIES: Deity[] = [
  {
    slug: "veeranjaneya",
    name: { te: "శ్రీ వీరాంజనేయ స్వామి", en: "Sri Veeranjaneya Swamy" },
    description: {
      te: "ఈ దేవాలయ ప్రధాన దేవత.",
      en: "The main deity of this temple.",
    },
    image: "/images/hanuman.jpg",
    isMain: true,
  },
  {
    slug: "vallabha-ganapathi",
    name: { te: "శ్రీ వల్లభ గణపతి", en: "Sri Vallabha Ganapathi" },
    description: {
      te: "దేవాలయంలోని గణపతి స్వామి.",
      en: "Lord Ganapathi of the temple.",
    },
    image: "/images/vinayaka.jpg",
    isMain: false,
  },
];

export interface Festival {
  slug: string;
  name: LocalizedText;
  occasion: LocalizedText;
}

export const FESTIVALS: Festival[] = [
  {
    slug: "srirama-navami",
    name: { te: "శ్రీరామ నవమి", en: "Srirama Navami" },
    occasion: { te: "భద్రాచలం పంచాంగం ప్రకారం", en: "As per Bhadrachalam" },
  },
  {
    slug: "hanuman-vijaya-yatra",
    name: { te: "హనుమాన్ విజయ యాత్ర", en: "Hanuman Vijaya Yatra" },
    occasion: { te: "చైత్ర పౌర్ణమి", en: "Chaitra Pournami" },
  },
  {
    slug: "hanuman-jayanti",
    name: { te: "హనుమాన్ జయంతి", en: "Hanuman Jayanti" },
    occasion: {
      te: "వైశాఖ బహుళ దశమి (పూర్వాభాద్ర)",
      en: "Vaisakha Bahula Dashami (Poorvabhadra)",
    },
  },
  {
    slug: "vaaraahi-navaraatri",
    name: { te: "వారాహి నవరాత్రి", en: "Vaaraahi Navaraatri" },
    occasion: { te: "ఆషాఢ మాసం", en: "Aashaada Maasam" },
  },
  {
    slug: "ganapathi-utsavams",
    name: { te: "గణపతి ఉత్సవాలు", en: "Ganapathi Utsavams" },
    occasion: {
      te: "భాద్రపద మాసం — శుద్ధ చవితి నుండి అనంత చతుర్దశి వరకు",
      en: "Bhadrapada Maasam — Shuddha Chaviti to Ananta Chathurdashi",
    },
  },
  {
    slug: "dasara-navaraatri",
    name: { te: "దసరా నవరాత్రి", en: "Dasara Navaraatri" },
    occasion: {
      te: "ఆశ్వీయజ శుద్ధ పాడ్యమి నుండి దశమి వరకు — విజయవాడ కనకదుర్గ ఆలయం ప్రకారం",
      en: "Ashwija Shuddha Padyami to Dashami — as per Vijayawada Kanaka Durga",
    },
  },
  {
    slug: "kaartika-maasam",
    name: { te: "కార్తీక మాసం", en: "Kaartika Maasam" },
    occasion: {
      te: "అఖండ దీపారాధన — అఖండ దీపానికి నిత్య పూజ, అనంతరం ఆకాశ దీపం; మాస శివరాత్రి రోజున లఘున్యాస పూర్వక ఏకవార రుద్రాభిషేకం & కార్తీక సమారాధన",
      en: "Akhanda Deepaaraadhana — daily pooja to the Akhanda Deepam, followed by Aakaasha Deepam; Laghunyaasa Poorvaka Eka Vaara Rudrabhishekam & Kaartika Samaaraadhana on Maasa Siva Raatri",
    },
  },
  {
    slug: "vaikunta-ekadashi",
    name: { te: "వైకుంఠ ఏకాదశి", en: "Vaikunta Ekadashi" },
    occasion: {
      te: "ఉత్తర ద్వార దర్శనం",
      en: "Uttara Dwaara Darshanam",
    },
  },
];

export interface Announcement {
  title: LocalizedText;
  body: LocalizedText;
  startDate?: string | null;
  endDate?: string | null;
  isImportant?: boolean;
  isSample?: boolean;
}

export const ANNOUNCEMENTS: Announcement[] = [
  {
    title: {
      te: "కొత్త దేవాలయ వెబ్‌సైట్‌కు స్వాగతం",
      en: "Welcome to the new temple website",
    },
    body: {
      te: "ఇది నమూనా ప్రకటన. అసలు ప్రకటనలు అడ్మిన్ డాష్‌బోర్డ్ నుండి జోడించబడతాయి.",
      en: "This is a sample announcement. Real announcements will be added from the admin dashboard.",
    },
    isSample: true,
  },
];

export const DONATION = {
  upiQrImage: "/images/upi-qr.jpg",
  upiId: null as string | null,
  accountHolder: "VAIDEHINAGAR SRI VEERANJANEYA SWAMI DEVALAYA COMMITTEE",
  bankName: "Indian Bank",
  branch: "Vaidehinagar",
  accountNumber: "50332104013",
  ifsc: "IDIB000V504",
};

function tePeriod(hour: number): string {
  if (hour < 12) return "ఉదయం";
  if (hour < 16) return "మధ్యాహ్నం";
  return "సాయంత్రం";
}

export function formatTime(value: string, locale: Locale): string {
  const [hourRaw, minute = "00"] = value.split(":");
  const hour = Number(hourRaw);
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  if (locale === "te") {
    return `${tePeriod(hour)} ${h12}:${minute}`;
  }
  const suffix = hour < 12 ? "AM" : "PM";
  return `${h12}:${minute} ${suffix}`;
}

export function formatRange(
  range: [string, string],
  locale: Locale,
  options?: { omitLeadingPeriodInTe?: boolean },
): string {
  if (locale === "te") {
    const [h1Raw, m1 = "00"] = range[0].split(":");
    const [h2Raw, m2 = "00"] = range[1].split(":");
    const h1 = Number(h1Raw);
    const h2 = Number(h2Raw);
    const p1 = tePeriod(h1);
    const p2 = tePeriod(h2);
    const t1 = `${h1 % 12 === 0 ? 12 : h1 % 12}:${m1}`;
    const t2 = `${h2 % 12 === 0 ? 12 : h2 % 12}:${m2}`;
    const startPart = options?.omitLeadingPeriodInTe ? t1 : `${p1} ${t1}`;
    const endPart = p1 === p2 ? t2 : `${p2} ${t2}`;
    return `${startPart} – ${endPart}`;
  }
  return `${formatTime(range[0], locale)} – ${formatTime(range[1], locale)}`;
}
