export type PeriodKey = '7d' | '30d' | '90d';
export type OrderStatus = 'Selesai' | 'Sculpting' | 'Antrean';

export interface ChartBar {
  label: string;
  val: number;
  max: number;
}

export interface PeriodSnapshot {
  label: string;
  revenue: number;
  revenueDelta: string;
  transactionCount: number;
  activeOrders: number;
  quotaLabel: string;
  sculptingCount: number;
  queueCount: number;
  aov: number;
  aovDelta: string;
  conv: string;
  convDelta: string;
  pendingDpCount: number;
  yAxisLabels: [string, string, string, string];
  targetLineRatio: number; // 0..1 from bottom
  targetSummary: string;
  peakSummary: string;
  bars: ChartBar[];
}

export interface ClayTransaction {
  id: string;
  customer: string;
  figure: string;
  status: OrderStatus;
  amount: number;
  sculptor: string;
  date: string;
  notes?: string;
}

export interface SculptorMember {
  id: string;
  name: string;
  role: string;
  figures: number;
  capacity: number;
  initialPct?: number;
}

export interface ClayProduct {
  id: string;
  name: string;
  subtitle: string;
  units: number;
  revenueText: string;
  shareText: string;
  basePrice: number;
  margin: string;
  leadTime: string;
  description: string;
  imageUrl?: string;
  featured: boolean;
}

export const PERIOD_DATA: Record<PeriodKey, PeriodSnapshot> = {
  '7d': {
    label: '7 Hari',
    revenue: 11420000,
    revenueDelta: '+9,2%',
    transactionCount: 17,
    activeOrders: 14,
    quotaLabel: '70% kuota',
    sculptingCount: 9,
    queueCount: 5,
    aov: 710000,
    aovDelta: '+3,8%',
    conv: '68,0%',
    convDelta: '+5,4%',
    pendingDpCount: 6,
    yAxisLabels: ['3jt', '2jt', '1jt', '0'],
    targetLineRatio: 0.78,
    targetSummary: 'Target mingguan: Rp 14,0 jt',
    peakSummary: 'Puncak penjualan: Sabtu (Rp 2,4 jt dari pesanan chibi & pet bust)',
    bars: [
      { label: 'Sen', val: 1.4, max: 3 },
      { label: 'Sel', val: 1.8, max: 3 },
      { label: 'Rab', val: 1.2, max: 3 },
      { label: 'Kam', val: 2.1, max: 3 },
      { label: 'Jum', val: 1.9, max: 3 },
      { label: 'Sab', val: 2.4, max: 3 },
      { label: 'Min', val: 0.6, max: 3 },
    ],
  },
  '30d': {
    label: '30 Hari',
    revenue: 42650000,
    revenueDelta: '+18,4%',
    transactionCount: 62,
    activeOrders: 34,
    quotaLabel: '85% kuota',
    sculptingCount: 22,
    queueCount: 12,
    aov: 685000,
    aovDelta: '+6,2%',
    conv: '64,8%',
    convDelta: '+4,1%',
    pendingDpCount: 14,
    yAxisLabels: ['50jt', '35jt', '20jt', '0'],
    targetLineRatio: 0.8,
    targetSummary: 'Target bulanan: Rp 50,0 jt',
    peakSummary: 'Puncak penjualan: Minggu ke-4 (Rp 12,8 jt dari pesanan paket wedding & couple)',
    bars: [
      { label: 'Jul', val: 28, max: 50 },
      { label: 'Agu', val: 31, max: 50 },
      { label: 'Sep', val: 26, max: 50 },
      { label: 'Okt', val: 36, max: 50 },
      { label: 'Nov', val: 39, max: 50 },
      { label: 'Des', val: 42.6, max: 50 },
    ],
  },
  '90d': {
    label: '90 Hari',
    revenue: 118400000,
    revenueDelta: '+24,1%',
    transactionCount: 178,
    activeOrders: 96,
    quotaLabel: '92% kuota',
    sculptingCount: 64,
    queueCount: 32,
    aov: 660000,
    aovDelta: '+8,5%',
    conv: '61,5%',
    convDelta: '+2,9%',
    pendingDpCount: 21,
    yAxisLabels: ['50jt', '35jt', '20jt', '0'],
    targetLineRatio: 0.8,
    targetSummary: 'Target per termin: Rp 50,0 jt',
    peakSummary: 'Puncak penjualan: Des M2 (Rp 48,0 jt dari pesanan korporat & wedding)',
    bars: [
      { label: 'Okt M1', val: 34, max: 50 },
      { label: 'Okt M3', val: 38, max: 50 },
      { label: 'Nov M1', val: 36, max: 50 },
      { label: 'Nov M3', val: 42, max: 50 },
      { label: 'Des M1', val: 44, max: 50 },
      { label: 'Des M2', val: 48, max: 50 },
    ],
  },
};

export const INITIAL_TRANSACTIONS: ClayTransaction[] = [
  {
    id: '#CF-2084',
    customer: 'Nadia Pratama',
    figure: 'Chibi Couple 15cm + Base',
    status: 'Selesai',
    amount: 780000,
    sculptor: 'Sinta',
    date: '14 Des 2026',
    notes: 'Base kayu hitam matte dengan ukiran inisial N & R.',
  },
  {
    id: '#CF-2083',
    customer: 'Bagus Wijaya',
    figure: 'Pet Bust Golden Retriever',
    status: 'Sculpting',
    amount: 540000,
    sculptor: 'Dimas',
    date: '14 Des 2026',
    notes: 'Finishing tekstur bulu halus + kalung nama kuningan.',
  },
  {
    id: '#CF-2082',
    customer: 'Clara Tanuwijaya',
    figure: 'Desk Mascot Custom 12cm',
    status: 'Sculpting',
    amount: 450000,
    sculptor: 'Raka',
    date: '13 Des 2026',
    notes: 'Pose memegang laptop mini untuk meja kerja.',
  },
  {
    id: '#CF-2081',
    customer: 'Hendra Kusuma',
    figure: 'Family Set 4 Figur + Kotak Akrilik',
    status: 'Antrean',
    amount: 1450000,
    sculptor: 'Raka',
    date: '13 Des 2026',
    notes: 'Menunggu approval sketsa pose keluarga final.',
  },
  {
    id: '#CF-2080',
    customer: 'Maya Lestari',
    figure: 'Wedding Cake Topper Monokrom',
    status: 'Selesai',
    amount: 920000,
    sculptor: 'Sinta',
    date: '12 Des 2026',
    notes: 'Pengiriman kurir khusus dengan pelindung busa.',
  },
];

export const INITIAL_SCULPTORS: SculptorMember[] = [
  {
    id: 'raka',
    name: 'Raka',
    role: 'Lead Sculptor',
    figures: 16,
    capacity: 17,
    initialPct: 92,
  },
  {
    id: 'sinta',
    name: 'Sinta',
    role: 'Chibi & Couple',
    figures: 12,
    capacity: 15,
    initialPct: 80,
  },
  {
    id: 'dimas',
    name: 'Dimas',
    role: 'Pet & Bust',
    figures: 6,
    capacity: 8,
    initialPct: 75,
  },
];

export const CLAY_PRODUCTS: ClayProduct[] = [
  {
    id: 'produk-chibi',
    name: 'Chibi Couple Custom',
    subtitle: '48 unit • Skala 15cm',
    units: 48,
    revenueText: 'Rp 18,2 jt',
    shareText: '43% omzet',
    basePrice: 680000,
    margin: '60%',
    leadTime: '7–10 hari kerja',
    description: 'Figur pasangan bergaya chibi proporsi 15cm dengan detail ekspresi custom, pakaian tematik, dan base solid.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrCmmMfmrrn4IkDLCSqyCNvLa5DP8hV2sj1pmVB3MifjAyC42XXqyDUVyZAQ06ZE83_AvK1p0q0qqeMLamp8CoN-qMCRsSGARWz3w4AvASswYUcTfSq-2hgswmuPdgbCKmMMlILn2O0a_IFF5XVv4j_GoA_Nq2xZJyLPFnD1aADBnKBtiN0gHtTgmMQ93GJark6ByZR3YGG0sfGNeDRVGvQehnKJqeaeRsv0geLj_GwCy3pSDAGfCnKiDL2S',
    featured: true,
  },
  {
    id: 'produk-pet',
    name: 'Pet Bust Miniature',
    subtitle: '31 unit • Detail bulu halus',
    units: 31,
    revenueText: 'Rp 13,4 jt',
    shareText: '31% omzet',
    basePrice: 540000,
    margin: '56%',
    leadTime: '5–8 hari kerja',
    description: 'Patung kepala hingga dada hewan peliharaan dengan ukiran bulu manual dan pewarnaan monokrom atau natural.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrAo0Q09xAIRLVfuRSccqBaWSpN3lbrAzoJXegGWTlqkTanRXLXvFxXX6_b0kPZl15He2DaMDJ7slt9RCfJ5HGHHjYgvlsdgF2d7xSQ4d6oHoyZTA0WaFzGg8IFTG5U3lE_y21bx38cKN8JsE_WfFivuQRlNv8BG00ZxYMuwqQjj3XjkgaMsxeje70tK-UocnnzmpHiv8MvKD73B4D2D4Gv3qmSTfgHN9VC2NZGoGiQCAtwKhXqu',
    featured: true,
  },
  {
    id: 'produk-mascot',
    name: 'Desk Mascot Figur',
    subtitle: '24 unit • Edisi korporat',
    units: 24,
    revenueText: 'Rp 11,0 jt',
    shareText: '26% omzet',
    basePrice: 450000,
    margin: '58%',
    leadTime: '4–7 hari kerja',
    description: 'Figur maskot meja skala 12cm untuk suvenir eksekutif, gift komunitas, atau koleksi pribadi studio.',
    imageUrl:
      'https://lh3.googleusercontent.com/aida/ALJJyrCXFnO-k6onMd3vmx71iH-QgFwHMMQLtN7rhnkDOCY1YV9jjIUuaspaOW8VIUA-xOWgdqWwHeqIkGSjATWVRNFTnjyldqOyZhNDoZpzMOjn8aaM6Gq6GjaOwXeBbWyad10bo4gZzNfG7PxQGNfGAZiWj0IfXvrCOiPvknbeRSPUtotQEKikYBKf3V01coVs_CrwYEMbiV1rdOYwtORT5Y5AVcUcRQI5qLInqCP8gRAgZN14wubOuu5K4lc',
    featured: true,
  },
  {
    id: 'produk-wedding',
    name: 'Wedding Cake Topper',
    subtitle: '18 unit • Monokrom matte',
    units: 18,
    revenueText: 'Rp 16,5 jt',
    shareText: '22% marjin tinggi',
    basePrice: 920000,
    margin: '62%',
    leadTime: '10–14 hari kerja',
    description: 'Topper kue pengantin tahan lembap dengan finishing matte monokrom atau pastel minimalis.',
    featured: false,
  },
  {
    id: 'produk-family',
    name: 'Family Set Diorama',
    subtitle: '12 unit • 3–5 figur + akrilik',
    units: 12,
    revenueText: 'Rp 17,4 jt',
    shareText: 'Paket premium',
    basePrice: 1450000,
    margin: '55%',
    leadTime: '14–18 hari kerja',
    description: 'Set diorama keluarga lengkap dengan etalase akrilik anti-debu dan pencahayaan alas opsional.',
    featured: false,
  },
];

export function formatRupiah(value: number): string {
  return 'Rp ' + Math.round(value).toLocaleString('id-ID');
}
