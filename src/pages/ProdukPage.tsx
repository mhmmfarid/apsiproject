import React, { useMemo, useState } from 'react';
import { Pencil, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import { EmptyStateCard } from '../components/EmptyStateCard';
import {
  ProductDeleteModal,
  ProductFormModal,
} from '../components/ProductCrudModals';
import { PRODUCT_CATEGORIES } from '../data/seed';
import { Product, ProductCategory, Transaction } from '../types';
import { formatRp } from '../utils/format';

interface ProdukPageProps {
  products: Product[];
  transactions: Transaction[];
  onSaveProduct: (product: Product) => void;
  onDeleteOrDeactivateProduct: (productId: string, hasSoldHistory: boolean) => void;
  onReactivateProduct: (productId: string) => void;
}

export const ProdukPage: React.FC<ProdukPageProps> = ({
  products,
  transactions,
  onSaveProduct,
  onDeleteOrDeactivateProduct,
  onReactivateProduct,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'Semua' | ProductCategory>('Semua');
  const [statusFilter, setStatusFilter] = useState<'semua' | 'aktif' | 'nonaktif'>('semua');

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [targetDeleteProduct, setTargetDeleteProduct] = useState<Product | null>(null);

  const soldQtyByProductId = useMemo(() => {
    const map = new Map<string, number>();
    transactions.forEach((tx) => {
      tx.items.forEach((item) => {
        map.set(item.productId, (map.get(item.productId) ?? 0) + item.qty);
      });
    });
    return map;
  }, [transactions]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'Semua' && p.category !== categoryFilter) return false;
      if (statusFilter === 'aktif' && !p.active) return false;
      if (statusFilter === 'nonaktif' && p.active) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.code.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [products, search, categoryFilter, statusFilter]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-arang tracking-tight">
            Daftar Produk
          </h1>
          <p className="text-xs sm:text-sm text-abu">
            Produk aktif yang ditambahkan langsung tampil di Halaman Depan dan menu Transaksi.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingProduct(null);
            setIsFormModalOpen(true);
          }}
          className="min-h-[44px] px-5 rounded-full bg-cabai hover:bg-cabai-dark text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-xs transition-colors shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={2.5} />
          Tambah Produk
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search
          className="w-5 h-5 text-abu-halus absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
          strokeWidth={2}
        />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari produk..."
          aria-label="Cari produk"
          className="w-full min-h-[48px] pl-12 pr-4 rounded-2xl bg-kartu border border-kertas-border text-sm sm:text-base text-arang placeholder:text-abu-halus focus:outline-none focus:border-cabai focus:ring-2 focus:ring-cabai/15 shadow-xs"
        />
      </div>

      {/* Category Pills + Status Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          {(['Semua', ...PRODUCT_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`min-h-[36px] px-4 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-cabai text-white shadow-xs'
                  : 'bg-kartu border border-kertas-border text-abu hover:text-arang'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-1 bg-kartu border border-kertas-border rounded-full p-1 self-start">
          {(['semua', 'aktif', 'nonaktif'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-full text-xs font-bold capitalize transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-arang text-white'
                  : 'text-abu hover:text-arang'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Product Card List */}
      {filteredProducts.length === 0 ? (
        <EmptyStateCard
          variant="data"
          title="Tidak ada data"
          description="Produk yang Anda cari belum tersedia."
          actionLabel="Kembali"
          onAction={() => {
            setSearch('');
            setCategoryFilter('Semua');
            setStatusFilter('semua');
          }}
        />
      ) : (
        <div className="space-y-3">
          {filteredProducts.map((product) => {
            const soldCount = soldQtyByProductId.get(product.id) ?? 0;
            return (
              <div
                key={product.id}
                className="bg-kartu border border-kertas-border rounded-2xl p-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs hover:border-cabai/35 transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <div className="w-14 h-14 rounded-xl bg-kertas border border-kertas-border flex items-center justify-center shrink-0 overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.name}
                      className={`w-full h-full object-contain p-1.5 ${
                        product.active ? '' : 'opacity-45 grayscale'
                      }`}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2
                        className={`text-sm sm:text-base font-bold truncate ${
                          product.active ? 'text-arang' : 'text-abu-halus line-through'
                        }`}
                      >
                        {product.name}
                      </h2>
                      <span className="text-[11px] font-semibold text-abu">
                        · {product.unit}
                      </span>
                    </div>

                    <div className="mt-0.5 flex flex-wrap items-center gap-2">
                      <span className="text-sm sm:text-base font-extrabold text-cabai tabular-nums">
                        {formatRp(product.price)}
                      </span>
                      <span className="text-[11px] text-abu-halus">
                        · {product.code}
                      </span>
                      {soldCount > 0 && (
                        <span className="text-[11px] font-semibold text-abu tabular-nums">
                          · Terjual {soldCount}×
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 shrink-0">
                  {typeof product.stock === 'number' && (
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold tabular-nums ${
                        product.stock === 0
                          ? 'bg-cabai-soft text-cabai'
                          : product.stock <= 10
                            ? 'bg-kunyit-soft text-kunyit-ink'
                            : 'bg-daun-soft text-daun'
                      }`}
                    >
                      Stok: {product.stock}
                    </span>
                  )}

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      product.active
                        ? 'bg-daun-soft text-daun'
                        : 'bg-cabai-soft text-cabai'
                    }`}
                  >
                    {product.active ? 'Aktif' : 'Nonaktif'}
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(product);
                      setIsFormModalOpen(true);
                    }}
                    className="min-h-[36px] px-3 rounded-xl bg-kertas border border-kertas-border hover:bg-kertas-hangat text-arang font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" strokeWidth={2} />
                    Ubah
                  </button>

                  {product.active ? (
                    <button
                      type="button"
                      onClick={() => setTargetDeleteProduct(product)}
                      className="min-h-[36px] px-3 rounded-xl bg-kartu border border-cabai text-cabai hover:bg-cabai-soft font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
                      Hapus
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onReactivateProduct(product.id)}
                      className="min-h-[36px] px-3 rounded-xl bg-daun-soft text-daun hover:brightness-95 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} />
                      Aktifkan
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ProductFormModal
        isOpen={isFormModalOpen}
        editingProduct={editingProduct}
        products={products}
        onClose={() => setIsFormModalOpen(false)}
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
