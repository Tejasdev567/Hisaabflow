import React from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  CreditCard,
  IndianRupee,
  MessageSquare,
  Radio,
  Smartphone,
  Volume2,
  Wallet,
} from 'lucide-react';
import { CustomerRecord, OrderCard, WhatsAppReceipt } from '../types';

interface CheckoutSoundboxPanelProps {
  selectedOrder: OrderCard | null;
  customerRecord: CustomerRecord | null;
  cashPaidInput: number;
  upiPaidInput: number;
  creditAddedInput: number;
  onChangeSplit: (cash: number, upi: number, credit: number) => void;
  onSettleOrder: () => void;
  soundboxMessage: string;
  isSoundboxSpeaking: boolean;
  onReplaySoundbox: () => void;
  latestReceipt: WhatsAppReceipt | null;
}

export const CheckoutSoundboxPanel: React.FC<CheckoutSoundboxPanelProps> = ({
  selectedOrder,
  customerRecord,
  cashPaidInput,
  upiPaidInput,
  creditAddedInput,
  onChangeSplit,
  onSettleOrder,
  soundboxMessage,
  isSoundboxSpeaking,
  onReplaySoundbox,
  latestReceipt,
}) => {
  const billTotal = selectedOrder
    ? Math.round(selectedOrder.items.reduce((sum, i) => sum + i.totalPrice, 0))
    : 0;
  const previousBalance = customerRecord?.balance ?? 0;
  const projectedBalance = Math.max(0, previousBalance + creditAddedInput);
  const approvedUdhar = selectedOrder?.approvedUdharAmount ?? null;
  const remainingCashDue =
    approvedUdhar !== null ? Math.max(0, billTotal - approvedUdhar) : cashPaidInput;

  const handleQuickMode = (mode: 'cash' | 'upi' | 'udhar') => {
    if (mode === 'cash') onChangeSplit(billTotal, 0, 0);
    if (mode === 'upi') onChangeSplit(0, billTotal, 0);
    if (mode === 'udhar') onChangeSplit(0, 0, billTotal);
  };

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
      <div>
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-stone-800">
          3 · Split Billing & Soundbox Out
        </h2>
        <p className="text-xs text-stone-500">
          Auto-approves partial udhar & calculates remaining cash aloud
        </p>
      </div>

      {/* Active Checkout Station */}
      {selectedOrder ? (
        <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-3.5">
          <div className="flex items-center justify-between border-b border-stone-200 pb-2.5">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                Token #{selectedOrder.tokenNumber} Checkout
              </span>
              <h3 className="text-base font-extrabold text-stone-900">
                {selectedOrder.customerName}
              </h3>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-bold uppercase text-stone-400">Bill Total</div>
              <div className="flex items-center justify-end font-mono text-2xl font-extrabold text-stone-900">
                <IndianRupee className="h-5 w-5" />
                {billTotal}
              </div>
            </div>
          </div>

          {/* Approved Partial Udhar -> Remaining Cash Highlight Banner */}
          {approvedUdhar !== null && (
            <div className="mt-3 rounded-xl border-2 border-emerald-400 bg-emerald-50 p-3 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
                  <BadgeCheck className="h-4 w-4 text-emerald-600" />
                  Udhar Approved: ₹{approvedUdhar}
                </div>
                <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                  Auto-Split
                </span>
              </div>
              <div className="mt-1.5 flex items-baseline justify-between">
                <span className="text-xs font-semibold text-emerald-800">
                  Remaining Cash / UPI to Collect:
                </span>
                <span className="font-mono text-xl font-extrabold text-emerald-950">
                  ₹{remainingCashDue}
                </span>
              </div>
              <p className="mt-1 text-[11px] font-medium text-emerald-700">
                Say <strong>"Cash mila"</strong> / <strong>"Done"</strong> or click below to finalize.
              </p>
            </div>
          )}

          {/* 1-Tap Payment Split Presets */}
          <div className="mt-3 grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => handleQuickMode('cash')}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-stone-200 bg-white py-1.5 text-xs font-bold text-stone-700 transition hover:border-emerald-400 hover:bg-emerald-50"
            >
              <Wallet className="h-3.5 w-3.5 text-emerald-600" />
              Full Cash
            </button>
            <button
              type="button"
              onClick={() => handleQuickMode('upi')}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-stone-200 bg-white py-1.5 text-xs font-bold text-stone-700 transition hover:border-sky-400 hover:bg-sky-50"
            >
              <Smartphone className="h-3.5 w-3.5 text-sky-600" />
              Full UPI
            </button>
            <button
              type="button"
              onClick={() => handleQuickMode('udhar')}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-stone-200 bg-white py-1.5 text-xs font-bold text-stone-700 transition hover:border-orange-400 hover:bg-orange-50"
            >
              <CreditCard className="h-3.5 w-3.5 text-orange-600" />
              Full Udhar
            </button>
          </div>

          {/* Split Breakdown Inputs */}
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div>
              <label className="text-[10px] font-bold uppercase text-stone-500">Cash (₹)</label>
              <input
                type="number"
                min={0}
                value={cashPaidInput}
                onChange={(e) => {
                  const cash = Math.max(0, Number(e.target.value) || 0);
                  const rem = Math.max(0, billTotal - cash - upiPaidInput);
                  onChangeSplit(cash, upiPaidInput, rem);
                }}
                className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 font-mono text-sm font-bold text-emerald-700 outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase text-stone-500">UPI (₹)</label>
              <input
                type="number"
                min={0}
                value={upiPaidInput}
                onChange={(e) => {
                  const upi = Math.max(0, Number(e.target.value) || 0);
                  const rem = Math.max(0, billTotal - cashPaidInput - upi);
                  onChangeSplit(cashPaidInput, upi, rem);
                }}
                className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 font-mono text-sm font-bold text-sky-700 outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase text-stone-500">Udhar (₹)</label>
              <input
                type="number"
                min={0}
                value={creditAddedInput}
                onChange={(e) => {
                  const credit = Math.max(0, Number(e.target.value) || 0);
                  const remCash = Math.max(0, billTotal - credit - upiPaidInput);
                  onChangeSplit(remCash, upiPaidInput, credit);
                }}
                className="mt-1 w-full rounded-xl border border-stone-200 bg-white px-2.5 py-1.5 font-mono text-sm font-bold text-orange-600 outline-none focus:border-orange-500"
              />
            </div>
          </div>

          {/* Ledger Impact Preview */}
          <div className="mt-3 flex items-center justify-between rounded-xl bg-white px-3 py-2 text-xs">
            <span className="font-semibold text-stone-600">Customer Ledger Balance</span>
            <span className="font-mono font-bold text-stone-900">
              ₹{previousBalance} ➔{' '}
              <span className={creditAddedInput > 0 ? 'text-orange-600' : 'text-emerald-700'}>
                ₹{projectedBalance}
              </span>
            </span>
          </div>

          <button
            type="button"
            disabled={Boolean(selectedOrder.disambiguationRequired) || billTotal === 0}
            onClick={onSettleOrder}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-sm font-extrabold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:shadow-none"
          >
            <CheckCircle2 className="h-4 w-4" />
            {selectedOrder.disambiguationRequired
              ? 'Select Customer Name First'
              : approvedUdhar !== null
              ? `Collect ₹${remainingCashDue} & Settle`
              : 'Settle & Announce on Soundbox'}
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-stone-200 bg-stone-50 px-4 py-8 text-center text-xs text-stone-500">
          Select an active order card from the counter queue to preview split billing & Soundbox
          checkout.
        </div>
      )}

      {/* Physical Soundbox Device Widget */}
      <div className="rounded-2xl bg-stone-900 p-4 text-white shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                isSoundboxSpeaking ? 'bg-emerald-500 text-stone-950' : 'bg-stone-800 text-amber-400'
              }`}
            >
              <Radio className={`h-4 w-4 ${isSoundboxSpeaking ? 'animate-pulse' : ''}`} />
            </div>
            <div>
              <div className="text-xs font-extrabold tracking-wide">
                HisaabFlow Counter Soundbox
              </div>
              <div className="text-[10px] text-stone-400">
                {isSoundboxSpeaking ? 'Broadcasting Hindi/EN Audio...' : '2-Way Audio Trust Box'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onReplaySoundbox}
            className="inline-flex items-center gap-1 rounded-lg bg-stone-800 px-2.5 py-1 text-[11px] font-bold text-stone-200 transition hover:bg-stone-700"
          >
            <Volume2 className="h-3.5 w-3.5 text-amber-400" />
            Replay
          </button>
        </div>

        {/* LED Speaker Dot Grille + Spoken Output */}
        <div className="mt-3 rounded-xl border border-stone-800 bg-stone-950 p-3">
          <div className="mb-2 flex items-center gap-1.5">
            {Array.from({ length: 12 }).map((_, i) => (
              <span
                key={i}
                className={`h-1.5 flex-1 rounded-full transition-all ${
                  isSoundboxSpeaking
                    ? i % 2 === 0
                      ? 'bg-emerald-400'
                      : 'bg-amber-400'
                    : 'bg-stone-800'
                }`}
              />
            ))}
          </div>
          <p className="font-mono text-xs leading-relaxed text-emerald-300">
            "{soundboxMessage}"
          </p>
        </div>
      </div>

      {/* WhatsApp Automated Receipt Preview */}
      {latestReceipt && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
              <MessageSquare className="h-4 w-4 text-emerald-600" />
              WhatsApp Receipt Sent Automatically
            </div>
            <span className="font-mono text-[10px] font-bold text-emerald-700">
              {latestReceipt.phone}
            </span>
          </div>
          <div className="mt-2 rounded-xl bg-white p-2.5 text-[11px] text-stone-700 shadow-sm">
            <div className="font-bold text-stone-900">
              Namaste {latestReceipt.customerName} ji 🙏
            </div>
            <div className="mt-0.5 text-stone-600">{latestReceipt.itemsSummary}</div>
            <div className="mt-1.5 flex flex-wrap gap-2 border-t border-stone-100 pt-1.5 font-mono text-[10px] font-bold">
              <span>Bill: ₹{latestReceipt.totalBill}</span>
              <span className="text-emerald-700">Cash: ₹{latestReceipt.cashPaid}</span>
              {latestReceipt.upiPaid > 0 && (
                <span className="text-sky-700">UPI: ₹{latestReceipt.upiPaid}</span>
              )}
              <span className="text-orange-600">Udhar+: ₹{latestReceipt.creditAdded}</span>
              <span className="text-stone-900">Net Bal: ₹{latestReceipt.newBalance}</span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
