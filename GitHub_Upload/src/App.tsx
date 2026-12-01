import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckoutSoundboxPanel } from './components/CheckoutSoundboxPanel';
import { LedgerAndStockModal } from './components/LedgerAndStockModal';
import { OrderQueuePanel } from './components/OrderQueuePanel';
import { TopBar } from './components/TopBar';
import { VoicePanel } from './components/VoicePanel';
import { INITIAL_CATALOG, INITIAL_CUSTOMERS } from './data/catalog';
import {
  isCrossScriptMatch,
  parseVoiceUtterance,
  transliterateDevanagariHint,
} from './engine/hinglishParser';
import { speakSoundbox } from './engine/soundbox';
import {
  CatalogItem,
  CustomerRecord,
  OrderCard,
  OrderItem,
  TranscriptEntry,
  WhatsAppReceipt,
} from './types';

// Fresh v2 storage key so old pre-fed demo customers never pollute the clean slate
const STORAGE_KEY = 'hisaabflow_counter_state_v2';

interface PersistedState {
  customers: CustomerRecord[];
  orders: OrderCard[];
  todayCash: number;
  todayUpi: number;
  nextToken: number;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (Array.isArray(parsed.customers) && Array.isArray(parsed.orders)) {
        return parsed;
      }
    }
  } catch {
    // Fall back to fresh empty state
  }
  return {
    customers: INITIAL_CUSTOMERS,
    orders: [],
    todayCash: 0,
    todayUpi: 0,
    nextToken: 101,
  };
}

function findMatchingCustomer(
  customers: CustomerRecord[],
  matchedIds: string[],
  spokenName: string | null
): CustomerRecord | null {
  if (matchedIds.length === 1) {
    const direct = customers.find((c) => c.id === matchedIds[0]);
    if (direct) return direct;
  }
  if (!spokenName) return null;
  const lower = spokenName.toLowerCase().trim();
  const phonetic = transliterateDevanagariHint(lower);

  return (
    customers.find((c) => {
      const cLower = c.name.toLowerCase();
      const firstLower = cLower.split(' ')[0];
      return (
        cLower === lower ||
        firstLower === lower ||
        c.aliases.some((a) => a.toLowerCase() === lower) ||
        (phonetic.length > 1 &&
          (transliterateDevanagariHint(firstLower) === phonetic ||
            c.aliases.some((a) => transliterateDevanagariHint(a.toLowerCase()) === phonetic))) ||
        isCrossScriptMatch(spokenName, c.name) ||
        isCrossScriptMatch(spokenName, firstLower) ||
        c.aliases.some((a) => isCrossScriptMatch(spokenName, a))
      );
    }) ?? null
  );
}

function findMatchingActiveOrder(
  activeOrders: OrderCard[],
  matchedIds: string[],
  spokenName: string | null
): OrderCard | null {
  if (matchedIds.length === 1) {
    const byId = activeOrders.find((o) => o.customerId === matchedIds[0]);
    if (byId) return byId;
  }
  if (spokenName) {
    const lower = spokenName.toLowerCase().trim();
    const phonetic = transliterateDevanagariHint(lower);
    const byName = activeOrders.find((o) => {
      const oLower = o.customerName.toLowerCase();
      const oFirst = oLower.split(' ')[0];
      return (
        oLower === lower ||
        oFirst === lower ||
        (phonetic.length > 1 && transliterateDevanagariHint(oFirst) === phonetic) ||
        isCrossScriptMatch(spokenName, o.customerName) ||
        isCrossScriptMatch(spokenName, oFirst)
      );
    });
    if (byName) return byName;
  }
  return null;
}

export function App() {
  const initial = useMemo(() => loadInitialState(), []);

  const [catalog, setCatalog] = useState<CatalogItem[]>(INITIAL_CATALOG);
  const [customers, setCustomers] = useState<CustomerRecord[]>(initial.customers);
  const [orders, setOrders] = useState<OrderCard[]>(initial.orders);
  const [todayCash, setTodayCash] = useState<number>(initial.todayCash);
  const [todayUpi, setTodayUpi] = useState<number>(initial.todayUpi);
  const [nextToken, setNextToken] = useState<number>(initial.nextToken);

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(
    initial.orders.find((o) => o.status !== 'settled')?.id ?? null
  );
  const [activeCustomerContext, setActiveCustomerContext] = useState<string | null>(null);
  const [pendingSubstitutionOrderId, setPendingSubstitutionOrderId] = useState<string | null>(null);
  const [activeSpeaker, setActiveSpeaker] = useState<'Customer' | 'Merchant'>('Customer');

  const [cashPaidInput, setCashPaidInput] = useState<number>(0);
  const [upiPaidInput, setUpiPaidInput] = useState<number>(0);
  const [creditAddedInput, setCreditAddedInput] = useState<number>(0);

  const [soundboxMuted, setSoundboxMuted] = useState<boolean>(false);
  const [soundboxMessage, setSoundboxMessage] = useState<string>(
    'HisaabFlow ready. Dictate via Wispr Flow to create orders or manage udhar.'
  );
  const [isSoundboxSpeaking, setIsSoundboxSpeaking] = useState<boolean>(false);
  const [transcripts, setTranscripts] = useState<TranscriptEntry[]>([]);
  const [latestReceipt, setLatestReceipt] = useState<WhatsAppReceipt | null>(null);
  const [modalTab, setModalTab] = useState<'ledger' | 'stock' | null>(null);

  useEffect(() => {
    try {
      const state: PersistedState = {
        customers,
        orders,
        todayCash,
        todayUpi,
        nextToken,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [customers, orders, todayCash, todayUpi, nextToken]);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId && o.status !== 'settled') ?? null,
    [orders, selectedOrderId]
  );

  useEffect(() => {
    if (!selectedOrder) {
      setCashPaidInput(0);
      setUpiPaidInput(0);
      setCreditAddedInput(0);
      return;
    }
    const bill = Math.round(selectedOrder.items.reduce((sum, i) => sum + i.totalPrice, 0));
    if (selectedOrder.approvedUdharAmount != null) {
      const udhar = Math.min(bill, selectedOrder.approvedUdharAmount);
      setCreditAddedInput(udhar);
      setCashPaidInput(Math.max(0, bill - udhar));
      setUpiPaidInput(0);
    } else {
      setCashPaidInput(bill);
      setUpiPaidInput(0);
      setCreditAddedInput(0);
    }
  }, [selectedOrder?.id, selectedOrder?.items, selectedOrder?.approvedUdharAmount]);

  const announceSoundbox = useCallback(
    (message: string, intent: TranscriptEntry['intent'] = 'UNKNOWN') => {
      setSoundboxMessage(message);
      setTranscripts((prev) => [
        {
          id: `sb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          speaker: 'Soundbox',
          text: message,
          timestamp: Date.now(),
          intent,
          confidence: 1,
        },
        ...prev,
      ]);

      speakSoundbox(message, {
        muted: soundboxMuted,
        onStart: () => setIsSoundboxSpeaking(true),
        onEnd: () => setIsSoundboxSpeaking(false),
      });
    },
    [soundboxMuted]
  );

  const ensureCustomerRecord = useCallback(
    (name: string): CustomerRecord => {
      const existing = findMatchingCustomer(customers, [], name);
      if (existing) return existing;

      const created: CustomerRecord = {
        id: `cust_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        name,
        phoneSuffix: '',
        fullPhone: '',
        balance: 0,
        aliases: [name.toLowerCase()],
        lastTransactionAt: Date.now(),
      };
      setCustomers((prev) => [...prev, created]);
      return created;
    },
    [customers]
  );

  const settleOrder = useCallback(
    (orderToSettle: OrderCard, cash: number, upi: number, credit: number) => {
      const billTotal = Math.round(
        orderToSettle.items.reduce((sum, i) => sum + i.totalPrice, 0)
      );

      let targetCustomer =
        customers.find((c) => c.id === orderToSettle.customerId) ??
        findMatchingCustomer(customers, [], orderToSettle.customerName);

      let prevBal = targetCustomer?.balance ?? 0;
      let newBal = prevBal + credit;

      if (!targetCustomer && orderToSettle.customerName) {
        const created: CustomerRecord = {
          id: `cust_${Date.now()}`,
          name: orderToSettle.customerName,
          phoneSuffix: '',
          fullPhone: '',
          balance: credit,
          aliases: [orderToSettle.customerName.toLowerCase()],
          lastTransactionAt: Date.now(),
        };
        targetCustomer = created;
        prevBal = 0;
        newBal = credit;
        setCustomers((prev) => [...prev, created]);
      } else if (targetCustomer) {
        const cid = targetCustomer.id;
        setCustomers((prev) =>
          prev.map((c) =>
            c.id === cid ? { ...c, balance: c.balance + credit, lastTransactionAt: Date.now() } : c
          )
        );
      }

      setTodayCash((prev) => prev + cash);
      setTodayUpi((prev) => prev + upi);

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderToSettle.id
            ? {
                ...o,
                customerId: targetCustomer?.id ?? o.customerId,
                status: 'settled',
                settledAt: Date.now(),
                cashPaid: cash,
                upiPaid: upi,
                creditAdded: credit,
                approvedUdharAmount: null,
                previousBalance: prevBal,
                newBalance: newBal,
              }
            : o
        )
      );

      const nextActive = orders.find((o) => o.id !== orderToSettle.id && o.status !== 'settled');
      setSelectedOrderId(nextActive?.id ?? null);

      const itemsSummary = orderToSettle.items
        .map((i) => `${i.qty} ${i.unit} ${i.name}`)
        .join(', ');

      setLatestReceipt({
        id: `wa_${Date.now()}`,
        customerName: orderToSettle.customerName,
        phone: targetCustomer?.fullPhone || 'Customer Counter Receipt',
        itemsSummary,
        totalBill: billTotal,
        cashPaid: cash,
        upiPaid: upi,
        creditAdded: credit,
        newBalance: newBal,
        timestamp: Date.now(),
      });

      const speechParts: string[] = [`${orderToSettle.customerName} ji:`];
      if (cash > 0) speechParts.push(`${cash} rupay cash praapt hua,`);
      if (upi > 0) speechParts.push(`${upi} rupay UPI mila,`);
      if (credit > 0) speechParts.push(`${credit} rupay udhar darj kiya.`);
      if (cash === 0 && upi === 0 && credit === 0) speechParts.push('bill settle ho gaya.');
      speechParts.push(`Kul bacha hua balance ${newBal} rupay.`);

      announceSoundbox(speechParts.join(' '), 'PAYMENT_SETTLE');
    },
    [announceSoundbox, customers, orders]
  );

  const handleUtterance = useCallback(
    (
      rawText: string,
      speaker: 'Customer' | 'Merchant',
      asrConfidence = 0.96,
      source: 'WisprFlow' | 'Manual' | 'Preset' = 'WisprFlow'
    ) => {
      const parsed = parseVoiceUtterance(rawText, catalog, customers, asrConfidence);

      setTranscripts((prev) => [
        {
          id: `tr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          speaker,
          text: rawText,
          timestamp: Date.now(),
          intent: parsed.intent,
          confidence: parsed.confidence,
          source,
        },
        ...prev,
      ]);

      const activeOrders = orders.filter((o) => o.status !== 'settled');
      const effectiveName = parsed.customerName ?? activeCustomerContext;
      const namedOrder = findMatchingActiveOrder(
        activeOrders,
        parsed.matchedCustomerIds,
        effectiveName
      );
      const targetOrder = namedOrder ?? selectedOrder ?? activeOrders[0] ?? null;

      // 1. Galla query
      if (parsed.intent === 'GALLA_QUERY') {
        const totalPending = customers.reduce((s, c) => s + c.balance, 0);
        const msg = `Aaj ka total galla ${todayCash + todayUpi} rupay hai — ${todayCash} cash aur ${todayUpi} UPI. Kul market udhar ${totalPending} rupay.`;
        announceSoundbox(msg, 'GALLA_QUERY');
        return;
      }

      // 2. Balance query
      if (parsed.intent === 'BALANCE_QUERY') {
        const cust =
          findMatchingCustomer(customers, parsed.matchedCustomerIds, effectiveName) ??
          (targetOrder?.customerId ? customers.find((c) => c.id === targetOrder.customerId) : null);
        if (cust) {
          announceSoundbox(
            `${cust.name} ji ka kul bacha hua udhar ${cust.balance} rupay hai.`,
            'BALANCE_QUERY'
          );
        } else {
          announceSoundbox(
            'Kripya customer ka naam bataiye jiska balance check karna hai.',
            'BALANCE_QUERY'
          );
        }
        return;
      }

      // 3. Customer introduced themselves without items ("Mera naam Taksh hai")
      if (parsed.intent === 'SET_ACTIVE_CUSTOMER' && parsed.customerName) {
        const cust = ensureCustomerRecord(parsed.customerName);
        setActiveCustomerContext(cust.name);
        announceSoundbox(
          `Namaste ${cust.name} ji! Boliye, kya samaan chahiye?`,
          'SET_ACTIVE_CUSTOMER'
        );
        return;
      }

      // 4. Clear / Reduce / Pay Off Udhar ("Ramesh ka 10 rupay ka udhar khatam kar do")
      if (parsed.intent === 'UDHAR_CLEAR') {
        const cust = findMatchingCustomer(customers, parsed.matchedCustomerIds, effectiveName);
        if (!cust) {
          announceSoundbox(
            effectiveName
              ? `${effectiveName} ji ke naam par abhi koi udhar khata nahi mila.`
              : 'Kripya customer ka naam bataiye jiska udhar khatam karna hai.',
            'UDHAR_CLEAR'
          );
          return;
        }
        if (cust.balance <= 0) {
          announceSoundbox(
            `${cust.name} ji par abhi koi udhar baaki nahi hai (balance 0 rupay).`,
            'UDHAR_CLEAR'
          );
          return;
        }

        const pay = parsed.payment;
        const requestedClear = pay?.isFullClearUdhar
          ? cust.balance
          : Math.min(cust.balance, pay?.clearUdharAmount ?? cust.balance);
        const nextBal = Math.max(0, cust.balance - requestedClear);

        setCustomers((prev) =>
          prev.map((c) =>
            c.id === cust.id ? { ...c, balance: nextBal, lastTransactionAt: Date.now() } : c
          )
        );
        if (!pay?.isWaiveOff) {
          setTodayCash((t) => t + requestedClear);
        }

        setLatestReceipt({
          id: `wa_${Date.now()}`,
          customerName: cust.name,
          phone: cust.fullPhone || 'Udhar Khata Update',
          itemsSummary: pay?.isWaiveOff
            ? `Udhar Waived: ₹${requestedClear}`
            : `Udhar Cleared / Paid: ₹${requestedClear}`,
          totalBill: requestedClear,
          cashPaid: pay?.isWaiveOff ? 0 : requestedClear,
          upiPaid: 0,
          creditAdded: -requestedClear,
          newBalance: nextBal,
          timestamp: Date.now(),
        });

        announceSoundbox(
          nextBal === 0
            ? `${cust.name} ji ka ${requestedClear} rupay udhar khatam ho gaya. Ab bacha hua balance 0 rupay hai.`
            : `${cust.name} ji ka ${requestedClear} rupay udhar kam ho gaya. Ab kul bacha hua udhar ${nextBal} rupay hai.`,
          'UDHAR_CLEAR'
        );
        return;
      }

      // 5. Substitution offer
      if (parsed.intent === 'SUBSTITUTION_OFFER') {
        const outItem = parsed.substitution?.unavailableItem;
        if (outItem) {
          setCatalog((prev) =>
            prev.map((c) => (c.id === outItem.id ? { ...c, inStock: false } : c))
          );
          const matchingOrder =
            activeOrders.find((o) => o.items.some((i) => i.catalogId === outItem.id)) ?? targetOrder;
          if (matchingOrder) {
            setPendingSubstitutionOrderId(matchingOrder.id);
            setSelectedOrderId(matchingOrder.id);
            const subName = parsed.substitution?.suggestedItem?.canonicalName ?? 'substitute';
            announceSoundbox(
              `${outItem.canonicalName} stock mein nahi hai. ${subName} ke liye customer ki haan ka intezar hai.`,
              'SUBSTITUTION_OFFER'
            );
          }
        }
        return;
      }

      // 6. Substitution confirm
      if (parsed.intent === 'SUBSTITUTION_CONFIRM') {
        const subItem = parsed.substitution?.suggestedItem;
        const orderToUpdate =
          orders.find((o) => o.id === pendingSubstitutionOrderId) ?? targetOrder;

        if (subItem && orderToUpdate) {
          const oldOutId = parsed.substitution?.unavailableItem?.id;
          const updatedItems = orderToUpdate.items.map((item) => {
            const cat = catalog.find((c) => c.id === item.catalogId);
            if (item.catalogId === oldOutId || (cat && !cat.inStock)) {
              const newQty = parsed.substitution?.qtyOverride ?? item.qty;
              return {
                ...item,
                catalogId: subItem.id,
                name: subItem.canonicalName,
                qty: newQty,
                unit: subItem.unit,
                unitPrice: subItem.pricePerUnit,
                totalPrice: Number((newQty * subItem.pricePerUnit).toFixed(2)),
                substitutedFrom: item.name,
                isUnclear: false,
                confidence: parsed.confidence,
              };
            }
            return item;
          });

          const newTotal = Math.round(updatedItems.reduce((s, i) => s + i.totalPrice, 0));
          setOrders((prev) =>
            prev.map((o) =>
              o.id === orderToUpdate.id
                ? {
                    ...o,
                    items: updatedItems,
                    sourceTranscripts: [...o.sourceTranscripts, rawText],
                  }
                : o
            )
          );
          setPendingSubstitutionOrderId(null);
          setSelectedOrderId(orderToUpdate.id);
          announceSoundbox(
            `${orderToUpdate.customerName} ke order mein ${subItem.canonicalName} update ho gaya. Naya total ${newTotal} rupay.`,
            'SUBSTITUTION_CONFIRM'
          );
        }
        return;
      }

      // 7. Mark packed
      if (parsed.intent === 'MARK_PACKED' && targetOrder) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === targetOrder.id
              ? {
                  ...o,
                  status: 'ready',
                  items: o.items.map((i) => ({ ...i, packed: true })),
                }
              : o
          )
        );
        announceSoundbox(`${targetOrder.customerName} ji ka samaan pack ho gaya hai.`, 'MARK_PACKED');
        return;
      }

      // 8. Confirm remaining cash/UPI collection
      if (parsed.intent === 'CONFIRM_REMAINING') {
        if (targetOrder) {
          const billTotal = Math.round(targetOrder.items.reduce((s, i) => s + i.totalPrice, 0));
          const credit = targetOrder.approvedUdharAmount ?? creditAddedInput;
          const cash =
            targetOrder.approvedUdharAmount != null
              ? Math.max(0, billTotal - targetOrder.approvedUdharAmount)
              : cashPaidInput;
          const upi = targetOrder.approvedUdharAmount != null ? 0 : upiPaidInput;
          settleOrder(targetOrder, cash, upi, credit);
        } else {
          announceSoundbox('Confirm karne ke liye koi active order queue mein nahi hai.', 'CONFIRM_REMAINING');
        }
        return;
      }

      // 9. Payment & Split Udhar Add/Approval
      if (parsed.intent === 'PAYMENT_SETTLE') {
        const pay = parsed.payment;

        // Repayment ("Ramesh ne 10 rupay jama kiye / wapas kiye")
        if (pay?.repaymentOnlyAmount && pay.repaymentOnlyAmount > 0) {
          const cust = findMatchingCustomer(customers, parsed.matchedCustomerIds, effectiveName);
          if (cust) {
            const paidAmt = Math.min(cust.balance, pay.repaymentOnlyAmount);
            const nextBal = Math.max(0, cust.balance - paidAmt);
            setCustomers((prev) =>
              prev.map((c) =>
                c.id === cust.id ? { ...c, balance: nextBal, lastTransactionAt: Date.now() } : c
              )
            );
            setTodayCash((t) => t + pay.repaymentOnlyAmount!);
            announceSoundbox(
              `${cust.name} ji ke ${pay.repaymentOnlyAmount} rupay jama ho gaye. Kul bacha hua udhar ${nextBal} rupay.`,
              'PAYMENT_SETTLE'
            );
            return;
          }
        }

        // Direct Khata Udhar entry when customer is named and has NO active order
        if (effectiveName && !namedOrder) {
          const creditDelta = pay?.creditAmount ?? 0;
          if (creditDelta > 0) {
            const existingCust = findMatchingCustomer(
              customers,
              parsed.matchedCustomerIds,
              effectiveName
            );
            let custName = existingCust?.name ?? effectiveName;
            let newBal = (existingCust?.balance ?? 0) + creditDelta;
            let custPhone = existingCust?.fullPhone ?? '';

            if (!existingCust) {
              const created: CustomerRecord = {
                id: `cust_${Date.now()}`,
                name: effectiveName,
                phoneSuffix: '',
                fullPhone: '',
                balance: creditDelta,
                aliases: [effectiveName.toLowerCase()],
                lastTransactionAt: Date.now(),
              };
              custName = created.name;
              newBal = created.balance;
              setCustomers((prev) => [...prev, created]);
            } else {
              const cid = existingCust.id;
              setCustomers((prev) =>
                prev.map((c) =>
                  c.id === cid ? { ...c, balance: newBal, lastTransactionAt: Date.now() } : c
                )
              );
            }

            setLatestReceipt({
              id: `wa_${Date.now()}`,
              customerName: custName,
              phone: custPhone || 'Udhar Khata Entry',
              itemsSummary: `Direct Udhar Approved: ₹${creditDelta}`,
              totalBill: creditDelta,
              cashPaid: 0,
              upiPaid: 0,
              creditAdded: creditDelta,
              newBalance: newBal,
              timestamp: Date.now(),
            });

            announceSoundbox(
              `${custName} ji ke khate mein ${creditDelta} rupay udhar darj ho gaya. Kul bacha hua udhar ${newBal} rupay.`,
              'PAYMENT_SETTLE'
            );
            return;
          }
        }

        if (!targetOrder) {
          announceSoundbox('Checkout ke liye koi active order select nahi hai.', 'PAYMENT_SETTLE');
          return;
        }

        setSelectedOrderId(targetOrder.id);
        const billTotal = Math.round(targetOrder.items.reduce((s, i) => s + i.totalPrice, 0));

        if (pay?.isFullCash) {
          settleOrder(targetOrder, billTotal, 0, 0);
          return;
        }
        if (pay?.isFullUpi) {
          settleOrder(targetOrder, 0, billTotal, 0);
          return;
        }
        if (pay?.isFullCredit) {
          settleOrder(targetOrder, 0, 0, billTotal);
          return;
        }

        const hasCash = pay?.cashAmount !== null && pay?.cashAmount !== undefined;
        const hasUpi = pay?.upiAmount !== null && pay?.upiAmount !== undefined;
        const hasCredit = pay?.creditAmount !== null && pay?.creditAmount !== undefined;

        // Partial Udhar Only ("Suresh ke naam par ₹10 udhar") -> Approve Udhar & announce Remaining Cash!
        if (hasCredit && !hasCash && !hasUpi) {
          const approvedUdhar = Math.min(billTotal, pay!.creditAmount!);
          const remainingCash = Math.max(0, billTotal - approvedUdhar);

          if (remainingCash === 0) {
            settleOrder(targetOrder, 0, 0, approvedUdhar);
            return;
          }

          setOrders((prev) =>
            prev.map((o) =>
              o.id === targetOrder.id
                ? {
                    ...o,
                    approvedUdharAmount: approvedUdhar,
                    sourceTranscripts: [...o.sourceTranscripts, rawText],
                  }
                : o
            )
          );
          setCreditAddedInput(approvedUdhar);
          setCashPaidInput(remainingCash);
          setUpiPaidInput(0);

          announceSoundbox(
            `${targetOrder.customerName} ji ka ${approvedUdhar} rupay udhar approve ho gaya. Baaki ${remainingCash} rupay cash ya UPI lena hai. Confirm karne ke liye 'Cash mila' bole.`,
            'PAYMENT_SETTLE'
          );
          return;
        }

        const cash = pay?.cashAmount ?? 0;
        const upi = pay?.upiAmount ?? 0;
        const credit = hasCredit ? pay!.creditAmount! : Math.max(0, billTotal - cash - upi);

        setCashPaidInput(cash);
        setUpiPaidInput(upi);
        setCreditAddedInput(credit);
        settleOrder(targetOrder, cash, upi, credit);
        return;
      }

      // 10. New Order / Add Items
      if (parsed.intent === 'NEW_ORDER' && parsed.items.length > 0) {
        const isAmbiguousName = parsed.matchedCustomerIds.length > 1;
        const matchedCust = findMatchingCustomer(
          customers,
          parsed.matchedCustomerIds,
          effectiveName
        );

        let linkedCustomerId = matchedCust?.id ?? null;
        let orderName = matchedCust?.name ?? effectiveName ?? `Walk-in #${nextToken}`;

        // Ensure newly named customers appear cleanly in Udhar Khata too
        if (!matchedCust && effectiveName && !isAmbiguousName) {
          const created = ensureCustomerRecord(effectiveName);
          linkedCustomerId = created.id;
          orderName = created.name;
        }

        setActiveCustomerContext(null);

        const newOrderItems: OrderItem[] = parsed.items.map((m, idx) => ({
          id: `item_${Date.now()}_${idx}`,
          catalogId: m.catalogItem.id,
          name: m.catalogItem.canonicalName,
          qty: m.qty,
          unit: m.spokenUnit ?? m.catalogItem.unit,
          unitPrice: m.catalogItem.pricePerUnit,
          totalPrice: Number((m.qty * m.catalogItem.pricePerUnit).toFixed(2)),
          packed: false,
          confidence: m.confidence,
          isUnclear: m.isUnclear,
        }));

        const createdOrder: OrderCard = {
          id: `ord_${Date.now()}`,
          tokenNumber: nextToken,
          customerId: linkedCustomerId,
          customerName: orderName,
          customerPhoneSuffix: matchedCust?.phoneSuffix || undefined,
          disambiguationRequired: isAmbiguousName,
          candidateCustomerIds: isAmbiguousName ? parsed.matchedCustomerIds : undefined,
          items: newOrderItems,
          status: 'queued',
          createdAt: Date.now(),
          cashPaid: 0,
          upiPaid: 0,
          creditAdded: 0,
          approvedUdharAmount: null,
          sourceTranscripts: [rawText],
        };

        setOrders((prev) => [createdOrder, ...prev]);
        setNextToken((n) => n + 1);
        setSelectedOrderId(createdOrder.id);

        const outOfStockHit = parsed.items.find((m) => !m.catalogItem.inStock);
        if (parsed.needsClarification && parsed.clarificationPrompt) {
          announceSoundbox(parsed.clarificationPrompt, 'NEW_ORDER');
        } else if (isAmbiguousName) {
          announceSoundbox(
            `Is naam ke 2 customer mile. Kripya screen par sahi customer select karein.`,
            'NEW_ORDER'
          );
        } else if (outOfStockHit) {
          const sub = outOfStockHit.catalogItem.suggestedSubstituteId
            ? catalog.find((c) => c.id === outOfStockHit.catalogItem.suggestedSubstituteId)
            : null;
          setPendingSubstitutionOrderId(createdOrder.id);
          announceSoundbox(
            `${orderName} ka order queue mein add hua. Dhyan dein: ${outOfStockHit.catalogItem.canonicalName} khatam hai${
              sub ? `, kya ${sub.canonicalName} chalega?` : '.'
            }`,
            'NEW_ORDER'
          );
        } else {
          const total = Math.round(newOrderItems.reduce((s, i) => s + i.totalPrice, 0));
          announceSoundbox(
            `${orderName} ka order #${nextToken} screen par add ho gaya. Total ${total} rupay.`,
            'NEW_ORDER'
          );
        }
        return;
      }

      // 11. Fallback unclear voice
      announceSoundbox(
        parsed.clarificationPrompt ?? 'Awaaz samajh nahi aayi. Kripya item aur naam dobara bole.',
        'UNKNOWN'
      );
    },
    [
      activeCustomerContext,
      announceSoundbox,
      cashPaidInput,
      catalog,
      creditAddedInput,
      customers,
      ensureCustomerRecord,
      nextToken,
      orders,
      pendingSubstitutionOrderId,
      selectedOrder,
      settleOrder,
      todayCash,
      todayUpi,
      upiPaidInput,
    ]
  );

  const handleToggleItemPacked = (orderId: string, itemId: string) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const items = o.items.map((i) => (i.id === itemId ? { ...i, packed: !i.packed } : i));
        const allPacked = items.length > 0 && items.every((i) => i.packed);
        const anyPacked = items.some((i) => i.packed);
        return {
          ...o,
          items,
          status: allPacked ? 'ready' : anyPacked ? 'packing' : 'queued',
        };
      })
    );
  };

  const handleAdjustItemQty = (orderId: string, itemId: string, delta: number) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const items = o.items.map((i) => {
          if (i.id !== itemId) return i;
          const step = i.unit === 'packet' || i.unit === 'pack' ? (delta > 0 ? 1 : -1) : delta;
          const nextQty = Math.max(0.25, Number((i.qty + step).toFixed(2)));
          return {
            ...i,
            qty: nextQty,
            totalPrice: Number((nextQty * i.unitPrice).toFixed(2)),
            isUnclear: false,
            confidence: 1,
          };
        });
        return { ...o, items };
      })
    );
  };

  const handleRemoveItem = (orderId: string, itemId: string) => {
    setOrders((prev) =>
      prev
        .map((o) =>
          o.id === orderId ? { ...o, items: o.items.filter((i) => i.id !== itemId) } : o
        )
        .filter((o) => o.items.length > 0)
    );
  };

  const handleResolveCustomer = (orderId: string, customerId: string) => {
    const cust = customers.find((c) => c.id === customerId);
    if (!cust) return;
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              customerId: cust.id,
              customerName: cust.name,
              customerPhoneSuffix: cust.phoneSuffix || undefined,
              disambiguationRequired: false,
              candidateCustomerIds: undefined,
            }
          : o
      )
    );
    announceSoundbox(`${cust.name} select ho gaye.`, 'NEW_ORDER');
  };

  const handleQuickSwapItem = (orderId: string, itemId: string, substituteId: string) => {
    const sub = catalog.find((c) => c.id === substituteId);
    if (!sub) return;
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const items = o.items.map((i) =>
          i.id === itemId
            ? {
                ...i,
                catalogId: sub.id,
                name: sub.canonicalName,
                unit: sub.unit,
                unitPrice: sub.pricePerUnit,
                totalPrice: Number((i.qty * sub.pricePerUnit).toFixed(2)),
                substitutedFrom: i.name,
              }
            : i
        );
        return { ...o, items };
      })
    );
    setPendingSubstitutionOrderId(null);
    announceSoundbox(`${sub.canonicalName} order mein replace kar diya gaya.`, 'SUBSTITUTION_CONFIRM');
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setCatalog(INITIAL_CATALOG);
    setCustomers([]);
    setOrders([]);
    setTodayCash(0);
    setTodayUpi(0);
    setNextToken(101);
    setSelectedOrderId(null);
    setActiveCustomerContext(null);
    setPendingSubstitutionOrderId(null);
    setTranscripts([]);
    setLatestReceipt(null);
    setSoundboxMessage('HisaabFlow cleared. Speak with Wispr Flow to start.');
  };

  const totalPendingCredit = useMemo(
    () => customers.reduce((sum, c) => sum + c.balance, 0),
    [customers]
  );

  const selectedCustomerRecord = useMemo(() => {
    if (!selectedOrder) return null;
    if (selectedOrder.customerId) {
      return customers.find((c) => c.id === selectedOrder.customerId) ?? null;
    }
    return findMatchingCustomer(customers, [], selectedOrder.customerName);
  }, [customers, selectedOrder]);

  return (
    <div className="min-h-screen bg-stone-100/80 text-stone-900">
      <TopBar
        todayCash={todayCash}
        todayUpi={todayUpi}
        totalPendingCredit={totalPendingCredit}
        soundboxMuted={soundboxMuted}
        onToggleSoundboxMute={() => setSoundboxMuted((m) => !m)}
        onOpenLedger={() => setModalTab('ledger')}
        onOpenInventory={() => setModalTab('stock')}
        onResetDemo={handleResetDemo}
      />

      <main className="mx-auto grid max-w-[1600px] grid-cols-1 gap-4 p-4 sm:p-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <VoicePanel
            activeSpeaker={activeSpeaker}
            onChangeSpeaker={setActiveSpeaker}
            activeCustomerContext={activeCustomerContext}
            onClearActiveCustomer={() => setActiveCustomerContext(null)}
            onSubmitTextUtterance={(text, speaker, conf, src) =>
              handleUtterance(text, speaker, conf, src)
            }
            transcripts={transcripts}
          />
        </div>

        <div className="lg:col-span-4">
          <OrderQueuePanel
            orders={orders}
            selectedOrderId={selectedOrder?.id ?? null}
            customers={customers}
            catalog={catalog}
            pendingSubstitutionOrderId={pendingSubstitutionOrderId}
            onSelectOrder={setSelectedOrderId}
            onToggleItemPacked={handleToggleItemPacked}
            onAdjustItemQty={handleAdjustItemQty}
            onRemoveItem={handleRemoveItem}
            onResolveCustomer={handleResolveCustomer}
            onQuickSwapItem={handleQuickSwapItem}
          />
        </div>

        <div className="lg:col-span-4">
          <CheckoutSoundboxPanel
            selectedOrder={selectedOrder}
            customerRecord={selectedCustomerRecord}
            cashPaidInput={cashPaidInput}
            upiPaidInput={upiPaidInput}
            creditAddedInput={creditAddedInput}
            onChangeSplit={(cash, upi, credit) => {
              setCashPaidInput(cash);
              setUpiPaidInput(upi);
              setCreditAddedInput(credit);
            }}
            onSettleOrder={() => {
              if (selectedOrder) {
                settleOrder(selectedOrder, cashPaidInput, upiPaidInput, creditAddedInput);
              }
            }}
            soundboxMessage={soundboxMessage}
            isSoundboxSpeaking={isSoundboxSpeaking}
            onReplaySoundbox={() =>
              speakSoundbox(soundboxMessage, {
                muted: false,
                onStart: () => setIsSoundboxSpeaking(true),
                onEnd: () => setIsSoundboxSpeaking(false),
              })
            }
            latestReceipt={latestReceipt}
          />
        </div>
      </main>

      <LedgerAndStockModal
        activeTab={modalTab}
        customers={customers}
        catalog={catalog}
        onClose={() => setModalTab(null)}
        onSwitchTab={setModalTab}
        onSettleCustomerDebt={(cid) => {
          const cust = customers.find((c) => c.id === cid);
          if (!cust) return;
          setTodayCash((t) => t + cust.balance);
          setCustomers((prev) =>
            prev.map((c) => (c.id === cid ? { ...c, balance: 0, lastTransactionAt: Date.now() } : c))
          );
          announceSoundbox(
            `${cust.name} ji ka purana ${cust.balance} rupay udhar jama ho gaya.`,
            'UDHAR_CLEAR'
          );
        }}
        onToggleStock={(itemId) => {
          setCatalog((prev) =>
            prev.map((item) => (item.id === itemId ? { ...item, inStock: !item.inStock } : item))
          );
        }}
      />
    </div>
  );
}

export default App;
