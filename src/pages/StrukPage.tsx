import React from 'react';
import { ArrowLeft, Printer, ShoppingCart } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { WarungLogo } from '../components/WarungLogo';
import { Transaction } from '../types';
import { formatDateTime, formatRp } from '../utils/format';

interface StrukPageProps {
  transaction: Transaction;
  onNewTransaction: () => void;
  onBackToHistory: () => void;
}

export const StrukPage: React.FC<StrukPageProps> = ({
  transaction,
  onNewTransaction,
  onBackToHistory,
}) => {
  return (
    <div className="max-w-xl mx-auto space-y-5">
      <header className="no-print flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 border-b border-slate-200 pb-4">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="text-xl font-bold text-arang">Pembayaran berhasil</h1>
          <StatusBadge status="berhasil" />
        </div>
        <p className="text-sm text-slate-600">Tersimpan ke riwayat &amp; rekap.</p>
      </header>

      <article className="print-sheet space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="border-b border-dashed border-slate-300 pb-4 text-center">
          <div className="flex justify-center">
            <WarungLogo size="lg" />
          </div>
          <p className="mt-2 text-sm text-slate-600">Bukti transaksi penjualan tunai</p>
          <p className="mt-1 text-xs text-slate-500">
            {transaction.code} · {formatDateTime(transaction.createdAt)}
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {transaction.items.map((item) => (
            <div
              key={`${item.productId}-${item.name}`}
              className="flex items-center justify-between gap-4 py-3"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-arang">
                  {item.name}
                </span>
                <span className="block text-xs text-slate-500">
                  {item.qty} × {formatRp(item.unitPrice)}
                </span>
              </span>
              <span className="shrink-0 text-sm font-semibold text-arang">
                {formatRp(item.subtotal)}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-3 border-t border-dashed border-slate-300 pt-4">
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-bold text-arang">Total belanja</span>
            <span className="text-xl font-extrabold text-arang">{formatRp(transaction.total)}</span>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-sm text-slate-600">Uang diterima · tunai</span>
            <span className="text-sm font-semibold text-arang">
              {formatRp(transaction.amountPaid)}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-sm font-semibold text-arang">Kembalian</span>
            <span className="text-sm font-semibold text-arang">
              {formatRp(transaction.change)}
            </span>
          </div>
        </div>

        <p className="border-t border-dashed border-slate-300 pt-4 text-center text-sm text-slate-600">
          Terima kasih telah berbelanja di Warung Ucok Rambe.
        </p>
      </article>

      <div className="no-print flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onBackToHistory}
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-slate-300 bg-white px-4 font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cabai"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Ke riwayat
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-cabai bg-white px-4 font-semibold text-cabai shadow-sm transition hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cabai"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          Cetak struk
        </button>
        <button
          type="button"
          onClick={onNewTransaction}
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-cabai px-4 font-bold text-white shadow-sm transition hover:bg-cabai-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cabai"
        >
          <ShoppingCart className="h-4 w-4" aria-hidden="true" />
          Kembali belanja
        </button>
      </div>
    </div>
  );
};
