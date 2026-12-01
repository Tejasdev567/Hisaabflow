import {
  CatalogItem,
  CustomerRecord,
  ParsedItemMatch,
  ParsedPayment,
  ParsedUtterance,
} from '../types';

const DEVANAGARI_DIGITS: Record<string, string> = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',
};

const WORD_NUMBERS: Record<string, number> = {
  // Trade fractions & decimals
  'paune do': 1.75,
  'पौने दो': 1.75,
  'sawa do': 2.25,
  'सवा दो': 2.25,
  'aadha pao': 0.125,
  'आधा पाव': 0.125,
  paune: 0.75,
  पौने: 0.75,
  sawa: 1.25,
  सवा: 1.25,
  dedh: 1.5,
  डेढ़: 1.5,
  डेढ: 1.5,
  dhai: 2.5,
  ढाई: 2.5,
  pao: 0.25,
  पाव: 0.25,
  aadha: 0.5,
  adha: 0.5,
  आधा: 0.5,
  half: 0.5,

  // Compound hundreds
  'paanch sau': 500,
  'panch sau': 500,
  'पांच सौ': 500,
  'पाँच सौ': 500,
  'do sau': 200,
  'दो सौ': 200,
  'teen sau': 300,
  'तीन सौ': 300,
  'char sau': 400,
  'चार सौ': 400,

  // Cardinal words (0–100+ in Hinglish, English & Devanagari)
  ek: 1,
  एक: 1,
  one: 1,
  two: 2,
  दो: 2,
  teen: 3,
  three: 3,
  तीन: 3,
  char: 4,
  chaar: 4,
  four: 4,
  चार: 4,
  paanch: 5,
  panch: 5,
  five: 5,
  पांच: 5,
  पाँच: 5,
  chhah: 6,
  chhe: 6,
  cheh: 6,
  six: 6,
  छह: 6,
  छः: 6,
  saat: 7,
  seven: 7,
  सात: 7,
  aath: 8,
  eight: 8,
  आठ: 8,
  nau: 9,
  nine: 9,
  नौ: 9,
  das: 10,
  dus: 10,
  ten: 10,
  दस: 10,
  gyarah: 11,
  eleven: 11,
  ग्यारह: 11,
  barah: 12,
  twelve: 12,
  बारह: 12,
  terah: 13,
  तेरह: 13,
  chaudah: 14,
  चौदह: 14,
  pandrah: 15,
  fifteen: 15,
  पंद्रह: 15,
  solah: 16,
  सोलह: 16,
  satrah: 17,
  सत्रह: 17,
  atharah: 18,
  अठारह: 18,
  unnis: 19,
  उन्नीस: 19,
  bees: 20,
  twenty: 20,
  बीस: 20,
  pachees: 25,
  pachis: 25,
  पच्चीस: 25,
  tees: 30,
  thirty: 30,
  तीस: 30,
  chalis: 40,
  forty: 40,
  चालीस: 40,
  pachas: 50,
  pachaas: 50,
  fifty: 50,
  पचास: 50,
  saath: 60,
  sixty: 60,
  साठ: 60,
  sattar: 70,
  seventy: 70,
  सत्तर: 70,
  assi: 80,
  eighty: 80,
  अस्सी: 80,
  nabbe: 90,
  ninety: 90,
  नब्बे: 90,
  sau: 100,
  hundred: 100,
  सौ: 100,
  hazaar: 1000,
  hajar: 1000,
  thousand: 1000,
  हजार: 1000,
  हज़ार: 1000,
};

const UNCLEAR_QTY_TERMS = ['kuch', 'thoda', 'thodi', 'some', 'few', 'कुछ', 'थोड़ा', 'थोड़ी'];

const STOP_NAMES = new Set([
  'aaj',
  'kal',
  'abhi',
  'mera',
  'meri',
  'mere',
  'tera',
  'apna',
  'main',
  'maine',
  'mein',
  'me',
  'par',
  'pe',
  'is',
  'uska',
  'unka',
  'mujhe',
  'mujhko',
  'humko',
  'hai',
  'he',
  'hain',
  'hun',
  'hoon',
  'hu',
  'ho',
  'tha',
  'thi',
  'ek',
  'do',
  'teen',
  'char',
  'paanch',
  'das',
  'dus',
  'bees',
  'pachas',
  'sau',
  'kuch',
  'thoda',
  'baaki',
  'baki',
  'pura',
  'poora',
  'sara',
  'saara',
  'udhar',
  'udhaar',
  'udar',
  'zar',
  'cash',
  'upi',
  'gpay',
  'phonepe',
  'paytm',
  'total',
  'galla',
  'packet',
  'packets',
  'kilo',
  'kg',
  'litre',
  'liter',
  'rupay',
  'rupees',
  'rupaye',
  'rs',
  'haan',
  'nahi',
  'bhaiya',
  'didi',
  'chacha',
  'ji',
  'kaka',
  'sir',
  'madam',
  'today',
  'bill',
  'order',
  'naam',
  'name',
  'nam',
  'please',
  'give',
  'want',
  'need',
  'add',
  'clear',
  'remove',
  'khatam',
  'kam',
  'dena',
  'de',
  'chahiye',
  'likh',
  'likho',
  'karo',
  'kar',
  'daal',
  'diya',
  'mila',
  'to',
  'the',
  'for',
  'from',
  // Devanagari stopwords
  'है',
  'हैं',
  'हूँ',
  'हु',
  'हो',
  'था',
  'थी',
  'मेरा',
  'मेरी',
  'मेरे',
  'मैं',
  'मैंने',
  'मुझे',
  'नाम',
  'का',
  'की',
  'के',
  'को',
  'से',
  'पर',
  'में',
  'ने',
  'और',
  'तथा',
  'एक',
  'दो',
  'तीन',
  'चार',
  'पांच',
  'पाँच',
  'दस',
  'बीस',
  'पचास',
  'सौ',
  'कुछ',
  'थोड़ा',
  'थोड़ी',
  'बाकी',
  'पूरा',
  'सारा',
  'उधार',
  'उदार',
  'कैश',
  'नकद',
  'जमा',
  'गल्ला',
  'पैकेट',
  'किलो',
  'लीटर',
  'रुपये',
  'रुपए',
  'रुपय',
  'दे',
  'देना',
  'चाहिए',
  'लीजिए',
  'दीजिए',
  'लिख',
  'लिखो',
  'कर',
  'करो',
  'खत्म',
  'कम',
  'माफ',
  'हटा',
  'काट',
  'डाल',
  'दिया',
  'मिला',
  'हां',
  'हाँ',
  'नहीं',
  'भाई',
  'भैया',
  'जी',
  'दीदी',
  'आज',
  'बिल',
  'ऑर्डर',
  'तो',
]);

// Devanagari letter range EXCLUDING digits (०-९) and Danda punctuation (।, ॥)
const DEVA_LETTER = '\\u0901-\\u0963\\u0971-\\u097F';
const NAME_TOKEN = `([A-Za-z${DEVA_LETTER}]{2,24})`;

const DEVA_CHAR_MAP: Record<string, string> = {
  अ: 'a',
  आ: 'aa',
  इ: 'i',
  ई: 'ee',
  उ: 'u',
  ऊ: 'oo',
  ए: 'e',
  ऐ: 'ai',
  ओ: 'o',
  औ: 'au',
  क: 'k',
  ख: 'kh',
  ग: 'g',
  घ: 'gh',
  च: 'ch',
  छ: 'chh',
  ज: 'j',
  झ: 'jh',
  ट: 't',
  ठ: 'th',
  ड: 'd',
  ढ: 'dh',
  ण: 'n',
  त: 't',
  थ: 'th',
  द: 'd',
  ध: 'dh',
  न: 'n',
  प: 'p',
  फ: 'ph',
  ब: 'b',
  भ: 'bh',
  म: 'm',
  य: 'y',
  र: 'r',
  ल: 'l',
  व: 'v',
  श: 'sh',
  ष: 'sh',
  स: 's',
  ह: 'h',
  'ा': 'a',
  'ि': 'i',
  'ी': 'ee',
  'ु': 'u',
  'ू': 'oo',
  'े': 'e',
  'ै': 'ai',
  'ो': 'o',
  'ौ': 'au',
  'ं': 'n',
  'ँ': 'n',
  '्': '',
  '़': '',
};

export function transliterateDevanagariHint(text: string): string {
  let out = '';
  for (const ch of text) {
    out += DEVA_CHAR_MAP[ch] ?? ch;
  }
  return out.toLowerCase();
}

/**
 * Collapses internal vowels so Devanagari names missing inherent schwas
 * (e.g. "रमेश" -> "rmsh", "तेजस" -> "tjs", "तक्ष" -> "tksh") match Roman spellings
 * ("Ramesh" -> "rmsh"), while preserving a trailing vowel so "Ramesha" stays distinct from "Ramesh".
 */
export function phoneticSkeleton(text: string): string {
  const roman = transliterateDevanagariHint(text.toLowerCase().trim()).replace(/[^a-z]/g, '');
  if (roman.length <= 2) return roman;
  const trailingVowel = /[aeiou]$/.test(roman) ? roman.slice(-1) : '';
  const core = roman.replace(/[aeiou]/g, '').replace(/(.)\1+/g, '$1');
  return core + trailingVowel;
}

export function isCrossScriptMatch(a: string, b: string): boolean {
  const aDeva = /[\u0900-\u097F]/.test(a);
  const bDeva = /[\u0900-\u097F]/.test(b);
  if (aDeva === bDeva) return false; // Never blur two same-script names like "Ramesh" and "Ramesha"
  const skA = phoneticSkeleton(a);
  const skB = phoneticSkeleton(b);
  return skA.length >= 2 && skA === skB;
}

export function normalizeText(raw: string): string {
  let out = raw.toLowerCase().trim();
  // Convert Devanagari numerals
  out = out.replace(/[०-९]/g, (ch) => DEVANAGARI_DIGITS[ch] ?? ch);
  // Convert Devanagari Danda (। / ॥) to period & normalize currency symbols
  out = out.replace(/[।॥]/g, '.');
  out = out.replace(/[₹]/g, ' rs ');
  // Normalize common ASR hyphen/glitch like "द-10" -> "10"
  out = out.replace(/[a-z\u0900-\u0963]-(\d+)/giu, '$1');
  out = out.replace(/\s+/g, ' ');
  return out;
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const BOUNDARY_START = '(?:^|[\\s,.;:!?।॥()\'"+-])';
const BOUNDARY_END = '(?=$|[\\s,.;:!?।॥()\'"+-])';

function hasPhrase(text: string, phrases: string[]): boolean {
  return phrases.some((p) => {
    const pattern = new RegExp(`${BOUNDARY_START}${escapeRegex(p)}${BOUNDARY_END}`, 'iu');
    return pattern.test(text);
  });
}

function detectSpokenUnit(segmentBefore: string): string | undefined {
  if (/(packet|packets|pkt|पैकेट)/iu.test(segmentBefore)) return 'packet';
  if (/(kilo|kg|kilogram|किलो|ग्राम|gm|gram)/iu.test(segmentBefore)) return 'kg';
  if (/(litre|liter|ltr|ml|लीटर)/iu.test(segmentBefore)) return 'litre';
  if (/(dozen|darjan|दर्जन)/iu.test(segmentBefore)) return 'dozen';
  if (/(pack|box|dabba|डिब्बा)/iu.test(segmentBefore)) return 'pack';
  return undefined;
}

function parseQuantityFromContext(
  segmentBefore: string,
  catalogItem: CatalogItem
): { qty: number; spokenUnit?: string; confidence: number; isUnclear: boolean } {
  const cleaned = segmentBefore.trim();
  const spokenUnit = detectSpokenUnit(cleaned);

  if (hasPhrase(cleaned, UNCLEAR_QTY_TERMS)) {
    return { qty: 1, spokenUnit, confidence: 0.62, isUnclear: true };
  }

  const gramMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*(g|gm|gram|grams|ग्राम)(?=$|[\s,.;:!?।])/iu);
  if (gramMatch && catalogItem.unit === 'kg') {
    const grams = parseFloat(gramMatch[1]);
    return {
      qty: Math.max(0.05, Number((grams / 1000).toFixed(3))),
      spokenUnit: 'kg',
      confidence: 0.94,
      isUnclear: false,
    };
  }

  const mlMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*(ml|एमएल)(?=$|[\s,.;:!?।])/iu);
  if (mlMatch && catalogItem.unit === 'litre') {
    const ml = parseFloat(mlMatch[1]);
    return {
      qty: Math.max(0.05, Number((ml / 1000).toFixed(3))),
      spokenUnit: 'litre',
      confidence: 0.94,
      isUnclear: false,
    };
  }

  const wordKeys = Object.keys(WORD_NUMBERS).sort((a, b) => b.length - a.length);
  for (const key of wordKeys) {
    const pattern = new RegExp(`${BOUNDARY_START}${escapeRegex(key)}${BOUNDARY_END}`, 'iu');
    if (pattern.test(cleaned)) {
      return { qty: WORD_NUMBERS[key], spokenUnit, confidence: 0.94, isUnclear: false };
    }
  }

  if (
    /(?:^|\s)do\s*(packet|packets|pkt|kilo|kg|litre|liter|l|pack|packs|bottle|darjan|dozen)?$/iu.test(
      cleaned
    )
  ) {
    return { qty: 2, spokenUnit, confidence: 0.92, isUnclear: false };
  }

  const numericMatches = [...cleaned.matchAll(/(\d+(?:\.\d+)?)/g)];
  if (numericMatches.length > 0) {
    const lastNum = parseFloat(numericMatches[numericMatches.length - 1][1]);
    if (!Number.isNaN(lastNum) && lastNum > 0 && lastNum <= 500) {
      return { qty: lastNum, spokenUnit, confidence: 0.96, isUnclear: false };
    }
  }

  return { qty: 1, spokenUnit, confidence: 0.86, isUnclear: false };
}

interface AliasCandidate {
  item: CatalogItem;
  alias: string;
}

function extractCatalogItems(normalized: string, catalog: CatalogItem[]): ParsedItemMatch[] {
  const candidates: AliasCandidate[] = [];
  for (const item of catalog) {
    for (const alias of item.aliases) {
      candidates.push({ item, alias: alias.toLowerCase() });
    }
  }
  candidates.sort((a, b) => b.alias.length - a.alias.length);

  interface SpanMatch {
    start: number;
    end: number;
    item: CatalogItem;
    alias: string;
  }

  const spans: SpanMatch[] = [];
  for (const cand of candidates) {
    const regex = new RegExp(
      `(^|[\\s,.;:!?।+])${escapeRegex(cand.alias)}(?=$|[\\s,.;:!?।+])`,
      'giu'
    );
    let m: RegExpExecArray | null;
    while ((m = regex.exec(normalized)) !== null) {
      const start = m.index + m[1].length;
      const end = start + cand.alias.length;
      const overlaps = spans.some((s) => !(end <= s.start || start >= s.end));
      if (!overlaps) {
        spans.push({ start, end, item: cand.item, alias: cand.alias });
      }
    }
  }

  spans.sort((a, b) => a.start - b.start);

  const matches: ParsedItemMatch[] = [];
  for (let i = 0; i < spans.length; i++) {
    const current = spans[i];
    const prevEnd = i > 0 ? spans[i - 1].end : 0;
    const rawWindow = normalized.slice(prevEnd, current.start);
    const clauseParts = rawWindow.split(/(?:^|\s)(?:aur|and|tatha|or|plus|और)(?=\s|$)|[,&+]/iu);
    const relevantSegment = clauseParts[clauseParts.length - 1] ?? rawWindow;

    const { qty, spokenUnit, confidence, isUnclear } = parseQuantityFromContext(
      relevantSegment,
      current.item
    );

    const existing = matches.find((m) => m.catalogItem.id === current.item.id);
    if (existing) {
      existing.qty = Number((existing.qty + qty).toFixed(3));
      existing.confidence = Math.min(existing.confidence, confidence);
      existing.isUnclear = existing.isUnclear || isUnclear;
    } else {
      matches.push({
        catalogItem: current.item,
        qty,
        spokenUnit,
        confidence,
        isUnclear,
        rawSegment: `${relevantSegment.trim()} ${current.alias}`.trim(),
      });
    }
  }

  return matches;
}

function isCatalogWord(token: string, catalog: CatalogItem[]): boolean {
  const lower = token.toLowerCase();
  return catalog.some((item) =>
    item.aliases.some((alias) => alias.toLowerCase().split(/\s+/).includes(lower))
  );
}

function isValidCandidateName(candidate: string, catalog: CatalogItem[]): boolean {
  const clean = candidate.trim();
  if (clean.length < 2) return false;
  const lower = clean.toLowerCase();
  if (STOP_NAMES.has(lower)) return false;
  if (lower in WORD_NUMBERS) return false;
  if (/^\d+$/.test(lower)) return false;
  if (isCatalogWord(lower, catalog)) return false;
  return true;
}

function formatNameDisplay(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((w) => (/^[a-zA-Z]/.test(w) ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(' ');
}

function matchExistingCustomers(
  candidate: string,
  customers: CustomerRecord[]
): CustomerRecord[] {
  const lower = candidate.toLowerCase().trim();
  const phoneticCandidate = transliterateDevanagariHint(lower);

  const exact = customers.filter((c) => {
    const cName = c.name.toLowerCase();
    return (
      cName === lower ||
      c.aliases.some((a) => a.toLowerCase() === lower) ||
      (phoneticCandidate.length > 1 &&
        (transliterateDevanagariHint(cName) === phoneticCandidate ||
          c.aliases.some((a) => transliterateDevanagariHint(a.toLowerCase()) === phoneticCandidate))) ||
      isCrossScriptMatch(candidate, c.name) ||
      c.aliases.some((a) => isCrossScriptMatch(candidate, a))
    );
  });
  if (exact.length > 0) return exact;

  // First-name match ONLY if first name matches strictly
  const firstMatches = customers.filter((c) => {
    const first = c.name.toLowerCase().split(' ')[0];
    return (
      first === lower ||
      (phoneticCandidate.length > 1 && transliterateDevanagariHint(first) === phoneticCandidate) ||
      isCrossScriptMatch(candidate, first)
    );
  });
  return firstMatches;
}

function extractCustomerInfo(
  rawText: string,
  normalized: string,
  customers: CustomerRecord[],
  catalog: CatalogItem[]
): { customerName: string | null; matchedCustomerIds: string[] } {
  // Strip Devanagari Danda & common trailing punctuation inside rawText copy for clean regex matching
  const cleanRaw = rawText.replace(/[।॥]/g, '.').trim();

  // 1. Explicit introduction & relational patterns (highest priority — always beats fuzzy matching)
  const introPatterns: RegExp[] = [
    // "Mera naam Taksh hai", "Mera naam hai Taksh", "मेरा नाम Tejas है", "मेरा नाम Ramesha है"
    new RegExp(
      `(?:mera naam|mera name|mera nam|my name is|my name|name is|naam hai|i am|i'm|this is|मेरा नाम|मेरा नाम है|नाम है|मैं)[\\s,:-]+(?:hai\\s+|he\\s+|is\\s+|to\\s+|है\\s+|तो\\s+)?${NAME_TOKEN}(?:\\s+${NAME_TOKEN})?(?=$|[\\s,.;:!?])`,
      'iu'
    ),
    // "naam Taksh" / "नाम तक्ष"
    new RegExp(
      `(?:^|\\s)(?:naam|name|nam|नाम)[\\s,:-]+(?:hai\\s+|है\\s+)?${NAME_TOKEN}(?=$|[\\s,.;:!?])`,
      'iu'
    ),
    // "Tejas ke naam pe", "Ramesh ka 10 rupay ka udhar", "सुरेश के नाम पर", "तेजस भाई"
    new RegExp(
      `${BOUNDARY_START}${NAME_TOKEN}\\s+(?:ke naam par|ke naam pe|ke naam|ka naam|ka bill|ka hisab|ka khata|ka balance|ka udhar|ka|ki|ke|ko|ne|ke liye|bhai|ji|didi|sir|bol raha|bol rahi|speaking|here|के नाम पर|के नाम पे|के नाम|का नाम|का बिल|का हिसाब|का खाता|का उधार|का|की|के|को|ने|के लिए|भाई|जी|दीदी|बोल रहा|बोल रही)(?=$|[\\s,.;:!?])`,
      'iu'
    ),
    // "Taksh naam hai" / "तक्ष नाम है"
    new RegExp(`${BOUNDARY_START}${NAME_TOKEN}\\s+(?:naam hai|name hai|नाम है)(?=$|[\\s,.;:!?])`, 'iu'),
  ];

  for (const pat of introPatterns) {
    const match = cleanRaw.match(pat);
    if (match) {
      const firstToken = match[1]?.trim() ?? '';
      const secondToken = match[2]?.trim() ?? '';

      if (isValidCandidateName(firstToken, catalog)) {
        const fullName =
          secondToken && isValidCandidateName(secondToken, catalog)
            ? `${firstToken} ${secondToken}`
            : firstToken;

        const existingMatches =
          matchExistingCustomers(fullName, customers).length > 0
            ? matchExistingCustomers(fullName, customers)
            : matchExistingCustomers(firstToken, customers);

        if (existingMatches.length === 1) {
          return {
            customerName: existingMatches[0].name,
            matchedCustomerIds: [existingMatches[0].id],
          };
        }
        if (existingMatches.length > 1) {
          return {
            customerName: formatNameDisplay(fullName),
            matchedCustomerIds: existingMatches.map((c) => c.id),
          };
        }
        return { customerName: formatNameDisplay(fullName), matchedCustomerIds: [] };
      }
    }
  }

  // 2. Match any existing customer in the merchant's own Khata by longest alias
  if (customers.length > 0) {
    const customerAliases: Array<{ customer: CustomerRecord; alias: string }> = [];
    for (const c of customers) {
      customerAliases.push({ customer: c, alias: c.name.toLowerCase() });
      for (const a of c.aliases) {
        customerAliases.push({ customer: c, alias: a.toLowerCase() });
      }
    }
    customerAliases.sort((a, b) => b.alias.length - a.alias.length);

    for (const entry of customerAliases) {
      const pattern = new RegExp(
        `${BOUNDARY_START}${escapeRegex(entry.alias)}${BOUNDARY_END}`,
        'iu'
      );
      if (pattern.test(normalized)) {
        const firstMatches = matchExistingCustomers(entry.alias, customers);
        if (firstMatches.length > 1) {
          return {
            customerName: formatNameDisplay(entry.alias),
            matchedCustomerIds: firstMatches.map((c) => c.id),
          };
        }
        return {
          customerName: entry.customer.name,
          matchedCustomerIds: [entry.customer.id],
        };
      }
    }
  }

  // 3. Leading name heuristic: "Tejas, 2 packet cheeni" or "Taksh 2 kilo aata"
  const leadingMatch = cleanRaw.match(
    new RegExp(
      `^${NAME_TOKEN}(?:\\s*,|\\s+(?:\\d|ek|do|teen|char|paanch|das|aadha|dedh|sawa|एक|दो|तीन|चार|दस|आधा|डेढ़|सवा))`,
      'iu'
    )
  );
  if (leadingMatch && leadingMatch[1] && isValidCandidateName(leadingMatch[1], catalog)) {
    const candidate = leadingMatch[1];
    const matches = matchExistingCustomers(candidate, customers);
    if (matches.length === 1) {
      return { customerName: matches[0].name, matchedCustomerIds: [matches[0].id] };
    }
    return { customerName: formatNameDisplay(candidate), matchedCustomerIds: [] };
  }

  return { customerName: null, matchedCustomerIds: [] };
}

function parseWordOrDigitAmount(segment: string): number | null {
  const numMatch = segment.match(/(\d+(?:\.\d+)?)/);
  if (numMatch) {
    return parseFloat(numMatch[1]);
  }
  const wordKeys = Object.keys(WORD_NUMBERS).sort((a, b) => b.length - a.length);
  for (const word of wordKeys) {
    if (hasPhrase(segment, [word])) {
      return WORD_NUMBERS[word];
    }
  }
  return null;
}

const CLEAR_UDHAR_REGEX =
  /(khatam|khatm|khallas|kam kar|ghata|hata|kaat|maaf|chuka|wapas|jama|clear|settle|paid|reduce|minus|remove|खत्म|ख़त्म|कम कर|घटा|हटा|काट|माफ|माफ़|चुका|वापस|जमा|क्लियर)/iu;

const WAIVE_REGEX = /(maaf|माफ|माफ़|waive|forgive)/iu;

function extractAmountNearCurrency(normalized: string): number | null {
  const numWords =
    'hazaar|hajar|paanch sau|do sau|teen sau|char sau|sau|nabbe|assi|sattar|saath|pachas|pachaas|chalis|tees|pachees|bees|pandrah|das|dus|paanch|ek|हजार|सौ|नब्बे|अस्सी|सत्तर|साठ|पचास|चालीस|तीस|पच्चीस|बीस|पंद्रह|दस|पांच';

  const explicit = normalized.match(
    new RegExp(
      `(\\d+(?:\\.\\d+)?|${numWords})\\s*(?:rupay|rupaye|rupees|rs|रुपये|रुपए|रुपय)?`,
      'iu'
    )
  );
  if (explicit && explicit[1]) {
    return parseWordOrDigitAmount(explicit[1]);
  }
  const rsPrefix = normalized.match(/rs\s*(\d+(?:\.\d+)?)/iu);
  if (rsPrefix && rsPrefix[1]) {
    return parseFloat(rsPrefix[1]);
  }
  return null;
}

function extractPaymentDetails(normalized: string): ParsedPayment {
  const result: ParsedPayment = {
    cashAmount: null,
    upiAmount: null,
    creditAmount: null,
    clearUdharAmount: null,
    isFullClearUdhar: false,
    isWaiveOff: WAIVE_REGEX.test(normalized),
    isFullCredit: false,
    isFullCash: false,
    isFullUpi: false,
    repaymentOnlyAmount: null,
  };

  const numWords =
    'hazaar|hajar|paanch sau|do sau|sau|pachas|pachaas|bees|pandrah|das|dus|paanch|हजार|सौ|पचास|बीस|दस|पांच';

  // Detect Udhar Clear / Reduce / Repayment FIRST so it never gets misread as adding debt!
  if (
    CLEAR_UDHAR_REGEX.test(normalized) &&
    (/(udhar|udhaar|udar|khata|khate|baaki|hisab|उधार|उदार|खाता|बाकी|हिसाब)/iu.test(normalized) ||
      /(khatam|khatm|kam kar|ghata|maaf|clear|खत्म|कम कर|माफ)/iu.test(normalized))
  ) {
    const amt = extractAmountNearCurrency(normalized);
    if (/(sara|saara|pura|poora|all|full|सारा|पूरा|सब)/iu.test(normalized) && amt === null) {
      result.isFullClearUdhar = true;
    } else if (amt !== null) {
      result.clearUdharAmount = amt;
    } else {
      result.isFullClearUdhar = true;
    }
    return result;
  }

  const cashPattern = new RegExp(
    `(?:(\\d+(?:\\.\\d+)?|${numWords})\\s*(?:rupay|rupaye|rupees|rs|रुपये|रुपए|रुपय)?\\s*(?:cash|nagad|कैश|नकद)|(?:cash|nagad|कैश|नकद)\\s*(?:diya|diye|mila|mile|le lo|de diya|rs)?\\s*(\\d+(?:\\.\\d+)?))`,
    'iu'
  );
  const cashMatch = normalized.match(cashPattern);
  if (cashMatch) {
    const rawVal = cashMatch[1] || cashMatch[2];
    const parsed = parseWordOrDigitAmount(rawVal);
    if (parsed !== null) result.cashAmount = parsed;
  }

  const upiPattern = new RegExp(
    `(?:(\\d+(?:\\.\\d+)?|${numWords})\\s*(?:rupay|rupaye|rupees|rs|रुपये|रुपए|रुपय)?\\s*(?:upi|gpay|google pay|phonepe|paytm|online)|(?:upi|gpay|phonepe|paytm|online)\\s*(?:diya|mila|kiya|se|rs)?\\s*(\\d+(?:\\.\\d+)?))`,
    'iu'
  );
  const upiMatch = normalized.match(upiPattern);
  if (upiMatch) {
    const rawVal = upiMatch[1] || upiMatch[2];
    const parsed = parseWordOrDigitAmount(rawVal);
    if (parsed !== null) result.upiAmount = parsed;
  }

  // Matches "das rupay udhar", "10 rupay zar de do", "₹10 उधार"
  const creditPattern = new RegExp(
    `(?:(\\d+(?:\\.\\d+)?|${numWords})\\s*(?:rupay|rupaye|rupees|rs|रुपये|रुपए|रुपय)?\\s*(?:ka\\s+|का\\s+)?(?:udhar|udhaar|uddhar|udar|zar|khate|credit|उधार|उदार)|(?:udhar|udhaar|uddhar|udar|zar|credit|उधार|उदार)\\s*(?:likh|likho|add|kar|daal|de|लिख|कर|दे)?\\s*(?:rs)?\\s*(\\d+(?:\\.\\d+)?|${numWords}))`,
    'iu'
  );
  const creditMatch = normalized.match(creditPattern);
  if (creditMatch) {
    const rawVal = creditMatch[1] || creditMatch[2];
    const parsed = parseWordOrDigitAmount(rawVal);
    if (parsed !== null) result.creditAmount = parsed;
  }

  if (
    /(baaki|baki|rest|remaining|बाकी)\s+(?:\d+\s*(?:rupay|rupaye|rupees|rs|रुपये)?\s*)?(udhar|udhaar|credit|khate|उधार)/iu.test(
      normalized
    ) &&
    result.creditAmount === null
  ) {
    result.isFullCredit = result.cashAmount === null && result.upiAmount === null;
  }

  if (
    /(pura|poora|sab|all|full)\s*(udhar|udhaar|credit|उधार)/iu.test(normalized) ||
    (/(udhar|udhaar|uddhar|udar|zar|उधार|उदार)/iu.test(normalized) &&
      result.cashAmount === null &&
      result.upiAmount === null &&
      result.creditAmount === null)
  ) {
    result.isFullCredit = true;
  }

  if (
    /(pura|poora|full|sab)?\s*(cash|nagad|कैश|नकद)/iu.test(normalized) &&
    result.cashAmount === null &&
    result.creditAmount === null
  ) {
    result.isFullCash = true;
  }

  if (
    /(pura|poora|full|sab)?\s*(upi|gpay|phonepe|paytm)/iu.test(normalized) &&
    result.upiAmount === null &&
    result.creditAmount === null
  ) {
    result.isFullUpi = true;
  }

  const jamaMatch = normalized.match(
    new RegExp(
      `(\\d+(?:\\.\\d+)?|${numWords})\\s*(?:rupay|rupaye|rs|रुपये)?\\s*(?:purana\\s*)?(?:jama|wapas|diya|diye|जमा|वापस|दिए|दिया)`,
      'iu'
    )
  );
  if (jamaMatch && result.cashAmount === null && result.creditAmount === null) {
    const val = parseWordOrDigitAmount(jamaMatch[1]);
    if (val !== null) result.repaymentOnlyAmount = val;
  }

  return result;
}

/**
 * Parses raw speech or text input in Hinglish, Indian English, or Hindi Devanagari
 * into structured intents, items, customer entities, and udhar/cash actions.
 */
export function parseVoiceUtterance(
  rawText: string,
  catalog: CatalogItem[],
  customers: CustomerRecord[],
  asrConfidence = 0.94
): ParsedUtterance {
  const normalized = normalizeText(rawText);
  const items = extractCatalogItems(normalized, catalog);
  const { customerName, matchedCustomerIds } = extractCustomerInfo(
    rawText,
    normalized,
    customers,
    catalog
  );

  // 1. Galla / daily summary query
  if (
    /(aaj ka galla|total galla|kitna galla|aaj ka total|today.?s? total|total cash|आज का गल्ला|कुल गल्ला)/iu.test(
      normalized
    )
  ) {
    return {
      rawText,
      normalizedText: normalized,
      intent: 'GALLA_QUERY',
      confidence: asrConfidence,
      customerName,
      matchedCustomerIds,
      items: [],
      needsClarification: false,
    };
  }

  // 2. Balance query
  if (
    /(balance|kitna baaki|kitna baki|kitna udhar|hisab batao|udhar batao|कितना बाकी|बैलेंस)/iu.test(
      normalized
    ) &&
    !/(likh|add|diya|mila|jama|settle|khatam|kam|लिख|दिया|मिला|खत्म|कम)/iu.test(normalized)
  ) {
    return {
      rawText,
      normalizedText: normalized,
      intent: 'BALANCE_QUERY',
      confidence: asrConfidence,
      customerName,
      matchedCustomerIds,
      items: [],
      needsClarification: false,
    };
  }

  // 3. Substitution offer
  if (/(khatam hai|nahi hai|out of stock|chalega|खत्म है|नहीं है|चलेगा)/iu.test(normalized)) {
    const unavailableItem = items[0]?.catalogItem ?? catalog.find((c) => !c.inStock) ?? null;
    const suggestedItem =
      items[1]?.catalogItem ??
      (unavailableItem?.suggestedSubstituteId
        ? catalog.find((c) => c.id === unavailableItem.suggestedSubstituteId) ?? null
        : null);

    return {
      rawText,
      normalizedText: normalized,
      intent: 'SUBSTITUTION_OFFER',
      confidence: asrConfidence,
      customerName,
      matchedCustomerIds,
      items,
      substitution: {
        unavailableItem,
        suggestedItem,
        qtyOverride: null,
      },
      needsClarification: false,
    };
  }

  // 4. Substitution confirmation
  if (/(daal do|dal do|badal do|replace|instead|डाल दो|बदल दो)/iu.test(normalized) && items.length > 0) {
    return {
      rawText,
      normalizedText: normalized,
      intent: 'SUBSTITUTION_CONFIRM',
      confidence: asrConfidence,
      customerName,
      matchedCustomerIds,
      items,
      substitution: {
        unavailableItem: catalog.find((c) => !c.inStock) ?? null,
        suggestedItem: items[0].catalogItem,
        qtyOverride: items[0].qty,
      },
      needsClarification: false,
    };
  }

  // 5. Mark packed
  if (/(pack ho gaya|packed|ready hai|tayyar|तैयार|पैक हो गया)/iu.test(normalized) && items.length === 0) {
    return {
      rawText,
      normalizedText: normalized,
      intent: 'MARK_PACKED',
      confidence: asrConfidence,
      customerName,
      matchedCustomerIds,
      items: [],
      needsClarification: false,
    };
  }

  // 6. Confirm remaining cash/UPI collection
  if (
    items.length === 0 &&
    /^(?:haan|ha|ok|done|settle|cash mila|cash mil gaya|mil gaya|de diya|le liya|confirm|हाँ|हां|मिल गया|दे दिया|ले लिया|हो गया|कैश मिल गया)[.!?\s]*$/iu.test(
      normalized
    )
  ) {
    return {
      rawText,
      normalizedText: normalized,
      intent: 'CONFIRM_REMAINING',
      confidence: asrConfidence,
      customerName,
      matchedCustomerIds,
      items: [],
      needsClarification: false,
    };
  }

  // 7. Udhar Clear / Reduce OR Payment & Split Settlement (includes phonetic "zar" & repayment cues)
  const hasPaymentCue =
    /(cash|upi|gpay|google pay|phonepe|paytm|udhar|udhaar|uddhar|udar|zar|jama|settle|paid|nagad|khatam|kam kar|maaf|wapas|कैश|नकद|उधार|उदार|जमा|खत्म|कम कर|माफ|वापस)/iu.test(
      normalized
    );

  if (hasPaymentCue && items.length === 0) {
    const payment = extractPaymentDetails(normalized);
    const isClearIntent = payment.clearUdharAmount !== null || payment.isFullClearUdhar;

    return {
      rawText,
      normalizedText: normalized,
      intent: isClearIntent ? 'UDHAR_CLEAR' : 'PAYMENT_SETTLE',
      confidence: asrConfidence,
      customerName,
      matchedCustomerIds,
      items: [],
      payment,
      needsClarification: false,
    };
  }

  // 8. New Order / Add Items
  if (items.length > 0) {
    const unclearItems = items.filter((i) => i.isUnclear || i.confidence < 0.78);
    const minConfidence = Math.min(asrConfidence, ...items.map((i) => i.confidence));
    const payment = hasPaymentCue ? extractPaymentDetails(normalized) : undefined;

    return {
      rawText,
      normalizedText: normalized,
      intent: 'NEW_ORDER',
      confidence: Number(minConfidence.toFixed(2)),
      customerName,
      matchedCustomerIds,
      items,
      payment,
      needsClarification: unclearItems.length > 0 || minConfidence < 0.78,
      clarificationPrompt:
        unclearItems.length > 0
          ? `Kripya ${unclearItems[0].catalogItem.canonicalName} ki quantity dobara bole.`
          : undefined,
    };
  }

  // 9. Customer introduced themselves without items yet ("Mera naam Taksh hai")
  if (customerName && items.length === 0) {
    return {
      rawText,
      normalizedText: normalized,
      intent: 'SET_ACTIVE_CUSTOMER',
      confidence: asrConfidence,
      customerName,
      matchedCustomerIds,
      items: [],
      needsClarification: false,
    };
  }

  return {
    rawText,
    normalizedText: normalized,
    intent: 'UNKNOWN',
    confidence: Math.min(asrConfidence, 0.55),
    customerName,
    matchedCustomerIds,
    items: [],
    needsClarification: true,
    clarificationPrompt: 'Awaaz saaf nahi aayi. Kripya item aur quantity dobara bole.',
  };
}
