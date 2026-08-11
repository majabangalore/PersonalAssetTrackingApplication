import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  LayoutGrid, 
  List as ListIcon, 
  FileText, 
  Coins, 
  Plus, 
  Vault, 
  Trash2, 
  Edit3, 
  ExternalLink,
  Calendar,
  Layers,
  ArrowUpDown
} from 'lucide-react';
import { Category, GoldItem, Locker, MarketRates, Purity } from '../types';
import { calculateItemCurrentValue, formatCurrency } from '../utils/goldCalculations';

interface InventoryViewProps {
  items: GoldItem[];
  lockers: Locker[];
  rates: MarketRates;
  onSelectItem: (item: GoldItem) => void;
  onEditItem: (item: GoldItem) => void;
  onDeleteItem: (itemId: string) => void;
  onOpenAddItemModal: () => void;
  onOpenScanModal: () => void;
  selectedLockerFilter?: string;
  setSelectedLockerFilter?: (lockerId: string) => void;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  items,
  lockers,
  rates,
  onSelectItem,
  onEditItem,
  onDeleteItem,
  onOpenAddItemModal,
  onOpenScanModal,
  selectedLockerFilter = 'ALL',
  setSelectedLockerFilter,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPurity, setSelectedPurity] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [lockerFilter, setLockerFilter] = useState<string>(selectedLockerFilter);
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'value-desc' | 'weight-desc'>('date-desc');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const symbol = rates.currencySymbol;

  // Filter items
  const filteredItems = items.filter((item) => {
    const matchesSearch = 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.jewelerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.invoiceNumber && item.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.serialNumber && item.serialNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.notes && item.notes.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesPurity = selectedPurity === 'ALL' || item.purity === selectedPurity;
    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
    const matchesLocker = lockerFilter === 'ALL' || item.lockerId === lockerFilter;

    return matchesSearch && matchesPurity && matchesCategory && matchesLocker;
  });

  // Sort items
  const sortedItems = [...filteredItems].sort((a, b) => {
    if (sortBy === 'date-desc') {
      return new Date(b.purchaseDate).getTime() - new Date(a.purchaseDate).getTime();
    }
    if (sortBy === 'date-asc') {
      return new Date(a.purchaseDate).getTime() - new Date(b.purchaseDate).getTime();
    }
    if (sortBy === 'weight-desc') {
      return b.netGoldWeightGrams - a.netGoldWeightGrams;
    }
    if (sortBy === 'value-desc') {
      const valA = calculateItemCurrentValue(a, rates);
      const valB = calculateItemCurrentValue(b, rates);
      return valB - valA;
    }
    return 0;
  });

  const categories: Category[] = [
    'Coins', 'Bars', 'Necklace', 'Ring', 'Bangles', 'Earrings', 'Bracelet', 'Chain', 'Ornaments', 'Other'
  ];

  return (
    <div id="inventory-view" className="space-y-6 pb-12">
      
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center space-x-2">
            <Layers className="w-6 h-6 text-amber-600" />
            <span>Gold Holdings Inventory</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Total {sortedItems.length} items catalogued with weight, grammage, and retained purchase bills.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={onOpenScanModal}
            className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-xs font-semibold transition-all flex items-center space-x-1.5 cursor-pointer shadow-xs"
          >
            <FileText className="w-4 h-4 text-amber-600" />
            <span>Scan Bill</span>
          </button>

          <button
            onClick={onOpenAddItemModal}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-xs transition-all flex items-center space-x-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Item</span>
          </button>
        </div>
      </div>

      {/* Filters & Search Controls */}
      <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm space-y-4">
        
        {/* Row 1: Search & View Toggle */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          
          {/* Search bar */}
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by jeweler, item, HUID, bill #..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:bg-white transition-all"
            />
          </div>

          <div className="flex items-center space-x-3 w-full md:w-auto justify-between md:justify-end">
            
            {/* Sort selector */}
            <div className="flex items-center space-x-2 text-xs text-slate-500">
              <ArrowUpDown className="w-3.5 h-3.5 text-amber-600" />
              <select
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 px-3 py-2 focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="date-desc">Purchase Date (Newest)</option>
                <option value="date-asc">Purchase Date (Oldest)</option>
                <option value="value-desc">Highest Market Value</option>
                <option value="weight-desc">Highest Weight (Grams)</option>
              </select>
            </div>

            {/* View Grid/Table Toggle */}
            <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md cursor-pointer ${
                  viewMode === 'grid' ? 'bg-white text-slate-900 font-bold shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-md cursor-pointer ${
                  viewMode === 'table' ? 'bg-white text-slate-900 font-bold shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Table View"
              >
                <ListIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Row 2: Filter Pills (Purity, Category, Locker) */}
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 text-xs">
          
          {/* Purity Filter */}
          <div className="flex items-center space-x-1.5">
            <span className="text-slate-400 font-semibold text-[11px] uppercase tracking-wider">Karat:</span>
            {['ALL', '24K', '22K', '18K', '14K'].map((p) => (
              <button
                key={p}
                onClick={() => setSelectedPurity(p)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  selectedPurity === p
                    ? 'bg-amber-500 text-white shadow-xs'
                    : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Category Filter Dropdown */}
          <div className="flex items-center space-x-1.5">
            <span className="text-slate-400 font-semibold text-[11px] uppercase tracking-wider">Type:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs px-2.5 py-1 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="ALL">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Locker Filter Dropdown */}
          <div className="flex items-center space-x-1.5">
            <span className="text-slate-400 font-semibold text-[11px] uppercase tracking-wider">Locker:</span>
            <select
              value={lockerFilter}
              onChange={(e) => {
                setLockerFilter(e.target.value);
                if (setSelectedLockerFilter) setSelectedLockerFilter(e.target.value);
              }}
              className="bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs px-2.5 py-1 focus:outline-none focus:border-amber-500 cursor-pointer"
            >
              <option value="ALL">All Safes &amp; Lockers</option>
              {lockers.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>

          {/* Reset Filters button */}
          {(searchQuery || selectedPurity !== 'ALL' || selectedCategory !== 'ALL' || lockerFilter !== 'ALL') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedPurity('ALL');
                setSelectedCategory('ALL');
                setLockerFilter('ALL');
                if (setSelectedLockerFilter) setSelectedLockerFilter('ALL');
              }}
              className="text-amber-700 hover:underline text-xs font-semibold ml-auto cursor-pointer"
            >
              Clear Filters
            </button>
          )}

        </div>
      </div>

      {/* Main Inventory Display */}
      {sortedItems.length === 0 ? (
        <div className="p-12 text-center bg-white border border-slate-200 rounded-2xl space-y-3">
          <Coins className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No matching gold items found</h3>
          <p className="text-xs text-slate-500">Try adjusting your filters or search terms.</p>
        </div>
      ) : viewMode === 'grid' ? (
        
        /* GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {sortedItems.map((item) => {
            const locker = lockers.find((l) => l.id === item.lockerId);
            const currentValue = calculateItemCurrentValue(item, rates);
            const gain = currentValue - item.totalCostPaid;
            const gainPercent = item.totalCostPaid > 0 ? ((gain / item.totalCostPaid) * 100).toFixed(1) : '0';

            return (
              <div
                key={item.id}
                className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between group"
              >
                <div className="space-y-3">
                  
                  {/* Top Badges */}
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                      {item.purity}
                    </span>

                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                      {item.category}
                    </span>

                    {locker && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-50 text-slate-700 border border-slate-200 flex items-center space-x-1 truncate max-w-[140px]">
                        <Vault className="w-3 h-3 text-amber-600 flex-shrink-0" />
                        <span className="truncate">{locker.name}</span>
                      </span>
                    )}
                  </div>

                  {/* Title & Jeweler */}
                  <div>
                    <h3 
                      onClick={() => onSelectItem(item)}
                      className="font-bold text-base text-slate-900 group-hover:text-amber-700 transition-colors cursor-pointer line-clamp-2"
                    >
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 flex items-center justify-between">
                      <span>By <strong className="text-slate-700">{item.jewelerName}</strong></span>
                      <span className="flex items-center space-x-1 text-slate-400">
                        <Calendar className="w-3 h-3" />
                        <span>{item.purchaseDate}</span>
                      </span>
                    </p>
                  </div>

                  {/* Weight Specs Box */}
                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block font-semibold">Gross Weight</span>
                      <span className="font-bold font-mono text-slate-800">{item.grossWeightGrams} g</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-amber-700 uppercase block font-semibold">Pure Gold</span>
                      <span className="font-bold font-mono text-amber-700">{item.netGoldWeightGrams} g</span>
                    </div>
                  </div>

                  {/* Valuation & Profit metrics */}
                  <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Paid Cost Basis:</span>
                      <span className="font-mono text-slate-700">{formatCurrency(item.totalCostPaid, symbol)}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Current Market Value:</span>
                      <span className="font-bold font-mono text-sm text-slate-900">{formatCurrency(currentValue, symbol)}</span>
                    </div>

                    <div className="flex items-center justify-between font-mono text-xs pt-1">
                      <span className="text-slate-400">Unrealized P&amp;L:</span>
                      <span className={`font-semibold ${gain >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {gain >= 0 ? '+' : ''}{formatCurrency(gain, symbol)} ({gainPercent}%)
                      </span>
                    </div>
                  </div>

                  {/* Bill Attached Badge */}
                  {item.billImageUrl && (
                    <div className="flex items-center space-x-1.5 text-[11px] text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 font-medium">
                      <FileText className="w-3.5 h-3.5 text-amber-600" />
                      <span>Retained Tax Bill Attached</span>
                    </div>
                  )}

                </div>

                {/* Card Action Footer */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <button
                    onClick={() => onSelectItem(item)}
                    className="text-amber-700 hover:text-amber-800 font-bold flex items-center space-x-1 cursor-pointer"
                  >
                    <span>View Bill &amp; Details</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => onEditItem(item)}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition-all cursor-pointer"
                      title="Edit Item"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteItem(item.id)}
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition-all border border-rose-200 cursor-pointer"
                      title="Delete Item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>

      ) : (

        /* TABLE VIEW */
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Gold Item</th>
                  <th className="py-3 px-4">Purity / Type</th>
                  <th className="py-3 px-4">Weight (g)</th>
                  <th className="py-3 px-4">Jeweler / Date</th>
                  <th className="py-3 px-4">Locker Safe</th>
                  <th className="py-3 px-4 text-right">Cost Paid</th>
                  <th className="py-3 px-4 text-right">Current Value</th>
                  <th className="py-3 px-4 text-center">Bill</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {sortedItems.map((item) => {
                  const locker = lockers.find((l) => l.id === item.lockerId);
                  const currentValue = calculateItemCurrentValue(item, rates);
                  const gain = currentValue - item.totalCostPaid;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-900 hover:text-amber-700 cursor-pointer" onClick={() => onSelectItem(item)}>
                        {item.title}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-mono font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 mr-1.5">
                          {item.purity}
                        </span>
                        <span className="text-slate-500">{item.category}</span>
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        <strong className="text-amber-800">{item.netGoldWeightGrams}g</strong> <span className="text-slate-400">({item.grossWeightGrams}g)</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{item.jewelerName}</div>
                        <div className="text-[10px] text-slate-400">{item.purchaseDate}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        {locker ? (
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 text-[11px] flex items-center space-x-1 w-fit">
                            <Vault className="w-3 h-3 text-amber-600" />
                            <span>{locker.name}</span>
                          </span>
                        ) : '-'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-slate-600">
                        {formatCurrency(item.totalCostPaid, symbol)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-amber-700">
                        {formatCurrency(currentValue, symbol)}
                        <div className={`text-[10px] font-normal ${gain >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {gain >= 0 ? '+' : ''}{formatCurrency(gain, symbol)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {item.billImageUrl ? (
                          <button
                            onClick={() => onSelectItem(item)}
                            className="p-1 rounded bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 inline-flex items-center cursor-pointer"
                            title="View Attached Bill"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                        ) : (
                          <span className="text-slate-400 text-[10px]">No bill</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => onEditItem(item)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteItem(item.id)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer border border-rose-200"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      )}

    </div>
  );
};
