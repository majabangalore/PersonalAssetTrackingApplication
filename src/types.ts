export type Purity = '24K' | '22K' | '18K' | '14K';

export type Category = 
  | 'Coins'
  | 'Bars'
  | 'Necklace'
  | 'Ring'
  | 'Bangles'
  | 'Earrings'
  | 'Bracelet'
  | 'Chain'
  | 'Ornaments'
  | 'Other';

export interface Locker {
  id: string;
  name: string;
  bankName?: string;
  location?: string;
  notes?: string;
  color?: string;
  createdAt: string;
}

export interface GoldItem {
  id: string;
  title: string;
  purity: Purity;
  category: Category;
  grossWeightGrams: number;
  netGoldWeightGrams: number;
  purchaseDate: string; // YYYY-MM-DD
  jewelerName: string;
  invoiceNumber?: string;
  goldRatePerGramPaid: number;
  makingChargesPaid: number;
  taxesPaid: number;
  totalCostPaid: number;
  lockerId: string;
  billImageUrl?: string;
  itemImageUrl?: string;
  notes?: string;
  serialNumber?: string;
  createdAt: string;
}

export interface MarketRates {
  currencySymbol: string;
  currencyCode: string;
  rate24KPerGram: number;
  rate22KPerGram: number;
  rate18KPerGram: number;
  rate14KPerGram: number;
  lastUpdated: string;
}

export interface BillScanResult {
  jewelerName?: string;
  invoiceNumber?: string;
  invoiceDate?: string;
  itemName?: string;
  purity?: Purity;
  category?: Category;
  grossWeightGrams?: number;
  netGoldWeightGrams?: number;
  goldRatePerGramPaid?: number;
  makingChargesPaid?: number;
  taxesPaid?: number;
  totalCostPaid?: number;
  confidenceScore?: number;
  rawNotes?: string;
}
