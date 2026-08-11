import React, { useState } from 'react';
import { X, Download, FileSpreadsheet, Copy, Check, FileJson } from 'lucide-react';
import { GoldItem, Locker, MarketRates } from '../types';
import { calculateItemCurrentValue } from '../utils/goldCalculations';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: GoldItem[];
  lockers: Locker[];
  rates: MarketRates;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  items,
  lockers,
  rates,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const generateCsvData = (): string => {
    const headers = [
      'Title',
      'Purity',
      'Category',
      'Gross Weight (g)',
      'Net Gold Weight (g)',
      'Jeweler Name',
      'Invoice Number',
      'Purchase Date',
      'Gold Rate Paid/g',
      'Making Charges Paid',
      'Taxes Paid',
      'Total Cost Paid',
      'Current Value',
      'Locker Name',
      'HUID / Serial Number',
      'Notes'
    ];

    const rows = items.map((item) => {
      const locker = lockers.find((l) => l.id === item.lockerId);
      const currentValue = calculateItemCurrentValue(item, rates);

      return [
        `"${item.title.replace(/"/g, '""')}"`,
        item.purity,
        item.category,
        item.grossWeightGrams,
        item.netGoldWeightGrams,
        `"${item.jewelerName.replace(/"/g, '""')}"`,
        `"${(item.invoiceNumber || '').replace(/"/g, '""')}"`,
        item.purchaseDate,
        item.goldRatePerGramPaid,
        item.makingChargesPaid,
        item.taxesPaid,
        item.totalCostPaid,
        currentValue,
        `"${(locker?.name || '').replace(/"/g, '""')}"`,
        `"${(item.serialNumber || '').replace(/"/g, '""')}"`,
        `"${(item.notes || '').replace(/"/g, '""')}"`,
      ].join(',');
    });

    return [headers.join(','), ...rows].join('\n');
  };

  const handleDownloadCsv = () => {
    const csvContent = generateCsvData();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `gold_vault_inventory_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadJson = () => {
    const backupObj = {
      exportedAt: new Date().toISOString(),
      rates,
      lockers,
      items,
    };
    const jsonContent = JSON.stringify(backupObj, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `gold_vault_backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyForGoogleSheets = () => {
    const csvContent = generateCsvData();
    navigator.clipboard.writeText(csvContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5">
        
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <Download className="w-5 h-5 text-amber-600" />
            <h2 className="text-lg font-bold text-slate-900">Export Gold Inventory</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:text-slate-800 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          <p className="text-slate-500">
            Export your entire gold inventory, bill breakdown, and bank locker mappings to CSV format compatible with Google Sheets, Excel, or JSON backup.
          </p>

          <button
            onClick={handleDownloadCsv}
            className="w-full p-3.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-amber-400 rounded-xl flex items-center justify-between text-slate-900 font-bold transition-all cursor-pointer group"
          >
            <span className="flex items-center space-x-3">
              <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
              <span>Download CSV File (Google Sheets &amp; Excel)</span>
            </span>
            <Download className="w-4 h-4 text-slate-400 group-hover:text-amber-600" />
          </button>

          <button
            onClick={handleCopyForGoogleSheets}
            className="w-full p-3.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl flex items-center justify-between text-slate-800 font-semibold transition-all cursor-pointer"
          >
            <span className="flex items-center space-x-3">
              <Copy className="w-5 h-5 text-amber-600" />
              <span>{copied ? 'Copied to Clipboard!' : 'Copy Data to Paste in Google Sheets'}</span>
            </span>
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-slate-400" />}
          </button>

          <button
            onClick={handleDownloadJson}
            className="w-full p-3.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl flex items-center justify-between text-slate-700 font-medium transition-all cursor-pointer"
          >
            <span className="flex items-center space-x-3">
              <FileJson className="w-5 h-5 text-blue-600" />
              <span>Download JSON Backup</span>
            </span>
            <Download className="w-4 h-4 text-slate-400" />
          </button>
        </div>

        <div className="pt-2 border-t border-slate-100 flex justify-end">
          <button onClick={onClose} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl text-xs cursor-pointer">
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
