import React from 'react';
import { DraftItem } from '../types';
import { formatRp } from '../utils/format';

interface PaymentSummaryCardProps {
  items: DraftItem[];
  total: number;
  amountReceived?: number;
  showPaymentStatus?: boolean;
  title?: string;
}

export const PaymentSummaryCard: React.FC<PaymentSummaryCardProps> = ({
  items,
  total,
  amountReceived,
  showPaymentStatus = true,
  title = 'Ringkasan pembayaran',
}) => {
  // 0 means "belum diisi", not a failed payment. Stay neutral until cash is entered.
  const hasCashInput = typeof amountReceived === 'number' && amountReceived > 0;
  const diff = hasCashInput ? amountReceived - total : 0;
  const isSufficient = hasCashInput && amountReceived >= total && total > 0;

  return (
    <section aria-label={title} className="space-y-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-bold text-arang">{title}</h2>
        <span className="text-sm text-abu">{items.length} item</span>
      </div>

      {items.length === 0 ? (
        <p className="py-4 text-sm text-abu">Belum ada item pada daftar belanja.</p>
      ) : (
        <div className="divide-y divide-slate-100">
          {items.map((item) => (
            <div key={item.productId} className="flex items-center gap-3 py-3">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-kertas">
                {item.image ? (
                  <img src={item.image} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full items-center justify-center text-sm text-abu-halus">-</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-arang truncate">{item.name}</p>
                <p className="text-xs text-abu">
                  {item.qty} × {formatRp(item.unitPrice)}
                </p>
              </div>
              <span className="text-sm font-bold text-arang shrink-0">
                {formatRp(item.unitPrice * item.qty)}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-baseline justify-between gap-4 border-t border-dashed border-slate-300 pt-4">
        <span className="text-sm font-bold text-arang">Total</span>
        <span className="text-xl font-extrabold text-arang">{formatRp(total)}</span>
      </div>

      {hasCashInput && (
        <>
          <div className="mt-3 flex items-baseline justify-between gap-4">
            <span className="text-sm text-abu">Uang diterima</span>
            <span className="text-sm font-semibold text-arang">{formatRp(amountReceived!)}</span>
          </div>

          {showPaymentStatus && (
            <div
              className={`mt-2 flex items-baseline justify-between gap-4 border-b pb-3 ${
                isSufficient ? 'border-daun/30 text-daun' : 'border-cabai/30 text-cabai'
              }`}
            >
              <span className="text-sm font-bold">
                {isSufficient ? 'Kembalian' : 'Uang kurang'}
              </span>
              <span className="text-lg font-bold">{formatRp(Math.abs(diff))}</span>
            </div>
          )}
        </>
      )}
    </section>
  );
};
