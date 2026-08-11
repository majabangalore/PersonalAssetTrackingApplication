import React, { useState, useEffect } from 'react';
import { GoldItem, Locker, MarketRates, BillScanResult } from './types';
import { 
  INITIAL_GOLD_ITEMS, 
  INITIAL_LOCKERS, 
  DEFAULT_MARKET_RATES 
} from './data/initialData';
import { calculatePortfolioSummary } from './utils/goldCalculations';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { InventoryView } from './components/InventoryView';
import { LockersView } from './components/LockersView';
import { ScannerModal } from './components/ScannerModal';
import { AddEditGoldModal } from './components/AddEditGoldModal';
import { ItemDetailModal } from './components/ItemDetailModal';
import { MarketRatesModal } from './components/MarketRatesModal';
import { ExportModal } from './components/ExportModal';

export default function App() {
  // Persistence with localStorage
  const [items, setItems] = useState<GoldItem[]>(() => {
    const saved = localStorage.getItem('gold_vault_items');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return INITIAL_GOLD_ITEMS;
  });

  const [lockers, setLockers] = useState<Locker[]>(() => {
    const saved = localStorage.getItem('gold_vault_lockers');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return INITIAL_LOCKERS;
  });

  const [rates, setRates] = useState<MarketRates>(() => {
    const saved = localStorage.getItem('gold_vault_rates');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return DEFAULT_MARKET_RATES;
  });

  // Save to LocalStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('gold_vault_items', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem('gold_vault_lockers', JSON.stringify(lockers));
  }, [lockers]);

  useEffect(() => {
    localStorage.setItem('gold_vault_rates', JSON.stringify(rates));
  }, [rates]);

  // View state
  const [activeTab, setActiveTab] = useState<'dashboard' | 'inventory' | 'lockers' | 'rates'>('dashboard');
  const [selectedLockerFilter, setSelectedLockerFilter] = useState<string>('ALL');

  // Modals state
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);
  const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false);
  const [isRatesModalOpen, setIsRatesModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const [selectedItemDetails, setSelectedItemDetails] = useState<GoldItem | null>(null);
  const [editingItem, setEditingItem] = useState<GoldItem | null>(null);

  // Scanned AI Result data passed to AddItem modal
  const [scannedData, setScannedData] = useState<BillScanResult | null>(null);
  const [scannedImageBase64, setScannedImageBase64] = useState<string | null>(null);

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Portfolio metrics summary
  const summary = calculatePortfolioSummary(items, lockers, rates);

  // Callback when Gemini AI scans a bill
  const handleBillScanned = (result: BillScanResult, imageBase64: string) => {
    setScannedData(result);
    setScannedImageBase64(imageBase64);
    setEditingItem(null);
    setIsAddItemModalOpen(true);
    showToast('Bill analyzed successfully via Gemini AI!');
  };

  // Add or Update Gold Item
  const handleSaveGoldItem = (savedItem: GoldItem) => {
    setItems((prev) => {
      const exists = prev.some((i) => i.id === savedItem.id);
      if (exists) {
        return prev.map((i) => (i.id === savedItem.id ? savedItem : i));
      }
      return [savedItem, ...prev];
    });

    setScannedData(null);
    setScannedImageBase64(null);
    setEditingItem(null);
    showToast('Gold item saved to inventory!');
  };

  // Delete Item
  const handleDeleteItem = (itemId: string) => {
    setItems((prev) => prev.filter((i) => i.id !== itemId));
    showToast('Item deleted from inventory');
  };

  // Add Locker
  const handleAddLocker = (newLocker: Locker) => {
    setLockers((prev) => [...prev, newLocker]);
    showToast('New Bank Locker added!');
  };

  // Update Locker
  const handleUpdateLocker = (updatedLocker: Locker) => {
    setLockers((prev) => prev.map((l) => (l.id === updatedLocker.id ? updatedLocker : l)));
    showToast('Locker details updated!');
  };

  // Delete Locker
  const handleDeleteLocker = (lockerId: string) => {
    setLockers((prev) => prev.filter((l) => l.id !== lockerId));
    showToast('Locker removed');
  };

  // Open Edit Item modal
  const handleOpenEditItem = (item: GoldItem) => {
    setScannedData(null);
    setScannedImageBase64(null);
    setEditingItem(item);
    setIsAddItemModalOpen(true);
  };

  // Handle Locker tab selection from dashboard or lockers view
  const handleSelectLockerTab = (lockerId?: string) => {
    if (lockerId) {
      setSelectedLockerFilter(lockerId);
      setActiveTab('inventory');
    } else {
      setActiveTab('lockers');
    }
  };

  return (
    <div id="app-root" className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-amber-500 selection:text-white">
      
      {/* Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        rates={rates}
        setRates={setRates}
        onOpenScanModal={() => setIsScanModalOpen(true)}
        onOpenAddItemModal={() => {
          setEditingItem(null);
          setScannedData(null);
          setScannedImageBase64(null);
          setIsAddItemModalOpen(true);
        }}
        onOpenExportModal={() => setIsExportModalOpen(true)}
        totalPortfolioValue={summary.totalCurrentValue}
        totalGrams={summary.totalNetGoldWeightGrams}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        
        {/* Toast Alert */}
        {toastMessage && (
          <div className="fixed top-20 right-4 z-50 bg-slate-900 text-white font-medium px-4 py-2.5 rounded-xl shadow-xl border border-slate-800 text-xs animate-bounce">
            {toastMessage}
          </div>
        )}

        {/* Tab 1: Dashboard View */}
        {activeTab === 'dashboard' && (
          <DashboardView
            items={items}
            lockers={lockers}
            rates={rates}
            onOpenScanModal={() => setIsScanModalOpen(true)}
            onOpenAddItemModal={() => {
              setEditingItem(null);
              setScannedData(null);
              setScannedImageBase64(null);
              setIsAddItemModalOpen(true);
            }}
            onSelectItem={(item) => setSelectedItemDetails(item)}
            onSelectLockerTab={handleSelectLockerTab}
            onOpenRatesModal={() => setIsRatesModalOpen(true)}
          />
        )}

        {/* Tab 2: Inventory View */}
        {activeTab === 'inventory' && (
          <InventoryView
            items={items}
            lockers={lockers}
            rates={rates}
            onSelectItem={(item) => setSelectedItemDetails(item)}
            onEditItem={handleOpenEditItem}
            onDeleteItem={handleDeleteItem}
            onOpenAddItemModal={() => {
              setEditingItem(null);
              setScannedData(null);
              setScannedImageBase64(null);
              setIsAddItemModalOpen(true);
            }}
            onOpenScanModal={() => setIsScanModalOpen(true)}
            selectedLockerFilter={selectedLockerFilter}
            setSelectedLockerFilter={setSelectedLockerFilter}
          />
        )}

        {/* Tab 3: Lockers View */}
        {activeTab === 'lockers' && (
          <LockersView
            lockers={lockers}
            items={items}
            rates={rates}
            onAddLocker={handleAddLocker}
            onUpdateLocker={handleUpdateLocker}
            onDeleteLocker={handleDeleteLocker}
            onSelectItem={(item) => setSelectedItemDetails(item)}
            onViewLockerInventory={(lockerId) => {
              setSelectedLockerFilter(lockerId);
              setActiveTab('inventory');
            }}
          />
        )}

        {/* Tab 4: Spot Rates Tab / Rates Manager */}
        {activeTab === 'rates' && (
          <div className="max-w-2xl mx-auto py-8">
            <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-xl font-bold text-slate-900">Gold Spot Rate Manager</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Update live gold prices per gram. All portfolio values re-calculate automatically.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                <div className="bg-amber-50/60 p-4 rounded-xl border border-amber-200">
                  <span className="text-amber-700 font-bold block text-[10px] uppercase tracking-wider">24K Rate (/gram)</span>
                  <span className="text-2xl font-bold text-amber-900">{rates.currencySymbol}{rates.rate24KPerGram}</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <span className="text-slate-500 block text-[10px] uppercase tracking-wider">22K Rate (/gram)</span>
                  <span className="text-2xl font-bold text-slate-800">{rates.currencySymbol}{rates.rate22KPerGram}</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <span className="text-slate-500 block text-[10px] uppercase tracking-wider">18K Rate (/gram)</span>
                  <span className="text-2xl font-bold text-slate-800">{rates.currencySymbol}{rates.rate18KPerGram}</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <span className="text-slate-500 block text-[10px] uppercase tracking-wider">14K Rate (/gram)</span>
                  <span className="text-2xl font-bold text-slate-800">{rates.currencySymbol}{rates.rate14KPerGram}</span>
                </div>
              </div>

              <button
                onClick={() => setIsRatesModalOpen(true)}
                className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-sm transition-all cursor-pointer"
              >
                Modify Spot Rates
              </button>
            </div>
          </div>
        )}

      </main>

      {/* AI Bill Scanner Modal */}
      <ScannerModal
        isOpen={isScanModalOpen}
        onClose={() => setIsScanModalOpen(false)}
        onBillScanned={handleBillScanned}
      />

      {/* Add / Edit Gold Modal */}
      <AddEditGoldModal
        isOpen={isAddItemModalOpen}
        onClose={() => {
          setIsAddItemModalOpen(false);
          setEditingItem(null);
          setScannedData(null);
          setScannedImageBase64(null);
        }}
        onSave={handleSaveGoldItem}
        lockers={lockers}
        rates={rates}
        initialItem={editingItem}
        scannedData={scannedData}
        scannedImageBase64={scannedImageBase64}
      />

      {/* Item Details & Retained Bill Viewer Modal */}
      <ItemDetailModal
        item={selectedItemDetails}
        lockers={lockers}
        rates={rates}
        onClose={() => setSelectedItemDetails(null)}
        onEdit={handleOpenEditItem}
        onDelete={handleDeleteItem}
      />

      {/* Spot Rates Modal */}
      <MarketRatesModal
        isOpen={isRatesModalOpen}
        onClose={() => setIsRatesModalOpen(false)}
        rates={rates}
        setRates={setRates}
      />

      {/* Export to CSV / Google Sheets Modal */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        items={items}
        lockers={lockers}
        rates={rates}
      />

    </div>
  );
}
