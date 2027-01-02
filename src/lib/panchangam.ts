import * as Astronomy from "astronomy-engine";
import type { Locale } from "@/lib/i18n";
import { getStotra } from "@/lib/stotras";

// Vaidehinagar, Vanasthalipuram, Hyderabad
const HYDERABAD_LAT = 17.3347;
const HYDERABAD_LON = 78.5718;
const HYDERABAD_ELEV_M = 505;
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

export interface BilingualLabel {
  te: string;
  en: string;
}

export interface PanchangamData {
  date: string; // YYYY-MM-DD in IST
  formattedDate: BilingualLabel;
  samvatsaram: BilingualLabel;
  vaara: BilingualLabel;
  sanskritVaara: BilingualLabel;
  ayanam: BilingualLabel;
  masa: BilingualLabel;
  rutu: BilingualLabel;
  paksha: BilingualLabel;
  tithi: BilingualLabel;
  tithiEndTime: string | null;
  nakshatra: BilingualLabel;
  nakshatraEndTime: string | null;
  yoga: BilingualLabel;
  karana: BilingualLabel;
  sunrise: string;
  sunset: string;
  rahuKalam: string;
  yamagandam: string;
  gulikaKalam: string;
  abhijitMuhurtham: string;
  special: BilingualLabel | null;
  stotra: {
    id: string;
    title: BilingualLabel;
    author: BilingualLabel;
  } | null;
  festival: BilingualLabel | null;
  notes: BilingualLabel | null;
  hasOverride: boolean;
}

const VAARA_NAMES: BilingualLabel[] = [
  { te: "ఆదివారం", en: "Sunday" },
  { te: "సోమవారం", en: "Monday" },
  { te: "మంగళవారం", en: "Tuesday" },
  { te: "బుధవారం", en: "Wednesday" },
  { te: "గురువారం", en: "Thursday" },
  { te: "శుక్రవారం", en: "Friday" },
  { te: "శనివారం", en: "Saturday" },
];

const SANSKRIT_VAARA_NAMES: BilingualLabel[] = [
  { te: "భానువాసరం", en: "Bhanuvasara" },
  { te: "ఇందువాసరం", en: "Induvasara" },
  { te: "భౌమవాసరం", en: "Bhaumavasara" },
  { te: "సౌమ్యవాసరం", en: "Saumyavasara" },
  { te: "గురువాసరం", en: "Guruvasara" },
  { te: "భృగువాసరం", en: "Bhriguvasara" },
  { te: "స్థిరవాసరం", en: "Sthiravasara" },
];

// 60-year Telugu Samvatsaram cycle (0 = Prabhava [1987], ..., 39 = Parabhava [2026], ..., 59 = Akshaya)
const SAMVATSARAM_NAMES: BilingualLabel[] = [
  { te: "ప్రభవ", en: "Prabhava" },
  { te: "విభవ", en: "Vibhava" },
  { te: "శుక్ల", en: "Shukla" },
  { te: "ప్రమోదూత", en: "Pramoduta" },
  { te: "ప్రజోత్పత్తి", en: "Prajotpatti" },
  { te: "ఆంగీరస", en: "Angirasa" },
  { te: "శ్రీముఖ", en: "Srimukha" },
  { te: "భావ", en: "Bhava" },
  { te: "యువ", en: "Yuva" },
  { te: "ధాత", en: "Dhata" },
  { te: "ఈశ్వర", en: "Ishwara" },
  { te: "బహుధాన్య", en: "Bahudhanya" },
  { te: "ప్రమాది", en: "Pramadi" },
  { te: "విక్రమ", en: "Vikrama" },
  { te: "వృష", en: "Vrisha" },
  { te: "చిత్రభాను", en: "Chitrabhanu" },
  { te: "స్వభాను", en: "Swabhanu" },
  { te: "తారణ", en: "Tarana" },
  { te: "పార్థివ", en: "Parthiva" },
  { te: "వ్యయ", en: "Vyaya" },
  { te: "సర్వజిత్తు", en: "Sarvajit" },
  { te: "సర్వధారి", en: "Sarvadhari" },
  { te: "విరోధి", en: "Virodhi" },
  { te: "వికృతి", en: "Vikriti" },
  { te: "ఖర", en: "Khara" },
  { te: "నందన", en: "Nandana" },
  { te: "విజయ", en: "Vijaya" },
  { te: "జయ", en: "Jaya" },
  { te: "మన్మథ", en: "Manmatha" },
  { te: "దుర్ముఖి", en: "Durmukhi" },
  { te: "హేవిళంబి", en: "Hevilambi" },
  { te: "విళంబి", en: "Vilambi" },
  { te: "వికారి", en: "Vikari" },
  { te: "శార్వరి", en: "Sharvari" },
  { te: "ప్లవ", en: "Plava" },
  { te: "శుభకృతు", en: "Shubhakrit" },
  { te: "శోభకృతు", en: "Shobhakrit" },
  { te: "క్రోధి", en: "Krodhi" },
  { te: "విశ్వావసు", en: "Vishwavasu" },
  { te: "పరాభవ", en: "Parabhava" },
  { te: "ప్లవంగ", en: "Plavanga" },
  { te: "కీలక", en: "Kilaka" },
  { te: "సౌమ్య", en: "Saumya" },
  { te: "సాధారణ", en: "Sadharana" },
  { te: "విరోధికృతు", en: "Virodhikrit" },
  { te: "పరీధావి", en: "Paridhavi" },
  { te: "ప్రమాదీచ", en: "Pramadicha" },
  { te: "ఆనంద", en: "Ananda" },
  { te: "రాక్షస", en: "Rakshasa" },
  { te: "నల", en: "Nala" },
  { te: "పింగళ", en: "Pingala" },
  { te: "కాళయుక్తి", en: "Kalayukti" },
  { te: "సిద్ధార్థి", en: "Siddharthi" },
  { te: "రౌద్రి", en: "Raudri" },
  { te: "దుర్మతి", en: "Durmati" },
  { te: "దుందుభి", en: "Dundubhi" },
  { te: "రుధిరోద్గారి", en: "Rudhirodgari" },
  { te: "రక్తాక్షి", en: "Raktakshi" },
  { te: "క్రోధన", en: "Krodhana" },
  { te: "అక్షయ", en: "Akshaya" },
];

const PAKSHA_NAMES: { shukla: BilingualLabel; krishna: BilingualLabel } = {
  shukla: { te: "శుక్ల పక్షం", en: "Shukla Paksha" },
  krishna: { te: "కృష్ణ పక్షం", en: "Krishna Paksha" },
};

const AYANAM_NAMES: { uttarayanam: BilingualLabel; dakshinayanam: BilingualLabel } = {
  uttarayanam: { te: "ఉత్తరాయణం", en: "Uttarayanam" },
  dakshinayanam: { te: "దక్షిణాయణం", en: "Dakshinayanam" },
};

// Monthly Sanatana Dharma observances by 0-based Tithi index (0..14 Shukla, 15..29 Krishna),
// each linked to the stotra traditionally read on that day.
const SANATANA_SPECIAL_BY_TITHI: Partial<
  Record<number, { name: BilingualLabel; stotraId: string }>
> = {
  3: {
    name: { te: "వినాయక చతుర్థి", en: "Vinayaka Chaturthi" },
    stotraId: "ganesh-pancharatnam",
  },
  5: {
    name: { te: "స్కంద షష్ఠి", en: "Skanda Shashthi" },
    stotraId: "subrahmanya-bhujangam",
  },
  7: {
    name: { te: "దుర్గాష్టమి", en: "Durgashtami" },
    stotraId: "devi-aparadha-kshamapana",
  },
  10: {
    name: { te: "శుక్ల ఏకాదశి", en: "Shukla Ekadashi" },
    stotraId: "vishnu-sahasranamam",
  },
  12: {
    name: { te: "ప్రదోషం", en: "Pradosham" },
    stotraId: "linga-ashtakam",
  },
  14: {
    name: { te: "పౌర్ణమి", en: "Pournami" },
    stotraId: "kanaka-dhara-stotram",
  },
  18: {
    name: { te: "సంకష్టహర చతుర్థి", en: "Sankashti Chaturthi" },
    stotraId: "ganesh-pancharatnam",
  },
  22: {
    name: { te: "కాలాష్టమి", en: "Kalashtami" },
    stotraId: "kalabhairava-ashtakam",
  },
  25: {
    name: { te: "కృష్ణ ఏకాదశి", en: "Krishna Ekadashi" },
    stotraId: "vishnu-sahasranamam",
  },
  27: {
    name: { te: "ప్రదోషం", en: "Pradosham" },
    stotraId: "linga-ashtakam",
  },
  28: {
    name: { te: "మాస శివరాత్రి", en: "Masa Shivaratri" },
    stotraId: "linga-ashtakam",
  },
  29: {
    name: { te: "అమావాస్య", en: "Amavasya" },
    stotraId: "devi-aparadha-kshamapana",
  },
};

// Solar ingress (Sankramanam) names indexed by entered sidereal Rashi (0=Mesha..11=Meena)
const SANKRAMANAM_BY_SIGN: BilingualLabel[] = [
  { te: "మేష సంక్రమణం", en: "Mesha Sankramanam" },
  { te: "వృషభ సంక్రమణం", en: "Vrishabha Sankramanam" },
  { te: "మిథున సంక్రమణం", en: "Mithuna Sankramanam" },
  { te: "కర్కాటక సంక్రమణం", en: "Karkataka Sankramanam" },
  { te: "సింహ సంక్రమణం", en: "Simha Sankramanam" },
  { te: "కన్యా సంక్రమణం", en: "Kanya Sankramanam" },
  { te: "తులా సంక్రమణం", en: "Tula Sankramanam" },
  { te: "వృశ్చిక సంక్రమణం", en: "Vrishchika Sankramanam" },
  { te: "ధనుర్ సంక్రమణం", en: "Dhanu Sankramanam" },
  { te: "మకర సంక్రమణం (సంక్రాంతి)", en: "Makara Sankramanam (Sankranti)" },
  { te: "కుంభ సంక్రమణం", en: "Kumbha Sankramanam" },
  { te: "మీన సంక్రమణం", en: "Meena Sankramanam" },
];

const TITHI_BASE_NAMES: BilingualLabel[] = [
  { te: "పాడ్యమి", en: "Pratipada" },
  { te: "విదియ", en: "Dwitiya" },
  { te: "తదియ", en: "Tritiya" },
  { te: "చవితి", en: "Chaturthi" },
  { te: "పంచమి", en: "Panchami" },
  { te: "షష్ఠి", en: "Shashthi" },
  { te: "సప్తమి", en: "Saptami" },
  { te: "అష్టమి", en: "Ashtami" },
  { te: "నవమి", en: "Navami" },
  { te: "దశమి", en: "Dashami" },
  { te: "ఏకాదశి", en: "Ekadashi" },
  { te: "ద్వాదశి", en: "Dwadashi" },
  { te: "త్రయోదశి", en: "Trayodashi" },
  { te: "చతుర్దశి", en: "Chaturdashi" },
];

const POURNAMI: BilingualLabel = { te: "పౌర్ణమి", en: "Pournami" };
const AMAVASYA: BilingualLabel = { te: "అమావాస్య", en: "Amavasya" };

const NAKSHATRA_NAMES: BilingualLabel[] = [
  { te: "అశ్విని", en: "Ashwini" },
  { te: "భరణి", en: "Bharani" },
  { te: "కృత్తిక", en: "Krittika" },
  { te: "రోహిణి", en: "Rohini" },
  { te: "మృగశిర", en: "Mrigashira" },
  { te: "ఆరుద్ర", en: "Ardra" },
  { te: "పునర్వసు", en: "Punarvasu" },
  { te: "పుష్యమి", en: "Pushya" },
  { te: "ఆశ్లేష", en: "Ashlesha" },
  { te: "మఖ", en: "Magha" },
  { te: "పుబ్బ", en: "Purva Phalguni" },
  { te: "ఉత్తర", en: "Uttara Phalguni" },
  { te: "హస్త", en: "Hasta" },
  { te: "చిత్త", en: "Chitra" },
  { te: "స్వాతి", en: "Swati" },
  { te: "విశాఖ", en: "Vishakha" },
  { te: "అనూరాధ", en: "Anuradha" },
  { te: "జ్యేష్ఠ", en: "Jyeshtha" },
  { te: "మూల", en: "Moola" },
  { te: "పూర్వాషాఢ", en: "Purva Ashadha" },
  { te: "ఉత్తరాషాఢ", en: "Uttara Ashadha" },
  { te: "శ్రవణం", en: "Shravana" },
  { te: "ధనిష్ఠ", en: "Dhanishta" },
  { te: "శతభిషం", en: "Shatabhisha" },
  { te: "పూర్వాభాద్ర", en: "Purva Bhadrapada" },
  { te: "ఉత్తరాభాద్ర", en: "Uttara Bhadrapada" },
  { te: "రేవతి", en: "Revati" },
];

const YOGA_NAMES: BilingualLabel[] = [
  { te: "విష్కంభం", en: "Vishkambha" },
  { te: "ప్రీతి", en: "Preeti" },
  { te: "ఆయుష్మాన్", en: "Ayushman" },
  { te: "సౌభాగ్యం", en: "Saubhagya" },
  { te: "శోభనం", en: "Shobhana" },
  { te: "అతిగండం", en: "Atiganda" },
  { te: "సుకర్మ", en: "Sukarma" },
  { te: "ధృతి", en: "Dhriti" },
  { te: "శూలం", en: "Shoola" },
  { te: "గండం", en: "Ganda" },
  { te: "వృద్ధి", en: "Vriddhi" },
  { te: "ధ్రువం", en: "Dhruva" },
  { te: "వ్యాఘాతం", en: "Vyaghata" },
  { te: "హర్షణం", en: "Harshana" },
  { te: "వజ్రం", en: "Vajra" },
  { te: "సిద్ధి", en: "Siddhi" },
  { te: "వ్యతీపాతం", en: "Vyatipata" },
  { te: "వరీయాన్", en: "Variyan" },
  { te: "పరిఘం", en: "Parigha" },
  { te: "శివం", en: "Shiva" },
  { te: "సిద్ధం", en: "Siddha" },
  { te: "సాధ్యం", en: "Sadhya" },
  { te: "శుభం", en: "Shubha" },
  { te: "శుక్లం", en: "Shukla" },
  { te: "బ్రహ్మం", en: "Brahma" },
  { te: "ఇంద్రం", en: "Indra" },
  { te: "వైధృతి", en: "Vaidhriti" },
];

const MOVABLE_KARANAS: BilingualLabel[] = [
  { te: "బవ", en: "Bava" },
  { te: "బాలవ", en: "Balava" },
  { te: "కౌలవ", en: "Kaulava" },
  { te: "తైతిల", en: "Taitila" },
  { te: "గరజ", en: "Gara" },
  { te: "వణిజ", en: "Vanija" },
  { te: "భద్ర (విష్టి)", en: "Vishti (Bhadra)" },
];

const FIXED_KARANAS: Record<string, BilingualLabel> = {
  kimstughna: { te: "కింస్తుఘ్న", en: "Kimstughna" },
  shakuni: { te: "శకుని", en: "Shakuni" },
  chatushpada: { te: "చతుష్పాద", en: "Chatushpada" },
  naga: { te: "నాగ", en: "Naga" },
};

// Amanta Telugu Masa names indexed by Sun's sidereal sign (0 = Mesha -> Vaishakha, ..., 11 = Meena -> Chaitra)
const MASA_BY_SUN_SIGN: BilingualLabel[] = [
  { te: "వైశాఖ మాసం", en: "Vaishakha Masa" },
  { te: "జ్యేష్ఠ మాసం", en: "Jyeshtha Masa" },
  { te: "ఆషాఢ మాసం", en: "Ashadha Masa" },
  { te: "శ్రావణ మాసం", en: "Shravana Masa" },
  { te: "భాద్రపద మాసం", en: "Bhadrapada Masa" },
  { te: "ఆశ్వయుజ మాసం", en: "Ashwayuja Masa" },
  { te: "కార్తీక మాసం", en: "Kartika Masa" },
  { te: "మార్గశిర మాసం", en: "Margashira Masa" },
  { te: "పుష్య మాసం", en: "Pushya Masa" },
  { te: "మాఘ మాసం", en: "Magha Masa" },
  { te: "ఫాల్గుణ మాసం", en: "Phalguna Masa" },
  { te: "చైత్ర మాసం", en: "Chaitra Masa" },
];

// Rutu (season) indexed by Amanta Masa index in MASA_BY_SUN_SIGN order:
// 0 Vaishakha, 1 Jyeshtha, 2 Ashadha, 3 Shravana, 4 Bhadrapada, 5 Ashwayuja,
// 6 Kartika, 7 Margashira, 8 Pushya, 9 Magha, 10 Phalguna, 11 Chaitra.
const RUTU_BY_MASA_IDX: BilingualLabel[] = [
  { te: "వసంత ఋతువు", en: "Vasanta Rutu" },
  { te: "గ్రీష్మ ఋతువు", en: "Grishma Rutu" },
  { te: "గ్రీష్మ ఋతువు", en: "Grishma Rutu" },
  { te: "వర్ష ఋతువు", en: "Varsha Rutu" },
  { te: "వర్ష ఋతువు", en: "Varsha Rutu" },
  { te: "శరద్ ఋతువు", en: "Sharad Rutu" },
  { te: "శరద్ ఋతువు", en: "Sharad Rutu" },
  { te: "హేమంత ఋతువు", en: "Hemanta Rutu" },
  { te: "హేమంత ఋతువు", en: "Hemanta Rutu" },
  { te: "శిశిర ఋతువు", en: "Shishira Rutu" },
  { te: "శిశిర ఋతువు", en: "Shishira Rutu" },
  { te: "వసంత ఋతువు", en: "Vasanta Rutu" },
];

// 1-based eighth-of-day indices (Sun..Sat) for Rahu, Yamagandam, Gulika
const RAHU_SEGMENT = [8, 2, 7, 5, 6, 4, 3];
const YAMA_SEGMENT = [5, 4, 3, 2, 1, 7, 6];
const GULIKA_SEGMENT = [7, 6, 5, 4, 3, 2, 1];

function normalizeDeg(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

/**
 * Lahiri (Chitrapaksha) Ayanamsha in degrees for a given UTC Date.
 */
function getLahiriAyanamsha(date: Date): number {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const centuriesSinceJ2000 = (jd - 2451545.0) / 36525.0;
  return 23.853056 + centuriesSinceJ2000 * 1.396971;
}

function getSiderealLongitudes(date: Date): { sun: number; moon: number } {
  const time = Astronomy.MakeTime(date);
  const ayanamsha = getLahiriAyanamsha(date);
  const sunTrop = Astronomy.SunPosition(time).elon;
  const moonTrop = Astronomy.EclipticGeoMoon(time).lon;
  return {
    sun: normalizeDeg(sunTrop - ayanamsha),
    moon: normalizeDeg(moonTrop - ayanamsha),
  };
}

function getTithiIndex(date: Date): number {
  const { sun, moon } = getSiderealLongitudes(date);
  const diff = normalizeDeg(moon - sun);
  return Math.floor(diff / 12); // 0..29
}

function getNakshatraIndex(date: Date): number {
  const { moon } = getSiderealLongitudes(date);
  return Math.floor(moon / (360 / 27)); // 0..26
}

function getYogaIndex(date: Date): number {
  const { sun, moon } = getSiderealLongitudes(date);
  return Math.floor(normalizeDeg(sun + moon) / (360 / 27)); // 0..26
}

function getKaranaLabel(date: Date): BilingualLabel {
  const { sun, moon } = getSiderealLongitudes(date);
  const diff = normalizeDeg(moon - sun);
  const karanaNum = Math.floor(diff / 6); // 0..59
  if (karanaNum === 0) return FIXED_KARANAS.kimstughna;
  if (karanaNum === 57) return FIXED_KARANAS.shakuni;
  if (karanaNum === 58) return FIXED_KARANAS.chatushpada;
  if (karanaNum === 59) return FIXED_KARANAS.naga;
  return MOVABLE_KARANAS[(karanaNum - 1) % 7];
}

function getTithiLabel(index: number): BilingualLabel {
  if (index === 14) return POURNAMI;
  if (index === 29) return AMAVASYA;
  return TITHI_BASE_NAMES[index % 15];
}

/**
 * Binary search for the exact UTC time within [start, start + 28h] when an
 * integer index function changes from its value at `start`.
 */
function findTransitionTime(start: Date, indexFn: (d: Date) => number): Date | null {
  const initial = indexFn(start);
  const stepMs = 30 * 60 * 1000; // 30 minutes
  const maxSteps = 56; // 28 hours

  let prev = start;
  for (let i = 1; i <= maxSteps; i++) {
    const curr = new Date(start.getTime() + i * stepMs);
    if (indexFn(curr) !== initial) {
      let lo = prev.getTime();
      let hi = curr.getTime();
      for (let iter = 0; iter < 16; iter++) {
        const mid = Math.floor((lo + hi) / 2);
        if (indexFn(new Date(mid)) === initial) {
          lo = mid;
        } else {
          hi = mid;
        }
      }
      return new Date(hi);
    }
    prev = curr;
  }
  return null;
}

function formatIstTime(date: Date): string {
  const ist = new Date(date.getTime() + IST_OFFSET_MS);
  const h24 = ist.getUTCHours();
  const m = ist.getUTCMinutes();
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${period}`;
}

function formatTimeRange(start: Date, end: Date): string {
  return `${formatIstTime(start)} – ${formatIstTime(end)}`;
}

export function getTodayIstDateString(): string {
  const nowIst = new Date(Date.now() + IST_OFFSET_MS);
  const y = nowIst.getUTCFullYear();
  const m = String(nowIst.getUTCMonth() + 1).padStart(2, "0");
  const d = String(nowIst.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function shiftDateString(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

function formatDisplayDate(dateStr: string): BilingualLabel {
  const [y, m, d] = dateStr.split("-").map(Number);
  const utcNoon = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const en = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(utcNoon);
  const te = new Intl.DateTimeFormat("te-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(utcNoon);
  return { te, en };
}

/**
 * Compute daily Telugu Panchangam for Hyderabad for a given IST date (`YYYY-MM-DD`).
 */
export function calculatePanchangam(dateStr?: string): PanchangamData {
  const targetDate = dateStr && isValidDateString(dateStr) ? dateStr : getTodayIstDateString();
  const [year, month, day] = targetDate.split("-").map(Number);

  // Midnight IST for targetDate in UTC
  const istMidnightUtc = new Date(Date.UTC(year, month - 1, day, 0, 0, 0) - IST_OFFSET_MS);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay(); // 0=Sun..6=Sat

  const observer = new Astronomy.Observer(HYDERABAD_LAT, HYDERABAD_LON, HYDERABAD_ELEV_M);
  const sunriseResult = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, +1, istMidnightUtc, 1);
  const sunsetResult = Astronomy.SearchRiseSet(Astronomy.Body.Sun, observer, -1, istMidnightUtc, 1);

  // Fallback to 6:00 AM / 6:00 PM IST if SearchRiseSet ever returns null
  const sunriseDate = sunriseResult?.date ?? new Date(istMidnightUtc.getTime() + 6 * 3600 * 1000);
  const sunsetDate = sunsetResult?.date ?? new Date(istMidnightUtc.getTime() + 18 * 3600 * 1000);

  // Evaluate Panchangam limbs at Sunrise (standard Udaya Tithi convention)
  const { sun: sunAtSunrise } = getSiderealLongitudes(sunriseDate);
  const ayanam =
    sunAtSunrise >= 270 || sunAtSunrise < 90
      ? AYANAM_NAMES.uttarayanam
      : AYANAM_NAMES.dakshinayanam;

  const tithiIdx = getTithiIndex(sunriseDate);
  const nakshatraIdx = getNakshatraIndex(sunriseDate);
  const yogaIdx = getYogaIndex(sunriseDate);
  const karana = getKaranaLabel(sunriseDate);
  const paksha = tithiIdx < 15 ? PAKSHA_NAMES.shukla : PAKSHA_NAMES.krishna;

  // Detect Sankramanam (solar ingress into a new sidereal Rashi during this IST day)
  const { sun: sunAtDayStart } = getSiderealLongitudes(istMidnightUtc);
  const { sun: sunAtDayEnd } = getSiderealLongitudes(
    new Date(istMidnightUtc.getTime() + 24 * 3600 * 1000),
  );
  const startSign = Math.floor(sunAtDayStart / 30) % 12;
  const endSign = Math.floor(sunAtDayEnd / 30) % 12;
  const sankramanam = startSign !== endSign ? SANKRAMANAM_BY_SIGN[endSign] : null;
  const specialDef = SANATANA_SPECIAL_BY_TITHI[tithiIdx] ?? null;
  const tithiSpecial = specialDef?.name ?? null;
  const stotraInfo = specialDef ? getStotra(specialDef.stotraId) : null;
  const stotra = stotraInfo
    ? { id: stotraInfo.id, title: stotraInfo.title, author: stotraInfo.author }
    : null;

  const specialParts = [sankramanam, tithiSpecial].filter(Boolean) as BilingualLabel[];
  const special: BilingualLabel | null =
    specialParts.length > 0
      ? {
          te: specialParts.map((p) => p.te).join(" · "),
          en: specialParts.map((p) => p.en).join(" · "),
        }
      : null;

  // Approximate Amanta Telugu Masa using Sun's sidereal sign at the most recent New Moon
  const prevNewMoonApprox = new Date(sunriseDate.getTime() - tithiIdx * 0.98435 * 86400000);
  const { sun: sunAtNewMoon } = getSiderealLongitudes(prevNewMoonApprox);
  const masaIdx = Math.floor(sunAtNewMoon / 30) % 12;
  const masa = MASA_BY_SUN_SIGN[masaIdx];
  const rutu = RUTU_BY_MASA_IDX[masaIdx];

  // Telugu Samvatsaram changes on Ugadi (start of Chaitra Masa, masaIdx === 11).
  // During Jan–Apr while still in Margashira–Phalguna (masaIdx 7..10), it is the previous Ugadi's year.
  const ugadiYear = month <= 4 && masaIdx >= 6 && masaIdx <= 10 ? year - 1 : year;
  const samvatsaramBase = SAMVATSARAM_NAMES[((ugadiYear - 1987) % 60 + 60) % 60];
  const samvatsaram: BilingualLabel = {
    te: `శ్రీ ${samvatsaramBase.te} నామ సంవత్సరం`,
    en: `Sri ${samvatsaramBase.en} Nama Samvatsaram`,
  };

  // Find transition times for Tithi & Nakshatra
  const tithiEnd = findTransitionTime(sunriseDate, getTithiIndex);
  const nakshatraEnd = findTransitionTime(sunriseDate, getNakshatraIndex);

  // Daytime segments for Rahu, Yamagandam, Gulika, Abhijit
  const dayDurationMs = sunsetDate.getTime() - sunriseDate.getTime();
  const segmentMs = dayDurationMs / 8;

  const makeSegmentRange = (seg1Based: number) => {
    const start = new Date(sunriseDate.getTime() + (seg1Based - 1) * segmentMs);
    const end = new Date(sunriseDate.getTime() + seg1Based * segmentMs);
    return formatTimeRange(start, end);
  };

  const solarNoonMs = (sunriseDate.getTime() + sunsetDate.getTime()) / 2;
  const abhijitHalfMs = dayDurationMs / 30; // 1/15th of daytime centered at solar noon
  const abhijitMuhurtham = formatTimeRange(
    new Date(solarNoonMs - abhijitHalfMs),
    new Date(solarNoonMs + abhijitHalfMs),
  );

  return {
    date: targetDate,
    formattedDate: formatDisplayDate(targetDate),
    samvatsaram,
    vaara: VAARA_NAMES[weekday],
    sanskritVaara: SANSKRIT_VAARA_NAMES[weekday],
    ayanam,
    masa,
    rutu,
    paksha,
    tithi: getTithiLabel(tithiIdx),
    tithiEndTime: tithiEnd ? formatIstTime(tithiEnd) : null,
    nakshatra: NAKSHATRA_NAMES[nakshatraIdx],
    nakshatraEndTime: nakshatraEnd ? formatIstTime(nakshatraEnd) : null,
    yoga: YOGA_NAMES[yogaIdx],
    karana,
    sunrise: formatIstTime(sunriseDate),
    sunset: formatIstTime(sunsetDate),
    rahuKalam: makeSegmentRange(RAHU_SEGMENT[weekday]),
    yamagandam: makeSegmentRange(YAMA_SEGMENT[weekday]),
    gulikaKalam: makeSegmentRange(GULIKA_SEGMENT[weekday]),
    abhijitMuhurtham,
    special,
    stotra,
    festival: null,
    notes: null,
    hasOverride: false,
  };
}

export function formatEndTimeLabel(time: string | null, locale: Locale): string {
  if (!time) return "";
  return locale === "te" ? `${time} వరకు` : `upto ${time}`;
}
