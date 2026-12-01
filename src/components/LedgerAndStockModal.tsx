import React from 'react';
import { BookOpen, Check, Package, X } from 'lucide-react';
import { CatalogItem, CustomerRecord } from '../types';

interface LedgerAndStockModalProps {
  activeTab: 'ledger' | 'stock' | null;
  customers: CustomerRecord[];
  catalog: CatalogItem[];
  onClose: () => void;
  onSwitchTab: (tab: 'ledger' | 'stock') => void;
  onSettleCustomerDebt: (customerId: string) => void;
  onToggleStock: (itemId: string) => void;
}

export const LedgerAndStockModal: React.FC<LedgerAndStockModalProps> = ({
  activeTab,
  customers,
  catalog,
  onClose,
  onSwitchTab,
  onSettleCustomerDebt,
  onToggleStock,
}) => {
  if (!activeTab) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSwitchTab('ledger')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                activeTab === 'ledger'
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Customer Udhar Khata ({customers.length})
            </button>
            <button
              type="button"
              onClick={() => onSwitchTab('stock')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                activeTab === 'stock'
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              Store Catalog &amp; Stock ({catalog.length})
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5">
          {activeTab === 'ledger' ? (
            customers.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-stone-200 bg-stone-50 px-6 py-12 text-center">
                <BookOpen className="mx-auto h-7 w-7 text-stone-400" />
                <h3 className="mt-2 text-sm font-bold text-stone-800">Udhar Khata is Empty</h3>
                <p className="mt-1 text-xs text-stone-500">
                  Speak a customer name, order, or udhar command in the Wispr Flow box — customers
                  are added here dynamically with zero pre-fed dummy data.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {customers.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-4 py-3"
                  >
                    <div>
                      <div className="text-sm font-extrabold text-stone-900">{c.name}</div>
                      <div className="font-mono text-xs text-stone-500">
                        {c.fullPhone || 'No phone number added'}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-[10px] font-bold uppercase text-stone-400">
                          Pending Udhar
                        </div>
                        <div
                          className={`font-mono text-base font-extrabold ${
                            c.balance > 0 ? 'text-orange-600' : 'text-emerald-700'
                          }`}
                        >
                          ₹{c.balance}
                        </div>
                      </div>
                      {c.balance > 0 && (
                        <button
                          type="button"
                          onClick={() => onSettleCustomerDebt(c.id)}
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Clear All
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {catalog.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-xs font-extrabold text-stone-900">
                      {item.canonicalName}{' '}
                      <span className="font-normal text-stone-500">({item.displayHi})</span>
                    </div>
                    <div className="font-mono text-[11px] font-semibold text-stone-600">
                      ₹{item.pricePerUnit} / {item.unit}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleStock(item.id)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                      item.inStock
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                    }`}
                  >
                    {item.inStock ? 'In Stock' : 'Out of Stock'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
