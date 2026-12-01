import { describe, expect, it } from 'vitest';
import { INITIAL_CATALOG, INITIAL_CUSTOMERS } from '../data/catalog';
import { CustomerRecord } from '../types';
import { parseVoiceUtterance } from './hinglishParser';

const SAMPLE_CUSTOMERS: CustomerRecord[] = [
  {
    id: 'c_suresh',
    name: 'Suresh',
    phoneSuffix: '',
    fullPhone: '',
    balance: 180,
    aliases: ['suresh'],
  },
  {
    id: 'c_ramesh',
    name: 'Ramesh',
    phoneSuffix: '',
    fullPhone: '',
    balance: 50,
    aliases: ['ramesh'],
  },
];

describe('Hinglish & Indic Retail Voice Parser (Zero Pre-Fed Dummy Data)', () => {
  it('starts with an empty customer khata by default', () => {
    expect(INITIAL_CUSTOMERS).toEqual([]);
  });

  it('extracts ONLY "Taksh" (never "hai" or "Taksh hai") from "mera naam Taksh hai"', () => {
    const p1 = parseVoiceUtterance('mera naam Taksh hai', INITIAL_CATALOG, []);
    expect(p1.intent).toBe('SET_ACTIVE_CUSTOMER');
    expect(p1.customerName).toBe('Taksh');

    const p2 = parseVoiceUtterance('मेरा नाम तक्ष है।', INITIAL_CATALOG, []);
    expect(p2.intent).toBe('SET_ACTIVE_CUSTOMER');
    expect(p2.customerName).toBe('तक्ष');
  });

  it('extracts ONLY "Tejas" (never "Tejas hai") and handles Devanagari Danda', () => {
    const p1 = parseVoiceUtterance('mera naam Tejas hai', INITIAL_CATALOG, []);
    expect(p1.intent).toBe('SET_ACTIVE_CUSTOMER');
    expect(p1.customerName).toBe('Tejas');

    const p2 = parseVoiceUtterance('मेरा नाम Tejas है, दो packet चीनी दे दो।', INITIAL_CATALOG, []);
    expect(p2.intent).toBe('NEW_ORDER');
    expect(p2.customerName).toBe('Tejas');
    expect(p2.items[0].catalogItem.id).toBe('cheeni');
    expect(p2.items[0].qty).toBe(2);
    expect(p2.items[0].spokenUnit).toBe('packet');
  });

  it('extracts "Ramesha" accurately without adding Sharma/Tailor surnames and parses "das kilo cheeni"', () => {
    const parsed = parseVoiceUtterance(
      'mera naam Ramesha hai, mujhe das kilo cheeni chahiye',
      INITIAL_CATALOG,
      SAMPLE_CUSTOMERS
    );

    expect(parsed.intent).toBe('NEW_ORDER');
    expect(parsed.customerName).toBe('Ramesha');
    expect(parsed.matchedCustomerIds).toEqual([]);
    expect(parsed.items).toHaveLength(1);
    expect(parsed.items[0].catalogItem.id).toBe('cheeni');
    expect(parsed.items[0].qty).toBe(10);
    expect(parsed.items[0].spokenUnit).toBe('kg');
  });

  it('parses "Tejas ke naam pe das rupay zar de do" as ₹10 udhar for Tejas', () => {
    const parsed = parseVoiceUtterance(
      'Tejas ke naam pe das rupay zar de do',
      INITIAL_CATALOG,
      []
    );

    expect(parsed.intent).toBe('PAYMENT_SETTLE');
    expect(parsed.customerName).toBe('Tejas');
    expect(parsed.payment?.creditAmount).toBe(10);
  });

  it('recognizes "रमेश का 10 रुपये का उधार खत्म कर दो।" as UDHAR_CLEAR (subtract, never add!)', () => {
    const p1 = parseVoiceUtterance(
      'मैंने से रमेश का द-10 रुपये का उधार खत्म कर दो।',
      INITIAL_CATALOG,
      SAMPLE_CUSTOMERS
    );
    expect(p1.intent).toBe('UDHAR_CLEAR');
    expect(p1.customerName).toBe('Ramesh');
    expect(p1.matchedCustomerIds).toEqual(['c_ramesh']);
    expect(p1.payment?.clearUdharAmount).toBe(10);
    expect(p1.payment?.creditAmount).toBeNull();

    const p2 = parseVoiceUtterance(
      'रमेश का सारा उधार खत्म कर दो।',
      INITIAL_CATALOG,
      SAMPLE_CUSTOMERS
    );
    expect(p2.intent).toBe('UDHAR_CLEAR');
    expect(p2.payment?.isFullClearUdhar).toBe(true);
  });

  it('handles "सुरेश के नाम पर ₹10 उधार" as partial udhar approval', () => {
    const parsed = parseVoiceUtterance(
      'सुरेश के नाम पर ₹10 उधार',
      INITIAL_CATALOG,
      SAMPLE_CUSTOMERS
    );

    expect(parsed.intent).toBe('PAYMENT_SETTLE');
    expect(parsed.customerName).toBe('Suresh');
    expect(parsed.payment?.creditAmount).toBe(10);
    expect(parsed.payment?.cashAmount).toBeNull();
  });

  it('does not confuse Hindi verb particle "do" in "daal do" or "likh do" as quantity 2', () => {
    const parsed = parseVoiceUtterance(
      'Priya ke naam 2 packet Maggi, aadha kilo aata aur 1 bread likh do.',
      INITIAL_CATALOG,
      []
    );

    expect(parsed.customerName).toBe('Priya');
    expect(parsed.items).toHaveLength(3);
    expect(parsed.items.find((i) => i.catalogItem.id === 'maggi')?.qty).toBe(2);
    expect(parsed.items.find((i) => i.catalogItem.id === 'aata')?.qty).toBe(0.5);
    expect(parsed.items.find((i) => i.catalogItem.id === 'bread')?.qty).toBe(1);
  });

  it('parses split cash + udhar payment commands', () => {
    const payment = parseVoiceUtterance(
      '100 rupay cash diya, baaki 26 rupay udhar likh lo.',
      INITIAL_CATALOG,
      []
    );

    expect(payment.intent).toBe('PAYMENT_SETTLE');
    expect(payment.payment?.cashAmount).toBe(100);
    expect(payment.payment?.creditAmount).toBe(26);
  });

  it('flags unclear quantities like "kuch" or "thoda" for clarification', () => {
    const parsed = parseVoiceUtterance(
      'Amit ke naam kuch packet parle g aur thoda sa mustard oil dena.',
      INITIAL_CATALOG,
      []
    );

    expect(parsed.customerName).toBe('Amit');
    expect(parsed.needsClarification).toBe(true);
    expect(parsed.items.some((i) => i.isUnclear)).toBe(true);
  });

  it('parses galla revenue queries and remaining cash confirmations', () => {
    const query = parseVoiceUtterance('Aaj ka total galla kitna hua?', INITIAL_CATALOG, []);
    expect(query.intent).toBe('GALLA_QUERY');

    const confirm = parseVoiceUtterance('Cash mila', INITIAL_CATALOG, []);
    expect(confirm.intent).toBe('CONFIRM_REMAINING');
  });
});
