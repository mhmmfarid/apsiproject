import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart2,
  Clock,
  Flame,
  Minus,
  Package,
  Pencil,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { EmptyStateCard } from '../components/EmptyStateCard';
import {
  ProductDeleteModal,
  ProductFormModal,
} from '../components/ProductCrudModals';
import { SalesChart } from '../components/SalesChart';
import { StatusBadge } from '../components/StatusBadge';
import { PRODUCT_CATEGORIES } from '../data/seed';
import {
  AppPage,
  DraftTransaction,
  Product,
  ProductCategory,
  Transaction,
} from '../types';
import { formatRp, formatTime, isSameDay } from '../utils/format';

interface BerandaPageProps {
  products: Product[];
  draft: DraftTransaction;
  transactions: Transaction[];
  onNavigate: (page: AppPage) => void;
  onViewReceipt: (tx: Transaction) => void;
  onAddProductToDraft: (product: Product, qty?: number) => void;
  onUpdateDraftQty: (productId: string, nextQty: number) => void;
  onRemoveDraftItem: (productId: string) => void;
  onSaveProduct: (product: Product) => void;
  onDeleteOrDeactivateProduct: (productId: string, hasSoldHistory: boolean) => void;
}

export const BerandaPage: React.FC<BerandaPageProps> = ({
  products,
  draft,
  transactions,
  onNavigate,
  onViewReceipt,
  onAddProductToDraft,
  onUpdateDraftQty,
  onRemoveDraftItem,
  onSaveProduct,
  onDeleteOrDeactivateProduct,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'Semua' | ProductCategory>('Semua');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [targetDeleteProduct, setTargetDeleteProduct] = useState<Product | null>(null);

  const stats = useMemo(() => {
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);

    const todayTx = transactions.filter((tx) => isSameDay(tx.createdAt, now));
    const yesterdayTx = transactions.filter((tx) => isSameDay(tx.createdAt, yesterday));

    const revenueToday = todayTx.reduce((sum, tx) => sum + tx.total, 0);
    const revenueYesterday = yesterdayTx.reduce((sum, tx) => sum + tx.total, 0);
    const itemsSoldToday = todayTx.reduce(
      (sum, tx) => sum + tx.items.reduce((s, item) => s + item.qty, 0),
      0
    );

    const weekRevenue = transactions.reduce((sum, tx) => sum + tx.total, 0);
    const trendPct =
      revenueYesterday > 0
        ? Math.round(((revenueToday - revenueYesterday) / revenueYesterday) * 100)
        : revenueToday > 0
          ? 12
          : 0;

    return {
      todayTx,
      revenueToday,
      countToday: todayTx.length,
      itemsSoldToday,
      weekRevenue,
      trendPct,
    };
  }, [transactions]);

  const draftSummary = useMemo(() => {
    const count = draft.items.reduce((sum, item) => sum + item.qty, 0);
    const total = draft.items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    return { count, total };
  }, [draft.items]);

  const draftQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    draft.items.forEach((item) => map.set(item.productId, item.qty));
    return map;
  }, [draft.items]);

  const soldQtyByProductId = useMemo(() => {
    const map = new Map<string, number>();
    transactions.forEach((tx) => {
      tx.items.forEach((item) => {
        map.set(item.productId, (map.get(item.productId) ?? 0) + item.qty);
      });
    });
    return map;
  }, [transactions]);

  const homeProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (!p.active) return false;
      if (categoryFilter !== 'Semua' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, categoryFilter, search]);

  const openAddModal = () => {
    setEditingProduct(null);
    setIsFormOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Vibrant Red Hero Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#EB343A] via-cabai to-[#A8141A] text-white p-5 sm:p-7 shadow-sm">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-4 flex-1">
            <div>
              <p className="text-sm sm:text-base font-bold text-white/95">
                Halo, Ibu Nursaimah!
              </p>
              <p className="text-xs sm:text-sm text-white/80">
                Selamat datang di kasir Warung Ucok Rambe
              </p>
            </div>

            <div>
              <div className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight tabular-nums">
                {formatRp(stats.revenueToday)}
              </div>
              <p className="text-xs sm:text-sm text-white/85 mt-1 font-medium">
                Total uang masuk hari ini (transaksi final tunai)
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 max-w-md pt-1">
              <div className="rounded-2xl bg-white/14 backdrop-blur-xs border border-white/15 px-4 py-3 flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-white/18 inline-flex items-center justify-center shrink-0">
                  <ShoppingCart className="w-4 h-4 text-white" strokeWidth={2.25} />
                </span>
                <div className="min-w-0">
                  <div className="text-lg sm:text-xl font-extrabold tabular-nums leading-tight">
                    {stats.countToday}
                  </div>
                  <div className="text-[11px] text-white/85 font-medium truncate">
                    Transaksi
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white/14 backdrop-blur-xs border border-white/15 px-4 py-3 flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-white/18 inline-flex items-center justify-center shrink-0">
                  <Package className="w-4 h-4 text-white" strokeWidth={2.25} />
                </span>
                <div className="min-w-0">
                  <div className="text-lg sm:text-xl font-extrabold tabular-nums leading-tight">
                    {stats.itemsSoldToday}
                  </div>
                  <div className="text-[11px] text-white/85 font-medium truncate">
                    Produk terjual
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="hidden sm:flex flex-col items-end justify-between gap-4 shrink-0">
            <svg
              viewBox="0 0 180 145"
              className="w-40 h-32 drop-shadow-md"
              fill="none"
              aria-hidden="true"
            >
              <ellipse cx="92" cy="134" rx="70" ry="8" fill="#7D0E13" opacity="0.35" />
              <rect x="26" y="54" width="128" height="76" rx="10" fill="#FFF7F2" />
              <rect
                x="40"
                y="72"
                width="52"
                height="36"
                rx="6"
                fill="#FEE2D5"
                stroke="#F59E0B"
                strokeWidth="3"
              />
              <rect x="106" y="72" width="32" height="58" rx="6" fill="#E8A317" />
              <circle cx="114" cy="102" r="2.5" fill="#7D0E13" />
              <path
                d="M16 48C16 41 21 36 28 36H152C159 36 164 41 164 48V62H16V48Z"
                fill="#B5181E"
              />
              <path
                d="M36 36H56V62H36V36ZM76 36H96V62H76V36ZM116 36H136V62H116V36Z"
                fill="#FFFFFF"
              />
              <path
                d="M16 62C16 68 22 72 28 72C34 72 40 68 40 62C40 68 46 72 52 72C58 72 64 68 64 62C64 68 70 72 76 72C82 72 88 68 88 62C88 68 94 72 100 72C106 72 112 68 112 62C112 68 118 72 124 72C130 72 136 68 136 62C136 68 142 72 148 72C154 72 164 68 164 62H16Z"
                fill="#FFFFFF"
                opacity="0.95"
              />
            </svg>
            <button
              type="button"
              onClick={() => onNavigate('transaksi')}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-kertas text-cabai font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <span>{draftSummary.count > 0 ? 'Lanjut Kasir' : 'Mulai Jualan'}</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </section>

      {/* Active Draft Banner */}
      {draftSummary.count > 0 && (
        <section className="bg-kartu border border-kunyit/60 rounded-2xl p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusBadge status="belum_dibayar" />
            <span className="text-sm font-bold text-arang">
              Keranjang aktif: {draftSummary.count} item ({formatRp(draftSummary.total)})
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('transaksi')}
              className="min-h-[38px] px-3.5 rounded-xl bg-kertas-hangat hover:bg-kertas-border text-arang font-bold text-xs cursor-pointer"
            >
              Buka Keranjang
            </button>
            <button
              type="button"
              onClick={() => onNavigate('pembayaran')}
              className="min-h-[38px] px-4 rounded-xl bg-cabai hover:bg-cabai-dark text-white font-bold text-xs cursor-pointer"
            >
              Bayar Tunai
            </button>
          </div>
        </section>
      )}

      {/* Akses Cepat */}
      <section aria-label="Akses cepat" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-arang">Akses Cepat</h2>
          <button
            type="button"
            onClick={() => onNavigate('transaksi')}
            className="text-xs font-bold text-cabai inline-flex items-center gap-1 hover:underline cursor-pointer"
          >
            <span>Lihat kasir</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <button
            type="button"
            onClick={() => onNavigate('transaksi')}
            className="group bg-kartu border border-kertas-border hover:border-cabai/50 rounded-2xl p-4 text-center flex flex-col items-center gap-2.5 shadow-xs transition-all cursor-pointer"
          >
            <span className="w-12 h-12 rounded-2xl bg-cabai-soft text-cabai inline-flex items-center justify-center group-hover:scale-105 transition-transform">
              <ShoppingCart className="w-5 h-5" strokeWidth={2} />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-arang">Transaksi</h3>
              <p className="text-[11px] text-abu mt-0.5">Mulai Jualan</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('produk')}
            className="group bg-kartu border border-kertas-border hover:border-kunyit/60 rounded-2xl p-4 text-center flex flex-col items-center gap-2.5 shadow-xs transition-all cursor-pointer"
          >
            <span className="w-12 h-12 rounded-2xl bg-kunyit-soft text-kunyit-ink inline-flex items-center justify-center group-hover:scale-105 transition-transform">
              <Package className="w-5 h-5" strokeWidth={2} />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-arang">Kelola Produk</h3>
              <p className="text-[11px] text-abu mt-0.5">
                {products.filter((p) => p.active).length} Produk Aktif
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('rekap')}
            className="group bg-kartu border border-kertas-border hover:border-sky-300 rounded-2xl p-4 text-center flex flex-col items-center gap-2.5 shadow-xs transition-all cursor-pointer"
          >
            <span className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 inline-flex items-center justify-center group-hover:scale-105 transition-transform">
              <BarChart2 className="w-5 h-5" strokeWidth={2} />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-arang">Laporan</h3>
              <p className="text-[11px] text-abu mt-0.5">Rekap barang keluar</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('riwayat')}
            className="group bg-kartu border border-kertas-border hover:border-violet-300 rounded-2xl p-4 text-center flex flex-col items-center gap-2.5 shadow-xs transition-all cursor-pointer"
          >
            <span className="w-12 h-12 rounded-2xl bg-violet-50 text-violet-600 inline-flex items-center justify-center group-hover:scale-105 transition-transform">
              <Clock className="w-5 h-5" strokeWidth={2} />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-arang">Riwayat</h3>
              <p className="text-[11px] text-abu mt-0.5">Cek uang masuk</p>
            </div>
          </button>
        </div>
      </section>

      {/* Etalase Produk di Halaman Depan (CRUD langsung + Tambah ke Keranjang ala Alfagift) */}
      <section aria-label="Etalase produk halaman depan" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-arang">
              Etalase Produk Warung ({homeProducts.length})
            </h2>
            <p className="text-xs text-abu">
              Tambah, ubah, hapus produk dari asset yang tersedia atau masukkan langsung ke
              keranjang.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openAddModal}
              className="min-h-[42px] px-4 rounded-full bg-cabai hover:bg-cabai-dark text-white font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" strokeWidth={2.5} />
              Tambah Produk
            </button>
            <button
              type="button"
              onClick={() => onNavigate('produk')}
              className="min-h-[42px] px-3.5 rounded-full bg-kartu border border-kertas-border hover:bg-kertas-hangat text-arang font-bold text-xs sm:text-sm cursor-pointer"
            >
              Kelola Semua
            </button>
          </div>
        </div>

        {/* Search & Category Filter */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-abu-halus absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={2}
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari produk di halaman depan..."
              aria-label="Cari produk di halaman depan"
              className="w-full min-h-[42px] pl-10 pr-4 rounded-xl bg-kartu border border-kertas-border text-sm text-arang placeholder:text-abu-halus focus:outline-none focus:border-cabai shadow-xs"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {(['Semua', ...PRODUCT_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-cabai text-white shadow-xs'
                    : 'bg-kartu border border-kertas-border text-abu hover:text-arang'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {homeProducts.length === 0 ? (
          <EmptyStateCard
            variant="data"
            title="Produk tidak tersedia"
            description="Belum ada produk aktif yang cocok dengan pencarian atau kategori ini."
            actionLabel="Tambah Produk Baru"
            onAction={openAddModal}
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {homeProducts.map((product) => {
              const inCartQty = draftQtyMap.get(product.id) ?? 0;
              const stockVal = typeof product.stock === 'number' ? product.stock : undefined;
              const outOfStock = stockVal !== undefined && stockVal <= 0;
              const maxReached = stockVal !== undefined && inCartQty >= stockVal;

              return (
                <article
                  key={product.id}
                  className={`group bg-kartu rounded-2xl border p-3 flex flex-col justify-between gap-2.5 shadow-xs transition-all ${
                    inCartQty > 0
                      ? 'border-cabai ring-2 ring-cabai/15'
                      : 'border-kertas-border hover:border-cabai/45'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="relative aspect-square w-full rounded-xl bg-kertas overflow-hidden flex items-center justify-center">
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        className="w-full h-full object-contain p-2.5 group-hover:scale-105 transition-transform duration-200"
                      />

                      {product.isPopular && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-kunyit text-arang text-[10px] font-extrabold inline-flex items-center gap-0.5 shadow-xs">
                          <Flame className="w-2.5 h-2.5" strokeWidth={2.5} />
                          Unggulan
                        </span>
                      )}

                      {/* Quick Edit & Delete buttons on card */}
                      <div className="absolute top-2 right-2 flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          title={`Ubah ${product.name}`}
                          aria-label={`Ubah ${product.name}`}
                          className="w-7 h-7 rounded-lg bg-kartu/95 border border-kertas-border text-arang hover:border-cabai hover:text-cabai inline-flex items-center justify-center shadow-xs cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" strokeWidth={2} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setTargetDeleteProduct(product)}
                          title={`Hapus ${product.name}`}
                          aria-label={`Hapus ${product.name}`}
                          className="w-7 h-7 rounded-lg bg-kartu/95 border border-kertas-border text-cabai hover:bg-cabai-soft inline-flex items-center justify-center shadow-xs cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between gap-1 text-[10px] font-bold">
                        <span className="text-abu truncate">
                          {product.category} · {product.unit}
                        </span>
                        {stockVal !== undefined && (
                          <span
                            className={`px-1.5 py-0.5 rounded-full shrink-0 tabular-nums ${
                              outOfStock
                                ? 'bg-cabai-soft text-cabai'
                                : stockVal <= 10
                                  ? 'bg-kunyit-soft text-kunyit-ink'
                                  : 'bg-daun-soft text-daun'
                            }`}
                          >
                            Stok {stockVal}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-arang line-clamp-2 leading-snug min-h-[2.3rem]">
                        {product.name}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-base font-extrabold text-cabai tabular-nums">
                      {formatRp(product.price)}
                    </span>

                    {outOfStock ? (
                      <span className="px-2.5 py-1 rounded-full bg-cabai-soft text-cabai text-[11px] font-bold">
                        Habis
                      </span>
                    ) : inCartQty === 0 ? (
                      <button
                        type="button"
                        onClick={() => onAddProductToDraft(product, 1)}
                        aria-label={`Tambah ${product.name} ke keranjang`}
                        className="w-8 h-8 rounded-full bg-cabai hover:bg-cabai-dark text-white inline-flex items-center justify-center shadow-xs active:scale-95 transition-all shrink-0 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" strokeWidth={2.5} />
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-1 rounded-full bg-cabai-soft px-1 py-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (inCartQty <= 1) onRemoveDraftItem(product.id);
                            else onUpdateDraftQty(product.id, inCartQty - 1);
                          }}
                          aria-label={`Kurangi ${product.name}`}
                          className="w-6 h-6 rounded-full bg-kartu text-cabai inline-flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3 h-3" strokeWidth={2.5} />
                        </button>
                        <span className="text-xs font-extrabold text-cabai px-1 tabular-nums">
                          {inCartQty}
                        </span>
                        <button
                          type="button"
                          disabled={maxReached}
                          onClick={() => onUpdateDraftQty(product.id, inCartQty + 1)}
                          aria-label={`Tambah ${product.name}`}
                          className="w-6 h-6 rounded-full bg-cabai text-white inline-flex items-center justify-center disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" strokeWidth={2.5} />
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Ringkasan Minggu Ini Chart + Transaksi Terakhir */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-7 bg-kartu border border-kertas-border rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-arang">
                Ringkasan Minggu Ini
              </h2>
              <p className="text-xs text-abu">
                Total tercatat:{' '}
                <strong className="text-arang">{formatRp(stats.weekRevenue)}</strong>
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-daun-soft text-daun text-xs font-extrabold inline-flex items-center gap-1 tabular-nums">
              <TrendingUp className="w-3.5 h-3.5" strokeWidth={2.25} />
              {stats.trendPct >= 0 ? `+${stats.trendPct}%` : `${stats.trendPct}%`}
            </span>
          </div>

          <SalesChart transactions={transactions} height={185} />
        </section>

        <section className="lg:col-span-5 bg-kartu border border-kertas-border rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-extrabold text-arang">
              Transaksi Terakhir
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('riwayat')}
              className="text-xs font-bold text-cabai hover:underline cursor-pointer"
            >
              Semua
            </button>
          </div>

          {transactions.length === 0 ? (
            <p className="text-sm text-abu py-8 text-center">
              Belum ada transaksi final tercatat.
            </p>
          ) : (
            <div className="divide-y divide-kertas-border">
              {transactions.slice(0, 4).map((tx) => (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => onViewReceipt(tx)}
                  className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-kertas/70 rounded-xl px-2 -mx-2 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-full bg-cabai-soft text-cabai inline-flex items-center justify-center shrink-0">
                      <ShoppingCart className="w-4 h-4" strokeWidth={2} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-arang truncate">
                        #{tx.code}
                      </p>
                      <p className="text-[11px] text-abu truncate">
                        {formatTime(tx.createdAt)} · {tx.items.length} jenis barang
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-extrabold text-arang tabular-nums shrink-0">
                    {formatRp(tx.total)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Shared Product CRUD Modals */}
      <ProductFormModal
        isOpen={isFormOpen}
        editingProduct={editingProduct}
        products={products}
        onClose={() => setIsFormOpen(false)}
        onSave={onSaveProduct}
      />

      <ProductDeleteModal
        targetProduct={targetDeleteProduct}
        soldCount={
          targetDeleteProduct
            ? soldQtyByProductId.get(targetDeleteProduct.id) ?? 0
            : 0
        }
        onClose={() => setTargetDeleteProduct(null)}
        onConfirm={onDeleteOrDeactivateProduct}
      />
    </div>
  );
};
