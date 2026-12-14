import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { AnimatedNumber } from './components/AnimatedNumber';
import {
  CatalogModal,
  NewOrderModal,
  OrderDetailModal,
  ProductDetailModal,
  QuotaModal,
} from './components/DashboardModals';
import { ProductImage } from './components/ProductImage';
import { RevenueChart } from './components/RevenueChart';
import {
  CLAY_PRODUCTS,
  INITIAL_SCULPTORS,
  INITIAL_TRANSACTIONS,
  PERIOD_DATA,
  formatRupiah,
  type ClayProduct,
  type ClayTransaction,
  type OrderStatus,
  type PeriodKey,
  type SculptorMember,
} from './data/studioData';

const STORAGE_KEY = 'claycraft_studio_dashboard_v1';

interface PersistedState {
  transactions: ClayTransaction[];
  sculptors: SculptorMember[];
  totalQuota: number;
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (
        Array.isArray(parsed.transactions) &&
        Array.isArray(parsed.sculptors) &&
        typeof parsed.totalQuota === 'number'
      ) {
        return {
          transactions: parsed.transactions,
          sculptors: parsed.sculptors,
          totalQuota: parsed.totalQuota,
        };
      }
    }
  } catch {
    // Ignore storage read errors and fall back to defaults
  }
  return {
    transactions: INITIAL_TRANSACTIONS,
    sculptors: INITIAL_SCULPTORS,
    totalQuota: 40,
  };
}

export default function App() {
  const [initial] = useState<PersistedState>(() => loadInitialState());
  const [transactions, setTransactions] = useState<ClayTransaction[]>(initial.transactions);
  const [sculptors, setSculptors] = useState<SculptorMember[]>(initial.sculptors);
  const [totalQuota, setTotalQuota] = useState<number>(initial.totalQuota);

  const [period, setPeriod] = useState<PeriodKey>('30d');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Modal states
  const [newOrderOpen, setNewOrderOpen] = useState(false);
  const [preselectedProduct, setPreselectedProduct] = useState<ClayProduct | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [quotaModalOpen, setQuotaModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<ClayProduct | null>(null);
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const payload: PersistedState = { transactions, sculptors, totalQuota };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [transactions, sculptors, totalQuota]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => setToastMessage(msg);

  // Compute delta adjustments from newly added/removed transactions relative to INITIAL_TRANSACTIONS
  const transactionDelta = useMemo(() => {
    const initialSum = INITIAL_TRANSACTIONS.reduce((acc, t) => acc + t.amount, 0);
    const currentSum = transactions.reduce((acc, t) => acc + t.amount, 0);
    const countDiff = transactions.length - INITIAL_TRANSACTIONS.length;
    const initialSculpting = INITIAL_TRANSACTIONS.filter((t) => t.status === 'Sculpting').length;
    const currentSculpting = transactions.filter((t) => t.status === 'Sculpting').length;
    const initialQueue = INITIAL_TRANSACTIONS.filter((t) => t.status === 'Antrean').length;
    const currentQueue = transactions.filter((t) => t.status === 'Antrean').length;

    return {
      amountDiff: currentSum - initialSum,
      countDiff,
      sculptingDiff: currentSculpting - initialSculpting,
      queueDiff: currentQueue - initialQueue,
    };
  }, [transactions]);

  const snapshot = PERIOD_DATA[period];

  const totalAssignedFigures = useMemo(
    () => sculptors.reduce((acc, s) => acc + s.figures, 0),
    [sculptors],
  );
  const remainingSlots = Math.max(0, totalQuota - totalAssignedFigures);
  const overallQuotaPct = Math.min(100, Math.round((totalAssignedFigures / Math.max(1, totalQuota)) * 100));

  const computedRevenue = Math.max(0, snapshot.revenue + transactionDelta.amountDiff);
  const computedTxCount = Math.max(0, snapshot.transactionCount + transactionDelta.countDiff);
  const computedActiveOrders =
    period === '30d'
      ? Math.max(0, totalAssignedFigures)
      : Math.max(0, snapshot.activeOrders + transactionDelta.sculptingDiff + transactionDelta.queueDiff);
  const computedQuotaLabel = period === '30d' ? `${overallQuotaPct}% kuota` : snapshot.quotaLabel;
  const computedSculpting = Math.max(0, snapshot.sculptingCount + transactionDelta.sculptingDiff);
  const computedQueue = Math.max(0, snapshot.queueCount + transactionDelta.queueDiff);
  const computedAov =
    transactionDelta.countDiff === 0 && transactionDelta.amountDiff === 0
      ? snapshot.aov
      : Math.round(computedRevenue / Math.max(1, computedTxCount));

  const filteredTransactions = useMemo(() => {
    if (statusFilter === 'all') return transactions;
    return transactions.filter((t) => t.status === statusFilter);
  }, [transactions, statusFilter]);

  const selectedOrder = useMemo(
    () => transactions.find((t) => t.id === selectedOrderId) ?? null,
    [transactions, selectedOrderId],
  );

  const featuredProducts = useMemo(() => CLAY_PRODUCTS.filter((p) => p.featured), []);
  const totalFeaturedUnits = useMemo(
    () => featuredProducts.reduce((acc, p) => acc + p.units, 0),
    [featuredProducts],
  );

  const handleCreateOrder = (input: Omit<ClayTransaction, 'id' | 'date'>) => {
    const maxNumericId = transactions.reduce((max, item) => {
      const n = Number(item.id.replace(/[^\d]/g, ''));
      return Number.isFinite(n) && n > max ? n : max;
    }, 2084);
    const nextOrder: ClayTransaction = {
      ...input,
      id: `#CF-${maxNumericId + 1}`,
      date: '14 Des 2026',
    };
    setTransactions((prev) => [nextOrder, ...prev]);

    if (input.status !== 'Selesai') {
      setSculptors((prev) =>
        prev.map((m) =>
          m.name === input.sculptor
            ? { ...m, figures: m.figures + 1, initialPct: undefined }
            : m,
        ),
      );
    }

    showToast(`Pesanan ${nextOrder.id} atas nama ${nextOrder.customer} berhasil dicatat.`);
  };

  const handleUpdateOrderStatus = (id: string, nextStatus: OrderStatus) => {
    setTransactions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item)),
    );
    showToast(`Status ${id} diperbarui menjadi ${nextStatus}.`);
  };

  const handleUpdateOrderSculptor = (id: string, nextSculptor: string) => {
    setTransactions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, sculptor: nextSculptor } : item)),
    );
    showToast(`Sculptor untuk ${id} dialihkan ke ${nextSculptor}.`);
  };

  const handleDeleteOrder = (id: string) => {
    setTransactions((prev) => prev.filter((item) => item.id !== id));
    showToast(`Transaksi ${id} dihapus dari daftar.`);
  };

  const handleExportReport = () => {
    const headerLines = [
      'Claycraft Studio — Laporan Penjualan',
      `Periode,${snapshot.label}`,
      `Total Omzet,${formatRupiah(computedRevenue)}`,
      `Pesanan Aktif,${computedActiveOrders} figur`,
      `Rata-rata Nilai Order,${formatRupiah(computedAov)}`,
      `Konversi Prospek,${snapshot.conv}`,
      '',
      'ID,Pelanggan,Figur,Status,Sculptor,Tanggal,Nilai (Rp)',
    ];
    const rowLines = transactions.map((t) => {
      const safe = (v: string) => `"${v.replace(/"/g, '""')}"`;
      return [
        safe(t.id),
        safe(t.customer),
        safe(t.figure),
        safe(t.status),
        safe(t.sculptor),
        safe(t.date),
        String(t.amount),
      ].join(',');
    });
    const csvContent = '\uFEFF' + [...headerLines, ...rowLines].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `claycraft-studio-laporan-${period}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Laporan periode ${snapshot.label} berhasil diunduh (.csv).`);
  };

  const openNewOrder = (product: ClayProduct | null = null) => {
    setPreselectedProduct(product);
    setNewOrderOpen(true);
  };

  const renderStatusBadge = (status: OrderStatus) => {
    if (status === 'Selesai') {
      return (
        <span
          role="status"
          className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-primary/10 text-primary border border-outline-variant font-label text-label-sm whitespace-nowrap"
        >
          Selesai
        </span>
      );
    }
    if (status === 'Sculpting') {
      return (
        <span
          role="status"
          className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-surface-container-highest text-on-surface border border-outline-variant font-label text-label-sm whitespace-nowrap"
        >
          Sculpting
        </span>
      );
    }
    return (
      <span
        role="status"
        className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-transparent text-on-surface-variant border border-outline font-label text-label-sm whitespace-nowrap"
      >
        Antrean
      </span>
    );
  };

  const convNumeric = useMemo(() => {
    const num = parseFloat(snapshot.conv.replace('%', '').replace(',', '.'));
    return Number.isFinite(num) ? num : 0;
  }, [snapshot.conv]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface font-body">
      {/* Mobile & Tablet Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-surface-container-lowest border-b border-outline-variant px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Buka menu navigasi"
            className="inline-flex items-center justify-center w-9 h-9 rounded bg-surface-container text-on-surface border border-outline-variant transition-colors duration-120 ease-out hover:bg-surface-container-high"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              menu
            </span>
          </button>
          <div className="flex items-center gap-gutter-sm">
            <div className="w-7 h-7 rounded bg-primary text-on-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                deployed_code
              </span>
            </div>
            <span className="font-headline text-title-md text-primary tracking-tight whitespace-nowrap">
              CLAYCRAFT
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => openNewOrder(null)}
          className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-120 ease-out hover:bg-secondary whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add
          </span>
          <span>Pesanan</span>
        </button>
      </header>

      {/* Mobile Navigation Backdrop */}
      {mobileNavOpen && (
        <div
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-40 bg-surface-container-lowest/80 lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Left Navigation Rail */}
      <aside
        aria-label="Navigasi utama"
        className={`fixed inset-y-0 left-0 z-50 w-64 lg:translate-x-0 lg:static lg:w-60 shrink-0 min-h-screen bg-surface-container-lowest border-r border-outline-variant flex flex-col justify-between p-gutter-lg transition-transform duration-220 ease-[cubic-bezier(0.2,0,0,1)] ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col gap-gutter-xl">
          {/* Brand Mark */}
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <div className="w-8 h-8 rounded bg-primary text-on-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  deployed_code
                </span>
              </div>
              <div>
                <p className="font-headline text-title-md text-primary leading-none">CLAYCRAFT</p>
                <p className="font-mono text-mono-sm text-on-surface-variant mt-gutter-xs">STUDIO MONOKROM</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Tutup menu"
              className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:text-primary"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          {/* Primary Nav Links */}
          <nav className="flex flex-col gap-gutter-xs">
            <a
              href="#dasbor"
              onClick={() => setMobileNavOpen(false)}
              className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-120"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                dashboard
              </span>
              <span>Dasbor</span>
            </a>
          </nav>
        </div>

        {/* Studio Footer Status */}
        <div className="pt-gutter-lg border-t border-outline-variant flex flex-col gap-gutter-xs">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-2 h-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
            <span className="font-label text-label-sm text-primary">Batch Desember 2026</span>
          </div>
          <p className="font-body text-body-sm text-on-surface-variant">
            Slot produksi tersisa {remainingSlots} figur
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main id="dasbor" className="flex-1 min-w-0 p-gutter-md md:p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
        {/* Page Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
          <div>
            <h1 className="font-headline text-headline-lg text-primary text-balance">Hello, Hamelia</h1>
            <p className="font-body text-body-md text-on-surface-variant mt-gutter-xs text-pretty">
              Ringkasan omzet dan transaksi harian produk clay figure custom.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            {/* Period Selector */}
            <div
              className="inline-flex items-center p-gutter-xs rounded bg-surface-container-low border border-outline-variant"
              role="group"
              aria-label="Pilih rentang waktu"
            >
              {(['7d', '30d', '90d'] as PeriodKey[]).map((key) => {
                const active = period === key;
                const label = key === '7d' ? '7H' : key === '30d' ? '30H' : '90H';
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPeriod(key)}
                    aria-pressed={active}
                    className={`relative px-gutter-sm py-gutter-xs rounded-sm font-mono text-mono-sm transition-colors duration-120 whitespace-nowrap shrink-0 ${
                      active ? 'text-on-primary' : 'text-on-surface-variant hover:text-primary'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="period-active-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                        className="absolute inset-0 rounded-sm bg-primary"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </div>

            {/* Secondary Action */}
            <motion.button
              type="button"
              onClick={handleExportReport}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-surface-container-high text-on-surface border border-outline-variant font-label text-label-lg transition-colors duration-120 ease-out hover:bg-surface-container-highest whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                download
              </span>
              <span>Ekspor laporan</span>
            </motion.button>

            {/* Primary Action (hidden on mobile since topbar has it) */}
            <motion.button
              type="button"
              onClick={() => openNewOrder(null)}
              whileTap={{ scale: 0.98 }}
              className="hidden md:inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg transition-colors duration-120 ease-out hover:bg-secondary whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
              <span>Pesanan baru</span>
            </motion.button>
          </div>
        </header>

        {/* KPI Metric Cards (4 columns on desktop, 2 on tablet, 1 on mobile) */}
        <section
          aria-label="Metrik penjualan utama"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch"
        >
          {/* KPI 1: Total Omzet */}
          <motion.article
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.28, delay: 0.03, ease: [0.16, 1, 0.3, 1] }}
            className="h-full bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm transition-colors duration-150 hover:border-outline"
          >
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-label text-label-lg text-primary">Total omzet</h2>
              <span className="material-symbols-outlined text-title-lg text-primary" aria-hidden="true">
                payments
              </span>
            </header>
            <div className="flex items-center justify-between gap-gutter-sm">
              <p className="font-mono text-mono-lg text-primary tabular-nums">
                <AnimatedNumber value={computedRevenue} formatter={formatRupiah} />
              </p>
              <span className="font-mono text-mono-sm text-primary bg-primary/10 border border-outline-variant px-gutter-sm py-gutter-xs rounded-full tabular-nums shrink-0">
                {snapshot.revenueDelta}
              </span>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">
              Dari <AnimatedNumber value={computedTxCount} /> transaksi figur custom
            </p>
          </motion.article>

          {/* KPI 2: Pesanan Aktif */}
          <motion.article
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.28, delay: 0.07, ease: [0.16, 1, 0.3, 1] }}
            className="h-full bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm transition-colors duration-150 hover:border-outline"
          >
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-label text-label-lg text-on-surface-variant">Pesanan custom aktif</h2>
              <span className="material-symbols-outlined text-title-lg text-on-surface-variant" aria-hidden="true">
                brush
              </span>
            </header>
            <div className="flex items-center justify-between gap-gutter-sm">
              <p className="font-mono text-mono-lg text-primary tabular-nums">
                <AnimatedNumber value={computedActiveOrders} formatter={(v) => `${Math.round(v)} figur`} />
              </p>
              <span className="font-mono text-mono-sm text-on-surface bg-surface-container-highest border border-outline-variant px-gutter-sm py-gutter-xs rounded-full tabular-nums shrink-0">
                {computedQuotaLabel}
              </span>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">
              <AnimatedNumber value={computedSculpting} /> sculpting • <AnimatedNumber value={computedQueue} /> antrean sketsa
            </p>
          </motion.article>

          {/* KPI 3: Rata-rata Nilai Order */}
          <motion.article
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.28, delay: 0.11, ease: [0.16, 1, 0.3, 1] }}
            className="h-full bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm transition-colors duration-150 hover:border-outline"
          >
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-label text-label-lg text-on-surface-variant">Rata-rata nilai order</h2>
              <span className="material-symbols-outlined text-title-lg text-on-surface-variant" aria-hidden="true">
                receipt_long
              </span>
            </header>
            <div className="flex items-center justify-between gap-gutter-sm">
              <p className="font-mono text-mono-lg text-primary tabular-nums">
                <AnimatedNumber value={computedAov} formatter={formatRupiah} />
              </p>
              <span className="font-mono text-mono-sm text-primary bg-primary/10 border border-outline-variant px-gutter-sm py-gutter-xs rounded-full tabular-nums shrink-0">
                {snapshot.aovDelta}
              </span>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">Didorong paket couple &amp; diorama</p>
          </motion.article>

          {/* KPI 4: Konversi Prospek */}
          <motion.article
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.28, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="h-full bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-sm transition-colors duration-150 hover:border-outline"
          >
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-label text-label-lg text-on-surface-variant">Konversi prospek</h2>
              <span className="material-symbols-outlined text-title-lg text-on-surface-variant" aria-hidden="true">
                trending_up
              </span>
            </header>
            <div className="flex items-center justify-between gap-gutter-sm">
              <p className="font-mono text-mono-lg text-primary tabular-nums">
                <AnimatedNumber
                  value={convNumeric}
                  formatter={(v) => `${v.toFixed(1).replace('.', ',')}%`}
                />
              </p>
              <span className="font-mono text-mono-sm text-primary bg-primary/10 border border-outline-variant px-gutter-sm py-gutter-xs rounded-full tabular-nums shrink-0">
                {snapshot.convDelta}
              </span>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant text-balance">
              <AnimatedNumber value={snapshot.pendingDpCount} /> penawaran menunggu DP 50%
            </p>
          </motion.article>
        </section>

        {/* Middle Section: Revenue Chart (8 cols) + Team Target & Pipeline (4 cols) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
          {/* Tren Omzet & Penjualan */}
          <motion.article
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8 h-full bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md"
          >
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
              <div>
                <h2 className="font-title text-title-lg text-primary">Tren omzet penjualan</h2>
                <p className="font-body text-body-sm text-on-surface-variant text-balance">
                  Omzet aktual vs target studio (juta Rp)
                </p>
              </div>
              <div className="flex items-center gap-gutter-md">
                <div className="flex items-center gap-gutter-xs">
                  <span className="w-3 h-3 rounded-sm bg-primary inline-block" aria-hidden="true" />
                  <span className="font-label text-label-sm text-on-surface">Omzet aktual</span>
                </div>
                <div className="flex items-center gap-gutter-xs">
                  <span
                    className="w-3 h-0.5 bg-on-surface-variant inline-block border-t border-dashed border-on-surface-variant"
                    aria-hidden="true"
                  />
                  <span className="font-label text-label-sm text-on-surface-variant">Target</span>
                </div>
              </div>
            </header>

            <RevenueChart
              bars={snapshot.bars}
              yAxisLabels={snapshot.yAxisLabels}
              targetLineRatio={snapshot.targetLineRatio}
              periodKey={period}
            />

            <footer className="pt-gutter-sm border-t border-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-sm text-on-surface-variant">{snapshot.peakSummary}</span>
              <span className="font-mono text-mono-sm text-primary tabular-nums">{snapshot.targetSummary}</span>
            </footer>
          </motion.article>

          {/* Target Tim & Prospek Sales */}
          <motion.article
            id="tim"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 h-full bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md"
          >
            <header className="flex items-start justify-between gap-gutter-sm">
              <div>
                <h2 className="font-title text-title-lg text-primary">Target &amp; prospek</h2>
                <p className="font-body text-body-sm text-on-surface-variant">Kapasitas sculpting &amp; penawaran</p>
              </div>
              <span className="font-mono text-mono-md text-primary tabular-nums">
                <AnimatedNumber value={overallQuotaPct} formatter={(v) => `${Math.round(v)}%`} />
              </span>
            </header>

            {/* Overall Studio Progress */}
            <div className="flex flex-col gap-gutter-xs bg-surface-container p-gutter-md rounded border border-outline-variant">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-on-surface">Kuota Desember</span>
                <span className="font-mono text-mono-sm text-primary tabular-nums">
                  {totalAssignedFigures} / {totalQuota} figur
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                <motion.div
                  className="h-full w-full bg-primary rounded-full"
                  style={{ transformOrigin: 'left' }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: overallQuotaPct / 100 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>
            </div>

            {/* Team Breakdown */}
            <div className="flex flex-col gap-gutter-md">
              {sculptors.map((member, index) => {
                const pct =
                  member.initialPct ??
                  Math.min(100, Math.round((member.figures / Math.max(1, member.capacity)) * 100));
                const barTone =
                  index === 0 ? 'bg-primary' : index === 1 ? 'bg-secondary' : 'bg-on-surface-variant';
                const textTone = index === 2 ? 'text-on-surface-variant' : 'text-primary';

                return (
                  <div key={member.id} className="flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-body text-body-md text-on-surface">
                        {member.name} • {member.role}
                      </span>
                      <span className={`font-mono text-mono-sm ${textTone} tabular-nums`}>
                        {member.figures} figur ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                      <motion.div
                        className={`h-full w-full ${barTone} rounded-full`}
                        style={{ transformOrigin: 'left' }}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: pct / 100 }}
                        transition={{ duration: 0.5, delay: 0.1 + index * 0.06, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-sm text-on-surface-variant">8 revisi sketsa aktif</span>
              <button
                type="button"
                onClick={() => setQuotaModalOpen(true)}
                className="font-label text-label-lg text-primary hover:text-secondary transition-colors duration-120 whitespace-nowrap"
              >
                Kelola kuota
              </button>
            </footer>
          </motion.article>
        </section>

        {/* Bottom Section: Daily Transactions Table (7 cols) + Top Selling Clay Figures (5 cols) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
          {/* Transaksi Harian Terbaru */}
          <motion.article
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 h-full bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
          >
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
              <div>
                <h2 className="font-title text-title-lg text-primary">Transaksi harian</h2>
                <p className="font-body text-body-sm text-on-surface-variant">Pesanan clay figure custom terbaru</p>
              </div>
              {/* Status Filter Tabs */}
              <div className="inline-flex items-center gap-gutter-xs flex-wrap" role="tablist" aria-label="Filter status pesanan">
                {(
                  [
                    { key: 'all', label: 'Semua' },
                    { key: 'Selesai', label: 'Selesai' },
                    { key: 'Sculpting', label: 'Sculpting' },
                    { key: 'Antrean', label: 'Antrean' },
                  ] as const
                ).map((tab) => {
                  const active = statusFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setStatusFilter(tab.key)}
                      className={`relative px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm transition-colors duration-120 whitespace-nowrap shrink-0 ${
                        active
                          ? 'text-on-primary'
                          : 'bg-surface-container text-on-surface-variant border border-outline-variant hover:text-primary'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="status-filter-pill"
                          transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                          className="absolute inset-0 rounded-full bg-primary"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </header>

            <div className="w-full overflow-x-auto border border-outline-variant rounded">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant bg-surface-container">
                    <th scope="col" className="py-gutter-sm px-gutter-md font-label text-label-sm text-on-surface-variant uppercase">
                      ID
                    </th>
                    <th scope="col" className="py-gutter-sm px-gutter-md font-label text-label-sm text-on-surface-variant uppercase">
                      Pelanggan &amp; Figur
                    </th>
                    <th scope="col" className="py-gutter-sm px-gutter-md font-label text-label-sm text-on-surface-variant uppercase">
                      Status
                    </th>
                    <th scope="col" className="py-gutter-sm px-gutter-md font-label text-label-sm text-on-surface-variant uppercase text-right">
                      Nilai
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  <AnimatePresence initial={false} mode="popLayout">
                    {filteredTransactions.length === 0 ? (
                      <motion.tr
                        key="empty-transactions"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.16 }}
                      >
                        <td colSpan={4} className="py-gutter-xl px-gutter-md text-center">
                          <p className="font-body text-body-md text-on-surface-variant">
                            Tidak ada transaksi dengan status {statusFilter}.
                          </p>
                        </td>
                      </motion.tr>
                    ) : (
                      filteredTransactions.map((tx) => (
                        <motion.tr
                          key={tx.id}
                          layout
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                          onClick={() => setSelectedOrderId(tx.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedOrderId(tx.id);
                            }
                          }}
                          tabIndex={0}
                          className="transition-colors duration-120 hover:bg-surface-container cursor-pointer focus-visible:outline-none focus-visible:bg-surface-container"
                        >
                          <td className="py-gutter-sm px-gutter-md font-mono text-mono-md text-on-surface-variant tabular-nums whitespace-nowrap">
                            {tx.id}
                          </td>
                          <td className="py-gutter-sm px-gutter-md">
                            <div className="font-body text-body-md text-primary">{tx.customer}</div>
                            <div className="font-body text-body-sm text-on-surface-variant">{tx.figure}</div>
                          </td>
                          <td className="py-gutter-sm px-gutter-md">{renderStatusBadge(tx.status)}</td>
                          <td className="py-gutter-sm px-gutter-md font-mono text-mono-md text-primary text-right tabular-nums whitespace-nowrap">
                            {formatRupiah(tx.amount)}
                          </td>
                        </motion.tr>
                      ))
                    )}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </motion.article>

          {/* Produk Terlaris */}
          <motion.article
            id="katalog"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 h-full bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md"
          >
            <header className="flex items-center justify-between gap-gutter-sm">
              <div>
                <h2 className="font-title text-title-lg text-primary">Produk terlaris</h2>
                <p className="font-body text-body-sm text-on-surface-variant">Kategori clay figure custom teratas</p>
              </div>
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                {totalFeaturedUnits} unit
              </span>
            </header>

            <div className="flex flex-col gap-gutter-sm">
              {featuredProducts.map((product) => (
                <motion.button
                  key={product.id}
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.99 }}
                  transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => setSelectedProduct(product)}
                  className="w-full text-left bg-surface-container border border-outline-variant rounded p-gutter-md flex items-center gap-gutter-md transition-colors duration-120 ease-out hover:bg-surface-container-high hover:border-outline"
                >
                  <ProductImage src={product.imageUrl} alt={product.name} className="w-14 h-14" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-title text-title-md text-primary truncate">{product.name}</h3>
                    <p className="font-body text-body-sm text-on-surface-variant">{product.subtitle}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-mono-md text-primary tabular-nums">{product.revenueText}</p>
                    <p className="font-mono text-mono-sm text-on-surface-variant tabular-nums">{product.shareText}</p>
                  </div>
                </motion.button>
              ))}
            </div>

            <footer className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-sm text-on-surface-variant">Margin rata-rata: 58%</span>
              <button
                type="button"
                onClick={() => setCatalogOpen(true)}
                className="font-label text-label-lg text-primary hover:text-secondary transition-colors duration-120 whitespace-nowrap"
              >
                Semua produk
              </button>
            </footer>
          </motion.article>
        </section>
      </main>

      {/* Interactive Modals */}
      <NewOrderModal
        open={newOrderOpen}
        onClose={() => setNewOrderOpen(false)}
        products={CLAY_PRODUCTS}
        sculptors={sculptors}
        initialProduct={preselectedProduct}
        onCreateOrder={handleCreateOrder}
      />

      <OrderDetailModal
        order={selectedOrder}
        onClose={() => setSelectedOrderId(null)}
        sculptors={sculptors}
        onUpdateStatus={handleUpdateOrderStatus}
        onUpdateSculptor={handleUpdateOrderSculptor}
        onDeleteOrder={handleDeleteOrder}
      />

      <QuotaModal
        open={quotaModalOpen}
        onClose={() => setQuotaModalOpen(false)}
        sculptors={sculptors}
        totalQuota={totalQuota}
        onSaveQuota={(nextTotal, nextMembers) => {
          setTotalQuota(nextTotal);
          setSculptors(nextMembers);
          showToast('Kuota studio dan kapasitas sculptor diperbarui.');
        }}
      />

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onOrderProduct={(product) => openNewOrder(product)}
      />

      <CatalogModal
        open={catalogOpen}
        onClose={() => setCatalogOpen(false)}
        products={CLAY_PRODUCTS}
        onSelectProduct={(product) => setSelectedProduct(product)}
      />

      {/* Toast Feedback */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-gutter-lg right-gutter-lg z-50 bg-inverse-surface text-inverse-on-surface px-gutter-md py-gutter-sm rounded border border-outline-variant font-label text-label-lg flex items-center gap-gutter-sm shadow-lg"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              check_circle
            </span>
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </MotionConfig>
  );
}
