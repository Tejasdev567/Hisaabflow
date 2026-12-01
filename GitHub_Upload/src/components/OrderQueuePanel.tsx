import React from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  Clock,
  IndianRupee,
  Minus,
  Plus,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { CatalogItem, CustomerRecord, OrderCard } from '../types';

interface OrderQueuePanelProps {
  orders: OrderCard[];
  selectedOrderId: string | null;
  customers: CustomerRecord[];
  catalog: CatalogItem[];
  pendingSubstitutionOrderId: string | null;
  onSelectOrder: (orderId: string) => void;
  onToggleItemPacked: (orderId: string, itemId: string) => void;
  onAdjustItemQty: (orderId: string, itemId: string, delta: number) => void;
  onRemoveItem: (orderId: string, itemId: string) => void;
  onResolveCustomer: (orderId: string, customerId: string) => void;
  onQuickSwapItem: (orderId: string, itemId: string, substituteId: string) => void;
}

export const OrderQueuePanel: React.FC<OrderQueuePanelProps> = ({
  orders,
  selectedOrderId,
  customers,
  catalog,
  pendingSubstitutionOrderId,
  onSelectOrder,
  onToggleItemPacked,
  onAdjustItemQty,
  onRemoveItem,
  onResolveCustomer,
  onQuickSwapItem,
}) => {
  const activeOrders = orders.filter((o) => o.status !== 'settled');
  const settledOrders = orders.filter((o) => o.status === 'settled');

  const formatQty = (qty: number, unit: string) => {
    const clean = Number.isInteger(qty) ? qty.toString() : qty.toFixed(2).replace(/\.?0+$/, '');
    return `${clean} ${unit}`;
  };

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-stone-800">
            2 · Live Counter Order Stack
          </h2>
          <p className="text-xs text-stone-500">
            Hands-free queue · Tap card for checkout or micro-edits
          </p>
        </div>
        <span className="rounded-full bg-stone-900 px-2.5 py-1 text-xs font-bold text-white">
          {activeOrders.length} Active
        </span>
      </div>

      {activeOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-200 bg-stone-50/70 px-6 py-14 text-center">
          <div className="rounded-full bg-amber-100 p-3 text-amber-700">
            <Clock className="h-6 w-6" />
          </div>
          <h3 className="mt-3 text-sm font-bold text-stone-800">Counter Queue is Clear</h3>
          <p className="mt-1 max-w-xs text-xs text-stone-500">
            Speak a customer order or click <strong>Step 1 · Order</strong> on the left to see
            voice-to-screen stacking in action.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3 max-h-[680px] overflow-y-auto pr-1">
          {activeOrders.map((order) => {
            const isSelected = order.id === selectedOrderId;
            const total = Math.round(order.items.reduce((sum, i) => sum + i.totalPrice, 0));
            const packedCount = order.items.filter((i) => i.packed).length;
            const hasUnclear = order.items.some((i) => i.isUnclear);

            return (
              <div
                key={order.id}
                onClick={() => onSelectOrder(order.id)}
                className={`cursor-pointer rounded-2xl border-2 p-3.5 transition ${
                  isSelected
                    ? 'border-amber-500 bg-amber-50/30 shadow-md shadow-amber-500/10'
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                {/* Card Top Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-stone-900 font-mono text-xs font-bold text-white">
                      #{order.tokenNumber}
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-base font-extrabold text-stone-900">
                          {order.customerName}
                        </h3>
                        {order.customerPhoneSuffix && (
                          <span className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-stone-500">
                            ..{order.customerPhoneSuffix}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] font-medium text-stone-500">
                        <span>
                          {packedCount}/{order.items.length} packed
                        </span>
                        <span>·</span>
                        <span
                          className={`font-bold ${
                            order.status === 'ready'
                              ? 'text-emerald-700'
                              : order.status === 'packing'
                              ? 'text-amber-700'
                              : 'text-stone-600'
                          }`}
                        >
                          {order.status === 'ready'
                            ? 'Ready for Checkout'
                            : order.status === 'packing'
                            ? 'Packing'
                            : 'Queued'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="flex items-center justify-end font-mono text-lg font-extrabold text-stone-900">
                      <IndianRupee className="h-4 w-4" />
                      {total}
                    </div>
                    {hasUnclear && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                        <AlertTriangle className="h-3 w-3" />
                        Clarify Qty
                      </span>
                    )}
                  </div>
                </div>

                {/* Disambiguation Alert Banner */}
                {order.disambiguationRequired && order.candidateCustomerIds && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-2.5"
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                      <UserCheck className="h-4 w-4 text-amber-700" />
                      Multiple customers named "{order.customerName}" — tap to select:
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {order.candidateCustomerIds.map((cid) => {
                        const cust = customers.find((c) => c.id === cid);
                        if (!cust) return null;
                        return (
                          <button
                            key={cid}
                            type="button"
                            onClick={() => onResolveCustomer(order.id, cid)}
                            className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-xs font-bold text-stone-800 shadow-sm transition hover:bg-amber-500 hover:text-white"
                          >
                            {cust.name} · ..{cust.phoneSuffix} (Udhar ₹{cust.balance})
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Itemized Checklist */}
                <div className="mt-3 space-y-1.5" onClick={(e) => e.stopPropagation()}>
                  {order.items.map((item) => {
                    const catItem = catalog.find((c) => c.id === item.catalogId);
                    const isOutOfStock = catItem && !catItem.inStock;
                    const substitute = catItem?.suggestedSubstituteId
                      ? catalog.find((c) => c.id === catItem.suggestedSubstituteId)
                      : undefined;
                    const isPendingSub =
                      pendingSubstitutionOrderId === order.id && isOutOfStock;

                    return (
                      <div
                        key={item.id}
                        className={`flex flex-col gap-1.5 rounded-xl border px-2.5 py-2 transition ${
                          item.isUnclear
                            ? 'border-amber-400 bg-amber-50'
                            : isOutOfStock
                            ? 'border-rose-300 bg-rose-50/70'
                            : item.packed
                            ? 'border-emerald-200 bg-emerald-50/50'
                            : 'border-stone-200 bg-stone-50/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <label className="flex cursor-pointer items-center gap-2">
                            <input
                              type="checkbox"
                              checked={item.packed}
                              onChange={() => onToggleItemPacked(order.id, item.id)}
                              className="h-4 w-4 rounded border-stone-300 text-emerald-600 focus:ring-emerald-500"
                            />
                            <div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`text-xs font-bold ${
                                    item.packed
                                      ? 'text-stone-400 line-through'
                                      : 'text-stone-900'
                                  }`}
                                >
                                  {formatQty(item.qty, item.unit)} · {item.name}
                                </span>
                                {item.substitutedFrom && (
                                  <span className="inline-flex items-center gap-0.5 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                                    <ArrowRightLeft className="h-2.5 w-2.5" />
                                    Swapped from {item.substitutedFrom}
                                  </span>
                                )}
                                {item.isUnclear && (
                                  <span className="rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                                    ? Qty Unclear ({Math.round(item.confidence * 100)}%)
                                  </span>
                                )}
                              </div>
                            </div>
                          </label>

                          {/* 1-Tap Micro-Correction Controls */}
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onAdjustItemQty(order.id, item.id, -0.5)}
                              className="flex h-6 w-6 items-center justify-center rounded-md border border-stone-200 bg-white text-stone-600 hover:bg-stone-100"
                              title="Decrease quantity"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onAdjustItemQty(order.id, item.id, 0.5)}
                              className="flex h-6 w-6 items-center justify-center rounded-md border border-stone-200 bg-white text-stone-600 hover:bg-stone-100"
                              title="Increase quantity"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                            <span className="w-12 text-right font-mono text-xs font-bold text-stone-800">
                              ₹{Math.round(item.totalPrice)}
                            </span>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(order.id, item.id)}
                              className="ml-0.5 rounded p-1 text-stone-400 hover:bg-rose-100 hover:text-rose-600"
                              title="Remove item"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Out-of-stock / Voice Substitution Hint */}
                        {isOutOfStock && substitute && (
                          <div className="flex items-center justify-between gap-2 border-t border-rose-200/80 pt-1.5 text-[11px]">
                            <span className="font-semibold text-rose-800">
                              {isPendingSub
                                ? `Merchant offered ${substitute.canonicalName} — waiting confirmation`
                                : `${catItem.canonicalName} out of stock`}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onQuickSwapItem(order.id, item.id, substitute.id)
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-rose-700"
                            >
                              <ArrowRightLeft className="h-2.5 w-2.5" />
                              Swap to {substitute.canonicalName}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Recently Settled Summary */}
      {settledOrders.length > 0 && (
        <div className="border-t border-stone-100 pt-3">
          <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-400">
            Recently Settled ({settledOrders.length})
          </div>
          <div className="flex flex-col gap-1.5 max-h-32 overflow-y-auto">
            {settledOrders.slice(0, 4).map((s) => {
              const bill = Math.round(s.items.reduce((sum, i) => sum + i.totalPrice, 0));
              return (
                <div
                  key={s.id}
                  className="flex items-center justify-between rounded-xl bg-stone-50 px-3 py-1.5 text-xs"
                >
                  <div className="flex items-center gap-1.5 font-semibold text-stone-700">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    <span>
                      #{s.tokenNumber} {s.customerName}
                    </span>
                  </div>
                  <div className="font-mono text-[11px] font-bold text-stone-600">
                    Bill ₹{bill} · Cash ₹{s.cashPaid} · Udhar ₹{s.creditAdded}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
