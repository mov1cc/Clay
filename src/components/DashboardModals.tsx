import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import {
  formatRupiah,
  type ClayProduct,
  type ClayTransaction,
  type OrderStatus,
  type SculptorMember,
} from '../data/studioData';
import { ProductImage } from './ProductImage';

interface ModalShellProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  maxWidthClass?: string;
}

function ModalShell({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidthClass = 'max-w-lg',
}: ModalShellProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-surface-container-lowest/80 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
        >
          <motion.div
            className={`w-full ${maxWidthClass} bg-surface-container-low border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md max-h-[90vh] overflow-y-auto`}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-start justify-between gap-gutter-md pb-gutter-sm border-b border-outline-variant">
              <div>
                <h2 className="font-title text-title-lg text-primary">{title}</h2>
                {subtitle && (
                  <p className="font-body text-body-sm text-on-surface-variant mt-gutter-xs">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup dialog"
                className="inline-flex items-center justify-center w-8 h-8 rounded bg-surface-container text-on-surface-variant hover:text-primary hover:bg-surface-container-high transition-colors duration-120 shrink-0"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* 1. New Order Modal */
interface NewOrderModalProps {
  open: boolean;
  onClose: () => void;
  products: ClayProduct[];
  sculptors: SculptorMember[];
  initialProduct?: ClayProduct | null;
  onCreateOrder: (order: Omit<ClayTransaction, 'id' | 'date'>) => void;
}

export function NewOrderModal({
  open,
  onClose,
  products,
  sculptors,
  initialProduct,
  onCreateOrder,
}: NewOrderModalProps) {
  const [customer, setCustomer] = useState('');
  const [figure, setFigure] = useState('');
  const [amount, setAmount] = useState('680000');
  const [status, setStatus] = useState<OrderStatus>('Antrean');
  const [sculptor, setSculptor] = useState(sculptors[0]?.name ?? 'Raka');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setCustomer('');
      setFigure(initialProduct ? `${initialProduct.name}` : '');
      setAmount(initialProduct ? String(initialProduct.basePrice) : '680000');
      setStatus('Antrean');
      setSculptor(sculptors[0]?.name ?? 'Raka');
      setNotes('');
      setError('');
    }
  }, [open, initialProduct, sculptors]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount.replace(/[^\d]/g, ''));
    if (!customer.trim()) {
      setError('Nama pelanggan wajib diisi.');
      return;
    }
    if (!figure.trim()) {
      setError('Detail figur clay wajib diisi.');
      return;
    }
    if (!numericAmount || numericAmount < 50000) {
      setError('Nilai pesanan minimal Rp 50.000.');
      return;
    }

    onCreateOrder({
      customer: customer.trim(),
      figure: figure.trim(),
      amount: numericAmount,
      status,
      sculptor,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Pesanan baru"
      subtitle="Catat pesanan figur clay custom ke antrean produksi studio"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
        <div>
          <label className="block font-label text-label-sm text-on-surface-variant mb-gutter-xs">
            Template kategori cepat
          </label>
          <div className="flex flex-wrap gap-gutter-xs">
            {products.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setFigure(p.name);
                  setAmount(String(p.basePrice));
                }}
                className="px-gutter-sm py-gutter-xs rounded bg-surface-container border border-outline-variant text-on-surface hover:bg-surface-container-high font-label text-label-sm transition-colors duration-120 whitespace-nowrap"
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <div>
            <label htmlFor="order-customer" className="block font-label text-label-sm text-on-surface mb-gutter-xs">
              Nama pelanggan
            </label>
            <input
              id="order-customer"
              type="text"
              value={customer}
              onChange={(e) => setCustomer(e.target.value)}
              placeholder="Contoh: Reza Mahendra"
              className="w-full rounded bg-surface-container border border-outline-variant px-3 py-2 text-body-md text-primary placeholder:text-outline focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label htmlFor="order-sculptor" className="block font-label text-label-sm text-on-surface mb-gutter-xs">
              Sculptor penanggung jawab
            </label>
            <select
              id="order-sculptor"
              value={sculptor}
              onChange={(e) => setSculptor(e.target.value)}
              className="w-full rounded bg-surface-container border border-outline-variant px-3 py-2 text-body-md text-primary focus:outline-none focus:border-primary"
            >
              {sculptors.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name} — {s.role}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="order-figure" className="block font-label text-label-sm text-on-surface mb-gutter-xs">
            Spesifikasi figur & skala
          </label>
          <input
            id="order-figure"
            type="text"
            value={figure}
            onChange={(e) => setFigure(e.target.value)}
            placeholder="Contoh: Chibi Couple 15cm + Base Kayu"
            className="w-full rounded bg-surface-container border border-outline-variant px-3 py-2 text-body-md text-primary placeholder:text-outline focus:outline-none focus:border-primary"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <div>
            <label htmlFor="order-amount" className="block font-label text-label-sm text-on-surface mb-gutter-xs">
              Nilai transaksi (Rp)
            </label>
            <input
              id="order-amount"
              type="number"
              min={50000}
              step={10000}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded bg-surface-container border border-outline-variant px-3 py-2 font-mono text-mono-md text-primary tabular-nums focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label htmlFor="order-status" className="block font-label text-label-sm text-on-surface mb-gutter-xs">
              Status awal
            </label>
            <select
              id="order-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as OrderStatus)}
              className="w-full rounded bg-surface-container border border-outline-variant px-3 py-2 text-body-md text-primary focus:outline-none focus:border-primary"
            >
              <option value="Antrean">Antrean</option>
              <option value="Sculpting">Sculpting</option>
              <option value="Selesai">Selesai</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="order-notes" className="block font-label text-label-sm text-on-surface mb-gutter-xs">
            Catatan detail (opsional)
          </label>
          <textarea
            id="order-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Warna kostum, pose, atau request kemasan khusus..."
            className="w-full rounded bg-surface-container border border-outline-variant px-3 py-2 text-body-md text-primary placeholder:text-outline focus:outline-none focus:border-primary resize-none"
          />
        </div>

        {error && (
          <p className="font-body text-body-sm text-primary bg-surface-container-high border border-outline px-3 py-2 rounded">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-md py-gutter-sm rounded bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-high transition-colors duration-120"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:bg-secondary transition-colors duration-120"
          >
            Simpan pesanan
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

/* 2. Order Detail / Status Update Modal */
interface OrderDetailModalProps {
  order: ClayTransaction | null;
  onClose: () => void;
  sculptors: SculptorMember[];
  onUpdateStatus: (id: string, status: OrderStatus) => void;
  onUpdateSculptor: (id: string, sculptor: string) => void;
  onDeleteOrder: (id: string) => void;
}

export function OrderDetailModal({
  order,
  onClose,
  sculptors,
  onUpdateStatus,
  onUpdateSculptor,
  onDeleteOrder,
}: OrderDetailModalProps) {
  if (!order) return null;

  const statuses: OrderStatus[] = ['Antrean', 'Sculpting', 'Selesai'];

  return (
    <ModalShell
      open={Boolean(order)}
      onClose={onClose}
      title={`Pesanan ${order.id}`}
      subtitle={`${order.customer} • ${order.date}`}
    >
      <div className="flex flex-col gap-gutter-md">
        <div className="bg-surface-container border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant">Spesifikasi figur</span>
          <p className="font-title text-title-md text-primary">{order.figure}</p>
          <div className="flex items-center justify-between pt-gutter-xs mt-gutter-xs border-t border-outline-variant">
            <span className="font-body text-body-sm text-on-surface-variant">Total nilai order</span>
            <span className="font-mono text-mono-md text-primary tabular-nums">{formatRupiah(order.amount)}</span>
          </div>
        </div>

        {order.notes && (
          <div className="bg-surface-container border border-outline-variant rounded p-gutter-md">
            <span className="block font-label text-label-sm text-on-surface-variant mb-gutter-xs">Catatan studio</span>
            <p className="font-body text-body-md text-on-surface">{order.notes}</p>
          </div>
        )}

        <div>
          <span className="block font-label text-label-sm text-on-surface-variant mb-gutter-xs">
            Tahap produksi
          </span>
          <div className="grid grid-cols-3 gap-gutter-xs">
            {statuses.map((st) => {
              const active = order.status === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => onUpdateStatus(order.id, st)}
                  className={`py-2 px-3 rounded font-label text-label-sm border transition-colors duration-120 ${
                    active
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container text-on-surface-variant border-outline-variant hover:text-primary'
                  }`}
                >
                  {st}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="detail-sculptor" className="block font-label text-label-sm text-on-surface-variant mb-gutter-xs">
            Sculptor bertugas
          </label>
          <select
            id="detail-sculptor"
            value={order.sculptor}
            onChange={(e) => onUpdateSculptor(order.id, e.target.value)}
            className="w-full rounded bg-surface-container border border-outline-variant px-3 py-2 text-body-md text-primary focus:outline-none focus:border-primary"
          >
            {sculptors.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name} • {s.role}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between pt-gutter-sm border-t border-outline-variant">
          <button
            type="button"
            onClick={() => {
              onDeleteOrder(order.id);
              onClose();
            }}
            className="px-gutter-md py-gutter-sm rounded bg-surface-container text-on-surface-variant border border-outline-variant font-label text-label-sm hover:text-primary hover:border-outline transition-colors duration-120"
          >
            Hapus transaksi
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:bg-secondary transition-colors duration-120"
          >
            Selesai
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/* 3. Quota Management Modal */
interface QuotaModalProps {
  open: boolean;
  onClose: () => void;
  sculptors: SculptorMember[];
  totalQuota: number;
  onSaveQuota: (nextTotalQuota: number, nextSculptors: SculptorMember[]) => void;
}

export function QuotaModal({
  open,
  onClose,
  sculptors,
  totalQuota,
  onSaveQuota,
}: QuotaModalProps) {
  const [draftQuota, setDraftQuota] = useState(totalQuota);
  const [draftSculptors, setDraftSculptors] = useState<SculptorMember[]>(sculptors);

  useEffect(() => {
    if (open) {
      setDraftQuota(totalQuota);
      setDraftSculptors(sculptors.map((s) => ({ ...s })));
    }
  }, [open, totalQuota, sculptors]);

  const updateMember = (id: string, field: 'figures' | 'capacity', value: number) => {
    setDraftSculptors((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              [field]: Math.max(field === 'capacity' ? 1 : 0, value),
              initialPct: undefined,
            }
          : m,
      ),
    );
  };

  const sumAssigned = draftSculptors.reduce((acc, s) => acc + s.figures, 0);

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Kelola kuota studio"
      subtitle="Atur batas kapasitas bulanan dan beban kerja tiap sculptor"
    >
      <div className="flex flex-col gap-gutter-md">
        <div className="bg-surface-container border border-outline-variant rounded p-gutter-md flex items-center justify-between gap-gutter-md">
          <div>
            <label htmlFor="studio-quota-input" className="font-label text-label-lg text-primary block">
              Target kuota Desember
            </label>
            <span className="font-body text-body-sm text-on-surface-variant">
              Total figur aktif saat ini: {sumAssigned} figur
            </span>
          </div>
          <div className="flex items-center gap-gutter-xs">
            <button
              type="button"
              onClick={() => setDraftQuota((q) => Math.max(10, q - 1))}
              className="w-8 h-8 rounded bg-surface-container-high border border-outline-variant text-primary hover:bg-surface-container-highest"
              aria-label="Kurangi kuota studio"
            >
              -
            </button>
            <input
              id="studio-quota-input"
              type="number"
              min={10}
              max={100}
              value={draftQuota}
              onChange={(e) => setDraftQuota(Math.max(10, Number(e.target.value) || 10))}
              className="w-16 text-center rounded bg-surface-container-lowest border border-outline-variant py-1.5 font-mono text-mono-md text-primary tabular-nums"
            />
            <button
              type="button"
              onClick={() => setDraftQuota((q) => Math.min(100, q + 1))}
              className="w-8 h-8 rounded bg-surface-container-high border border-outline-variant text-primary hover:bg-surface-container-highest"
              aria-label="Tambah kuota studio"
            >
              +
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          {draftSculptors.map((member) => {
            const pct = member.initialPct ?? Math.min(100, Math.round((member.figures / Math.max(1, member.capacity)) * 100));
            return (
              <div
                key={member.id}
                className="bg-surface-container border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-title text-title-md text-primary">{member.name}</p>
                    <p className="font-body text-body-sm text-on-surface-variant">{member.role}</p>
                  </div>
                  <span className="font-mono text-mono-md text-primary tabular-nums">{pct}%</span>
                </div>
                <div className="grid grid-cols-2 gap-gutter-md">
                  <div>
                    <label className="block font-label text-label-sm text-on-surface-variant mb-gutter-xs">
                      Figur dikerjakan
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={member.figures}
                      onChange={(e) => updateMember(member.id, 'figures', Number(e.target.value) || 0)}
                      className="w-full rounded bg-surface-container-lowest border border-outline-variant px-3 py-1.5 font-mono text-mono-md text-primary tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block font-label text-label-sm text-on-surface-variant mb-gutter-xs">
                      Kapasitas maks
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={member.capacity}
                      onChange={(e) => updateMember(member.id, 'capacity', Number(e.target.value) || 1)}
                      className="w-full rounded bg-surface-container-lowest border border-outline-variant px-3 py-1.5 font-mono text-mono-md text-primary tabular-nums"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-md py-gutter-sm rounded bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-high transition-colors duration-120"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              onSaveQuota(draftQuota, draftSculptors);
              onClose();
            }}
            className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:bg-secondary transition-colors duration-120"
          >
            Simpan kuota
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/* 4. Product Detail Modal */
interface ProductDetailModalProps {
  product: ClayProduct | null;
  onClose: () => void;
  onOrderProduct: (product: ClayProduct) => void;
}

export function ProductDetailModal({ product, onClose, onOrderProduct }: ProductDetailModalProps) {
  if (!product) return null;

  return (
    <ModalShell
      open={Boolean(product)}
      onClose={onClose}
      title={product.name}
      subtitle={product.subtitle}
    >
      <div className="flex flex-col gap-gutter-md">
        <div className="flex items-start gap-gutter-md bg-surface-container border border-outline-variant rounded p-gutter-md">
          <ProductImage src={product.imageUrl} alt={product.name} className="w-20 h-20" />
          <div className="flex-1 min-w-0">
            <p className="font-body text-body-md text-on-surface">{product.description}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
          <div className="bg-surface-container border border-outline-variant rounded p-gutter-md">
            <span className="block font-label text-label-sm text-on-surface-variant">Harga dasar</span>
            <span className="font-mono text-mono-md text-primary tabular-nums mt-1 block">
              {formatRupiah(product.basePrice)}
            </span>
          </div>
          <div className="bg-surface-container border border-outline-variant rounded p-gutter-md">
            <span className="block font-label text-label-sm text-on-surface-variant">Terjual</span>
            <span className="font-mono text-mono-md text-primary tabular-nums mt-1 block">{product.units} unit</span>
          </div>
          <div className="bg-surface-container border border-outline-variant rounded p-gutter-md">
            <span className="block font-label text-label-sm text-on-surface-variant">Margin</span>
            <span className="font-mono text-mono-md text-primary tabular-nums mt-1 block">{product.margin}</span>
          </div>
          <div className="bg-surface-container border border-outline-variant rounded p-gutter-md">
            <span className="block font-label text-label-sm text-on-surface-variant">Estimasi</span>
            <span className="font-mono text-mono-md text-primary tabular-nums mt-1 block">{product.leadTime}</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-md py-gutter-sm rounded bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-container-high transition-colors duration-120"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOrderProduct(product);
            }}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:bg-secondary transition-colors duration-120"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            <span>Buat pesanan</span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/* 5. Full Catalog Modal */
interface CatalogModalProps {
  open: boolean;
  onClose: () => void;
  products: ClayProduct[];
  onSelectProduct: (product: ClayProduct) => void;
}

export function CatalogModal({ open, onClose, products, onSelectProduct }: CatalogModalProps) {
  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Semua produk clay custom"
      subtitle="Katalog kategori figur Claycraft Studio beserta kontribusi omzet"
      maxWidthClass="max-w-2xl"
    >
      <div className="flex flex-col gap-gutter-sm">
        {products.map((product) => (
          <button
            key={product.id}
            type="button"
            onClick={() => {
              onClose();
              onSelectProduct(product);
            }}
            className="w-full text-left bg-surface-container border border-outline-variant rounded p-gutter-md flex items-center gap-gutter-md hover:bg-surface-container-high transition-colors duration-120"
          >
            <ProductImage src={product.imageUrl} alt={product.name} className="w-14 h-14" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-gutter-sm">
                <h3 className="font-title text-title-md text-primary truncate">{product.name}</h3>
                <span className="font-mono text-mono-sm text-on-surface-variant shrink-0">
                  Margin {product.margin}
                </span>
              </div>
              <p className="font-body text-body-sm text-on-surface-variant mt-0.5">{product.subtitle}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="font-mono text-mono-md text-primary tabular-nums">{product.revenueText}</p>
              <p className="font-mono text-mono-sm text-on-surface-variant tabular-nums">{product.shareText}</p>
            </div>
          </button>
        ))}
      </div>
    </ModalShell>
  );
}
