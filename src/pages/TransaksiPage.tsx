import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Coffee,
  Flame,
  LayoutGrid,
  Minus,
  Package,
  Plus,
  Search,
  ShoppingCart,
  Sparkles,
  Trash2,
  Utensils,
  Wheat,
  X,
} from 'lucide-react';
import { EmptyStateCard } from '../components/EmptyStateCard';
import { StatusBadge } from '../components/StatusBadge';
import { PRODUCT_CATEGORIES } from '../data/seed';
import { DraftTransaction, Product, ProductCategory } from '../types';
import { formatRp } from '../utils/format';

interface TransaksiPageProps {
  products: Product[];
  draft: DraftTransaction;
  onAddProduct: (product: Product, qty?: number) => void;
  onUpdateQty: (productId: string, nextQty: number) => void;
  onRemoveItem: (productId: string) => void;
  onCancelTransaction: () => void;
  onProceedToPay: () => void;
}

type CategoryFilter = 'Semua' | ProductCategory;

const CATEGORY_ITEMS: Array<{
  id: CategoryFilter;
  label: string;
  Icon: React.FC<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'Semua', label: 'Semua', Icon: LayoutGrid },
  { id: 'Sembako', label: 'Sembako', Icon: Wheat },
  { id: 'Makanan', label: 'Makanan', Icon: Utensils },
  { id: 'Minuman', label: 'Minuman', Icon: Coffee },
  { id: 'Kebutuhan', label: 'Kebutuhan', Icon: Sparkles },
];

export const TransaksiPage: React.FC<TransaksiPageProps> = ({
  products,
  draft,
  onAddProduct,
  onUpdateQty,
  onRemoveItem,
  onCancelTransaction,
  onProceedToPay,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('Semua');
  const [qtyInputs, setQtyInputs] = useState<Record<string, string>>({});
  const [qtyErrors, setQtyErrors] = useState<Record<string, string>>({});
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [detailQty, setDetailQty] = useState(1);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const cartPanelRef = useRef<HTMLElement | null>(null);

  const allActiveProducts = useMemo(
    () => products.filter((p) => p.active),
    [products]
  );

  const productById = useMemo(
    () => new Map(allActiveProducts.map((p) => [p.id, p])),
    [allActiveProducts]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      Semua: allActiveProducts.length,
      Sembako: 0,
      Makanan: 0,
      Minuman: 0,
      Kebutuhan: 0,
    };
    PRODUCT_CATEGORIES.forEach((cat) => {
      counts[cat] = allActiveProducts.filter((p) => p.category === cat).length;
    });
    return counts;
  }, [allActiveProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allActiveProducts.filter((p) => {
      if (activeCategory !== 'Semua' && p.category !== activeCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [allActiveProducts, activeCategory, searchQuery]);

  const draftQtyMap = useMemo(() => {
    const map = new Map<string, number>();
    draft.items.forEach((item) => map.set(item.productId, item.qty));
    return map;
  }, [draft.items]);

  const { totalAmount, totalItems } = useMemo(() => {
    return draft.items.reduce(
      (acc, item) => ({
        totalAmount: acc.totalAmount + item.unitPrice * item.qty,
        totalItems: acc.totalItems + item.qty,
      }),
      { totalAmount: 0, totalItems: 0 }
    );
  }, [draft.items]);

  const hasInvalidQty = Object.values(qtyErrors).some(Boolean);

  const handleQtyTextChange = (productId: string, raw: string) => {
    setQtyInputs((prev) => ({ ...prev, [productId]: raw }));
    const trimmed = raw.trim();
    if (!trimmed) {
      setQtyErrors((prev) => ({
        ...prev,
        [productId]: 'Jumlah tidak boleh kosong (minimal 1).',
      }));
      return;
    }
    const parsed = Number(trimmed);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      setQtyErrors((prev) => ({
        ...prev,
        [productId]: 'Jumlah harus berupa bilangan bulat lebih dari 0.',
      }));
      return;
    }

    const stockLimit = productById.get(productId)?.stock;
    if (typeof stockLimit === 'number' && parsed > stockLimit) {
      setQtyErrors((prev) => ({
        ...prev,
        [productId]: `Melebihi stok tersedia (${stockLimit}).`,
      }));
      return;
    }

    setQtyErrors((prev) => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
    onUpdateQty(productId, parsed);
  };

  const handleStepQty = (productId: string, delta: number, currentQty: number) => {
    const nextQty = currentQty + delta;
    const stockLimit = productById.get(productId)?.stock;
    if (delta > 0 && typeof stockLimit === 'number' && nextQty > stockLimit) {
      return;
    }

    if (nextQty <= 0) {
      setQtyErrors((prev) => {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      });
      setQtyInputs((prev) => {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      });
      onRemoveItem(productId);
      return;
    }
    setQtyErrors((prev) => {
      const copy = { ...prev };
      delete copy[productId];
      return copy;
    });
    setQtyInputs((prev) => ({ ...prev, [productId]: String(nextQty) }));
    onUpdateQty(productId, nextQty);
  };

  const handleQuickAdd = (product: Product, qty = 1) => {
    const current = draftQtyMap.get(product.id) ?? 0;
    if (typeof product.stock === 'number' && current + qty > product.stock) {
      return;
    }
    onAddProduct(product, qty);
    setQtyInputs((prev) => ({
      ...prev,
      [product.id]: String(current + qty),
    }));
    setQtyErrors((prev) => {
      const copy = { ...prev };
      delete copy[product.id];
      return copy;
    });
  };

  const handleConfirmCancel = () => {
    setQtyInputs({});
    setQtyErrors({});
    setShowCancelDialog(false);
    onCancelTransaction();
  };

  return (
    <div className="space-y-4 pb-20 lg:pb-0">
      {/* Top Search Bar */}
      <div className="relative">
        <Search
          className="w-5 h-5 text-abu-halus absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
          strokeWidth={2}
        />
        <input
          ref={searchInputRef}
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Cari produk warung..."
          aria-label="Cari produk"
          className="w-full min-h-[48px] pl-12 pr-4 rounded-2xl bg-kartu border border-kertas-border text-sm sm:text-base text-arang placeholder:text-abu-halus focus:outline-none focus:border-cabai focus:ring-2 focus:ring-cabai/15 shadow-xs"
        />
      </div>

      {/* Main Split: Left Vertical Category Rail + Product Grid | Right Sticky Cart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col sm:flex-row gap-3.5 items-start">
          <aside
            className="w-full sm:w-24 shrink-0 flex sm:flex-col gap-2 overflow-x-auto pb-1 sm:pb-0"
            role="tablist"
            aria-label="Kategori produk"
          >
            {CATEGORY_ITEMS.map(({ id, label, Icon }) => {
              const selected = activeCategory === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveCategory(id)}
                  className={`min-w-[84px] sm:min-w-0 sm:w-full py-3 px-2 rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0 ${
                    selected
                      ? 'bg-cabai border-cabai text-white shadow-xs'
                      : 'bg-kartu border-kertas-border text-abu hover:text-arang hover:border-cabai/40'
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={2} />
                  <span className="text-[11px] font-bold leading-tight">{label}</span>
                  <span
                    className={`text-[10px] font-bold tabular-nums ${
                      selected ? 'text-white/85' : 'text-abu-halus'
                    }`}
                  >
                    {categoryCounts[id]}
                  </span>
                </button>
              );
            })}
          </aside>

          <div className="flex-1 w-full">
            {filteredProducts.length === 0 ? (
              <EmptyStateCard
                variant="data"
                title="Produk tidak tersedia"
                description={`Tidak ada produk aktif yang cocok dengan "${searchQuery || activeCategory}".`}
                actionLabel="Tampilkan Semua Produk"
                onAction={() => {
                  setSearchQuery('');
                  setActiveCategory('Semua');
                }}
              />
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {filteredProducts.map((product) => {
                  const inDraftQty = draftQtyMap.get(product.id) ?? 0;
                  const stockVal =
                    typeof product.stock === 'number' ? product.stock : undefined;
                  const outOfStock = stockVal !== undefined && stockVal <= 0;
                  const maxReached =
                    stockVal !== undefined && inDraftQty >= stockVal;

                  return (
                    <article
                      key={product.id}
                      className={`group bg-kartu rounded-2xl border p-3 flex flex-col justify-between gap-2.5 shadow-xs transition-all ${
                        inDraftQty > 0
                          ? 'border-cabai ring-2 ring-cabai/15'
                          : 'border-kertas-border hover:border-cabai/40'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setDetailProduct(product);
                          setDetailQty(1);
                        }}
                        className="text-left space-y-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-cabai rounded-xl"
                      >
                        <div className="relative aspect-square w-full rounded-xl bg-kertas overflow-hidden flex items-center justify-center">
                          <img
                            src={product.image}
                            alt={product.name}
                            loading="lazy"
                            className={`w-full h-full object-contain p-2.5 group-hover:scale-105 transition-transform duration-200 ${
                              outOfStock ? 'opacity-45 grayscale' : ''
                            }`}
                          />
                          {product.isPopular && (
                            <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-kunyit text-arang text-[9px] font-extrabold inline-flex items-center gap-0.5">
                              <Flame className="w-2.5 h-2.5" strokeWidth={2.5} />
                              Laris
                            </span>
                          )}
                          {inDraftQty > 0 && (
                            <span className="absolute top-1.5 right-1.5 min-w-[22px] h-[22px] px-1.5 rounded-full bg-cabai text-white text-[11px] font-extrabold inline-flex items-center justify-center tabular-nums">
                              {inDraftQty}
                            </span>
                          )}
                        </div>

                        <div className="space-y-0.5">
                          <h3 className="text-xs sm:text-sm font-bold text-arang line-clamp-2 leading-snug min-h-[2.25rem]">
                            {product.name}
                          </h3>
                          <div className="flex items-center justify-between gap-1 text-[11px]">
                            <span className="text-abu truncate">{product.unit}</span>
                            {stockVal !== undefined && (
                              <span
                                className={`font-bold tabular-nums shrink-0 ${
                                  outOfStock ? 'text-cabai' : 'text-daun'
                                }`}
                              >
                                {outOfStock ? 'Habis' : `Stok ${stockVal}`}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <span className="text-sm sm:text-base font-extrabold text-cabai tabular-nums">
                          {formatRp(product.price)}
                        </span>

                        {outOfStock ? (
                          <span className="px-2 py-0.5 rounded-full bg-cabai-soft text-cabai text-[10px] font-bold">
                            Habis
                          </span>
                        ) : inDraftQty === 0 ? (
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(product, 1)}
                            aria-label={`Tambah ${product.name}`}
                            className="w-8 h-8 rounded-full bg-cabai hover:bg-cabai-dark text-white inline-flex items-center justify-center shadow-xs active:scale-95 transition-all shrink-0 cursor-pointer"
                          >
                            <Plus className="w-4 h-4" strokeWidth={2.5} />
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-1 rounded-full bg-cabai-soft px-1 py-0.5">
                            <button
                              type="button"
                              onClick={() => handleStepQty(product.id, -1, inDraftQty)}
                              aria-label={`Kurangi ${product.name}`}
                              className="w-6 h-6 rounded-full bg-kartu text-cabai inline-flex items-center justify-center cursor-pointer"
                            >
                              <Minus className="w-3 h-3" strokeWidth={2.5} />
                            </button>
                            <span className="text-xs font-extrabold text-cabai px-1 tabular-nums">
                              {inDraftQty}
                            </span>
                            <button
                              type="button"
                              disabled={maxReached}
                              onClick={() => handleStepQty(product.id, 1, inDraftQty)}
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
          </div>
        </div>

        {/* Right: Keranjang Belanja Sementara (D3) */}
        <section
          ref={cartPanelRef}
          aria-label="Keranjang belanja sementara"
          className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-20"
        >
          {draft.items.length === 0 ? (
            <EmptyStateCard
              variant="cart"
              title="Keranjang masih kosong"
              description="Yuk, mulai belanja dan tambahkan produk terlebih dahulu."
              actionLabel="Mulai Belanja"
              onAction={() => searchInputRef.current?.focus()}
            />
          ) : (
            <div className="bg-kartu border border-kertas-border rounded-2xl p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-kertas-border">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5 text-cabai" strokeWidth={2} />
                  <h2 className="text-base sm:text-lg font-extrabold text-arang">
                    Keranjang
                  </h2>
                </div>
                <StatusBadge status="belum_dibayar" />
              </div>

              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {draft.items.map((item) => {
                  const inputVal = qtyInputs[item.productId] ?? String(item.qty);
                  const err = qtyErrors[item.productId];
                  const stockLimit = productById.get(item.productId)?.stock;
                  const maxReached =
                    typeof stockLimit === 'number' && item.qty >= stockLimit;

                  return (
                    <div
                      key={item.productId}
                      className={`rounded-xl p-3 border transition-colors ${
                        err
                          ? 'bg-cabai-soft/40 border-cabai'
                          : 'bg-kertas border-kertas-border'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-11 h-11 rounded-xl bg-kartu border border-kertas-border flex items-center justify-center shrink-0 overflow-hidden">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-contain p-1"
                            />
                          ) : (
                            <Package className="w-4 h-4 text-abu-halus" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-bold text-arang text-sm leading-snug line-clamp-2">
                              {item.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() => {
                                setQtyErrors((prev) => {
                                  const copy = { ...prev };
                                  delete copy[item.productId];
                                  return copy;
                                });
                                onRemoveItem(item.productId);
                              }}
                              aria-label={`Hapus ${item.name}`}
                              className="p-1 rounded-lg text-abu-halus hover:text-cabai hover:bg-cabai-soft transition-colors cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-4 h-4" strokeWidth={2} />
                            </button>
                          </div>

                          <p className="text-xs text-abu tabular-nums">
                            {formatRp(item.unitPrice)}
                            {typeof stockLimit === 'number' ? ` · Stok ${stockLimit}` : ''}
                          </p>

                          <div className="mt-2 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  handleStepQty(item.productId, -1, item.qty)
                                }
                                aria-label={`Kurangi jumlah ${item.name}`}
                                className="w-7 h-7 rounded-lg bg-kartu border border-kertas-border text-arang inline-flex items-center justify-center hover:bg-kertas-hangat cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" strokeWidth={2.25} />
                              </button>

                              <input
                                type="number"
                                inputMode="numeric"
                                aria-label={`Jumlah ${item.name}`}
                                value={inputVal}
                                onChange={(e) =>
                                  handleQtyTextChange(item.productId, e.target.value)
                                }
                                className={`w-11 h-7 text-center rounded-lg bg-kartu border font-bold text-xs tabular-nums focus:outline-none ${
                                  err
                                    ? 'border-cabai text-cabai'
                                    : 'border-kertas-border text-arang focus:border-cabai'
                                }`}
                              />

                              <button
                                type="button"
                                disabled={maxReached}
                                onClick={() =>
                                  handleStepQty(item.productId, 1, item.qty)
                                }
                                aria-label={`Tambah jumlah ${item.name}`}
                                className="w-7 h-7 rounded-lg bg-cabai text-white inline-flex items-center justify-center hover:bg-cabai-dark disabled:opacity-40 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" strokeWidth={2.25} />
                              </button>
                            </div>

                            <span className="font-extrabold text-sm text-arang tabular-nums">
                              {formatRp(item.unitPrice * item.qty)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {err && (
                        <p className="mt-2 text-xs font-semibold text-cabai flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{err}</span>
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-dashed border-kertas-border space-y-3.5">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-sm font-bold text-abu">
                    Total ({totalItems} item)
                  </span>
                  <span className="text-2xl sm:text-3xl font-extrabold text-arang tabular-nums">
                    {formatRp(totalAmount)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowCancelDialog(true)}
                    className="min-h-[44px] px-3 rounded-xl bg-kartu border border-cabai text-cabai font-bold text-sm hover:bg-cabai-soft/50 transition-colors cursor-pointer"
                  >
                    Batalkan
                  </button>
                  <button
                    type="button"
                    disabled={hasInvalidQty}
                    onClick={onProceedToPay}
                    className="min-h-[44px] px-3 rounded-xl bg-cabai hover:bg-cabai-dark text-white font-bold text-sm inline-flex items-center justify-center gap-1.5 shadow-xs disabled:opacity-40 cursor-pointer"
                  >
                    <span>Lanjutkan</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={2.25} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Floating Bottom Bar on Mobile/Tablet */}
      {draft.items.length > 0 && (
        <div className="lg:hidden fixed bottom-[70px] inset-x-3 z-20 bg-kartu border border-kertas-border rounded-2xl px-4 py-2.5 shadow-lg flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() =>
              cartPanelRef.current?.scrollIntoView({ behavior: 'smooth' })
            }
            className="flex items-center gap-3 min-w-0 cursor-pointer"
          >
            <div className="relative w-10 h-10 rounded-xl bg-cabai-soft text-cabai inline-flex items-center justify-center shrink-0">
              <ShoppingCart className="w-5 h-5" strokeWidth={2} />
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-cabai text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                {totalItems}
              </span>
            </div>
            <div className="text-left">
              <div className="text-[11px] font-semibold text-abu">Total Belanja</div>
              <div className="text-base font-extrabold text-arang tabular-nums">
                {formatRp(totalAmount)}
              </div>
            </div>
          </button>

          <button
            type="button"
            disabled={hasInvalidQty}
            onClick={onProceedToPay}
            className="min-h-[42px] px-4 rounded-xl bg-cabai hover:bg-cabai-dark text-white font-bold text-sm inline-flex items-center gap-1.5 disabled:opacity-40 cursor-pointer shrink-0"
          >
            <span>Lanjutkan</span>
            <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
          </button>
        </div>
      )}

      {/* Detail Produk Modal */}
      {detailProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-arang/55 backdrop-blur-[1px]"
          role="presentation"
          onClick={() => setDetailProduct(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="detail-product-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-kartu border border-kertas-border rounded-2xl overflow-hidden shadow-xl"
          >
            <div className="relative aspect-[4/3] bg-kertas flex items-center justify-center border-b border-kertas-border">
              <img
                src={detailProduct.image}
                alt={detailProduct.name}
                className="w-full h-full object-contain p-5"
              />
              <button
                type="button"
                onClick={() => setDetailProduct(null)}
                aria-label="Tutup detail produk"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-kartu border border-kertas-border text-arang inline-flex items-center justify-center hover:bg-kertas-hangat cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="space-y-1">
                <div className="text-xs font-bold text-abu">
                  {detailProduct.code} · {detailProduct.category} · {detailProduct.unit}
                  {typeof detailProduct.stock === 'number'
                    ? ` · Stok ${detailProduct.stock}`
                    : ''}
                </div>
                <h3 id="detail-product-title" className="text-xl font-extrabold text-arang">
                  {detailProduct.name}
                </h3>
                <p className="text-2xl font-extrabold text-cabai tabular-nums pt-1">
                  {formatRp(detailProduct.price)}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl bg-kertas border border-kertas-border p-3">
                <span className="text-sm font-bold text-arang">Jumlah Beli</span>
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 rounded-lg bg-kartu border border-kertas-border text-arang inline-flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center font-extrabold text-base tabular-nums">
                    {detailQty}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDetailQty((q) => {
                        const maxAllowed =
                          typeof detailProduct.stock === 'number'
                            ? Math.max(1, detailProduct.stock - (draftQtyMap.get(detailProduct.id) ?? 0))
                            : 999;
                        return Math.min(maxAllowed, q + 1);
                      })
                    }
                    className="w-9 h-9 rounded-lg bg-cabai text-white inline-flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                disabled={
                  typeof detailProduct.stock === 'number' &&
                  (draftQtyMap.get(detailProduct.id) ?? 0) + detailQty > detailProduct.stock
                }
                onClick={() => {
                  handleQuickAdd(detailProduct, detailQty);
                  setDetailProduct(null);
                }}
                className="w-full min-h-[48px] px-4 rounded-xl bg-cabai hover:bg-cabai-dark text-white font-bold text-base inline-flex items-center justify-center gap-2 shadow-xs disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-5 h-5" strokeWidth={2.25} />
                Tambah ke Keranjang ({formatRp(detailProduct.price * detailQty)})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Pembatalan Transaksi */}
      {showCancelDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-arang/50 backdrop-blur-[1px]"
          role="presentation"
          onClick={() => setShowCancelDialog(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="cancel-tx-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-kartu border border-kertas-border rounded-2xl p-6 shadow-xl space-y-4"
          >
            <div className="space-y-1.5">
              <h3 id="cancel-tx-title" className="text-xl font-bold text-arang">
                Batalkan Transaksi?
              </h3>
              <p className="text-sm text-abu">
                Daftar belanja sementara akan dikosongkan dan tidak dicatat ke rekap barang
                keluar maupun uang masuk.
              </p>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowCancelDialog(false)}
                className="min-h-[44px] px-4 rounded-xl bg-kertas-hangat text-arang font-semibold text-sm hover:bg-kertas-border cursor-pointer"
              >
                Lanjut Belanja
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="min-h-[44px] px-4 rounded-xl bg-cabai hover:bg-cabai-dark text-white font-bold text-sm cursor-pointer"
              >
                Ya, Batalkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
