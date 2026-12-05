import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Download,
  Package,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react';
import { EmptyStateCard } from '../components/EmptyStateCard';
import { SalesChart } from '../components/SalesChart';
import { Product, Transaction } from '../types';
import {
  formatRp,
  isWithinDateRange,
  toDateInputValue,
} from '../utils/format';

interface RekapPageProps {
  products: Product[];
  transactions: Transaction[];
}

type PresetPeriod = 'hari_ini' | '7_hari' | 'bulan_ini' | 'semua' | 'kustom';

export const RekapPage: React.FC<RekapPageProps> = ({ products, transactions }) => {
  const todayStr = toDateInputValue(new Date());
  const [preset, setPreset] = useState<PresetPeriod>('semua');
  const [startDate, setStartDate] = useState(todayStr);
  const [endDate, setEndDate] = useState(todayStr);

  const productById = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products]
  );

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
    } else if (next === 'bulan_ini') {
      const d = new Date(now.getFullYear(), now.getMonth(), 1);
      setStartDate(toDateInputValue(d));
      setEndDate(end);
    }
  };

  // FR-04.5: Tolak periode tidak valid
  const isInvalidRange =
    preset !== 'semua' && Boolean(startDate && endDate && endDate < startDate);

  // FR-04.2 & FR-04.3: Hanya membaca dari D2
  const filteredTransactions = useMemo(() => {
    if (isInvalidRange) return [];
    if (preset === 'semua') return transactions;
    return transactions.filter((tx) =>
      isWithinDateRange(tx.createdAt, startDate, endDate)
    );
  }, [transactions, preset, startDate, endDate, isInvalidRange]);

  const recapRows = useMemo(() => {
    const map = new Map<
      string,
      {
        productId: string;
        productCode: string;
        name: string;
        image?: string;
        qty: number;
        revenue: number;
      }
    >();

    filteredTransactions.forEach((tx) => {
      tx.items.forEach((item) => {
        const key = `${item.productId}::${item.name}`;
        const existing = map.get(key);
        if (existing) {
          existing.qty += item.qty;
          existing.revenue += item.subtotal;
        } else {
          map.set(key, {
            productId: item.productId,
            productCode: item.productCode,
            name: item.name,
            image: productById.get(item.productId)?.image,
            qty: item.qty,
            revenue: item.subtotal,
          });
        }
      });
    });

    return Array.from(map.values()).sort((a, b) => b.qty - a.qty);
  }, [filteredTransactions, productById]);

  const totalUnits = useMemo(
    () => recapRows.reduce((sum, r) => sum + r.qty, 0),
    [recapRows]
  );

  const totalRevenue = useMemo(
    () => recapRows.reduce((sum, r) => sum + r.revenue, 0),
    [recapRows]
  );

  const handleDownloadCsv = () => {
    const header = ['Kode Produk', 'Nama Produk', 'Jumlah Terjual (Unit)', 'Total Nilai (Rp)'];
    const rows = recapRows.map((r) => [
      r.productCode,
      `"${r.name}"`,
      String(r.qty),
      String(r.revenue),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `laporan-barang-keluar-${toDateInputValue(new Date())}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Header matching screen 4 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-arang tracking-tight">
            Laporan &amp; Rekap Barang Keluar
          </h1>
          <p className="text-xs sm:text-sm text-abu">
            Dihitung hanya dari Transaksi Final (D2). Transaksi batal dan gagal bayar tidak masuk.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="min-h-[40px] px-3.5 rounded-full bg-kartu border border-kertas-border text-xs font-bold text-arang inline-flex items-center gap-2 shadow-xs">
            <Calendar className="w-3.5 h-3.5 text-cabai" />
            <span>{preset === 'semua' ? 'Semua Periode' : `${startDate} s.d. ${endDate}`}</span>
          </span>

          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={recapRows.length === 0 || isInvalidRange}
            className="min-h-[40px] px-4 rounded-full bg-cabai hover:bg-cabai-dark text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-xs disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" strokeWidth={2.25} />
            Unduh CSV
          </button>
        </div>
      </div>

      {/* Period Filter Pills */}
      <section className="bg-kartu border border-kertas-border rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'semua', label: 'Semua' },
              { id: 'hari_ini', label: 'Hari Ini' },
              { id: '7_hari', label: '7 Hari' },
              { id: 'bulan_ini', label: 'Bulan Ini' },
              { id: 'kustom', label: 'Pilih Tanggal' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => selectPreset(item.id)}
              className={`min-h-[36px] px-4 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                preset === item.id
                  ? 'bg-cabai text-white'
                  : 'bg-kertas border border-kertas-border text-abu hover:text-arang'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {preset !== 'semua' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label
                htmlFor="rekap-start-date"
                className="block text-xs font-bold text-abu mb-1"
              >
                Tanggal Awal
              </label>
              <input
                id="rekap-start-date"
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
                htmlFor="rekap-end-date"
                className="block text-xs font-bold text-abu mb-1"
              >
                Tanggal Akhir
              </label>
              <input
                id="rekap-end-date"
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

      {/* Summary Cards matching Screen 4 */}
      <div className="space-y-3.5">
        <div className="bg-kartu border border-kertas-border rounded-2xl p-5 shadow-xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="w-12 h-12 rounded-2xl bg-cabai-soft text-cabai inline-flex items-center justify-center shrink-0">
              <TrendingUp className="w-6 h-6" strokeWidth={2} />
            </span>
            <div>
              <div className="text-2xl sm:text-3xl font-extrabold text-arang tabular-nums">
                {formatRp(totalRevenue)}
              </div>
              <p className="text-xs sm:text-sm font-medium text-abu">Total Penjualan</p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-daun-soft text-daun text-xs font-extrabold">
            {filteredTransactions.length > 0 ? 'Data Final' : 'Kosong'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div className="bg-kartu border border-kertas-border rounded-2xl p-4 sm:p-5 shadow-xs flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-2xl bg-cabai-soft text-cabai inline-flex items-center justify-center shrink-0">
              <ShoppingCart className="w-5 h-5" strokeWidth={2} />
            </span>
            <div>
              <div className="text-xl sm:text-2xl font-extrabold text-arang tabular-nums">
                {filteredTransactions.length}
              </div>
              <p className="text-xs text-abu font-medium">Transaksi</p>
            </div>
          </div>

          <div className="bg-kartu border border-kertas-border rounded-2xl p-4 sm:p-5 shadow-xs flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-2xl bg-kunyit-soft text-kunyit-ink inline-flex items-center justify-center shrink-0">
              <Package className="w-5 h-5" strokeWidth={2} />
            </span>
            <div>
              <div className="text-xl sm:text-2xl font-extrabold text-arang tabular-nums">
                {totalUnits}
              </div>
              <p className="text-xs text-abu font-medium">Produk Terjual</p>
            </div>
          </div>
        </div>
      </div>

      {/* Grafik Penjualan + Produk Terlaris */}
      {!isInvalidRange && recapRows.length === 0 ? (
        <EmptyStateCard
          variant="data"
          title="Tidak ada data"
          description="Data penjualan pada periode yang Anda pilih belum tersedia."
          actionLabel="Tampilkan Semua Periode"
          onAction={() => selectPreset('semua')}
        />
      ) : (
        !isInvalidRange && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <section className="lg:col-span-6 bg-kartu border border-kertas-border rounded-2xl p-5 shadow-xs space-y-3">
              <h2 className="text-base sm:text-lg font-extrabold text-arang">
                Grafik Penjualan
              </h2>
              <SalesChart transactions={filteredTransactions} height={190} />
            </section>

            <section className="lg:col-span-6 bg-kartu border border-kertas-border rounded-2xl p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base sm:text-lg font-extrabold text-arang">
                  Rekap Produk Terjual
                </h2>
                <span className="text-xs font-bold text-cabai">
                  {recapRows.length} produk
                </span>
              </div>

              <div className="divide-y divide-kertas-border">
                {recapRows.map((row) => (
                  <div
                    key={`${row.productCode}-${row.name}`}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-kertas border border-kertas-border flex items-center justify-center shrink-0 overflow-hidden">
                        {row.image ? (
                          <img
                            src={row.image}
                            alt={row.name}
                            className="w-full h-full object-contain p-1"
                          />
                        ) : (
                          <Package className="w-4 h-4 text-abu-halus" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-arang truncate">
                          {row.name}
                        </h3>
                        <p className="text-xs text-abu tabular-nums">
                          {row.qty} unit terjual · {row.productCode}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-sm font-extrabold text-arang tabular-nums block">
                        {formatRp(row.revenue)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )
      )}
    </div>
  );
};
