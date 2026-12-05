import React, { useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { PaymentSummaryCard } from '../components/PaymentSummaryCard';
import { DraftTransaction } from '../types';
import { formatNumberInput, formatRp } from '../utils/format';

interface PembayaranPageProps {
  draft: DraftTransaction;
  onBackToDraft: () => void;
  onCompletePayment: (amountReceived: number) => void;
}

const QUICK_NOMINALS = [10000, 20000, 50000, 100000, 200000];
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '000', '0'];

export const PembayaranPage: React.FC<PembayaranPageProps> = ({
  draft,
  onBackToDraft,
  onCompletePayment,
}) => {
  const totalAmount = useMemo(
    () => draft.items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0),
    [draft.items]
  );
  const itemCount = useMemo(
    () => draft.items.reduce((sum, item) => sum + item.qty, 0),
    [draft.items]
  );

  // Raw digits stay in state; the formatted value is only shown while blurred
  // so the caret never jumps on every keystroke.
  const [cashDigits, setCashDigits] = useState<string>('');
  const [cashFocused, setCashFocused] = useState(false);
  const [failedMessage, setFailedMessage] = useState<string | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const amountReceived = Number(cashDigits || 0);
  const diff = amountReceived - totalAmount;
  const isSufficient = totalAmount > 0 && amountReceived >= totalAmount;

  const appendDigits = (val: string) => {
    setFailedMessage(null);
    setCashDigits((prev) => {
      const base = prev === '0' ? '' : prev;
      const next = base + val;
      if (next.length > 9) return prev;
      return next;
    });
  };

  const handleBackspace = () => {
    setFailedMessage(null);
    setCashDigits((prev) => (prev.length <= 1 ? '' : prev.slice(0, -1)));
  };

  const handleAttemptPay = () => {
    if (draft.items.length === 0 || totalAmount <= 0) return;

    if (!cashDigits || amountReceived <= 0) {
      setFailedMessage(
        `Pembayaran gagal: masukkan jumlah uang tunai yang diterima (minimal ${formatRp(totalAmount)}).`
      );
      return;
    }

    if (amountReceived < totalAmount) {
      const shortage = totalAmount - amountReceived;
      setFailedMessage(
        `Pembayaran gagal: uang kurang ${formatRp(shortage)}. Transaksi belum disimpan dan daftar belanja tetap dipertahankan.`
      );
      return;
    }

    setFailedMessage(null);
    setShowConfirmModal(true);
  };

  const setExactCash = () => {
    setFailedMessage(null);
    setCashDigits(String(totalAmount));
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-arang">Pembayaran Tunai</h1>
          <p className="mt-1 text-sm text-abu">
            {itemCount} item · total {formatRp(totalAmount)}
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToDraft}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cabai"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali belanja
        </button>
      </header>

      {failedMessage && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-red-200 border-l-4 bg-red-50 p-4 text-red-800 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="font-bold">Pembayaran gagal</p>
            <p className="text-sm text-red-700">{failedMessage}</p>
          </div>
          <button
            type="button"
            onClick={setExactCash}
            className="min-h-10 shrink-0 rounded-lg border border-red-300 bg-white px-3 text-sm font-semibold text-red-800 hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
          >
            Isi Uang Pas
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
          <PaymentSummaryCard
            items={draft.items}
            total={totalAmount}
            amountReceived={amountReceived}
            showPaymentStatus={true}
          />
        </div>

        <section
          aria-label="Input uang tunai"
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:col-span-7"
        >
          <div>
            <label
              htmlFor="uang-diterima-input"
              className="mb-2 block text-sm font-bold text-arang"
            >
              Uang diterima (Rp)
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-slate-500">
                Rp
              </span>
              <input
                id="uang-diterima-input"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={cashFocused ? cashDigits : formatNumberInput(amountReceived)}
                onChange={(e) => {
                  setFailedMessage(null);
                  setCashDigits(e.target.value.replace(/\D/g, '').slice(0, 9));
                }}
                onFocus={() => setCashFocused(true)}
                onBlur={() => setCashFocused(false)}
                placeholder="0"
                aria-describedby="cash-hint"
                className={`min-h-[72px] w-full rounded-xl border-2 bg-slate-50 py-3 pl-14 pr-24 text-right text-3xl font-extrabold tabular-nums text-arang outline-none transition focus:bg-white focus:ring-4 focus:ring-cabai/10 ${
                  cashDigits !== '' && !isSufficient
                    ? 'border-red-400 focus:border-red-500'
                    : 'border-slate-200 focus:border-cabai'
                }`}
              />
              {cashDigits !== '' && (
                <button
                  type="button"
                  onClick={() => {
                    setCashDigits('');
                    setFailedMessage(null);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-600"
                >
                  Hapus
                </button>
              )}
            </div>
            <p
              id="cash-hint"
              className={`mt-2 min-h-5 text-sm font-medium ${
                cashDigits === '' ? 'text-slate-500' : isSufficient ? 'text-green-700' : 'text-red-700'
              }`}
            >
              {cashDigits === ''
                ? 'Masukkan uang tunai atau pilih nominal.'
                : isSufficient
                  ? `Uang cukup · kembalian ${formatRp(diff)}`
                  : `Kurang ${formatRp(Math.abs(diff))} dari total belanja.`}
            </p>
          </div>

          <div>
            <span id="nominal-cepat" className="mb-2 block text-sm font-bold text-arang">
              Nominal cepat
            </span>
            <div className="grid grid-cols-3 gap-2" aria-labelledby="nominal-cepat">
              <button
                type="button"
                onClick={setExactCash}
                className="min-h-11 rounded-xl border border-cabai/30 bg-red-50 px-2 text-xs font-bold text-red-800 transition hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cabai sm:text-sm"
              >
                Uang pas
              </button>
              {QUICK_NOMINALS.map((nom) => (
                <button
                  key={nom}
                  type="button"
                  onClick={() => {
                    setFailedMessage(null);
                    setCashDigits(String(nom));
                  }}
                  className="min-h-11 rounded-xl border border-slate-200 bg-white px-2 text-xs font-semibold tabular-nums text-slate-800 transition hover:border-cabai/40 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cabai sm:text-sm"
                >
                  {formatRp(nom)}
                </button>
              ))}
            </div>
          </div>

          <div
            role="group"
            aria-label="Keypad angka"
            className="grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-2"
          >
            {KEYS.map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => appendDigits(digit)}
                aria-label={digit === '000' ? 'Tambah tiga nol' : `Angka ${digit}`}
                className="min-h-12 rounded-lg border border-slate-200 bg-white text-lg font-bold tabular-nums text-slate-800 shadow-sm transition hover:border-cabai/40 hover:bg-red-50 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cabai"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Hapus satu digit"
              className="min-h-12 rounded-lg border border-slate-300 bg-slate-50 text-sm font-semibold text-slate-700 transition hover:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-600"
            >
              Hapus
            </button>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row">
            <button
              type="button"
              onClick={onBackToDraft}
              className="min-h-12 rounded-xl border border-slate-300 bg-white px-5 font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cabai sm:min-w-[120px]"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleAttemptPay}
              className="min-h-12 flex-1 rounded-xl bg-cabai px-5 font-bold text-white shadow-sm transition hover:bg-cabai-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cabai"
            >
              Bayar Tunai
            </button>
          </div>
        </section>
      </div>

      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4"
          role="presentation"
          onClick={() => setShowConfirmModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-pay-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6"
          >
            <div>
              <h3 id="confirm-pay-title" className="text-xl font-bold text-arang">
                Konfirmasi pembayaran tunai
              </h3>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Pastikan uang tunai sudah diterima. Transaksi akan disimpan sebagai transaksi final.
              </p>
            </div>

            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-sm text-slate-600">Total belanja</span>
                <span className="font-semibold tabular-nums text-arang">
                  {formatRp(totalAmount)}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-sm text-slate-600">Uang diterima</span>
                <span className="font-semibold tabular-nums text-arang">
                  {formatRp(amountReceived)}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-t border-slate-200 pt-3">
                <span className="font-bold text-green-700">Kembalian</span>
                <span className="text-lg font-extrabold tabular-nums text-green-700">
                  {formatRp(Math.max(0, diff))}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowConfirmModal(false);
                  onBackToDraft();
                }}
                className="min-h-12 rounded-xl border border-slate-300 bg-white px-4 font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cabai sm:min-w-36"
              >
                Batal &amp; kembali
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowConfirmModal(false);
                  onCompletePayment(amountReceived);
                }}
                className="min-h-12 rounded-xl bg-green-700 px-5 font-bold text-white shadow-sm transition hover:bg-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
              >
                Konfirmasi &amp; selesaikan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
