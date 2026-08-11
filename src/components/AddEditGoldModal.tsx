import React, { useState, useEffect } from 'react';
import { 
  X, 
  Coins, 
  FileText, 
  Vault, 
  Sparkles, 
  Building, 
  Calendar, 
  Scale, 
  DollarSign, 
  Check 
} from 'lucide-react';
import { Category, GoldItem, Locker, MarketRates, Purity, BillScanResult } from '../types';

interface AddEditGoldModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: GoldItem) => void;
  lockers: Locker[];
  rates: MarketRates;
  initialItem?: GoldItem | null;
  scannedData?: BillScanResult | null;
  scannedImageBase64?: string | null;
}

export const AddEditGoldModal: React.FC<AddEditGoldModalProps> = ({
  isOpen,
  onClose,
  onSave,
  lockers,
  rates,
  initialItem,
  scannedData,
  scannedImageBase64,
}) => {
  const [title, setTitle] = useState('');
  const [purity, setPurity] = useState<Purity>('22K');
  const [category, setCategory] = useState<Category>('Necklace');
  const [grossWeightGrams, setGrossWeightGrams] = useState<number>(10);
  const [netGoldWeightGrams, setNetGoldWeightGrams] = useState<number>(10);
  const [purchaseDate, setPurchaseDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [jewelerName, setJewelerName] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [goldRatePerGramPaid, setGoldRatePerGramPaid] = useState<number>(7200);
  const [makingChargesPaid, setMakingChargesPaid] = useState<number>(0);
  const [taxesPaid, setTaxesPaid] = useState<number>(0);
  const [totalCostPaid, setTotalCostPaid] = useState<number>(72000);
  const [lockerId, setLockerId] = useState<string>(lockers[0]?.id || '');
  const [serialNumber, setSerialNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [billImageUrl, setBillImageUrl] = useState<string | undefined>(undefined);

  const categories: Category[] = [
    'Coins', 'Bars', 'Necklace', 'Ring', 'Bangles', 'Earrings', 'Bracelet', 'Chain', 'Ornaments', 'Other'
  ];

  useEffect(() => {
    if (initialItem) {
      setTitle(initialItem.title);
      setPurity(initialItem.purity);
      setCategory(initialItem.category);
      setGrossWeightGrams(initialItem.grossWeightGrams);
      setNetGoldWeightGrams(initialItem.netGoldWeightGrams);
      setPurchaseDate(initialItem.purchaseDate);
      setJewelerName(initialItem.jewelerName);
      setInvoiceNumber(initialItem.invoiceNumber || '');
      setGoldRatePerGramPaid(initialItem.goldRatePerGramPaid);
      setMakingChargesPaid(initialItem.makingChargesPaid);
      setTaxesPaid(initialItem.taxesPaid);
      setTotalCostPaid(initialItem.totalCostPaid);
      setLockerId(initialItem.lockerId);
      setSerialNumber(initialItem.serialNumber || '');
      setNotes(initialItem.notes || '');
      setBillImageUrl(initialItem.billImageUrl);
    } else if (scannedData) {
      // Auto fill from Gemini AI scan result!
      setTitle(scannedData.itemName || 'Gold Purchase Item');
      setPurity(scannedData.purity || '22K');
      setCategory(scannedData.category || 'Ornaments');
      setGrossWeightGrams(scannedData.grossWeightGrams || 10);
      setNetGoldWeightGrams(scannedData.netGoldWeightGrams || scannedData.grossWeightGrams || 10);
      setPurchaseDate(scannedData.invoiceDate || new Date().toISOString().slice(0, 10));
      setJewelerName(scannedData.jewelerName || 'Jeweler');
      setInvoiceNumber(scannedData.invoiceNumber || '');
      setGoldRatePerGramPaid(scannedData.goldRatePerGramPaid || rates.rate22KPerGram);
      setMakingChargesPaid(scannedData.makingChargesPaid || 0);
      setTaxesPaid(scannedData.taxesPaid || 0);
      setTotalCostPaid(scannedData.totalCostPaid || (scannedData.grossWeightGrams || 10) * rates.rate22KPerGram);
      setNotes(scannedData.rawNotes || 'Auto-extracted from scanned tax bill');
      if (scannedImageBase64) {
        setBillImageUrl(scannedImageBase64);
      }
    } else {
      // Reset defaults
      setTitle('');
      setPurity('22K');
      setCategory('Necklace');
      setGrossWeightGrams(10);
      setNetGoldWeightGrams(10);
      setPurchaseDate(new Date().toISOString().slice(0, 10));
      setJewelerName('');
      setInvoiceNumber('');
      setGoldRatePerGramPaid(rates.rate22KPerGram);
      setMakingChargesPaid(0);
      setTaxesPaid(0);
      setTotalCostPaid(10 * rates.rate22KPerGram);
      setLockerId(lockers[0]?.id || '');
      setSerialNumber('');
      setNotes('');
      setBillImageUrl(undefined);
    }
  }, [initialItem, scannedData, scannedImageBase64, isOpen]);

  // Recalculate total cost when weight, rate, charges change
  const handleAutoCalculateTotal = () => {
    const calculated = Math.round(
      (netGoldWeightGrams * goldRatePerGramPaid) + makingChargesPaid + taxesPaid
    );
    setTotalCostPaid(calculated);
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const savedItem: GoldItem = {
      id: initialItem ? initialItem.id : `gold-${Date.now()}`,
      title,
      purity,
      category,
      grossWeightGrams: Number(grossWeightGrams),
      netGoldWeightGrams: Number(netGoldWeightGrams),
      purchaseDate,
      jewelerName: jewelerName || 'Merchant',
      invoiceNumber,
      goldRatePerGramPaid: Number(goldRatePerGramPaid),
      makingChargesPaid: Number(makingChargesPaid),
      taxesPaid: Number(taxesPaid),
      totalCostPaid: Number(totalCostPaid),
      lockerId,
      serialNumber,
      notes,
      billImageUrl,
      createdAt: initialItem ? initialItem.createdAt : new Date().toISOString().slice(0, 10),
    };

    onSave(savedItem);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 shadow-2xl my-8 space-y-5">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
                <span>{initialItem ? 'Edit Gold Purchase' : 'Catalogue New Gold Purchase'}</span>
                {scannedData && <Sparkles className="w-4 h-4 text-amber-600 animate-pulse" />}
              </h2>
              <p className="text-xs text-slate-500">
                {scannedData ? 'AI Auto-Filled from bill photo. Review and confirm details.' : 'Enter gold grammage, purity, purchase rates, and locker assignment.'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* AI Auto-fill notification alert */}
        {scannedData && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-center justify-between">
            <span className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <span>Details extracted via Gemini AI. Verify values below.</span>
            </span>
            <span className="font-mono text-[10px] font-bold px-2 py-0.5 bg-amber-100 rounded text-amber-800">
              Verified Scan
            </span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          
          {/* Row 1: Item Title & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-slate-700 font-semibold mb-1">Item Title / Description *</label>
              <input
                type="text"
                required
                placeholder="e.g. 22K Kundan Temple Necklace, 24K PAMP Gold Bar 10g"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Category</label>
              <select
                value={category}
                onChange={(e: any) => setCategory(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2: Purity & Weights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div>
              <label className="block text-amber-800 font-bold mb-1">Gold Purity (Karat) *</label>
              <select
                value={purity}
                onChange={(e: any) => setPurity(e.target.value)}
                className="w-full bg-white border border-amber-200 rounded-xl p-2.5 text-amber-900 font-bold focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="24K">24K (999 Pure Bullion)</option>
                <option value="22K">22K (916 Standard Jewelry)</option>
                <option value="18K">18K (750 Diamond/Gem Sets)</option>
                <option value="14K">14K (585 Light Wear)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Gross Weight (Grams)</label>
              <input
                type="number"
                step="0.01"
                required
                value={grossWeightGrams}
                onChange={(e) => {
                  const val = parseFloat(e.target.value) || 0;
                  setGrossWeightGrams(val);
                  if (netGoldWeightGrams === 0 || netGoldWeightGrams > val) {
                    setNetGoldWeightGrams(val);
                  }
                }}
                className="w-full bg-white border border-slate-200 rounded-xl p-2.5 font-mono text-slate-900 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-amber-800 font-bold mb-1">Net Pure Gold Weight (g) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={netGoldWeightGrams}
                onChange={(e) => setNetGoldWeightGrams(parseFloat(e.target.value) || 0)}
                className="w-full bg-white border border-amber-200 rounded-xl p-2.5 font-mono text-amber-900 font-bold focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Row 3: Jeweler, Invoice #, Date */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Jeweler / Merchant Name</label>
              <input
                type="text"
                placeholder="e.g. Tanishq, Malabar, Kalyan"
                value={jewelerName}
                onChange={(e) => setJewelerName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Invoice / Bill Number</label>
              <input
                type="text"
                placeholder="e.g. TNQ-2024-8812"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 font-mono placeholder-slate-400 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Purchase Date</label>
              <input
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Row 4: Financial Costs */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-800">Financial Breakdown ({rates.currencySymbol})</span>
              <button
                type="button"
                onClick={handleAutoCalculateTotal}
                className="text-amber-700 hover:underline text-[11px] font-semibold cursor-pointer"
              >
                Auto Calculate Total Amount
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-slate-500 text-[10px] mb-1">Gold Rate Paid (/gram)</label>
                <input
                  type="number"
                  value={goldRatePerGramPaid}
                  onChange={(e) => setGoldRatePerGramPaid(parseFloat(e.target.value) || 0)}
                  className="w-full bg-white border border-slate-200 rounded-lg p-2 font-mono text-slate-900"
                />
              </div>

              <div>
                <label className="block text-slate-500 text-[10px] mb-1">Making / Wastage Charges</label>
                <input
                  type="number"
                  value={makingChargesPaid}
                  onChange={(e) => setMakingChargesPaid(parseFloat(e.target.value) || 0)}
                  className="w-full bg-white border border-slate-200 rounded-lg p-2 font-mono text-slate-900"
                />
              </div>

              <div>
                <label className="block text-slate-500 text-[10px] mb-1">Taxes / GST Paid</label>
                <input
                  type="number"
                  value={taxesPaid}
                  onChange={(e) => setTaxesPaid(parseFloat(e.target.value) || 0)}
                  className="w-full bg-white border border-slate-200 rounded-lg p-2 font-mono text-slate-900"
                />
              </div>

              <div>
                <label className="block text-amber-800 text-[10px] font-bold mb-1">Total Bill Cost Paid *</label>
                <input
                  type="number"
                  required
                  value={totalCostPaid}
                  onChange={(e) => setTotalCostPaid(parseFloat(e.target.value) || 0)}
                  className="w-full bg-white border border-amber-300 rounded-lg p-2 font-mono text-amber-800 font-bold"
                />
              </div>
            </div>
          </div>

          {/* Row 5: Locker & Certificate */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-amber-800 font-bold mb-1">Store Location / Locker *</label>
              <select
                value={lockerId}
                onChange={(e) => setLockerId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 font-bold focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                {lockers.map((l) => (
                  <option key={l.id} value={l.id}>{l.name} {l.bankName ? `(${l.bankName})` : ''}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">HUID Hallmark / Serial Number</label>
              <input
                type="text"
                placeholder="e.g. HUID: XZ8921-TNQ, PAMP-999-SERIAL"
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 font-mono placeholder-slate-400 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Row 6: Additional Notes */}
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Additional Notes</label>
            <textarea
              rows={2}
              placeholder="e.g. Gifted for anniversary. Contains 4 natural rubies. Certificate inside locker drawer."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            {billImageUrl ? (
              <span className="text-[11px] text-amber-800 flex items-center space-x-1 font-medium">
                <FileText className="w-3.5 h-3.5 text-amber-600" />
                <span>Invoice Copy Retained</span>
              </span>
            ) : <div></div>}

            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold shadow-xs cursor-pointer"
              >
                Save Gold Item
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
};
