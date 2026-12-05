import React from 'react';
import {
  BarChart2,
  Bell,
  Clock,
  Home,
  Package,
  Settings,
  ShoppingCart,
} from 'lucide-react';
import { AppPage } from '../types';
import { formatTodayLabel } from '../utils/format';
import { WarungLogo } from './WarungLogo';

interface AppShellProps {
  currentPage: AppPage;
  draftItemCount: number;
  onNavigate: (page: AppPage) => void;
  children: React.ReactNode;
}

const SIDEBAR_ITEMS: Array<{
  id: AppPage;
  label: string;
  Icon: React.FC<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'beranda', label: 'Beranda', Icon: Home },
  { id: 'transaksi', label: 'Transaksi', Icon: ShoppingCart },
  { id: 'produk', label: 'Produk', Icon: Package },
  { id: 'rekap', label: 'Laporan', Icon: BarChart2 },
  { id: 'riwayat', label: 'Riwayat', Icon: Clock },
  { id: 'pengaturan', label: 'Pengaturan', Icon: Settings },
];

const MOBILE_ITEMS = SIDEBAR_ITEMS.slice(0, 5);

const PAGE_TITLES: Record<AppPage, string> = {
  beranda: 'Beranda',
  transaksi: 'Transaksi',
  pembayaran: 'Pembayaran Tunai',
  struk: 'Struk Transaksi',
  produk: 'Produk',
  rekap: 'Laporan',
  riwayat: 'Riwayat',
  pengaturan: 'Pengaturan',
};

export const AppShell: React.FC<AppShellProps> = ({
  currentPage,
  draftItemCount,
  onNavigate,
  children,
}) => {
  const effectiveActive: AppPage =
    currentPage === 'pembayaran'
      ? 'transaksi'
      : currentPage === 'struk'
        ? 'riwayat'
        : currentPage;

  return (
    <div className="min-h-screen bg-kertas text-arang flex">
      {/* Desktop Left Sidebar (Warung POS / Alfagift Style) */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-kartu border-r border-kertas-border z-30">
        <div className="px-5 py-5 border-b border-kertas-border">
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className="text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-cabai rounded-xl"
          >
            <WarungLogo size="md" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Menu utama">
          {SIDEBAR_ITEMS.map(({ id, label, Icon }) => {
            const isActive = effectiveActive === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className={`w-full px-3.5 py-3 rounded-xl text-sm font-bold flex items-center justify-between gap-3 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-cabai text-white shadow-xs'
                    : 'text-abu hover:text-arang hover:bg-kertas'
                }`}
              >
                <span className="inline-flex items-center gap-3">
                  <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={2} />
                  <span>{label}</span>
                </span>
                {id === 'transaksi' && draftItemCount > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold tabular-nums ${
                      isActive
                        ? 'bg-kunyit text-arang'
                        : 'bg-cabai-soft text-cabai'
                    }`}
                  >
                    {draftItemCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer: Pengelola Warung */}
        <div className="p-4 border-t border-kertas-border">
          <button
            type="button"
            onClick={() => onNavigate('pengaturan')}
            className="w-full p-2.5 rounded-xl bg-kertas hover:bg-kertas-hangat transition-colors flex items-center gap-3 text-left cursor-pointer"
          >
            <span className="w-9 h-9 rounded-full bg-cabai-soft text-cabai font-extrabold text-xs inline-flex items-center justify-center shrink-0">
              IN
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-extrabold text-arang truncate">Ibu Nursaimah</p>
              <p className="text-[11px] text-abu truncate">Pengelola Warung</p>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Sticky Header Bar */}
        <header className="no-print sticky top-0 z-20 bg-kartu/95 backdrop-blur-sm border-b border-kertas-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="lg:hidden">
                <WarungLogo size="sm" showText={false} />
              </div>
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-extrabold text-arang truncate">
                  {PAGE_TITLES[currentPage]}
                </h2>
                <p className="text-[11px] text-abu truncate hidden sm:block">
                  Warung Ucok Rambe · {formatTodayLabel()}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {draftItemCount > 0 && currentPage !== 'transaksi' && (
                <button
                  type="button"
                  onClick={() => onNavigate('transaksi')}
                  className="px-3 py-1.5 rounded-full bg-kunyit-soft text-kunyit-ink border border-kunyit/30 text-xs font-bold tabular-nums inline-flex items-center gap-1.5 cursor-pointer hover:brightness-95"
                >
                  <ShoppingCart className="w-3.5 h-3.5" strokeWidth={2.25} />
                  <span>{draftItemCount} di keranjang</span>
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  onNavigate(draftItemCount > 0 ? 'transaksi' : 'riwayat')
                }
                aria-label="Notifikasi aktivitas"
                className="relative w-10 h-10 rounded-xl bg-kertas border border-kertas-border text-arang inline-flex items-center justify-center hover:bg-kertas-hangat transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" strokeWidth={2} />
                {draftItemCount > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-cabai" />
                )}
              </button>

              <button
                type="button"
                onClick={() => onNavigate('pengaturan')}
                aria-label="Pengaturan"
                className="lg:hidden w-10 h-10 rounded-xl bg-kertas border border-kertas-border text-arang inline-flex items-center justify-center hover:bg-kertas-hangat transition-colors cursor-pointer"
              >
                <Settings className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-kartu border-t border-kertas-border px-2 py-1.5 flex items-center justify-around shadow-lg"
        aria-label="Navigasi bawah"
      >
        {MOBILE_ITEMS.map(({ id, label, Icon }) => {
          const isActive = effectiveActive === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className={`relative flex-1 py-2 px-1 rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition-colors cursor-pointer ${
                isActive ? 'text-cabai bg-cabai-soft/60' : 'text-abu'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" strokeWidth={2} />
                {id === 'transaksi' && draftItemCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-cabai text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                    {draftItemCount}
                  </span>
                )}
              </div>
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
