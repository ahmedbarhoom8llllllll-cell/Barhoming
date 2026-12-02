import type {
  AuditEntry,
  Category,
  DashboardData,
  Invoice,
  Product,
  ReturnRecord,
  StockMovement,
  StoreSettings,
  Supplier,
  Variant,
} from './types';

/**
 * Demo data for design review. The API module swaps these reads for
 * Pages Functions + D1 without changing any component.
 */

export const settings: StoreSettings = {
  storeName: { ar: 'برهومنز', en: 'Barhoming' },
  currency: 'SYP',
  showDualCurrency: true,
  sypPerUsd: 10000,
  lowStockDefault: 10,
  whatsapp: '',
  phone: '',
  address: { ar: 'أضف عنوان المتجر من الإعدادات', en: 'Add your store address in settings' },
  heroTitle: {
    ar: 'أشياء بسيطة، تُصنع لتدوم',
    en: 'Everyday things, made to last',
  },
  heroSubtitle: {
    ar: 'كؤوس وغلايات ومجموعات مختارة بعناية لبيتك. تصفّح المعروض، ثم تواصل معنا للطلب.',
    en: 'Carefully chosen cups, kettles and sets for your home. Browse the collection, then reach out to order.',
  },
  primaryColor: '#2F5BEA',
  logoText: 'برهومنز',
};

export const categories: Category[] = [
  { id: 'c1', name: { ar: 'كؤوس وأكواب', en: 'Cups & mugs' }, sortOrder: 1 },
  { id: 'c2', name: { ar: 'غلايات', en: 'Kettles' }, sortOrder: 2 },
  { id: 'c3', name: { ar: 'إبريق شاي', en: 'Teapots' }, sortOrder: 3 },
  { id: 'c4', name: { ar: 'مجموعات', en: 'Sets' }, sortOrder: 4 },
];

export const suppliers: Supplier[] = [
  { id: 's1', name: 'Al Noor Ceramics', phone: '+963 11 000 0001', notes: 'Hand-glazed stoneware' },
  { id: 's2', name: 'Delta Home Supply', phone: '+963 11 000 0002', notes: 'Stainless steel kettles' },
  { id: 's3', name: 'Madinah Trading', phone: '+966 50 000 0003', notes: 'Wholesale cartons' },
];

const unitPiece = { id: 'u-piece', name: { ar: 'قطعة', en: 'Piece' }, factorToBase: 1, isBase: true };
const unitCarton = { id: 'u-carton', name: { ar: 'كرتون', en: 'Carton' }, factorToBase: 12, isBase: false };

function variant(
  id: string,
  ar: string,
  en: string,
  sku: string,
  qtyBase: number,
  avgCost: number,
  reorderLevel: number,
  hasSerials = false,
  serialsInStock = 0,
): Variant {
  return {
    id,
    name: { ar, en },
    sku,
    qtyBase,
    avgCost,
    price: Math.round((avgCost * 1.4) / 100) * 100,
    reorderLevel,
    hasSerials,
    serialsInStock,
    isActive: true,
  };
}

export const products: Product[] = [
  {
    id: 'p1',
    categoryId: 'c1',
    name: { ar: 'كوب دايا المزجّج', en: 'Daya Glazed Cup' },
    description: {
      ar: 'كوب خزفي بلمسة نهائية زرقاء داكنة، مريح الإمساك ومناسب للاستخدام اليومي.',
      en: 'Stoneware cup with a deep cobalt glaze, comfortable in the hand and made for daily use.',
    },
    isFeatured: true,
    isActive: true,
    art: 'cup',
    images: [],
    units: [unitPiece, unitCarton],
    variants: [
      variant('v1', 'أزرق كوبالتي', 'Cobalt', 'DY-CUP-CB', 84, 1800, 20),
      variant('v2', 'عاجي', 'Ivory', 'DY-CUP-IV', 6, 1750, 20),
    ],
  },
  {
    id: 'p2',
    categoryId: 'c2',
    name: { ar: 'غلاية نورا الفولاذية', en: 'Nora Steel Kettle' },
    description: {
      ar: 'غلاية فولاذية بغطاء محكم ومقبض معزول، تغلي بسرعة وتحافظ على الحرارة.',
      en: 'Stainless steel kettle with a tight lid and insulated handle for fast, steady boiling.',
    },
    isFeatured: true,
    isActive: true,
    art: 'kettle',
    images: [],
    units: [unitPiece],
    variants: [variant('v3', '1.7 لتر', '1.7 L', 'NR-KTL-17', 4, 12500, 8, true, 4)],
  },
  {
    id: 'p3',
    categoryId: 'c3',
    name: { ar: 'إبريق سدو', en: 'Sadu Teapot' },
    description: {
      ar: 'إبريق خزفي بسعة 800 مل، مصبوب يدويًا مع مرشح مدمج.',
      en: '800 ml stoneware teapot, hand-cast with a built-in infuser.',
    },
    isFeatured: true,
    isActive: true,
    art: 'teapot',
    images: [],
    units: [unitPiece, unitCarton],
    variants: [variant('v4', 'أزرق/أبيض', 'Blue/White', 'SD-TP-08', 28, 6400, 12)],
  },
  {
    id: 'p4',
    categoryId: 'c4',
    name: { ar: 'مجموعة الضيافة', en: ' Hospitality Set' },
    description: {
      ar: 'ستة كؤوس مع صينية خشبية، هدية عملية للمنزل أو للضيوف.',
      en: 'Six cups with a wooden tray — a practical gift for the home or guests.',
    },
    isFeatured: true,
    isActive: true,
    art: 'set',
    images: [],
    units: [unitPiece],
    variants: [variant('v5', '6 قطع', '6 pcs', 'HS-SET-06', 11, 22000, 5)],
  },
  {
    id: 'p5',
    categoryId: 'c1',
    name: { ar: 'كوب الصباح', en: 'Morning Mug' },
    description: {
      ar: 'كوب كبير بجدار مزدوج يحافظ على حرارة القهوة لفترة أطول.',
      en: 'Generous double-wall mug that keeps coffee warm for longer.',
    },
    isFeatured: false,
    isActive: true,
    art: 'mug',
    images: [],
    units: [unitPiece, unitCarton],
    variants: [variant('v6', '350 مل', '350 ml', 'MG-AM-35', 42, 2400, 15)],
  },
  {
    id: 'p6',
    categoryId: 'c2',
    name: { ar: 'غلاية ريفو', en: 'Rivo Kettle' },
    description: {
      ar: 'غلاية كهربائية بتصميم انسيابي وإيقاف تلقائي.',
      en: 'Electric kettle with a flowing silhouette and auto shut-off.',
    },
    isFeatured: false,
    isActive: true,
    art: 'kettle',
    images: [],
    units: [unitPiece],
    variants: [variant('v7', '1.5 لتر', '1.5 L', 'RV-KTL-15', 9, 15800, 8, true, 9)],
  },
];

export const invoices: Invoice[] = [
  {
    id: 'i1',
    invoiceNo: 'INV-2026-0124',
    customerName: 'Nour Ahmad',
    discountAmount: 500,
    total: 84500,
    paymentMethod: 'cash',
    status: 'paid',
    createdBy: 'owner',
    createdAt: '2026-12-02T10:24:00Z',
    items: [
      {
        id: 'ii1',
        variantId: 'v3',
        description: { ar: 'غلاية نورا الفولاذية', en: 'Nora Steel Kettle' },
        qtyBase: 1,
        qtyDisplay: 1,
        unitName: { ar: 'قطعة', en: 'Piece' },
        unitPrice: 60000,
        lineTotal: 60000,
      },
      {
        id: 'ii2',
        variantId: 'v1',
        description: { ar: 'كوب دايا المزجّج', en: 'Daya Glazed Cup' },
        qtyBase: 10,
        qtyDisplay: 10,
        unitName: { ar: 'قطعة', en: 'Piece' },
        unitPrice: 2500,
        lineTotal: 25000,
      },
    ],
  },
  {
    id: 'i2',
    invoiceNo: 'INV-2026-0123',
    customerName: 'Khaled Saleh',
    discountAmount: 0,
    total: 22000,
    paymentMethod: 'cash',
    status: 'paid',
    createdBy: 'owner',
    createdAt: '2026-12-02T08:12:00Z',
    items: [
      {
        id: 'ii3',
        variantId: 'v5',
        description: { ar: 'مجموعة الضيافة', en: 'Hospitality Set' },
        qtyBase: 1,
        qtyDisplay: 1,
        unitName: { ar: 'قطعة', en: 'Piece' },
        unitPrice: 22000,
        lineTotal: 22000,
      },
    ],
  },
  {
    id: 'i3',
    invoiceNo: 'INV-2026-0122',
    customerName: 'Sara Mahmoud',
    discountAmount: 1000,
    total: 15000,
    paymentMethod: 'cash',
    status: 'returned',
    createdBy: 'owner',
    createdAt: '2026-12-01T16:40:00Z',
    items: [
      {
        id: 'ii4',
        variantId: 'v4',
        description: { ar: 'إبريق سدو', en: 'Sadu Teapot' },
        qtyBase: 2,
        qtyDisplay: 2,
        unitName: { ar: 'قطعة', en: 'Piece' },
        unitPrice: 8000,
        lineTotal: 16000,
      },
    ],
  },
];

export const movements: StockMovement[] = [
  {
    id: 'm1',
    variantId: 'v3',
    type: 'purchase',
    qtyBase: 10,
    unitCost: 11500,
    supplierId: 's2',
    note: 'Carton received — supplier Delta',
    userId: 'owner',
    createdAt: '2026-11-28T09:00:00Z',
  },
  {
    id: 'm2',
    variantId: 'v1',
    type: 'sale',
    qtyBase: -10,
    unitCost: 1800,
    invoiceId: 'i1',
    note: 'POS invoice',
    userId: 'owner',
    createdAt: '2026-12-02T10:24:00Z',
  },
  {
    id: 'm3',
    variantId: 'v4',
    type: 'return',
    qtyBase: 2,
    unitCost: 6400,
    invoiceId: 'i3',
    note: 'Owner-approved return',
    userId: 'owner',
    createdAt: '2026-12-01T17:05:00Z',
  },
  {
    id: 'm4',
    variantId: 'v2',
    type: 'count',
    qtyBase: -4,
    unitCost: 1750,
    note: 'Monthly stock count adjustment',
    userId: 'owner',
    createdAt: '2026-11-30T12:00:00Z',
  },
];

export const returns: ReturnRecord[] = [
  {
    id: 'r1',
    invoiceId: 'i3',
    invoiceNo: 'INV-2026-0122',
    reason: 'Customer changed their mind; item unopened.',
    status: 'pending',
    userId: 'owner',
    createdAt: '2026-12-02T11:02:00Z',
  },
];

export const audit: AuditEntry[] = [
  {
    id: 'a1',
    userId: 'owner',
    action: 'invoice.create',
    entity: 'sales_invoices',
    entityId: 'i1',
    details: '{"total":84500,"discount":500}',
    ip: '192.0.2.10',
    createdAt: '2026-12-02T10:24:00Z',
  },
  {
    id: 'a2',
    userId: 'owner',
    action: 'stock.purchase',
    entity: 'stock_movements',
    entityId: 'm1',
    details: '{"variantId":"v3","qtyBase":10}',
    ip: '192.0.2.10',
    createdAt: '2026-11-28T09:00:00Z',
  },
  {
    id: 'a3',
    userId: 'owner',
    action: 'settings.update',
    entity: 'settings',
    entityId: 'low-stock-default',
    details: '{"from":5,"to":10}',
    ip: '192.0.2.10',
    createdAt: '2026-11-27T14:30:00Z',
  },
];

export const dashboard: DashboardData = {
  todaySales: 106500,
  monthSales: 742800,
  todayInvoices: 2,
  lowStockCount: 3,
  salesByDay: [
    { label: '26', value: 48000 },
    { label: '27', value: 71000 },
    { label: '28', value: 39000 },
    { label: '29', value: 96000 },
    { label: '30', value: 62000 },
    { label: '01', value: 88000 },
    { label: '02', value: 106500 },
  ],
  lowStock: [
    { variant: products[1].variants[0], product: products[1] },
    { variant: products[0].variants[1], product: products[0] },
    { variant: products[5].variants[0], product: products[5] },
  ],
  recentInvoices: invoices,
};
