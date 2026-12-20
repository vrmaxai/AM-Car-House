import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 560;          // 1 to 8 lines ke liye proper token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: AM Car House — City Center, Gwalior, MP)
   Verified Address: City Center Bridge, Near City Center,
                     Gwalior, Madhya Pradesh 474002
   Verified Phone: +91 98262 87583 | Rating: 4.6★ (549 Reviews)
   Owner: Arpit Chaudhary | Legacy: ~15–20 Years in Gwalior | Opens 10 AM
   Category: Auto Restoration, Detailing, Tyres, Wheels & Accessories Shop
   100% Verified Specialties & Services from Google Profile & Signage:
   1. Restoration & Bodywork:
      - Denting and painting, insurance repairs, body shop work
      - Bosch Car Service affiliation noted on exterior signage
   2. Surface Protection & Detailing:
      - Paint Protection Film (PPF — including Garware & black matte PPF)
      - Ceramic coating & sun protection film
      - Steam engine cleaning, foam washes & underbody cleaning
      - Two-wheeler detailing & PPF
   3. Tyres, Wheels & Accessories:
      - Alloy wheels, wheel alignment & wheel balancing
      - Tyre sales (Apollo, Bridgestone, Ceat & Goodyear)
      - Custom seat covers, car covers & audio/electronics upgrades
   4. Infrastructure, Reputation & Payments:
      - Spacious setup, praised workmanship quality & finish
      - LGBTQ+-friendly, onsite service, Card/NFC, UPI & Cash payments
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Arpit Chaudhary';
const SHOP_WORD = 'auto restoration, detailing, tyres and car accessories workshop';
const PRODUCT_WORD = 'PPF, ceramic coating, denting & painting, insurance repairs, foam wash, steam engine cleaning, alloy wheels, wheel alignment/balancing, tyres, seat covers or audio upgrades';

// Verified Service & Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'ppf|garware|black matte|paint protection|ceramic coating|sun film',     w: 10, variants: [['Garware & Black Matte PPF', 5], ['Ceramic Coating & Sun Film', 5]] },
  { n: 'denting|painting|insurance|body shop|bosch|restoration',                w: 10, variants: [['Denting, Painting & Restoration', 5], ['Insurance Body Shop Repairs', 4]] },
  { n: 'foam wash|steam engine|underbody|detailing|two-wheeler|bike ppf',       w: 9,  variants: [['Foam Wash & Steam Engine Cleaning', 5], ['Underbody Cleaning & Detailing', 4]] },
  { n: 'alloy|alloy wheels|alignment|balancing|tyre|tyres|apollo|bridgestone',  w: 9,  variants: [['Alloy Wheels & Balancing', 5], ['Tyres (Apollo / Bridgestone / Ceat / Goodyear)', 5]] },
  { n: 'seat cover|car cover|audio|electronics|accessories|upgrade',            w: 8,  variants: [['Custom Seat Covers & Car Covers', 5], ['Car Audio & Electronics Upgrades', 4]] },
];

// Dedicated Local SEO Keywords covering City Center, City Center Bridge & Gwalior MP
const SEO_KEYWORDS = [
  'best car detailing in City Center Gwalior',
  'AM Car House Gwalior Madhya Pradesh',
  'Garware PPF and ceramic coating in Gwalior',
  'denting and painting workshop near City Center Bridge',
  'alloy wheels and wheel alignment in Gwalior',
  'car tyres Apollo Bridgestone Ceat Goodyear Gwalior',
  'best car accessories shop in City Center Gwalior',
  'foam wash and steam engine cleaning in Gwalior',
  'insurance car repair and body shop in Gwalior',
  'custom seat covers and car audio upgrades Gwalior',
  'black matte PPF and sun protection film Gwalior',
  'wheel balancing and alignment in Gwalior 474002',
  'two wheeler detailing and PPF in Gwalior',
  'trusted auto restoration shop in Gwalior',
  'Bosch Car Service body work near City Center Gwalior',
  'top rated car house in Gwalior MP',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — 100% matched to AM Car House Gwalior
const TOPICS = {
  location: {
    id: 'location',
    text: 'the convenient Gwalior location: spacious setup right near City Center Bridge in City Center, Gwalior, Madhya Pradesh 474002',
    must: /gwalior|city center|bridge|madhya pradesh|474002|location|workshop|setup|area/i,
  },
  ppf_garware: {
    id: 'ppf_garware',
    text: 'Paint Protection Film (PPF): neat application of Garware PPF and black matte PPF with clean tucked edges, zero bubbles and lasting gloss or matte finish',
    must: /ppf|garware|black matte|matte|paint protection|film|edge|edges|gloss|finish/i,
  },
  ceramic_sunfilm: {
    id: 'ceramic_sunfilm',
    text: 'ceramic coating and sun protection film: rich glossy paint depth from ceramic coating and cool cabin comfort with quality sun protection film',
    must: /ceramic|coating|sun film|sun protection|gloss|shine|heat|uv|protection|paint/i,
  },
  denting_painting: {
    id: 'denting_painting',
    text: 'denting, painting and auto restoration: accurate colour matching, smooth panel finish and showroom-like bodywork restoration',
    must: /denting|painting|dent|paint|bodywork|body shop|restoration|colour match|color match|panel|finish|bosch/i,
  },
  insurance_repairs: {
    id: 'insurance_repairs',
    text: 'insurance repairs and body shop support: smooth handling of insurance claim bodywork, neat replacement panels and honest timelines',
    must: /insurance|claim|repair|repairs|body shop|panel|accident|workmanship|timeline/i,
  },
  wash_steam_underbody: {
    id: 'wash_steam_underbody',
    text: 'foam wash, steam engine cleaning and underbody cleaning: thorough deep wash leaving the exterior spotless, engine bay clean and underbody fresh',
    must: /foam wash|wash|steam|engine|underbody|clean|cleaning|detailing|spotless/i,
  },
  two_wheeler_ppf: {
    id: 'two_wheeler_ppf',
    text: 'two-wheeler detailing and PPF: neat detailing, polishing and Paint Protection Film done carefully for bikes and scooters too',
    must: /two-wheeler|two wheeler|bike|scooter|detailing|ppf|polish|shine/i,
  },
  alloy_wheels: {
    id: 'alloy_wheels',
    text: 'stylish alloy wheels collection: great display of alloy wheel designs that immediately elevate the look and stance of the car',
    must: /alloy|alloys|wheel|wheels|rim|rims|design|stance|look/i,
  },
  alignment_balancing: {
    id: 'alignment_balancing',
    text: 'accurate wheel alignment and balancing: smooth vibration-free highway driving and steady steering right after servicing',
    must: /alignment|balancing|wheel alignment|wheel balancing|steering|smooth|drive|tyre|tire/i,
  },
  tyres_brands: {
    id: 'tyres_brands',
    text: 'genuine tyre sales across top brands: Apollo, Bridgestone, Ceat and Goodyear tyres available with proper fitment guidance',
    must: /tyre|tyres|tire|tires|apollo|bridgestone|ceat|goodyear|brand|fitment/i,
  },
  seat_covers_accessories: {
    id: 'seat_covers_accessories',
    text: 'custom seat covers and car covers: tight-fitting custom seat covers, protective car covers and neat interior accessories',
    must: /seat cover|seat covers|car cover|car covers|interior|accessories|fitting|fit/i,
  },
  audio_upgrades: {
    id: 'audio_upgrades',
    text: 'car audio and electronics upgrades: crisp sound upgrades, clean wiring and neatly installed automotive electronics',
    must: /audio|sound|speaker|music|electronics|wiring|upgrade|system|screen/i,
  },
  owner_legacy_payments: {
    id: 'owner_legacy_payments',
    text: 'experienced team under Arpit Chaudhary (~15–20 years in Gwalior): solid workmanship, great infrastructure and easy card/NFC/UPI payment options',
    must: /arpit|chaudhary|owner|staff|team|years|experience|workmanship|infrastructure|card|nfc|upi|payment/i,
  },
  repeat: {
    id: 'repeat',
    text: 'trusted Gwalior auto hub: been coming here for car detailing, tyres and accessories and gladly recommend AM Car House to other car owners',
    must: /again|regular|always|often|repeat|recommend|trust|trusted|gwalior|car owners/i,
  },
};

// Frontend am-car-house-gwalior/app/page.js ke exact short chip labels (13 total = All + 12 categories)
const CHIPS = {
  'All': {
    id: 'chip_all',
    text: 'overall auto restoration, detailing, PPF, ceramic coating, denting/painting, tyres, alloy wheels and accessories experience at AM Car House Gwalior',
    must: /ppf|ceramic|denting|painting|wash|alloy|alignment|tyre|seat cover|audio|detailing|gwalior|city center|car/i,
  },
  'PPF (Garware / Matte)': {
    id: 'chip_ppf',
    text: 'neat Paint Protection Film (PPF) including Garware PPF and black matte PPF with clean edges',
    must: /ppf|garware|black matte|matte|paint protection|film/i,
    forbid: /seat cover|audio|tyre|apollo|bridgestone|ceat|goodyear|alignment/i,
    strictRule: 'Focus strictly on Paint Protection Film (PPF — Garware PPF and black matte PPF). Do NOT mention tyres, alloy wheels, alignment, seat covers, or audio upgrades.',
    personas: [
      'a car owner in Gwalior who got Garware / black matte PPF installed at AM Car House, thrilled with the clean edge wrapping and finish',
    ],
    buyerLines: ['You got Garware PPF / black matte PPF installed on your car here.'],
    openers: ['start with getting Garware or black matte PPF done at AM Car House in Gwalior'],
    middleFlows: ['highlight the clean tucked edges, zero bubbles and lasting gloss or stealth matte finish of the PPF'],
    seoKeywords: ['Garware PPF and ceramic coating in Gwalior', 'black matte PPF and sun protection film Gwalior', 'AM Car House Gwalior Madhya Pradesh'],
  },
  'Ceramic & Sun Film': {
    id: 'chip_ceramic',
    text: 'glossy ceramic coating and effective sun protection film for lasting paint shine and heat rejection',
    must: /ceramic|coating|sun film|sun protection|gloss|shine|heat/i,
    forbid: /seat cover|audio|tyre|apollo|bridgestone|ceat|goodyear|alignment/i,
    strictRule: 'Focus strictly on Ceramic Coating and Sun Protection Film. Do NOT mention tyres, alloy wheels, alignment, seat covers, or audio.',
    personas: ['a car enthusiast in City Center Gwalior pleased with the deep ceramic coating gloss and cool cabin comfort from sun protection film'],
    buyerLines: ['You got ceramic coating and sun protection film applied here.'],
    openers: ['start with getting ceramic coating or sun protection film at AM Car House Gwalior'],
    middleFlows: ['mention the mirror-like glossy finish from ceramic coating and noticeable heat comfort from the sun film'],
    seoKeywords: ['Garware PPF and ceramic coating in Gwalior', 'best car detailing in City Center Gwalior', 'AM Car House Gwalior Madhya Pradesh'],
  },
  'Denting & Painting': {
    id: 'chip_denting',
    text: 'precision denting, painting and bodywork restoration with accurate colour matching',
    must: /denting|painting|dent|paint|bodywork|restoration|colour match|color match|panel/i,
    forbid: /audio|speaker|seat cover|sun film|two-wheeler|bike/i,
    strictRule: 'Focus strictly on Denting, Painting and Auto Restoration bodywork. Do NOT mention audio upgrades, seat covers, sun film, or bikes.',
    personas: ['a car owner in Gwalior impressed by how seamlessly denting, painting and colour matching restored their car panel to look brand new'],
    buyerLines: ['You got denting and painting restoration done on your car here.'],
    openers: ['start with getting denting and painting done at AM Car House near City Center Bridge'],
    middleFlows: ['highlight the accurate paint shade match, smooth panel finish and neat restoration workmanship'],
    seoKeywords: ['denting and painting workshop near City Center Bridge', 'Bosch Car Service body work near City Center Gwalior', 'AM Car House Gwalior Madhya Pradesh'],
  },
  'Insurance Repairs': {
    id: 'chip_insurance',
    text: 'smooth insurance repair body shop work with honest timelines and quality restoration',
    must: /insurance|claim|repair|repairs|body shop|panel|workmanship/i,
    forbid: /audio|speaker|seat cover|two-wheeler|bike/i,
    strictRule: 'Focus strictly on Insurance Repairs and body shop claim work. Do NOT mention audio upgrades, seat covers, or bikes.',
    personas: ['a Gwalior car owner relieved by how smoothly AM Car House handled insurance repair bodywork with great finish and timely delivery'],
    buyerLines: ['You got your car repaired under insurance at AM Car House.'],
    openers: ['start with getting insurance repair work handled at AM Car House in Gwalior'],
    middleFlows: ['mention the smooth coordination, neat body shop work and solid final paint finish'],
    seoKeywords: ['insurance car repair and body shop in Gwalior', 'AM Car House Gwalior Madhya Pradesh', 'trusted auto restoration shop in Gwalior'],
  },
  'Foam & Steam Wash': {
    id: 'chip_wash',
    text: 'deep foam wash, steam engine cleaning and thorough underbody cleaning',
    must: /foam wash|wash|steam|engine|underbody|clean|cleaning/i,
    forbid: /audio|speaker|seat cover|alloy|insurance/i,
    strictRule: 'Focus strictly on Foam Wash, Steam Engine Cleaning and Underbody Cleaning. Do NOT mention audio, seat covers, alloy wheels, or insurance.',
    personas: ['a car owner from City Center Gwalior happy with how spotless their exterior, engine bay and underbody looked after foam and steam cleaning'],
    buyerLines: ['You brought your car for a foam wash, steam engine clean and underbody wash.'],
    openers: ['start with getting a foam wash and steam engine cleaning at AM Car House Gwalior'],
    middleFlows: ['highlight how clean the engine bay, underbody and exterior paint looked without any hurried wiping'],
    seoKeywords: ['foam wash and steam engine cleaning in Gwalior', 'best car detailing in City Center Gwalior', 'AM Car House Gwalior Madhya Pradesh'],
  },
  'Two-Wheeler PPF': {
    id: 'chip_bike_ppf',
    text: 'careful two-wheeler detailing, polishing and Paint Protection Film (PPF) for bikes and scooters',
    must: /two-wheeler|two wheeler|bike|scooter|detailing|ppf|polish/i,
    forbid: /seat cover|audio|insurance|denting|tyre|apollo/i,
    strictRule: 'Focus strictly on Two-Wheeler Detailing and PPF for bikes/scooters. Do NOT mention car seat covers, audio, insurance, or car tyres.',
    personas: ['a bike enthusiast in Gwalior delighted by the neat detailing and PPF finish done on their two-wheeler at AM Car House'],
    buyerLines: ['You got your bike / scooter detailed and PPF protected here.'],
    openers: ['start with getting two-wheeler detailing or PPF done at AM Car House in Gwalior'],
    middleFlows: ['highlight how carefully they applied PPF on tank and panels with clean edges and glossy shine'],
    seoKeywords: ['two wheeler detailing and PPF in Gwalior', 'AM Car House Gwalior Madhya Pradesh', 'best car detailing in City Center Gwalior'],
  },
  'Alloy Wheels': {
    id: 'chip_alloys',
    text: 'impressive collection of stylish alloy wheels that transform the car stance',
    must: /alloy|alloys|wheel|wheels|rim|rims|design|stance/i,
    forbid: /ppf|ceramic|seat cover|audio|insurance|foam wash/i,
    strictRule: 'Focus strictly on Alloy Wheels selection and fitment. Do NOT mention PPF, ceramic coating, seat covers, audio, insurance, or foam wash.',
    personas: ['a car enthusiast in Gwalior excited about upgrading to stylish new alloy wheels from AM Car House’s great wall display'],
    buyerLines: ['You upgraded your car with new alloy wheels here.'],
    openers: ['start with browsing and upgrading alloy wheels at AM Car House in Gwalior'],
    middleFlows: ['highlight the wide display of alloy wheel designs, clean fitment and how sharp the car looks afterward'],
    seoKeywords: ['alloy wheels and wheel alignment in Gwalior', 'AM Car House Gwalior Madhya Pradesh', 'top rated car house in Gwalior MP'],
  },
  'Alignment & Balancing': {
    id: 'chip_alignment',
    text: 'accurate wheel alignment and wheel balancing for smooth, steady driving',
    must: /alignment|balancing|wheel alignment|wheel balancing|steering|smooth|drive/i,
    forbid: /ppf|ceramic|seat cover|audio|insurance|foam wash/i,
    strictRule: 'Focus strictly on Wheel Alignment and Wheel Balancing. Do NOT mention PPF, ceramic coating, seat covers, audio, insurance, or foam wash.',
    personas: ['a daily commuter / highway driver in Gwalior satisfied with the precise wheel alignment and balancing that fixed steering vibration'],
    buyerLines: ['You got wheel alignment and balancing done on your car here.'],
    openers: ['start with getting wheel alignment and balancing done at AM Car House Gwalior'],
    middleFlows: ['mention how much smoother and steadier the steering felt right after alignment and balancing'],
    seoKeywords: ['wheel balancing and alignment in Gwalior 474002', 'alloy wheels and wheel alignment in Gwalior', 'AM Car House Gwalior Madhya Pradesh'],
  },
  'Tyres (Multi-Brand)': {
    id: 'chip_tyres',
    text: 'genuine tyre sales across Apollo, Bridgestone, Ceat and Goodyear with expert fitment',
    must: /tyre|tyres|tire|tires|apollo|bridgestone|ceat|goodyear|fitment/i,
    forbid: /ppf|ceramic|seat cover|audio|insurance|foam wash/i,
    strictRule: 'Focus strictly on Tyre sales (Apollo, Bridgestone, Ceat, Goodyear) and proper fitment. Do NOT mention PPF, ceramic coating, seat covers, audio, insurance, or foam wash.',
    personas: ['a car owner in Gwalior who bought new Apollo / Bridgestone / Ceat / Goodyear tyres here and appreciated the genuine stock and quick fitment'],
    buyerLines: ['You bought a fresh set of tyres (Apollo / Bridgestone / Ceat / Goodyear) here.'],
    openers: ['start with buying new tyres at AM Car House near City Center Bridge in Gwalior'],
    middleFlows: ['highlight having top brands like Apollo, Bridgestone, Ceat and Goodyear available with clean mounting'],
    seoKeywords: ['car tyres Apollo Bridgestone Ceat Goodyear Gwalior', 'AM Car House Gwalior Madhya Pradesh', 'top rated car house in Gwalior MP'],
  },
  'Seat Covers & Accessories': {
    id: 'chip_seat_covers',
    text: 'custom seat covers, protective car covers and neat interior accessories',
    must: /seat cover|seat covers|car cover|car covers|interior|accessories|fit/i,
    forbid: /ppf|ceramic|tyre|apollo|bridgestone|alloy|insurance|denting/i,
    strictRule: 'Focus strictly on Custom Seat Covers, Car Covers and interior Accessories. Do NOT mention PPF, ceramic coating, tyres, alloys, or denting.',
    personas: ['a car owner in Gwalior who upgraded with tight-fitting custom seat covers and car covers, pleased with the stitching and quality'],
    buyerLines: ['You bought custom seat covers and accessories for your car here.'],
    openers: ['start with getting custom seat covers and accessories at AM Car House Gwalior'],
    middleFlows: ['mention the neat stitching, snug fit and clean finish of the seat covers and car covers'],
    seoKeywords: ['best car accessories shop in City Center Gwalior', 'custom seat covers and car audio upgrades Gwalior', 'AM Car House Gwalior Madhya Pradesh'],
  },
  'Audio & Electronics': {
    id: 'chip_audio',
    text: 'car audio and electronics upgrades with clean wiring and crisp sound installation',
    must: /audio|sound|speaker|music|electronics|wiring|upgrade|system|screen/i,
    forbid: /ppf|ceramic|tyre|apollo|bridgestone|alloy|insurance|denting/i,
    strictRule: 'Focus strictly on Car Audio and Electronics upgrades. Do NOT mention PPF, ceramic coating, tyres, alloys, or denting.',
    personas: ['a music-loving car owner in Gwalior thrilled with the crisp car audio and clean electronics installation at AM Car House'],
    buyerLines: ['You upgraded your car audio and electronics system here.'],
    openers: ['start with getting a car audio or electronics upgrade at AM Car House in Gwalior'],
    middleFlows: ['highlight the neat concealed wiring, crisp sound output and careful installation work'],
    seoKeywords: ['custom seat covers and car audio upgrades Gwalior', 'best car accessories shop in City Center Gwalior', 'AM Car House Gwalior Madhya Pradesh'],
  },
  'City Center Gwalior': {
    id: 'chip_location',
    text: 'convenient spacious workshop near City Center Bridge, City Center, Gwalior, MP 474002 under Arpit Chaudhary',
    must: /gwalior|city center|bridge|madhya pradesh|474002|arpit|workshop|setup|location/i,
  },
};

const ALL_TOPICS = [
  'location', 'ppf_garware', 'ceramic_sunfilm', 'denting_painting',
  'insurance_repairs', 'wash_steam_underbody', 'two_wheeler_ppf',
  'alloy_wheels', 'alignment_balancing', 'tyres_brands',
  'seat_covers_accessories', 'audio_upgrades', 'owner_legacy_payments', 'repeat',
];

const SUPPORTING_TOPICS = [
  'location', 'owner_legacy_payments', 'repeat',
];

const PERSONAS = [
  { id: 'gwalior_detailing', cls: 'upper', text: 'a car owner in Gwalior who visited AM Car House near City Center Bridge for PPF or ceramic coating and praised the clean finish and spacious setup' },
  { id: 'local_city_center', cls: 'mass', text: 'a local resident from City Center Gwalior, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'restoration_client', cls: 'upper', text: 'someone whose car needed denting, painting and insurance repair bodywork, relieved by the accurate colour match and timely delivery' },
  { id: 'tyre_alloy_buyer', cls: 'middle', text: 'a car enthusiast who upgraded alloy wheels, tyres and wheel alignment at AM Car House, upbeat and genuine tone' },
  { id: 'accessories_fan', cls: 'middle', text: 'a customer who got custom seat covers and audio upgrades fitted cleanly, pleased with the workmanship' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense car owner, few words, says only what mattered about finish and setup' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like PPF, ceramic coating, denting, painting, alloy wheels, alignment, tyres, foam wash, seat covers, audio',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with the service you got (PPF, ceramic coating, denting/painting, insurance repair, foam wash, alloy wheels, alignment, tyres, seat covers or audio)',
  'start with visiting AM Car House near City Center Bridge in Gwalior',
  'start with how spacious the workshop and clean the workmanship finish looked',
  'start with your plain verdict in your own words',
  'start in the middle of a thought, casually',
];

const MIDDLE_FLOWS = [
  'mention the clean edge finishing on Garware / black matte PPF or deep gloss from ceramic coating and sun protection film',
  'highlight the accurate colour matching in denting/painting, smooth insurance repair work and neat Bosch Car Service style setup',
  'describe the thorough foam wash, steam engine cleaning, underbody wash or two-wheeler detailing/PPF',
  'talk about the wide alloy wheels display, Apollo/Bridgestone/Ceat/Goodyear tyres, accurate wheel alignment/balancing, seat covers or audio upgrades',
];

const ENDINGS = [
  'end with a small heartfelt thanks to Arpit Chaudhary and the AM Car House team',
  'end by saying you would recommend AM Car House to car owners in Gwalior',
  'end by saying you will definitely bring your car back here again',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You got Garware PPF and ceramic coating done on your car here.',
  'You brought your car for denting, painting and insurance repair work.',
  'You got alloy wheels, tyres and wheel alignment/balancing done here.',
  'You came for a foam wash, steam engine cleaning and underbody wash.',
  'You upgraded your car with custom seat covers and audio electronics.',
];

const EXAMPLES = {
  ENGLISH: [
    'Loved the neat Garware PPF finish and spacious workshop at AM Car House Gwalior.',
    'Visited AM Car House near City Center Bridge for denting, painting and foam wash, accurate colour match and great workmanship.',
    'Brought my car to AM Car House in City Center, Gwalior for PPF, alloy wheels and wheel alignment, and the setup really impressed me. The team has years of experience, edges on the Garware film were neatly tucked, and the drive feels super smooth after balancing. Easy card and UPI payments make it a dependable one-stop auto hub in Gwalior.',
  ],
  HINGLISH: [
    'city center gwalior me ppf finish aur workshop setup dono bahut badhiya mila.',
    'city center bridge ke paas AM Car House par denting painting aur foam wash karwaya tha, colour match ekdum perfect aaya.',
    'gwalior city center me AM Car House par Garware PPF, alloy wheels aur alignment ke liye gaya tha aur kaam kaafi safai se hua. Spacious setup hai, Arpit Chaudhary aur team ko kaam ki achhi samajh hai aur tyre, seat cover, ceramic sab ek hi jagah mil jaata hai.',
  ],
};

/* =====================================================================
   ENGINE  (Master Length Rotation + Single-Keyword Selection + Strict Alignment)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

const LENGTHS = [
  { w: 11, lines: 1, bucket: 'short',  min: 9,  max: 15,  rule: 'STRICTLY ONE short line (1 crisp sentence, 10 to 15 words total). Be super brief and direct.' },
  { w: 20, lines: 2, bucket: 'short',  min: 16, max: 24,  rule: 'STRICTLY TWO short lines (1 to 2 crisp sentences, 17 to 23 words total). Keep it short and punchy.' },
  { w: 15, lines: 3, bucket: 'medium', min: 26, max: 35,  rule: 'THREE lines (2 natural sentences, 27 to 34 words total).' },
  { w: 16, lines: 4, bucket: 'medium', min: 37, max: 47,  rule: 'FOUR lines (3 sentences, 38 to 46 words total).' },
  { w: 11, lines: 5, bucket: 'medium', min: 49, max: 60,  rule: 'FIVE lines (3 to 4 sentences, 50 to 59 words total).' },
  { w: 12, lines: 6, bucket: 'long',   min: 62, max: 74,  rule: 'SIX detailed lines (4 sentences, 63 to 73 words total). Share concrete details about the auto service, finish quality, workshop infrastructure and experience.' },
  { w: 9,  lines: 7, bucket: 'long',   min: 75, max: 88,  rule: 'SEVEN detailed lines (4 to 5 sentences, 76 to 87 words total). Tell the full experience at AM Car House City Center Gwalior from drop-off to workmanship finish and payment ease.' },
  { w: 6,  lines: 8, bucket: 'long',   min: 89, max: 105, rule: 'EIGHT rich lines (5 to 6 sentences, 90 to 103 words total). Write a thorough heartfelt review covering the service done, neat craftsmanship, shop infrastructure, team guidance and overall trust in Gwalior.' },
];

const SERVER_LENGTHS = [];

function chooseLength(recent, minLines = 1) {
  const history = recent.length ? recent : SERVER_LENGTHS;
  const lastEntries = history.filter((r) => r && r.lines).slice(-3);
  const lastLines = lastEntries.map((r) => r.lines);
  const lastBucket = lastEntries.length
    ? lastEntries[lastEntries.length - 1].bucket ||
      (lastEntries[lastEntries.length - 1].lines <= 2
        ? 'short'
        : lastEntries[lastEntries.length - 1].lines <= 5
          ? 'medium'
          : 'long')
    : null;
  const recentBuckets = lastEntries.slice(-2).map(
    (r) => r.bucket || (r.lines <= 2 ? 'short' : r.lines <= 5 ? 'medium' : 'long')
  );

  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  if (lastBucket) {
    const diffBucket = pool.filter((x) => x.bucket !== lastBucket);
    if (diffBucket.length) pool = diffBucket;
  }

  if (recentBuckets.length === 2 && recentBuckets[0] !== recentBuckets[1]) {
    const thirdBucket = pool.filter((x) => !recentBuckets.includes(x.bucket));
    if (thirdBucket.length && chance(0.82)) {
      pool = thirdBucket;
    }
  }

  const freshLines = pool.filter((x) => !lastLines.includes(x.lines));
  if (freshLines.length) pool = freshLines;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 1);
  return valid.map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent, allowedList = SEO_KEYWORDS) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = allowedList.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : allowedList);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'gaadi', 'kaam', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'am', 'car', 'house', 'gwalior', 'city', 'center', 'bridge', 'madhya', 'pradesh',
  'best', 'near', 'in', 'and', 'for', 'shop', 'auto',
]);

const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true;
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35;
}

function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || 'AM Car House').slice(0, 120);
  const category = String(body.category || 'AUTO RESTORATION, DETAILING, TYRES & ACCESSORIES IN GWALIOR').slice(0, 200);
  const description = String(
    body.description ||
      '4.6-star rated auto restoration, detailing and accessories shop operating roughly 15–20 years near City Center Bridge, City Center, Gwalior, Madhya Pradesh 474002 (owner: Arpit Chaudhary, opens 10 AM), offering denting & painting, insurance repairs (Bosch Car Service signage), Garware & black matte PPF, ceramic coating, sun protection film, steam engine cleaning, foam washes, underbody cleaning, two-wheeler detailing/PPF, alloy wheels, wheel alignment/balancing, Apollo/Bridgestone/Ceat/Goodyear tyres, custom seat covers, car covers and audio/electronics upgrades.'
  ).slice(0, 600);
  const city = String(body.city || 'City Center, Gwalior, Madhya Pradesh').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const activeChip = chips[0] || null;
  const isStrictChip = Boolean(activeChip && activeChip.strictRule);

  const length = chooseLength(recent, 1);
  const isShort = length.bucket === 'short';
  const isLong = length.bucket === 'long';

  const picked = !isStrictChip && !isShort && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const persona = isStrictChip
    ? { id: `chip_${activeChip.id}`, cls: 'middle', text: pick(activeChip.personas) }
    : choosePersona(recent);

  const primaryTopic = activeChip
    ? { id: activeChip.id, text: activeChip.text, must: activeChip.must, forbid: activeChip.forbid || null }
    : chooseTopic(recent);
  const extraChips = [];

  let bonusTopic = null;
  let secondBonusTopic = null;
  if (length.lines >= 4 && (isLong || chance(0.65))) {
    const bonusPool = isStrictChip ? SUPPORTING_TOPICS : ALL_TOPICS;
    const recentTopics = recent.map((r) => r.topic).filter(Boolean).slice(-12);
    const freshPool = bonusPool.filter((t) => t !== primaryTopic.id && !recentTopics.includes(t));
    const candidateKey = pick(freshPool.length ? freshPool : bonusPool.filter((t) => t !== primaryTopic.id));
    if (candidateKey && TOPICS[candidateKey]) bonusTopic = TOPICS[candidateKey];

    if (isLong) {
      const secondPool = SUPPORTING_TOPICS.filter(
        (t) => t !== primaryTopic.id && (!bonusTopic || t !== bonusTopic.id)
      );
      const secondKey = pick(secondPool);
      if (secondKey && TOPICS[secondKey]) secondBonusTopic = TOPICS[secondKey];
    }
  }

  const opener = isStrictChip
    ? pick(activeChip.openers)
    : chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = isStrictChip
    ? pick(activeChip.middleFlows)
    : chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real car owners typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = isShort
    ? ''
    : isStrictChip
      ? pick(activeChip.buyerLines) + ' '
      : length.lines >= 3 && chance(0.5)
        ? pick(BUYER_LINES) + ' '
        : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionOwner = length.lines >= 4 && (primaryTopic.id === 'owner_legacy_payments' ? chance(0.65) : chance(0.28));
  const useEmoji = chance(0.08);

  const includeSeo = length.lines >= 2;
  const seo = chooseKeyword(recent, isStrictChip ? activeChip.seoKeywords : SEO_KEYWORDS);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like a Gwalior / MP car owner on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Auto/PPF/tyre/SEO words can stay in English. Never write a full English sentence. No Devanagari.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You visited this ${SHOP_WORD} for ${isStrictChip ? activeChip.text : PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- TARGET LENGTH (CRITICAL — DO NOT IGNORE): ${length.rule} You MUST stay strictly within ${length.min} to ${length.max} words.
- Main topic: ${primaryTopic.text}.
${isStrictChip ? `- STRICT SERVICE BOUNDARY: ${activeChip.strictRule}` : ''}
${bonusTopic ? `- Also weave in a natural mention of ${bonusTopic.text}.` : '- Keep it focused strictly on the main topic.'}
${secondBonusTopic ? `- Since this is a longer review, also naturally touch on ${secondBonusTopic.text}.` : ''}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : '- Stop immediately after the short point — no extra wrap-up sentence.'}
${includeSeo ? `- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.` : '- Keep it ultra-brief; no need to force a long keyword phrase.'}
${mentionName ? `- Mention "AM Car House" once naturally.` : '- Do not repeat the full shop name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionOwner ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human car owner praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- No fake facts: no other workshop names, no exact rupee service prices, no fake discount percentages.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName || 'AM Car House'} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    if (words > length.max + 4) {
      review = trimToLimit(review, length.max + 2, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxPad = length.bucket === 'short' ? (strict ? 3 : 6) : (strict ? 7 : 14);
    const minFactor = length.bucket === 'long' ? (strict ? 0.82 : 0.72) : (strict ? 0.78 : 0.68);
    const maxAllowed = length.max + maxPad;
    const minAllowed = Math.max(7, Math.floor(length.min * minFactor));

    if (words > maxAllowed) return { ok: false, error: 'Review too long for target length.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short for target length.' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (topic.forbid && topic.forbid.test(review)) return { ok: false, error: 'Review mentioned an unrelated service.' };
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        bucket: length.bucket,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();
        SERVER_LENGTHS.push({ lines: result.meta.lines, bucket: result.meta.bucket });
        while (SERVER_LENGTHS.length > RECENT_WINDOW) SERVER_LENGTHS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
