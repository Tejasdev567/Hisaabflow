export type OrderStatus = 'queued' | 'packing' | 'ready' | 'settled';

export type IntentType =
  | 'NEW_ORDER'
  | 'SET_ACTIVE_CUSTOMER'
  | 'ADD_ITEMS'
  | 'SUBSTITUTION_OFFER'
  | 'SUBSTITUTION_CONFIRM'
  | 'MARK_PACKED'
  | 'PAYMENT_SETTLE'
  | 'UDHAR_CLEAR'
  | 'CONFIRM_REMAINING'
  | 'BALANCE_QUERY'
  | 'GALLA_QUERY'
  | 'UNKNOWN';

export interface CatalogItem {
  id: string;
  canonicalName: string;
  displayHi: string;
  aliases: string[];
  category: 'Dairy' | 'Staples' | 'Packaged' | 'Beverages' | 'Personal Care';
  unit: 'kg' | 'packet' | 'litre' | 'dozen' | 'pack';
  pricePerUnit: number;
  inStock: boolean;
  suggestedSubstituteId?: string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  phoneSuffix: string;
  fullPhone: string;
  balance: number; // Positive means customer owes shop (udhar)
  aliases: string[];
  lastTransactionAt?: number;
}

export interface OrderItem {
  id: string;
  catalogId: string;
  name: string;
  qty: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
  packed: boolean;
  confidence: number; // 0..1
  isUnclear?: boolean;
  substitutedFrom?: string;
}

export interface OrderCard {
  id: string;
  tokenNumber: number;
  customerId: string | null;
  customerName: string;
  customerPhoneSuffix?: string;
  disambiguationRequired?: boolean;
  candidateCustomerIds?: string[];
  items: OrderItem[];
  status: OrderStatus;
  createdAt: number;
  settledAt?: number;
  cashPaid: number;
  upiPaid: number;
  creditAdded: number;
  approvedUdharAmount?: number | null;
  previousBalance?: number;
  newBalance?: number;
  sourceTranscripts: string[];
}

export interface TranscriptEntry {
  id: string;
  speaker: 'Customer' | 'Merchant' | 'Soundbox';
  text: string;
  timestamp: number;
  intent: IntentType;
  confidence: number;
  source?: 'WisprFlow' | 'Manual' | 'Preset';
}

export interface WhatsAppReceipt {
  id: string;
  customerName: string;
  phone: string;
  itemsSummary: string;
  totalBill: number;
  cashPaid: number;
  upiPaid: number;
  creditAdded: number;
  newBalance: number;
  timestamp: number;
}

export interface ParsedItemMatch {
  catalogItem: CatalogItem;
  qty: number;
  spokenUnit?: string;
  confidence: number;
  isUnclear: boolean;
  rawSegment: string;
}

export interface ParsedPayment {
  cashAmount: number | null;
  upiAmount: number | null;
  creditAmount: number | null;
  clearUdharAmount: number | null;
  isFullClearUdhar: boolean;
  isWaiveOff: boolean;
  isFullCredit: boolean;
  isFullCash: boolean;
  isFullUpi: boolean;
  repaymentOnlyAmount: number | null;
}

export interface ParsedUtterance {
  rawText: string;
  normalizedText: string;
  intent: IntentType;
  confidence: number;
  customerName: string | null;
  matchedCustomerIds: string[];
  items: ParsedItemMatch[];
  substitution?: {
    unavailableItem: CatalogItem | null;
    suggestedItem: CatalogItem | null;
    qtyOverride: number | null;
  };
  payment?: ParsedPayment;
  needsClarification: boolean;
  clarificationPrompt?: string;
}
