import React from 'react';
import { 
  Coins, 
  LayoutDashboard, 
  Vault, 
  Scan, 
  TrendingUp, 
  Download, 
  Plus, 
  Layers
} from 'lucide-react';
import { MarketRates } from '../types';
import { formatCurrency } from '../utils/goldCalculations';

interface NavbarProps {
  activeTab: 'dashboard' | 'inventory' | 'lockers' | 'rates';
  setActiveTab: (tab: 'dashboard' | 'inventory' | 'lockers' | 'rates') => void;
  rates: MarketRates;
  setRates: React.Dispatch<React.SetStateAction<MarketRates>>;
  onOpenScanModal: () => void;
  onOpenAddItemModal: () => void;
  onOpenExportModal: () => void;
  totalPortfolioValue: number;
  totalGrams: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  rates,
  setRates,
  onOpenScanModal,
  onOpenAddItemModal,
  onOpenExportModal,
  totalPortfolioValue,
  totalGrams,
}) => {
  const currencies = [
    { code: 'INR', symbol: '₹', rate24K: 7850 },
    { code: 'USD', symbol: '$', rate24K: 84 },
    { code: 'EUR', symbol: '€', rate24K: 78 },
    { code: 'AED', symbol: 'AED ', rate24K: 308 },
    { code: 'GBP', symbol: '£', rate24K: 66 },
  ];

  const handleCurrencyChange = (code: string) => {
    const selected = currencies.find((c) => c.code === code);
    if (!selected) return;

    // Convert rates proportionally
    const factor = selected.rate24K / rates.rate24KPerGram;
    setRates((prev) => ({
      ...prev,
      currencyCode: selected.code,
      currencySymbol: selected.symbol,
      rate24KPerGram: selected.rate24K,
      rate22KPerGram: Math.round(selected.rate24K * 0.9167),
      rate18KPerGram: Math.round(selected.rate24K * 0.75),
      rate14KPerGram: Math.round(selected.rate24K * 0.5833),
    }));
  };

  return (
    <header id="app-navbar" className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 text-slate-900 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-9 h-9 rounded-xl bg-amber-500 shadow-xs flex items-center justify-center text-white">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg tracking-tight text-slate-900">Gold Vault</span>
                <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-full">
                  Portfolio
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                {totalGrams}g • {formatCurrency(totalPortfolioValue, rates.currencySymbol)}
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200">
            <button
              id="nav-tab-dashboard"
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 text-amber-600" />
              <span>Dashboard</span>
            </button>

            <button
              id="nav-tab-inventory"
              onClick={() => setActiveTab('inventory')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'inventory'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <Layers className="w-4 h-4 text-amber-600" />
              <span>Gold Inventory</span>
            </button>

            <button
              id="nav-tab-lockers"
              onClick={() => setActiveTab('lockers')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'lockers'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <Vault className="w-4 h-4 text-amber-600" />
              <span>Lockers &amp; Safes</span>
            </button>

            <button
              id="nav-tab-rates"
              onClick={() => setActiveTab('rates')}
              className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'rates'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
              }`}
            >
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <span>Spot Rates</span>
            </button>
          </nav>

          {/* Actions & Currency Selector */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            
            {/* Currency dropdown */}
            <select
              id="currency-select"
              value={rates.currencyCode}
              onChange={(e) => handleCurrencyChange(e.target.value)}
              className="bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs font-semibold px-2.5 py-1.5 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              {currencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.symbol} {c.code}
                </option>
              ))}
            </select>

            {/* AI Scan Bill Button */}
            <button
              id="btn-scan-bill"
              onClick={onOpenScanModal}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-xs font-semibold transition-all shadow-xs cursor-pointer"
              title="Scan Bill or Camera Snapshot with AI"
            >
              <Scan className="w-4 h-4 text-amber-600 animate-pulse" />
              <span className="hidden sm:inline">Scan Bill (AI)</span>
            </button>

            {/* Add Gold Item Button */}
            <button
              id="btn-add-gold-item"
              onClick={onOpenAddItemModal}
              className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-all shadow-xs active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span className="hidden xs:inline">Add Gold</span>
            </button>

            {/* Export CSV Button */}
            <button
              id="btn-export-inventory"
              onClick={onOpenExportModal}
              className="p-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-600 transition-all border border-slate-200 cursor-pointer"
              title="Export Inventory (Google Sheets / CSV)"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Navigation Row */}
        <div className="flex md:hidden items-center justify-around py-2 border-t border-slate-100 text-xs bg-white">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center py-1 px-3 rounded-lg ${
              activeTab === 'dashboard' ? 'text-amber-600 font-bold' : 'text-slate-500'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 mb-0.5" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab('inventory')}
            className={`flex flex-col items-center py-1 px-3 rounded-lg ${
              activeTab === 'inventory' ? 'text-amber-600 font-bold' : 'text-slate-500'
            }`}
          >
            <Layers className="w-4 h-4 mb-0.5" />
            <span>Inventory</span>
          </button>

          <button
            onClick={() => setActiveTab('lockers')}
            className={`flex flex-col items-center py-1 px-3 rounded-lg ${
              activeTab === 'lockers' ? 'text-amber-600 font-bold' : 'text-slate-500'
            }`}
          >
            <Vault className="w-4 h-4 mb-0.5" />
            <span>Lockers</span>
          </button>

          <button
            onClick={() => setActiveTab('rates')}
            className={`flex flex-col items-center py-1 px-3 rounded-lg ${
              activeTab === 'rates' ? 'text-amber-600 font-bold' : 'text-slate-500'
            }`}
          >
            <TrendingUp className="w-4 h-4 mb-0.5 text-emerald-600" />
            <span>Rates</span>
          </button>
        </div>
      </div>
    </header>
  );
};
