import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Coins, 
  Scale, 
  Vault, 
  FileText, 
  Scan, 
  ArrowUpRight, 
  Sparkles,
  ShieldCheck,
  Building,
  Calendar,
  ChevronRight
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid 
} from 'recharts';
import { GoldItem, Locker, MarketRates } from '../types';
import { calculatePortfolioSummary, formatCurrency } from '../utils/goldCalculations';

interface DashboardViewProps {
  items: GoldItem[];
  lockers: Locker[];
  rates: MarketRates;
  onOpenScanModal: () => void;
  onOpenAddItemModal: () => void;
  onSelectItem: (item: GoldItem) => void;
  onSelectLockerTab: (lockerId?: string) => void;
  onOpenRatesModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  items,
  lockers,
  rates,
  onOpenScanModal,
  onOpenAddItemModal,
  onSelectItem,
  onSelectLockerTab,
  onOpenRatesModal,
}) => {
  const summary = calculatePortfolioSummary(items, lockers, rates);
  const symbol = rates.currencySymbol;

  // Custom colors for charts
  const PIE_COLORS = ['#f59e0b', '#3b82f6', '#10b981', '#8b5cf6', '#64748b'];

  return (
    <div id="dashboard-view" className="space-y-6 pb-12">
      
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <span className="flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold border border-amber-200">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Gold Asset Portfolio</span>
              </span>
              <span className="text-xs text-slate-500">• Updated Today</span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Gold Holdings &amp; Bill Vault
            </h1>
            <p className="text-sm text-slate-500 max-w-2xl">
              Track your gold purchases, store tax invoices safely, and monitor live market value across your bank lockers and home safes.
            </p>
          </div>

          {/* Quick Action CTA Buttons */}
          <div className="flex items-center space-x-3">
            <button
              id="dashboard-btn-scan-bill"
              onClick={onOpenScanModal}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <Scan className="w-4 h-4" />
              <span>Scan Bill with AI</span>
            </button>

            <button
              id="dashboard-btn-add-gold"
              onClick={onOpenAddItemModal}
              className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-all cursor-pointer shadow-sm"
            >
              <Coins className="w-4 h-4 text-amber-400" />
              <span>Manual Entry</span>
            </button>
          </div>
        </div>

        {/* Live Gold Rate Ticker */}
        <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-3 sm:gap-6">
            <span className="text-slate-500 font-medium">Today&apos;s Gold Spot Rates (/gram):</span>
            <span className="px-2.5 py-1 bg-slate-50 rounded-lg border border-slate-200 text-slate-800 font-mono">
              24K: <strong className="text-amber-700 font-bold">{formatCurrency(rates.rate24KPerGram, symbol)}</strong>
            </span>
            <span className="px-2.5 py-1 bg-slate-50 rounded-lg border border-slate-200 text-slate-800 font-mono">
              22K: <strong className="text-amber-700 font-bold">{formatCurrency(rates.rate22KPerGram, symbol)}</strong>
            </span>
            <span className="px-2.5 py-1 bg-slate-50 rounded-lg border border-slate-200 text-slate-800 font-mono">
              18K: <strong className="text-amber-700 font-bold">{formatCurrency(rates.rate18KPerGram, symbol)}</strong>
            </span>
          </div>

          <button
            onClick={onOpenRatesModal}
            className="text-amber-700 hover:text-amber-800 font-semibold flex items-center space-x-1 underline text-xs cursor-pointer"
          >
            <span>Adjust Rates</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Stock Portfolio Style High Level Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Total Gold Market Value */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Portfolio Worth</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
              <Coins className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-bold font-mono text-slate-900">
              {formatCurrency(summary.totalCurrentValue, symbol)}
            </div>
            
            <div className="mt-2 flex items-center space-x-2 text-xs">
              <div className={`flex items-center space-x-1 px-2 py-0.5 rounded-md font-semibold ${
                summary.totalUnrealizedProfit >= 0 
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                  : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}>
                {summary.totalUnrealizedProfit >= 0 ? (
                  <TrendingUp className="w-3.5 h-3.5" />
                ) : (
                  <TrendingDown className="w-3.5 h-3.5" />
                )}
                <span>
                  {summary.totalUnrealizedProfit >= 0 ? '+' : ''}
                  {formatCurrency(summary.totalUnrealizedProfit, symbol)} ({summary.totalProfitPercentage}%)
                </span>
              </div>
              <span className="text-slate-500">Unrealized Gain</span>
            </div>
          </div>
        </div>

        {/* Card 2: Total Weight & Sovereign Units */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Net Gold Weight</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
              <Scale className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-bold font-mono text-amber-700">
              {summary.totalNetGoldWeightGrams} <span className="text-lg font-normal text-slate-600">grams</span>
            </div>
            <div className="mt-2 text-xs text-slate-500 font-mono">
              <span className="text-slate-900 font-semibold">{summary.totalSovereigns} Sovereigns</span> (8g each) • {summary.totalTroyOunces} oz
            </div>
          </div>
        </div>

        {/* Card 3: Total Cost Basis Paid */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Purchase Cost</span>
            <div className="p-2 rounded-xl bg-slate-100 text-slate-600 border border-slate-200">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-bold font-mono text-slate-800">
              {formatCurrency(summary.totalCostPaid, symbol)}
            </div>
            <div className="mt-2 text-xs text-slate-500">
              Cost paid across <strong className="text-slate-800">{summary.totalItems} verified gold purchases</strong>
            </div>
          </div>
        </div>

        {/* Card 4: Stored Vault Locations */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Lockers &amp; Safes</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
              <Vault className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-bold font-mono text-slate-900">
              {lockers.length} <span className="text-lg font-normal text-slate-500">locations</span>
            </div>
            <div className="mt-2 text-xs text-slate-500 flex items-center justify-between">
              <span>All items mapped to lockers</span>
              <button 
                onClick={() => onSelectLockerTab()}
                className="text-amber-700 hover:underline font-semibold cursor-pointer"
              >
                View Safes →
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Analytics Grid: Charts & Visuals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Purity Distribution */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Purity Allocation</h3>
              <p className="text-xs text-slate-500">Weight breakdown by karat (24K, 22K, 18K, 14K)</p>
            </div>
            <span className="text-xs font-mono text-amber-800 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200 font-semibold">
              {summary.totalNetGoldWeightGrams}g Total
            </span>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            {summary.purityBreakdown.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={summary.purityBreakdown}
                    dataKey="weightGrams"
                    nameKey="purity"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    innerRadius={45}
                    paddingAngle={4}
                    label={({ purity, weightGrams }) => `${purity}: ${weightGrams}g`}
                  >
                    {summary.purityBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                    formatter={(value: any) => [`${value} grams`, 'Weight']}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-xs text-slate-400">No items available for purity chart</div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-100 text-xs">
            {summary.purityBreakdown.map((pb, index) => (
              <div key={pb.purity} className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}></span>
                  <span className="font-bold text-slate-800">{pb.purity}</span>
                </div>
                <div className="mt-1 text-slate-600 font-mono">{pb.weightGrams}g</div>
                <div className="text-[10px] text-amber-700 font-mono font-semibold">{formatCurrency(pb.currentValue, symbol)}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Chart 2: Category Allocation Bar Chart */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Holdings by Category</h3>
              <p className="text-xs text-slate-500">Monetary value across coins, bars, necklaces &amp; jewelry</p>
            </div>
          </div>

          <div className="h-64 w-full">
            {summary.categoryBreakdown.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.categoryBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="category" stroke="#64748b" fontSize={11} interval={0} angle={-15} textAnchor="end" />
                  <YAxis stroke="#64748b" fontSize={11} tickFormatter={(v) => `${v/1000}k`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                    formatter={(val: any) => [formatCurrency(Number(val), symbol), 'Current Value']}
                  />
                  <Bar dataKey="currentValue" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">No items added yet</div>
            )}
          </div>
        </div>

      </div>

      {/* Locker Locations Overview - "Where is my Gold?" */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
              <Vault className="w-5 h-5 text-amber-600" />
              <span>Where is My Gold Stored?</span>
            </h3>
            <p className="text-xs text-slate-500">Instant lookup of gold items per bank vault or home safe</p>
          </div>

          <button
            onClick={() => onSelectLockerTab()}
            className="text-xs font-semibold text-amber-700 hover:text-amber-800 flex items-center space-x-1 cursor-pointer"
          >
            <span>Manage Safes</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {lockers.map((locker) => {
            const lockerStats = summary.lockerBreakdown.find((lb) => lb.lockerId === locker.id);
            const weight = lockerStats?.weightGrams || 0;
            const value = lockerStats?.currentValue || 0;
            const count = lockerStats?.itemCount || 0;

            return (
              <div
                key={locker.id}
                onClick={() => onSelectLockerTab(locker.id)}
                className="bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl p-4 transition-all hover:shadow-sm cursor-pointer group space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2.5">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: locker.color || '#f59e0b' }}
                    ></div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 group-hover:text-amber-700 transition-colors">
                        {locker.name}
                      </h4>
                      {locker.bankName && (
                        <p className="text-xs text-slate-500 flex items-center space-x-1 mt-0.5">
                          <Building className="w-3 h-3" />
                          <span>{locker.bankName}</span>
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                    {count} items
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase font-medium">Total Weight</span>
                    <span className="font-bold font-mono text-slate-800">{weight} grams</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 block uppercase font-medium">Est. Value</span>
                    <span className="font-bold font-mono text-amber-700">{formatCurrency(value, symbol)}</span>
                  </div>
                </div>

                {locker.location && (
                  <p className="text-[11px] text-slate-400 truncate pt-1 border-t border-slate-200">
                    📍 {locker.location}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Purchases & Retained Bills Section */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <span>Recent Gold Purchases &amp; Invoices</span>
            </h3>
            <p className="text-xs text-slate-500">Click any item to view its tax invoice bill and exact locker location</p>
          </div>

          <button
            onClick={() => onSelectLockerTab('inventory')}
            className="text-xs font-semibold text-amber-700 hover:text-amber-800 flex items-center space-x-1 cursor-pointer"
          >
            <span>View All ({items.length})</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200 space-y-3">
            <Coins className="w-10 h-10 text-slate-400 mx-auto" />
            <p className="text-sm text-slate-500">No gold items added to your vault yet.</p>
            <button
              onClick={onOpenScanModal}
              className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold"
            >
              Scan Your First Bill
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl bg-slate-50/50 overflow-hidden">
            {items.slice(0, 5).map((item) => {
              const locker = lockers.find((l) => l.id === item.lockerId);
              const currentValue = Math.round(item.netGoldWeightGrams * (
                item.purity === '24K' ? rates.rate24KPerGram :
                item.purity === '22K' ? rates.rate22KPerGram :
                item.purity === '18K' ? rates.rate18KPerGram : rates.rate14KPerGram
              ));
              const gain = currentValue - item.totalCostPaid;

              return (
                <div
                  key={item.id}
                  onClick={() => onSelectItem(item)}
                  className="p-4 hover:bg-slate-100/80 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer group"
                >
                  <div className="flex items-start space-x-3">
                    {/* Bill Thumbnail preview */}
                    <div className="w-12 h-14 rounded-lg bg-white border border-slate-200 flex-shrink-0 overflow-hidden flex items-center justify-center relative shadow-xs">
                      {item.billImageUrl ? (
                        <img src={item.billImageUrl} alt="Bill" className="w-full h-full object-cover" />
                      ) : (
                        <FileText className="w-6 h-6 text-slate-400" />
                      )}
                      <span className="absolute bottom-0 inset-x-0 bg-slate-900/80 text-[8px] text-white text-center py-0.5 font-mono font-bold">
                        BILL
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-sm text-slate-900 group-hover:text-amber-700 transition-colors">
                          {item.title}
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                          {item.purity}
                        </span>
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-700">
                          {item.category}
                        </span>
                      </div>

                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-3 mt-1">
                        <span className="font-mono text-slate-700 font-medium">{item.grossWeightGrams}g gross ({item.netGoldWeightGrams}g gold)</span>
                        <span>• {item.jewelerName}</span>
                        {locker && (
                          <span className="text-slate-700 flex items-center space-x-1 font-medium">
                            <Vault className="w-3 h-3 text-amber-600" />
                            <span>{locker.name}</span>
                          </span>
                        )}
                        <span className="text-slate-400 flex items-center space-x-1">
                          <Calendar className="w-3 h-3" />
                          <span>{item.purchaseDate}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Financial Metrics */}
                  <div className="flex sm:flex-col items-between sm:items-end justify-between text-right text-xs pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200">
                    <div>
                      <span className="text-slate-500 text-[10px] block font-medium">Current Value</span>
                      <span className="font-bold font-mono text-sm text-slate-900">{formatCurrency(currentValue, symbol)}</span>
                    </div>
                    <div className="mt-1 flex items-center space-x-1">
                      <span className="text-slate-400 text-[10px]">Paid: {formatCurrency(item.totalCostPaid, symbol)}</span>
                      <span className={`font-mono text-[11px] font-semibold ${gain >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        ({gain >= 0 ? '+' : ''}{formatCurrency(gain, symbol)})
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};
