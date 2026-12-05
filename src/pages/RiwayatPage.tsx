import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Banknote,
  Printer,
  Search,
  ShoppingCart,
  X,
} from 'lucide-react';
import { EmptyStateCard } from '../components/EmptyStateCard';
import { StatusBadge } from '../components/StatusBadge';
import { Transaction } from '../types';
import {
  formatDateTime,
  formatRp,
  isWithinDateRange,
  toDateInputValue,
} from '../utils/format';

interface RiwayatPageProps {
  transactions: Transaction[];
  onViewReceipt: (tx: Transaction) => void;
}

type PresetPeriod = 'semua' | 'hari_ini' | '7_hari' | '30_hari' | 'kustom';

export const RiwayatPage: React.FC<RiwayatPageProps> = ({
  transactions,
  onViewReceipt,
}) => {
  const todayStr = toDateInputValue(new Date());
  const [search, setSearch] = useState('');
  const [preset, setPreset] = useState<PresetPeriod>('semua');
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  const selectPreset = (next: PresetPeriod) => {
    setPreset(next);
    const now = new Date();
    const end = toDateInputValue(now);

    if (next === 'hari_ini') {
      setStartDate(end);
      setEndDate(end);
    } else if (next === '7_hari') {
      const d = new Date(now);
      d.setDate(d.getDate() - 6);
      setStartDate(toDateInputValue(d));
      setEndDate(end);
    } else if (next === '30_hari') {
      const d = new Date(now);
      d.setDate(d.getDate() - 29);
      setStartDate(toDateInputValue(d));
      setEndDate(end);
    }
  };

  // FR-05.5
  const isInvalidRange =
    preset !== 'semua' && Boolean(startDate && endDate && endDate < startDate);

  // FR-05.2: Hanya membaca Transaksi Final di D2
  const filteredTransactions = useMemo(() => {
    if (isInvalidRange) return [];
    const q = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (preset !== 'semua' && !isWithinDateRange(tx.createdAt, startDate, endDate)) {
        return false;
      }
      if (!q) return true;
      return (
        tx.code.toLowerCase().includes(q) ||
        tx.items.some((item) => item.name.toLowerCase().includes(q))
      );
    });
  }, [transactions, preset, startDate, endDate, isInvalidRange, search]);

  const summary = useMemo(() => {
    const totalUangMasuk = filteredTransactions.reduce((sum, tx) => sum + tx.total, 0);
    const totalCashReceived = filteredTransactions.reduce((sum, tx) => sum + tx.amountPaid, 0);
    const totalChange = filteredTransactions.reduce((sum, tx) => sum + tx.change, 0);
    return {
      count: filteredTransactions.length,
      totalUangMasuk,
      totalCashReceived,
      totalChange,
    };
  }, [filteredTransactions]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-arang tracking-tight">
          Riwayat Transaksi &amp; Uang Masuk
        </h1>
        <p className="text-xs sm:text-sm text-abu">
          Ketuk transaksi untuk melihat rincian lengkap dan mencetak struk.
        </p>
      </div>

      {/* Search Bar (matching bottom-left screen in reference) */}
      <div className="relative">
        <Search
          className="w-5 h-5 text-abu-halus absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
          strokeWidth={2}
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nomor transaksi atau nama produk..."
          aria-label="Cari transaksi"
          className="w-full min-h-[48px] pl-12 pr-4 rounded-2xl bg-kartu border border-kertas-border text-sm sm:text-base text-arang placeholder:text-abu-halus focus:outline-none focus:border-cabai focus:ring-2 focus:ring-cabai/15 shadow-xs"
        />
      </div>

      {/* Period Filter Pills */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'semua', label: 'Semua' },
              { id: 'hari_ini', label: 'Hari Ini' },
              { id: '7_hari', label: '7 Hari' },
              { id: '30_hari', label: '30 Hari' },
              { id: 'kustom', label: 'Pilih Tanggal' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectPreset(item.id)}
              className={`min-h-[36px] px-4 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                preset === item.id
                  ? 'bg-cabai text-white shadow-xs'
                  : 'bg-kartu border border-kertas-border text-abu hover:text-arang'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {preset !== 'semua' && (
          <div className="bg-kartu border border-kertas-border rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 shadow-xs">
            <div>
              <label
                htmlFor="riwayat-start-date"
                className="block text-xs font-bold text-abu mb-1"
              >
                Tanggal Awal
              </label>
              <input
                id="riwayat-start-date"
                type="date"
                value={startDate}
                onChange={(e) => {
                  setPreset('kustom');
                  setStartDate(e.target.value);
                }}
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-kertas border border-kertas-border text-sm font-semibold text-arang focus:outline-none focus:border-cabai"
              />
            </div>
            <div>
              <label
                htmlFor="riwayat-end-date"
                className="block text-xs font-bold text-abu mb-1"
              >
                Tanggal Akhir
              </label>
              <input
                id="riwayat-end-date"
                type="date"
                value={endDate}
                onChange={(e) => {
                  setPreset('kustom');
                  setEndDate(e.target.value);
                }}
                className={`w-full min-h-[42px] px-3.5 rounded-xl bg-kertas border text-sm font-semibold text-arang focus:outline-none ${
                  isInvalidRange
                    ? 'border-cabai'
                    : 'border-kertas-border focus:border-cabai'
                }`}
              />
            </div>
          </div>
        )}

        {isInvalidRange && (
          <div
            role="alert"
            className="rounded-xl bg-cabai-soft text-cabai px-4 py-3 text-sm font-semibold flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              Periode tidak valid: tanggal akhir tidak boleh sebelum tanggal awal.
            </span>
          </div>
        )}
      </section>

      {/* Highlight Total Uang Masuk */}
      <div className="bg-daun-soft border border-daun/20 rounded-2xl p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-daun">
            <Banknote className="w-4 h-4" strokeWidth={2} />
            Total Uang Masuk
          </span>
          <p className="text-2xl sm:text-3xl font-extrabold text-daun tabular-nums">
            {formatRp(summary.totalUangMasuk)}
          </p>
        </div>
        <div className="text-xs text-daun font-semibold space-y-0.5 sm:text-right">
          <p>{summary.count} transaksi final (tunai)</p>
          <p className="tabular-nums">
            Diterima {formatRp(summary.totalCashReceived)} · Kembalian{' '}
            {formatRp(summary.totalChange)}
          </p>
        </div>
      </div>

      {/* Transaction List matching bottom-left screen */}
      {!isInvalidRange && filteredTransactions.length === 0 ? (
        <EmptyStateCard
          variant="data"
          title="Tidak ada data"
          description="Data transaksi yang Anda cari belum tersedia."
          actionLabel="Kembali"
          onAction={() => {
            setSearch('');
            selectPreset('semua');
          }}
        />
      ) : (
        !isInvalidRange && (
          <div className="space-y-2.5">
            {filteredTransactions.map((tx) => (
              <button
                key={tx.id}
                type="button"
                onClick={() => setSelectedTx(tx)}
                className="w-full bg-kartu border border-kertas-border hover:border-cabai/45 rounded-2xl p-4 sm:px-5 text-left flex items-center justify-between gap-3 shadow-xs transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-10 h-10 rounded-full bg-cabai-soft text-cabai inline-flex items-center justify-center shrink-0">
                    <ShoppingCart className="w-4 h-4" strokeWidth={2.25} />
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm sm:text-base font-extrabold text-arang tabular-nums">
                        #{tx.code}
                      </span>
                      <StatusBadge status="berhasil" />
                    </div>
                    <p className="text-xs text-abu truncate">
                      {formatDateTime(tx.createdAt)} ·{' '}
                      {tx.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-base sm:text-lg font-extrabold text-arang tabular-nums block">
                    {formatRp(tx.total)}
                  </span>
                  <span className="text-[11px] font-semibold text-daun tabular-nums">
                    Kembali {formatRp(tx.change)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )
      )}

      {/* Modal Rincian Transaksi (FR-05.3) */}
      {selectedTx && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-arang/50 backdrop-blur-[1px]"
          role="presentation"
          onClick={() => setSelectedTx(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-tx-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-kartu border border-kertas-border rounded-2xl p-6 shadow-xl space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 id="detail-tx-title" className="text-xl font-extrabold text-arang">
                    Rincian #{selectedTx.code}
                  </h2>
                  <StatusBadge status="berhasil" />
                </div>
                <p className="text-xs text-abu mt-1">
                  {formatDateTime(selectedTx.createdAt)} · Pembayaran Tunai
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                aria-label="Tutup rincian"
                className="p-1.5 rounded-lg text-abu hover:bg-kertas-hangat cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-xl bg-kertas border border-kertas-border p-4 space-y-3">
              {selectedTx.items.map((item) => (
                <div
                  key={`${item.productId}-${item.name}`}
                  className="flex items-baseline justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-arang block truncate">{item.name}</span>
                    <span className="text-xs text-abu tabular-nums">
                      {item.qty} × {formatRp(item.unitPrice)}
                    </span>
                  </div>
                  <span className="font-bold text-arang tabular-nums shrink-0">
                    {formatRp(item.subtotal)}
                  </span>
                </div>
              ))}

              <div className="border-t border-dashed border-kertas-border pt-3 space-y-1.5">
                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-arang">Total</span>
                  <span className="text-2xl font-extrabold text-arang tabular-nums">
                    {formatRp(selectedTx.total)}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-abu">
                  <span>Uang diterima</span>
                  <span className="font-bold text-arang tabular-nums">
                    {formatRp(selectedTx.amountPaid)}
                  </span>
                </div>
                <div className="mt-2 rounded-xl bg-daun-soft text-daun px-3.5 py-2.5 flex justify-between items-baseline">
                  <span className="text-sm font-bold">Kembalian</span>
                  <span className="text-lg font-extrabold tabular-nums">
                    {formatRp(selectedTx.change)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="min-h-[44px] px-4 rounded-xl bg-kertas-hangat text-arang font-bold text-sm cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  const tx = selectedTx;
                  setSelectedTx(null);
                  onViewReceipt(tx);
                }}
                className="min-h-[44px] px-4 rounded-xl bg-cabai hover:bg-cabai-dark text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" strokeWidth={2} />
                Buka Struk Cetak
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
