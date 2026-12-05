import { useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { createSeedTransactions, SEED_DRAFT, SEED_PRODUCTS } from './data/seed';
import { BerandaPage } from './pages/BerandaPage';
import { PembayaranPage } from './pages/PembayaranPage';
import { PengaturanPage } from './pages/PengaturanPage';
import { ProdukPage } from './pages/ProdukPage';
import { RekapPage } from './pages/RekapPage';
import { RiwayatPage } from './pages/RiwayatPage';
import { StrukPage } from './pages/StrukPage';
import { TransaksiPage } from './pages/TransaksiPage';
import {
  loadDraft,
  loadProducts,
  loadTransactions,
  saveDraft,
  saveProducts,
  saveTransactions,
} from './storage';
import { AppPage, DraftTransaction, Product, Transaction } from './types';

export default function App() {
  const [page, setPage] = useState<AppPage>('beranda');
  const [products, setProducts] = useState<Product[]>(() => loadProducts());
  const [draft, setDraft] = useState<DraftTransaction>(() => loadDraft());
  const [transactions, setTransactions] = useState<Transaction[]>(() => loadTransactions());
  const [activeReceipt, setActiveReceipt] = useState<Transaction | null>(null);

  useEffect(() => {
    saveProducts(products);
  }, [products]);

  useEffect(() => {
    saveDraft(draft);
  }, [draft]);

  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  const draftItemCount = draft.items.reduce((sum, item) => sum + item.qty, 0);

  const handleAddProductToDraft = (product: Product, qty = 1) => {
    const now = new Date().toISOString();
    setDraft((prev) => {
      const existing = prev.items.find((item) => item.productId === product.id);
      if (existing) {
        return {
          items: prev.items.map((item) =>
            item.productId === product.id
              ? { ...item, qty: item.qty + qty }
              : item
          ),
          updatedAt: now,
        };
      }
      return {
        items: [
          ...prev.items,
          {
            productId: product.id,
            productCode: product.code,
            name: product.name,
            unitPrice: product.price,
            image: product.image,
            unit: product.unit,
            qty,
          },
        ],
        updatedAt: now,
      };
    });
  };

  const handleUpdateDraftQty = (productId: string, nextQty: number) => {
    const now = new Date().toISOString();
    setDraft((prev) => ({
      items: prev.items.map((item) =>
        item.productId === productId ? { ...item, qty: nextQty } : item
      ),
      updatedAt: now,
    }));
  };

  const handleRemoveDraftItem = (productId: string) => {
    const now = new Date().toISOString();
    setDraft((prev) => {
      const filtered = prev.items.filter((item) => item.productId !== productId);
      return {
        items: filtered,
        updatedAt: filtered.length > 0 ? now : null,
      };
    });
  };

  const handleCancelDraft = () => {
    setDraft({ items: [], updatedAt: null });
  };

  const handleCompletePayment = (amountReceived: number) => {
    if (draft.items.length === 0) return;

    const details = draft.items.map((item) => ({
      productId: item.productId,
      productCode: item.productCode,
      name: item.name,
      unitPrice: item.unitPrice,
      qty: item.qty,
      subtotal: item.unitPrice * item.qty,
    }));

    const total = details.reduce((sum, item) => sum + item.subtotal, 0);
    if (amountReceived < total) return;

    const nextSeq = transactions.length + 1;
    const code = `TRX-${String(nextSeq).padStart(3, '0')}`;

    const finalTx: Transaction = {
      id: `tx-${Date.now()}`,
      code,
      createdAt: new Date().toISOString(),
      items: details,
      total,
      paymentMethod: 'tunai',
      amountPaid: amountReceived,
      change: amountReceived - total,
    };

    const qtyBoughtByProductId = new Map<string, number>();
    draft.items.forEach((item) => {
      qtyBoughtByProductId.set(
        item.productId,
        (qtyBoughtByProductId.get(item.productId) ?? 0) + item.qty
      );
    });

    setProducts((prev) =>
      prev.map((p) => {
        const bought = qtyBoughtByProductId.get(p.id);
        if (!bought || typeof p.stock !== 'number') return p;
        return { ...p, stock: Math.max(0, p.stock - bought) };
      })
    );

    setTransactions((prev) => [finalTx, ...prev]);
    setDraft({ items: [], updatedAt: null });
    setActiveReceipt(finalTx);
    setPage('struk');
  };

  const handleSaveProduct = (updated: Product) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === updated.id);
      if (exists) {
        return prev.map((p) => (p.id === updated.id ? updated : p));
      }
      return [updated, ...prev];
    });
  };

  const handleDeleteOrDeactivateProduct = (
    productId: string,
    hasSoldHistory: boolean
  ) => {
    if (hasSoldHistory) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === productId
            ? { ...p, active: false, updatedAt: new Date().toISOString() }
            : p
        )
      );
    } else {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    }
    setDraft((prev) => ({
      items: prev.items.filter((item) => item.productId !== productId),
      updatedAt: prev.items.length > 0 ? new Date().toISOString() : null,
    }));
  };

  const handleReactivateProduct = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? { ...p, active: true, updatedAt: new Date().toISOString() }
          : p
      )
    );
  };

  const handleViewReceipt = (tx: Transaction) => {
    setActiveReceipt(tx);
    setPage('struk');
  };

  const handleResetDemoData = () => {
    setProducts(SEED_PRODUCTS);
    setDraft(SEED_DRAFT);
    setTransactions(createSeedTransactions());
    setActiveReceipt(null);
  };

  return (
    <AppShell
      currentPage={page}
      draftItemCount={draftItemCount}
      onNavigate={setPage}
    >
      {page === 'beranda' && (
        <BerandaPage
          products={products}
          draft={draft}
          transactions={transactions}
          onNavigate={setPage}
          onViewReceipt={handleViewReceipt}
          onAddProductToDraft={handleAddProductToDraft}
          onUpdateDraftQty={handleUpdateDraftQty}
          onRemoveDraftItem={handleRemoveDraftItem}
          onSaveProduct={handleSaveProduct}
          onDeleteOrDeactivateProduct={handleDeleteOrDeactivateProduct}
        />
      )}

      {page === 'transaksi' && (
        <TransaksiPage
          products={products}
          draft={draft}
          onAddProduct={handleAddProductToDraft}
          onUpdateQty={handleUpdateDraftQty}
          onRemoveItem={handleRemoveDraftItem}
          onCancelTransaction={handleCancelDraft}
          onProceedToPay={() => setPage('pembayaran')}
        />
      )}

      {page === 'pembayaran' && (
        <PembayaranPage
          draft={draft}
          onBackToDraft={() => setPage('transaksi')}
          onCompletePayment={handleCompletePayment}
        />
      )}

      {page === 'struk' && activeReceipt && (
        <StrukPage
          transaction={activeReceipt}
          onNewTransaction={() => setPage('transaksi')}
          onBackToHistory={() => setPage('riwayat')}
        />
      )}

      {page === 'produk' && (
        <ProdukPage
          products={products}
          transactions={transactions}
          onSaveProduct={handleSaveProduct}
          onDeleteOrDeactivateProduct={handleDeleteOrDeactivateProduct}
          onReactivateProduct={handleReactivateProduct}
        />
      )}

      {page === 'rekap' && (
        <RekapPage products={products} transactions={transactions} />
      )}

      {page === 'riwayat' && (
        <RiwayatPage
          transactions={transactions}
          onViewReceipt={handleViewReceipt}
        />
      )}

      {page === 'pengaturan' && (
        <PengaturanPage
          products={products}
          draft={draft}
          transactions={transactions}
          onResetDemoData={handleResetDemoData}
        />
      )}
    </AppShell>
  );
}
