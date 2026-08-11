import { GoldItem, Locker, MarketRates } from '../types';

export const DEFAULT_MARKET_RATES: MarketRates = {
  currencySymbol: '₹',
  currencyCode: 'INR',
  rate24KPerGram: 7850,
  rate22KPerGram: 7200,
  rate18KPerGram: 5890,
  rate14KPerGram: 4580,
  lastUpdated: new Date().toISOString().slice(0, 10),
};

// Generate realistic SVG invoice mock preview image
export function generateMockInvoiceSvg(jeweler: string, invoiceNo: string, date: string, total: string): string {
  const svgString = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800" fill="none">
    <rect width="600" height="800" rx="16" fill="#FFFDF8"/>
    <rect x="20" y="20" width="560" height="760" rx="12" stroke="#E2D4B7" stroke-width="2" stroke-dasharray="6 6"/>
    <!-- Header -->
    <rect x="40" y="50" width="520" height="90" rx="8" fill="#FAF5E6"/>
    <text x="60" y="90" fill="#855B14" font-family="sans-serif" font-size="24" font-weight="bold">${jeweler.toUpperCase()}</text>
    <text x="60" y="115" fill="#6B5938" font-family="sans-serif" font-size="13">Certified Jewellers &amp; Bullion Merchants • BIS Hallmark 916 / 999</text>
    <text x="420" y="85" fill="#997022" font-family="sans-serif" font-size="14" font-weight="600">TAX INVOICE</text>
    <text x="420" y="105" fill="#786749" font-family="sans-serif" font-size="12">Inv #: ${invoiceNo}</text>
    <text x="420" y="122" fill="#786749" font-family="sans-serif" font-size="12">Date: ${date}</text>

    <!-- Customer Details Divider -->
    <line x1="40" y1="160" x2="560" y2="160" stroke="#E2D4B7" stroke-width="1.5"/>
    <text x="40" y="185" fill="#4A3E28" font-family="sans-serif" font-size="14" font-weight="bold">Bill To: Customer Portfolio Vault</text>
    <text x="40" y="205" fill="#786749" font-family="sans-serif" font-size="12">HUID Certified Gold Purchase • Invoice Copy Retained in Vault</text>

    <!-- Table Header -->
    <rect x="40" y="230" width="520" height="36" rx="4" fill="#EADCB9"/>
    <text x="50" y="253" fill="#4A3E28" font-family="sans-serif" font-size="12" font-weight="bold">Item Description</text>
    <text x="240" y="253" fill="#4A3E28" font-family="sans-serif" font-size="12" font-weight="bold">Purity</text>
    <text x="320" y="253" fill="#4A3E28" font-family="sans-serif" font-size="12" font-weight="bold">Weight (g)</text>
    <text x="420" y="253" fill="#4A3E28" font-family="sans-serif" font-size="12" font-weight="bold">Rate/g</text>
    <text x="500" y="253" fill="#4A3E28" font-family="sans-serif" font-size="12" font-weight="bold">Amount</text>

    <!-- Table Rows -->
    <line x1="40" y1="310" x2="560" y2="310" stroke="#F0E6D2"/>
    <text x="50" y="290" fill="#2C2416" font-family="sans-serif" font-size="13" font-weight="600">Gold Asset Item</text>
    <text x="240" y="290" fill="#2C2416" font-family="sans-serif" font-size="13">22K / 916</text>
    <text x="320" y="290" fill="#2C2416" font-family="sans-serif" font-size="13">Verified</text>
    <text x="420" y="290" fill="#2C2416" font-family="sans-serif" font-size="13">Standard</text>
    <text x="500" y="290" fill="#2C2416" font-family="sans-serif" font-size="13" font-weight="bold">${total}</text>

    <text x="50" y="340" fill="#786749" font-family="sans-serif" font-size="12">• BIS Hallmark Unique Identification (HUID) Applied</text>
    <text x="50" y="360" fill="#786749" font-family="sans-serif" font-size="12">• Making Charges &amp; Applicable GST Included in Final Settlement</text>

    <!-- Summary Box -->
    <rect x="320" y="420" width="240" height="140" rx="8" fill="#FAF5E6" stroke="#E2D4B7"/>
    <text x="340" y="450" fill="#6B5938" font-family="sans-serif" font-size="13">Subtotal:</text>
    <text x="480" y="450" fill="#2C2416" font-family="sans-serif" font-size="13" text-anchor="end">${total}</text>
    <text x="340" y="480" fill="#6B5938" font-family="sans-serif" font-size="13">GST (3%):</text>
    <text x="480" y="480" fill="#2C2416" font-family="sans-serif" font-size="13" text-anchor="end">Included</text>
    <line x1="340" y1="500" x2="540" y2="500" stroke="#D1C099"/>
    <text x="340" y="530" fill="#855B14" font-family="sans-serif" font-size="15" font-weight="bold">Net Total Paid:</text>
    <text x="540" y="530" fill="#855B14" font-family="sans-serif" font-size="16" font-weight="bold" text-anchor="end">${total}</text>

    <!-- Stamp & Stamp Logo -->
    <circle cx="120" cy="500" r="45" fill="none" stroke="#2B6CB0" stroke-width="2" stroke-dasharray="4 2" opacity="0.65"/>
    <text x="120" y="495" fill="#2B6CB0" font-family="sans-serif" font-size="11" font-weight="bold" text-anchor="middle" opacity="0.75">PAID &amp; VERIFIED</text>
    <text x="120" y="512" fill="#2B6CB0" font-family="sans-serif" font-size="10" text-anchor="middle" opacity="0.75">${jeweler.toUpperCase()}</text>

    <!-- Footer -->
    <rect x="40" y="700" width="520" height="40" rx="6" fill="#F4EDE0"/>
    <text x="300" y="725" fill="#6B5938" font-family="sans-serif" font-size="12" text-anchor="middle">Official Invoice Copy • Stored in User Gold Vault Inventory</text>
  </svg>`;

  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svgString);
}

export const INITIAL_LOCKERS: Locker[] = [
  {
    id: 'locker-1',
    name: 'SBI Main Bank Vault #104',
    bankName: 'State Bank of India',
    location: 'City Central Branch, Vault Room A',
    notes: 'Primary bank locker for high-value ancestral gold jewelry & investment bullion bars.',
    color: '#D97706', // amber
    createdAt: '2023-01-10',
  },
  {
    id: 'locker-2',
    name: 'HDFC Safe Deposit Locker #58',
    bankName: 'HDFC Bank',
    location: 'West Extension Branch, Locker Dept',
    notes: 'Secondary locker housing bridal bangles, chains, and ceremonial sets.',
    color: '#2563EB', // blue
    createdAt: '2023-05-15',
  },
  {
    id: 'locker-3',
    name: 'Home Master Safe',
    bankName: 'Private Safe',
    location: 'Master Bedroom Closet (Fireproof Safe)',
    notes: 'For quick access gold coins, light daily wear rings, and sovereigns.',
    color: '#16A34A', // green
    createdAt: '2023-08-20',
  },
];

export const INITIAL_GOLD_ITEMS: GoldItem[] = [
  {
    id: 'gold-1',
    title: '22K Kundan & Antique Temple Gold Necklace',
    purity: '22K',
    category: 'Necklace',
    grossWeightGrams: 48.5,
    netGoldWeightGrams: 46.2,
    purchaseDate: '2023-10-15',
    jewelerName: 'Tanishq Jewellers',
    invoiceNumber: 'TNQ-2023-88912',
    goldRatePerGramPaid: 5850,
    makingChargesPaid: 18500,
    taxesPaid: 8700,
    totalCostPaid: 297470,
    lockerId: 'locker-1',
    serialNumber: 'HUID: XZ8921-TNQ',
    notes: 'Traditional temple design featuring Lakshmi motif. Includes certificate of authenticity and 916 HUID hallmark.',
    billImageUrl: generateMockInvoiceSvg('Tanishq Jewellers', 'TNQ-2023-88912', '2023-10-15', '₹297,470'),
    createdAt: '2023-10-15',
  },
  {
    id: 'gold-2',
    title: '24K PAMP Suisse Gold Bullion Bar (50 Grams)',
    purity: '24K',
    category: 'Bars',
    grossWeightGrams: 50.0,
    netGoldWeightGrams: 50.0,
    purchaseDate: '2022-04-12',
    jewelerName: 'MMTC-PAMP India',
    invoiceNumber: 'PAMP-INV-44102',
    goldRatePerGramPaid: 5120,
    makingChargesPaid: 2500,
    taxesPaid: 7700,
    totalCostPaid: 266200,
    lockerId: 'locker-1',
    serialNumber: 'PAMP-999.9-SERIAL-88214',
    notes: 'Pure 999.9 investment grade gold bar in original mint-sealed CertiPAMP assay card packaging.',
    billImageUrl: generateMockInvoiceSvg('MMTC-PAMP India', 'PAMP-INV-44102', '2022-04-12', '₹266,200'),
    createdAt: '2022-04-12',
  },
  {
    id: 'gold-3',
    title: '22K Traditional Bridal Gold Bangles (Set of 4)',
    purity: '22K',
    category: 'Bangles',
    grossWeightGrams: 64.0,
    netGoldWeightGrams: 64.0,
    purchaseDate: '2024-01-20',
    jewelerName: 'Malabar Gold & Diamonds',
    invoiceNumber: 'MAL-2024-10293',
    goldRatePerGramPaid: 6150,
    makingChargesPaid: 22000,
    taxesPaid: 12500,
    totalCostPaid: 428100,
    lockerId: 'locker-2',
    serialNumber: 'HUID: MB-4421-BGL',
    notes: 'Set of 4 carved gold bangles size 2.6. Hallmarked 916 KDM gold.',
    billImageUrl: generateMockInvoiceSvg('Malabar Gold', 'MAL-2024-10293', '2024-01-20', '₹428,100'),
    createdAt: '2024-01-20',
  },
  {
    id: 'gold-4',
    title: '24K Sovereign Gold Coin (8 Grams - 999.9)',
    purity: '24K',
    category: 'Coins',
    grossWeightGrams: 8.0,
    netGoldWeightGrams: 8.0,
    purchaseDate: '2021-11-04',
    jewelerName: 'Kalyan Jewellers',
    invoiceNumber: 'KLN-2021-00412',
    goldRatePerGramPaid: 4780,
    makingChargesPaid: 800,
    taxesPaid: 1150,
    totalCostPaid: 40190,
    lockerId: 'locker-3',
    serialNumber: 'KLN-COIN-8G-0012',
    notes: '1 Sovereign (8g) 24K pure gold coin with Laxmi Ganesha embossed motif. Purchased during Dhanteras.',
    billImageUrl: generateMockInvoiceSvg('Kalyan Jewellers', 'KLN-2021-00412', '2021-11-04', '₹40,190'),
    createdAt: '2021-11-04',
  },
  {
    id: 'gold-5',
    title: '18K Designer Gold & Gemstone Bracelet',
    purity: '18K',
    category: 'Bracelet',
    grossWeightGrams: 14.5,
    netGoldWeightGrams: 12.8,
    purchaseDate: '2023-05-18',
    jewelerName: 'CaratLane',
    invoiceNumber: 'CL-INV-99212',
    goldRatePerGramPaid: 4400,
    makingChargesPaid: 6500,
    taxesPaid: 1880,
    totalCostPaid: 64700,
    lockerId: 'locker-3',
    serialNumber: 'CL-750-BRAC-99',
    notes: 'Hallmarked 750 (18K) gold chain bracelet. Net gold weight is 12.8 grams excluding decorative stones.',
    billImageUrl: generateMockInvoiceSvg('CaratLane', 'CL-INV-99212', '2023-05-18', '₹64,700'),
    createdAt: '2023-05-18',
  },
];
