import React from 'react';
import { 
  X, 
  FileText, 
  Vault, 
  Building, 
  Calendar, 
  Coins, 
  Scale, 
  TrendingUp, 
  TrendingDown, 
  Edit3, 
  Trash2, 
  Printer, 
  ExternalLink,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { GoldItem, Locker, MarketRates } from '../types';
import { calculateItemCurrentValue, formatCurrency } from '../utils/goldCalculations';

interface ItemDetailModalProps {
  item: GoldItem | null;
  lockers: Locker[];
  rates: MarketRates;
  onClose: () => void;
  onEdit: (item: GoldItem) => void;
  onDelete: (itemId: string) => void;
}

export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({
  item,
  lockers,
  rates,
  onClose,
  onEdit,
  onDelete,
}) => {
  if (!item) return null;

  const locker = lockers.find((l) => l.id === item.lockerId);
  const currentValue = calculateItemCurrentValue(item, rates);
  const gain = currentValue - item.totalCostPaid;
  const gainPercent = item.totalCostPaid > 0 ? ((gain / item.totalCostPaid) * 100).toFixed(1) : '0';
  const symbol = rates.currencySymbol;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full p-6 shadow-2xl my-8 space-y-6 relative">
        
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                {item.purity}
              </span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-slate-100 text-slate-700">
                {item.category}
              </span>
              {item.serialNumber && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-50 text-slate-600 border border-slate-200 flex items-center space-x-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{item.serialNumber}</span>
                </span>
              )}
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{item.title}</h2>
            <p className="text-xs text-slate-500 flex items-center space-x-3">
              <span>Merchant: <strong className="text-slate-800">{item.jewelerName}</strong></span>
              <span>• Date: <strong className="text-slate-800">{item.purchaseDate}</strong></span>
              {item.invoiceNumber && <span>• Bill #: <strong className="font-mono text-slate-800">{item.invoiceNumber}</strong></span>}
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer"
              title="Print Invoice / Record"
            >
              <Printer className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                onClose();
                onEdit(item);
              }}
              className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer"
              title="Edit Item"
            >
              <Edit3 className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                onClose();
                onDelete(item.id);
              }}
              className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer"
              title="Delete Item"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Column 1: Bill Preview & Storage Location */}
          <div className="space-y-4">
            
            {/* Bill Document Preview */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center justify-between">
                <span className="flex items-center space-x-1.5">
                  <FileText className="w-4 h-4 text-amber-600" />
                  <span>Retained Tax Bill / Receipt</span>
                </span>
                {item.billImageUrl && (
                  <a
                    href={item.billImageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-amber-700 hover:underline text-[11px] font-semibold flex items-center space-x-1 cursor-pointer"
                  >
                    <span>Full View</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </h3>

              <div className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden min-h-[220px] flex items-center justify-center relative group">
                {item.billImageUrl ? (
                  <img
                    src={item.billImageUrl}
                    alt="Retained Bill"
                    className="w-full object-contain max-h-72 rounded-xl"
                  />
                ) : (
                  <div className="text-center p-6 text-slate-400 space-y-2">
                    <FileText className="w-10 h-10 mx-auto text-slate-300" />
                    <p className="text-xs">No bill image attached to this purchase.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Locker Storage Box */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 font-semibold uppercase text-[10px]">Physical Storage Location</span>
                <span className="text-emerald-700 text-[10px] flex items-center space-x-1 font-bold">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Vault Mapped</span>
                </span>
              </div>

              {locker ? (
                <div className="space-y-1">
                  <div className="font-bold text-slate-900 flex items-center space-x-2 text-sm">
                    <Vault className="w-4 h-4 text-amber-600" />
                    <span>{locker.name}</span>
                  </div>
                  {locker.bankName && (
                    <p className="text-xs text-slate-600 flex items-center space-x-1 pl-6">
                      <Building className="w-3.5 h-3.5" />
                      <span>{locker.bankName}</span>
                    </p>
                  )}
                  {locker.location && (
                    <p className="text-[11px] text-slate-500 pl-6">📍 {locker.location}</p>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-500">Unassigned locker location</p>
              )}
            </div>

          </div>

          {/* Column 2: Financials & Grammage */}
          <div className="space-y-4">
            
            {/* Weight Breakdown */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <span className="text-xs font-bold text-amber-800 uppercase tracking-wider block">Weight Specification</span>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 text-[10px] block font-semibold">Gross Weight</span>
                  <span className="font-bold font-mono text-base text-slate-900">{item.grossWeightGrams} grams</span>
                </div>
                <div>
                  <span className="text-amber-800 text-[10px] block font-semibold">Net Pure Gold Weight</span>
                  <span className="font-bold font-mono text-base text-amber-800">{item.netGoldWeightGrams} grams</span>
                </div>
              </div>
            </div>

            {/* Value & P&L Card */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">Investment Value</span>
              
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500 text-[10px] block font-semibold">Total Cost Paid</span>
                  <span className="font-bold font-mono text-slate-800">{formatCurrency(item.totalCostPaid, symbol)}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] block font-semibold">Current Market Value</span>
                  <span className="font-bold font-mono text-base text-slate-900">{formatCurrency(currentValue, symbol)}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
                <span className="text-slate-500 font-medium">Unrealized Gain / Loss:</span>
                <span className={`font-mono font-bold text-sm flex items-center space-x-1 ${gain >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {gain >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  <span>{gain >= 0 ? '+' : ''}{formatCurrency(gain, symbol)} ({gainPercent}%)</span>
                </span>
              </div>
            </div>

            {/* Bill Cost Components */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
              <span className="text-slate-500 font-semibold text-[10px] uppercase block">Bill Cost Components Paid</span>
              
              <div className="flex justify-between text-slate-800 font-mono">
                <span>Gold Rate Paid:</span>
                <span>{formatCurrency(item.goldRatePerGramPaid, symbol)} / gram</span>
              </div>
              <div className="flex justify-between text-slate-600 font-mono">
                <span>Making Charges Paid:</span>
                <span>{formatCurrency(item.makingChargesPaid, symbol)}</span>
              </div>
              <div className="flex justify-between text-slate-600 font-mono">
                <span>Taxes &amp; GST Paid:</span>
                <span>{formatCurrency(item.taxesPaid, symbol)}</span>
              </div>
            </div>

            {/* Notes & Certificate */}
            {item.notes && (
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1">
                <span className="text-slate-500 font-semibold text-[10px] uppercase block">Notes &amp; Particulars</span>
                <p className="text-slate-800 font-mono">{item.notes}</p>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
};
