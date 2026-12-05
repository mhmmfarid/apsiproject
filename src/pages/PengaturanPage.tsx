import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronRight,
  DatabaseBackup,
  Download,
  HelpCircle,
  Info,
  RotateCcw,
  Store,
  X,
} from 'lucide-react';
import { DraftTransaction, Product, Transaction } from '../types';

interface PengaturanPageProps {
  products: Product[];
  draft: DraftTransaction;
  transactions: Transaction[];
  onResetDemoData: () => void;
}

type InfoModalType = 'info' | 'panduan' | 'tentang' | null;

export const PengaturanPage: React.FC<PengaturanPageProps> = ({
  products,
  draft,
  transactions,
  onResetDemoData,
}) => {
  const [activeModal, setActiveModal] = useState<InfoModalType>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [backupNotice, setBackupNotice] = useState('');

  const handleExportBackup = () => {
    const payload = {
      app: 'Sistem Informasi Penjualan Warung Ucok Rambe',
      exportedAt: new Date().toISOString(),
      d1_products: products,
      d2_transactions: transactions,
      d3_draft: draft,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cadangan-warung-ucok-rambe-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setBackupNotice('File cadangan JSON berhasil diunduh.');
    setTimeout(() => setBackupNotice(''), 3500);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-arang tracking-tight">
          Pengaturan
        </h1>
        <p className="text-xs sm:text-sm text-abu">
          Profil pengelola warung, cadangan data lokal, dan panduan penggunaan.
        </p>
      </div>

      {backupNotice && (
        <div className="rounded-xl bg-daun-soft text-daun px-4 py-3 text-sm font-bold flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{backupNotice}</span>
        </div>
      )}

      {/* Akun Section (matching bottom 2nd screen) */}
      <section className="space-y-2">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-abu px-1">
          Akun
        </h2>
        <div className="bg-kartu border border-kertas-border rounded-2xl p-4 shadow-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <span className="w-11 h-11 rounded-full bg-cabai-soft text-cabai font-extrabold text-sm inline-flex items-center justify-center shrink-0">
              IN
            </span>
            <div>
              <p className="text-sm sm:text-base font-extrabold text-arang">
                Ibu Nursaimah
              </p>
              <p className="text-xs text-abu">Pengelola Warung · Aktor A-01</p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-daun-soft text-daun text-xs font-bold">
            Aktif
          </span>
        </div>
      </section>

      {/* Aplikasi Section */}
      <section className="space-y-2">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-abu px-1">
          Aplikasi
        </h2>
        <div className="bg-kartu border border-kertas-border rounded-2xl divide-y divide-kertas-border shadow-xs overflow-hidden">
          <button
            type="button"
            onClick={() => setActiveModal('info')}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-kertas/70 text-left transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-kertas-hangat text-arang inline-flex items-center justify-center">
                <Store className="w-4 h-4" />
              </span>
              <span className="text-sm font-bold text-arang">Informasi Warung &amp; Rilis</span>
            </span>
            <ChevronRight className="w-4 h-4 text-abu-halus" />
          </button>

          <button
            type="button"
            onClick={handleExportBackup}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-kertas/70 text-left transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-daun-soft text-daun inline-flex items-center justify-center">
                <Download className="w-4 h-4" />
              </span>
              <span>
                <span className="text-sm font-bold text-arang block">
                  Cadangan Data (Unduh JSON)
                </span>
                <span className="text-xs text-abu">
                  Simpan salinan D1 Produk &amp; D2 Transaksi Final
                </span>
              </span>
            </span>
            <DatabaseBackup className="w-4 h-4 text-abu-halus" />
          </button>

          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-cabai-soft/35 text-left transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-cabai-soft text-cabai inline-flex items-center justify-center">
                <RotateCcw className="w-4 h-4" />
              </span>
              <span>
                <span className="text-sm font-bold text-cabai block">
                  Reset Data Demo ke Awal
                </span>
                <span className="text-xs text-abu">
                  Mengembalikan daftar produk &amp; transaksi contoh awal
                </span>
              </span>
            </span>
            <ChevronRight className="w-4 h-4 text-abu-halus" />
          </button>
        </div>
      </section>

      {/* Bantuan Section */}
      <section className="space-y-2">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-abu px-1">
          Bantuan
        </h2>
        <div className="bg-kartu border border-kertas-border rounded-2xl divide-y divide-kertas-border shadow-xs overflow-hidden">
          <button
            type="button"
            onClick={() => setActiveModal('panduan')}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-kertas/70 text-left transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-kunyit-soft text-kunyit-ink inline-flex items-center justify-center">
                <BookOpen className="w-4 h-4" />
              </span>
              <span className="text-sm font-bold text-arang">Panduan Penggunaan Kasir</span>
            </span>
            <ChevronRight className="w-4 h-4 text-abu-halus" />
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('tentang')}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-kertas/70 text-left transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 inline-flex items-center justify-center">
                <HelpCircle className="w-4 h-4" />
              </span>
              <span className="text-sm font-bold text-arang">Tentang Aplikasi (APSI)</span>
            </span>
            <ChevronRight className="w-4 h-4 text-abu-halus" />
          </button>
        </div>
      </section>

      {/* Info Modal */}
      {activeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-arang/50 backdrop-blur-[1px]"
          role="presentation"
          onClick={() => setActiveModal(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-kartu border border-kertas-border rounded-2xl p-6 shadow-xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <Info className="w-5 h-5 text-cabai" />
                <h3 className="text-lg font-extrabold text-arang">
                  {activeModal === 'info'
                    ? 'Informasi Warung'
                    : activeModal === 'panduan'
                      ? 'Panduan Penggunaan'
                      : 'Tentang Aplikasi'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-1 rounded-lg text-abu hover:bg-kertas-hangat cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {activeModal === 'info' && (
              <div className="text-sm text-abu space-y-2">
                <p>
                  <strong className="text-arang">Nama Usaha:</strong> Warung Ucok Rambe (berdiri
                  2017)
                </p>
                <p>
                  <strong className="text-arang">Pengelola:</strong> Ibu Nursaimah &amp; suami
                </p>
                <p>
                  <strong className="text-arang">Metode Pembayaran:</strong> Tunai (Rilis 1)
                </p>
                <p>
                  <strong className="text-arang">Data Tersimpan:</strong> {products.length} produk
                  (D1), {transactions.length} transaksi final (D2).
                </p>
              </div>
            )}

            {activeModal === 'panduan' && (
              <ol className="text-sm text-abu space-y-2 list-decimal pl-5">
                <li>
                  Buka menu <strong className="text-arang">Produk</strong> untuk menambah atau
                  memperbarui harga barang (D1).
                </li>
                <li>
                  Buka menu <strong className="text-arang">Transaksi</strong>, ketuk produk untuk
                  masuk ke Keranjang Sementara (D3), lalu tekan{' '}
                  <strong className="text-arang">Lanjutkan</strong>.
                </li>
                <li>
                  Masukkan <strong className="text-arang">Uang diterima (Rp)</strong> pada layar
                  Pembayaran Tunai dan konfirmasi untuk menyimpan ke D2.
                </li>
                <li>
                  Cek <strong className="text-arang">Laporan</strong> (barang keluar per produk)
                  dan <strong className="text-arang">Riwayat</strong> (uang masuk).
                </li>
              </ol>
            )}

            {activeModal === 'tentang' && (
              <div className="text-sm text-abu space-y-2">
                <p>
                  <strong className="text-arang">Sistem Informasi Penjualan Warung Ucok Rambe</strong>{' '}
                  dirancang oleh <strong className="text-arang">Kelompok 9 — 3SI01 APSI Pagi</strong>,
                  STT Terpadu Nurul Fikri.
                </p>
                <p>
                  Saat ini berjalan pada mode <strong>Frontend Interaktif</strong>, dengan kerangka
                  struktur <strong>Laravel + Inertia.js</strong> tersedia di folder{' '}
                  <code className="text-xs bg-kertas-hangat px-1.5 py-0.5 rounded">backend/</code>.
                </p>
              </div>
            )}

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="min-h-[42px] px-5 rounded-xl bg-cabai text-white font-bold text-sm cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Demo Confirm */}
      {showResetConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-arang/50 backdrop-blur-[1px]"
          role="presentation"
          onClick={() => setShowResetConfirm(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-kartu border border-kertas-border rounded-2xl p-6 shadow-xl space-y-4"
          >
            <h3 className="text-xl font-extrabold text-arang">Reset Data Demo?</h3>
            <p className="text-sm text-abu">
              Seluruh perubahan produk, keranjang sementara, dan riwayat transaksi di browser ini
              akan dikembalikan ke data contoh awal.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="min-h-[44px] px-4 rounded-xl bg-kertas-hangat text-arang font-bold text-sm cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setShowResetConfirm(false);
                  setBackupNotice('Data demo berhasil dikembalikan ke kondisi awal.');
                }}
                className="min-h-[44px] px-4 rounded-xl bg-cabai text-white font-bold text-sm cursor-pointer"
              >
                Ya, Reset Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
