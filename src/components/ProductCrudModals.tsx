import React, { useEffect, useState } from 'react';
import { AlertCircle, Check, Flame, Upload, X } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/seed';
import { Product, ProductCategory } from '../types';
import { formatNumberInput, formatRp } from '../utils/format';

export const PRODUCT_ASSET_PRESETS: Array<{ label: string; src: string }> = [
  { label: 'Minyak Goreng', src: '/images/products/minyak-goreng.jpg' },
  { label: 'Indomie', src: '/images/products/indomie-goreng.jpg' },
  { label: 'Telur Ayam', src: '/images/products/telur-ayam.jpg' },
  { label: 'Gula Pasir', src: '/images/products/gula-pasir.jpg' },
  { label: 'Kopi Kapal Api', src: '/images/products/kopi-kapal-api.jpg' },
  { label: 'Beras Ramos', src: '/images/products/beras-ramos.jpg' },
  { label: 'Teh Celup', src: '/images/products/teh-celup.jpg' },
  { label: 'Kecap Manis', src: '/images/products/kecap-manis.jpg' },
  { label: 'Air Mineral', src: '/images/products/air-mineral.jpg' },
  { label: 'Sabun Mandi', src: '/images/products/sabun-mandi.jpg' },
  { label: 'Susu Kental', src: '/images/products/susu-kental-manis.jpg' },
  { label: 'Garam Dapur', src: '/images/products/garam-dapur.jpg' },
];

interface ProductFormModalProps {
  isOpen: boolean;
  editingProduct: Product | null;
  products: Product[];
  onClose: () => void;
  onSave: (product: Product) => void;
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  editingProduct,
  products,
  onClose,
  onSave,
}) => {
  const [formName, setFormName] = useState('');
  const [formPriceRaw, setFormPriceRaw] = useState('');
  const [formStockRaw, setFormStockRaw] = useState('20');
  const [formCategory, setFormCategory] = useState<ProductCategory>('Sembako');
  const [formUnit, setFormUnit] = useState('Satuan');
  const [formImage, setFormImage] = useState(PRODUCT_ASSET_PRESETS[0].src);
  const [formPopular, setFormPopular] = useState(true);
  const [formErrors, setFormErrors] = useState<{
    name?: string;
    price?: string;
    stock?: string;
  }>({});
  const [pendingConfirm, setPendingConfirm] = useState<{
    name: string;
    price: number;
    stock: number;
    category: ProductCategory;
    unit: string;
    image: string;
    isPopular: boolean;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setFormName(editingProduct?.name ?? '');
    setFormPriceRaw(editingProduct ? String(editingProduct.price) : '');
    setFormStockRaw(
      editingProduct && typeof editingProduct.stock === 'number'
        ? String(editingProduct.stock)
        : '20'
    );
    setFormCategory(editingProduct?.category ?? 'Sembako');
    setFormUnit(editingProduct?.unit ?? 'Bungkus');
    setFormImage(editingProduct?.image ?? PRODUCT_ASSET_PRESETS[0].src);
    setFormPopular(editingProduct ? Boolean(editingProduct.isPopular) : true);
    setFormErrors({});
    setPendingConfirm(null);
  }, [isOpen, editingProduct]);

  if (!isOpen) return null;

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleValidate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = formName.trim();
    const parsedPrice = Number(formPriceRaw.replace(/\D/g, ''));
    const parsedStock = Number(formStockRaw.replace(/\D/g, ''));
    const nextErrors: { name?: string; price?: string; stock?: string } = {};

    if (!trimmedName) {
      nextErrors.name = 'Nama produk wajib diisi.';
    } else {
      const duplicate = products.find(
        (p) =>
          p.active &&
          p.id !== editingProduct?.id &&
          p.name.trim().toLowerCase() === trimmedName.toLowerCase()
      );
      if (duplicate) {
        nextErrors.name = `Nama "${duplicate.name}" sudah digunakan produk aktif lain.`;
      }
    }

    if (!formPriceRaw || Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      nextErrors.price = 'Harga harus berupa angka positif.';
    }

    if (formStockRaw === '' || Number.isNaN(parsedStock) || parsedStock < 0) {
      nextErrors.stock = 'Stok harus berupa angka 0 atau lebih.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    setFormErrors({});
    setPendingConfirm({
      name: trimmedName,
      price: parsedPrice,
      stock: parsedStock,
      category: formCategory,
      unit: formUnit.trim() || 'Satuan',
      image: formImage || PRODUCT_ASSET_PRESETS[0].src,
      isPopular: formPopular,
    });
  };

  const handleConfirmSave = () => {
    if (!pendingConfirm) return;
    const now = new Date().toISOString();
    const nextCode =
      editingProduct?.code ??
      `PRD-${String(products.length + 1).padStart(3, '0')}`;

    onSave({
      id: editingProduct ? editingProduct.id : `p-${Date.now()}`,
      code: nextCode,
      name: pendingConfirm.name,
      price: pendingConfirm.price,
      stock: pendingConfirm.stock,
      category: pendingConfirm.category,
      unit: pendingConfirm.unit,
      image: pendingConfirm.image,
      isPopular: pendingConfirm.isPopular,
      active: editingProduct ? editingProduct.active : true,
      createdAt: editingProduct ? editingProduct.createdAt : now,
      updatedAt: now,
    });

    setPendingConfirm(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-arang/50 backdrop-blur-[1px]"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-form-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[92vh] overflow-y-auto bg-kartu border border-kertas-border rounded-2xl p-5 sm:p-6 shadow-xl space-y-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="product-form-title" className="text-xl font-extrabold text-arang">
              {pendingConfirm
                ? 'Konfirmasi Simpan Produk'
                : editingProduct
                  ? 'Ubah Data Produk'
                  : 'Tambah Produk Baru'}
            </h2>
            <p className="text-xs text-abu mt-0.5">
              {pendingConfirm
                ? 'Periksa kembali data produk sebelum disimpan.'
                : 'Pilih gambar dari asset produk yang tersedia dan lengkapi detailnya.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="p-1.5 rounded-lg text-abu hover:bg-kertas-hangat cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {pendingConfirm ? (
          <div className="space-y-5">
            <div className="rounded-xl bg-kertas border border-kertas-border p-4 flex items-center gap-4">
              <div className="w-20 h-20 rounded-xl bg-kartu border border-kertas-border flex items-center justify-center shrink-0 overflow-hidden">
                <img
                  src={pendingConfirm.image}
                  alt={pendingConfirm.name}
                  className="w-full h-full object-contain p-1.5"
                />
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <p className="text-xs font-bold text-abu">
                  {pendingConfirm.category} · {pendingConfirm.unit} · Stok {pendingConfirm.stock}
                </p>
                <p className="font-bold text-arang text-base truncate">
                  {pendingConfirm.name}
                </p>
                <p className="text-xl font-extrabold text-cabai tabular-nums">
                  {formatRp(pendingConfirm.price)}
                </p>
              </div>
            </div>

            {editingProduct && editingProduct.price !== pendingConfirm.price && (
              <p className="text-xs bg-kunyit-soft text-kunyit-ink rounded-xl p-3 font-medium">
                Perubahan harga ini hanya berlaku untuk transaksi berikutnya. Transaksi final lama
                tidak berubah (AB-08).
              </p>
            )}

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingConfirm(null)}
                className="min-h-[44px] px-4 rounded-xl bg-kertas-hangat text-arang font-bold text-sm cursor-pointer"
              >
                Perbaiki
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 rounded-xl bg-kartu border border-cabai text-cabai font-bold text-sm cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmSave}
                className="min-h-[44px] px-5 rounded-xl bg-daun hover:bg-daun-dark text-white font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" strokeWidth={2.5} />
                Ya, Simpan
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleValidate} className="space-y-4">
            {/* Preview gambar terpilih + Unggah */}
            <div className="flex items-center gap-4 p-3 rounded-2xl bg-kertas border border-kertas-border">
              <div className="w-20 h-20 rounded-xl bg-kartu border border-kertas-border flex items-center justify-center shrink-0 overflow-hidden">
                <img
                  src={formImage}
                  alt="Pratinjau produk"
                  className="w-full h-full object-contain p-1.5"
                />
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="text-xs font-bold text-arang">Gambar Produk Terpilih</p>
                <p className="text-[11px] text-abu truncate">
                  Pilih salah satu asset produk di bawah atau unggah gambar baru.
                </p>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-kartu border border-kertas-border hover:border-cabai text-xs font-bold text-arang cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-cabai" />
                  <span>Unggah Gambar</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadImage}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            {/* Galeri Asset Produk */}
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-abu mb-2">
                Asset Produk Tersedia
              </span>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {PRODUCT_ASSET_PRESETS.map((preset) => {
                  const active = formImage === preset.src;
                  return (
                    <button
                      key={preset.src}
                      type="button"
                      onClick={() => setFormImage(preset.src)}
                      className={`group rounded-xl bg-kertas border-2 p-1.5 text-center transition-all cursor-pointer ${
                        active
                          ? 'border-cabai ring-2 ring-cabai/20 bg-cabai-soft/25'
                          : 'border-kertas-border hover:border-cabai/50'
                      }`}
                    >
                      <div className="aspect-square rounded-lg bg-kartu overflow-hidden flex items-center justify-center">
                        <img
                          src={preset.src}
                          alt={preset.label}
                          className="w-full h-full object-contain p-1"
                        />
                      </div>
                      <span className="mt-1 block text-[10px] font-bold text-arang truncate">
                        {preset.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="produk-nama"
                className="block text-sm font-bold text-arang mb-1.5"
              >
                Nama Produk
              </label>
              <input
                id="produk-nama"
                type="text"
                value={formName}
                onChange={(e) => {
                  setFormName(e.target.value);
                  setFormErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="Contoh: Minyak Goreng 1L"
                className={`w-full min-h-[46px] px-4 rounded-xl bg-kartu border-2 text-base text-arang focus:outline-none ${
                  formErrors.name
                    ? 'border-cabai'
                    : 'border-kertas-border focus:border-cabai'
                }`}
              />
              {formErrors.name && (
                <p className="mt-1.5 text-xs font-semibold text-cabai flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{formErrors.name}</span>
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="produk-harga"
                  className="block text-sm font-bold text-arang mb-1.5"
                >
                  Harga Jual (Rp)
                </label>
                <input
                  id="produk-harga"
                  type="text"
                  inputMode="numeric"
                  value={formPriceRaw ? formatNumberInput(Number(formPriceRaw)) : ''}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '');
                    setFormPriceRaw(digits.slice(0, 9));
                    setFormErrors((prev) => ({ ...prev, price: undefined }));
                  }}
                  placeholder="Contoh: 18.500"
                  className={`w-full min-h-[46px] px-4 rounded-xl bg-kartu border-2 text-lg font-extrabold text-arang tabular-nums focus:outline-none ${
                    formErrors.price
                      ? 'border-cabai'
                      : 'border-kertas-border focus:border-cabai'
                  }`}
                />
                {formErrors.price && (
                  <p className="mt-1.5 text-xs font-semibold text-cabai flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{formErrors.price}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="produk-stok"
                  className="block text-sm font-bold text-arang mb-1.5"
                >
                  Stok Tersedia
                </label>
                <input
                  id="produk-stok"
                  type="text"
                  inputMode="numeric"
                  value={formStockRaw}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '');
                    setFormStockRaw(digits.slice(0, 5));
                    setFormErrors((prev) => ({ ...prev, stock: undefined }));
                  }}
                  placeholder="Contoh: 24"
                  className={`w-full min-h-[46px] px-4 rounded-xl bg-kartu border-2 text-lg font-extrabold text-arang tabular-nums focus:outline-none ${
                    formErrors.stock
                      ? 'border-cabai'
                      : 'border-kertas-border focus:border-cabai'
                  }`}
                />
                {formErrors.stock && (
                  <p className="mt-1.5 text-xs font-semibold text-cabai flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{formErrors.stock}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="produk-kategori"
                  className="block text-sm font-bold text-arang mb-1.5"
                >
                  Kategori
                </label>
                <select
                  id="produk-kategori"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as ProductCategory)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl bg-kartu border-2 border-kertas-border text-sm font-bold text-arang focus:outline-none focus:border-cabai"
                >
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="produk-satuan"
                  className="block text-sm font-bold text-arang mb-1.5"
                >
                  Kemasan / Satuan
                </label>
                <input
                  id="produk-satuan"
                  type="text"
                  value={formUnit}
                  onChange={(e) => setFormUnit(e.target.value)}
                  placeholder="Contoh: Bungkus 85g / Botol 600ml"
                  className="w-full min-h-[46px] px-4 rounded-xl bg-kartu border-2 border-kertas-border text-sm text-arang focus:outline-none focus:border-cabai"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-kertas border border-kertas-border cursor-pointer">
              <input
                type="checkbox"
                checked={formPopular}
                onChange={(e) => setFormPopular(e.target.checked)}
                className="w-4 h-4 accent-cabai rounded"
              />
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-arang">
                <Flame className="w-4 h-4 text-kunyit" strokeWidth={2.25} />
                Tandai sebagai Produk Unggulan / Terlaris di Halaman Depan
              </span>
            </label>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[46px] px-4 rounded-xl bg-kartu border border-cabai text-cabai font-bold text-sm hover:bg-cabai-soft/50 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[46px] px-5 rounded-xl bg-cabai hover:bg-cabai-dark text-white font-bold text-sm transition-colors cursor-pointer"
              >
                Lanjut Simpan
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

interface ProductDeleteModalProps {
  targetProduct: Product | null;
  soldCount: number;
  onClose: () => void;
  onConfirm: (productId: string, hasSoldHistory: boolean) => void;
}

export const ProductDeleteModal: React.FC<ProductDeleteModalProps> = ({
  targetProduct,
  soldCount,
  onClose,
  onConfirm,
}) => {
  if (!targetProduct) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-arang/50 backdrop-blur-[1px]"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-product-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-kartu border border-kertas-border rounded-2xl p-6 shadow-xl space-y-4"
      >
        <div className="space-y-1.5">
          <h3 id="delete-product-title" className="text-xl font-extrabold text-arang">
            {soldCount > 0 ? 'Nonaktifkan Produk?' : 'Hapus Produk?'}
          </h3>
          {soldCount > 0 ? (
            <p className="text-sm text-abu">
              Produk <span className="font-bold text-arang">{targetProduct.name}</span> pernah
              terjual sebanyak <span className="font-bold text-arang">{soldCount} unit</span>.
              Sesuai aturan warung (AB-07), produk akan{' '}
              <span className="font-bold text-cabai">dinonaktifkan</span> agar tidak tampil di
              halaman depan maupun transaksi baru sementara riwayat transaksi lama tetap utuh.
            </p>
          ) : (
            <p className="text-sm text-abu">
              Produk <span className="font-bold text-arang">{targetProduct.name}</span> belum
              pernah terjual dan akan dihapus permanen dari daftar produk.
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 rounded-xl bg-kertas-hangat text-arang font-bold text-sm cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm(targetProduct.id, soldCount > 0);
              onClose();
            }}
            className="min-h-[44px] px-4 rounded-xl bg-cabai hover:bg-cabai-dark text-white font-bold text-sm cursor-pointer"
          >
            {soldCount > 0 ? 'Ya, Nonaktifkan' : 'Ya, Hapus Permanen'}
          </button>
        </div>
      </div>
    </div>
  );
};
