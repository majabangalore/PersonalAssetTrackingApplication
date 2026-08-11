import React, { useState } from 'react';
import { 
  Vault, 
  Building, 
  MapPin, 
  Coins, 
  Plus, 
  KeyRound, 
  Eye, 
  EyeOff, 
  Trash2, 
  Edit3, 
  FileText,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { GoldItem, Locker, MarketRates } from '../types';
import { calculateItemCurrentValue, formatCurrency } from '../utils/goldCalculations';

interface LockersViewProps {
  lockers: Locker[];
  items: GoldItem[];
  rates: MarketRates;
  onAddLocker: (locker: Locker) => void;
  onUpdateLocker: (locker: Locker) => void;
  onDeleteLocker: (lockerId: string) => void;
  onSelectItem: (item: GoldItem) => void;
  onViewLockerInventory: (lockerId: string) => void;
}

export const LockersView: React.FC<LockersViewProps> = ({
  lockers,
  items,
  rates,
  onAddLocker,
  onUpdateLocker,
  onDeleteLocker,
  onSelectItem,
  onViewLockerInventory,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingLocker, setEditingLocker] = useState<Locker | null>(null);
  const [showAccessNotes, setShowAccessNotes] = useState<Record<string, boolean>>({});

  const symbol = rates.currencySymbol;

  // Form states for creating/editing locker
  const [name, setName] = useState('');
  const [bankName, setBankName] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [color, setColor] = useState('#D97706');

  const handleOpenAdd = () => {
    setEditingLocker(null);
    setName('');
    setBankName('');
    setLocation('');
    setNotes('');
    setColor('#D97706');
    setShowAddModal(true);
  };

  const handleOpenEdit = (locker: Locker) => {
    setEditingLocker(locker);
    setName(locker.name);
    setBankName(locker.bankName || '');
    setLocation(locker.location || '');
    setNotes(locker.notes || '');
    setColor(locker.color || '#D97706');
    setShowAddModal(true);
  };

  const handleSaveLocker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingLocker) {
      onUpdateLocker({
        ...editingLocker,
        name,
        bankName,
        location,
        notes,
        color,
      });
    } else {
      onAddLocker({
        id: `locker-${Date.now()}`,
        name,
        bankName,
        location,
        notes,
        color,
        createdAt: new Date().toISOString().slice(0, 10),
      });
    }

    setShowAddModal(false);
  };

  const toggleNotesVisibility = (id: string) => {
    setShowAccessNotes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div id="lockers-view" className="space-y-6 pb-12">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center space-x-2">
            <Vault className="w-6 h-6 text-amber-600" />
            <span>Bank Lockers &amp; Vault Locations</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Never forget where your gold is stored. Track items, bank branches, key access notes, and locker totals.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs shadow-xs transition-all flex items-center space-x-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add Bank Vault / Safe</span>
        </button>
      </div>

      {/* Lockers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {lockers.map((locker) => {
          const lockerItems = items.filter((i) => i.lockerId === locker.id);
          const totalWeightGrams = lockerItems.reduce((acc, curr) => acc + curr.netGoldWeightGrams, 0);
          const totalValue = lockerItems.reduce((acc, curr) => acc + calculateItemCurrentValue(curr, rates), 0);

          return (
            <div
              key={locker.id}
              className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-6 shadow-sm transition-all duration-200 hover:shadow-md flex flex-col justify-between space-y-4 relative overflow-hidden"
            >
              <div className="space-y-3">
                
                {/* Locker Color accent & title */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-4 h-4 rounded-full flex-shrink-0 shadow-xs"
                      style={{ backgroundColor: locker.color || '#d97706' }}
                    ></div>
                    <div>
                      <h3 className="font-bold text-base text-slate-900">{locker.name}</h3>
                      {locker.bankName && (
                        <p className="text-xs text-slate-500 flex items-center space-x-1 mt-0.5">
                          <Building className="w-3.5 h-3.5 text-amber-600" />
                          <span>{locker.bankName}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handleOpenEdit(locker)}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer"
                      title="Edit Locker Details"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteLocker(locker.id)}
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer border border-rose-200"
                      title="Delete Locker"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Location Tag */}
                {locker.location && (
                  <div className="text-xs text-slate-700 flex items-center space-x-1.5 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <MapPin className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <span className="truncate">{locker.location}</span>
                  </div>
                )}

                {/* Stored Stats Summary */}
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block font-semibold">Total Gold Weight</span>
                    <span className="font-bold font-mono text-amber-700 text-sm">{Math.round(totalWeightGrams * 100) / 100} g</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase block font-semibold">Total Est. Value</span>
                    <span className="font-bold font-mono text-slate-900 text-sm">{formatCurrency(totalValue, symbol)}</span>
                  </div>
                </div>

                {/* Access Notes / Keys reminder */}
                {locker.notes && (
                  <div className="text-xs bg-amber-50 border border-amber-200 p-3 rounded-xl text-amber-900 space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-bold uppercase text-amber-800">
                      <span className="flex items-center space-x-1">
                        <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                        <span>Key / Access Notes</span>
                      </span>
                      <button
                        onClick={() => toggleNotesVisibility(locker.id)}
                        className="text-amber-700 hover:text-amber-900 cursor-pointer"
                      >
                        {showAccessNotes[locker.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    {showAccessNotes[locker.id] ? (
                      <p className="font-mono text-xs">{locker.notes}</p>
                    ) : (
                      <p className="text-amber-700/70 italic text-[11px]">•••• Hidden access notes (click eye to reveal)</p>
                    )}
                  </div>
                )}

                {/* Items in this locker */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                    <span>Stored Items ({lockerItems.length})</span>
                    <button
                      onClick={() => onViewLockerInventory(locker.id)}
                      className="text-amber-700 hover:underline text-[11px] font-semibold cursor-pointer"
                    >
                      Filter Inventory →
                    </button>
                  </div>

                  {lockerItems.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No gold items assigned to this locker.</p>
                  ) : (
                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1 text-xs">
                      {lockerItems.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => onSelectItem(item)}
                          className="p-2 rounded-lg bg-slate-50 hover:bg-amber-50/60 border border-slate-200 flex items-center justify-between cursor-pointer transition-colors group"
                        >
                          <div className="flex items-center space-x-2 truncate">
                            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                              {item.purity}
                            </span>
                            <span className="font-medium text-slate-800 group-hover:text-amber-800 truncate">
                              {item.title}
                            </span>
                          </div>
                          <span className="font-mono text-slate-500 text-[11px] flex-shrink-0 ml-2">
                            {item.netGoldWeightGrams}g
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            </div>
          );
        })}
      </div>

      {/* Modal for Adding or Editing Locker */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4">
            <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
              <Vault className="w-5 h-5 text-amber-600" />
              <span>{editingLocker ? 'Edit Locker / Safe' : 'Add Bank Vault or Safe'}</span>
            </h2>

            <form onSubmit={handleSaveLocker} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Locker / Vault Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SBI Main Bank Vault #104, Home Fireproof Safe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Bank Name / Location Type</label>
                <input
                  type="text"
                  placeholder="e.g. State Bank of India, HDFC, Private Residence"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Branch / Room Location</label>
                <input
                  type="text"
                  placeholder="e.g. City Central Branch, Locker Room A, Master Closet"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Key Access Notes / Key Code</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Key kept in closet blue box. Needs two-factor bank sign-in."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Locker Badge Color</label>
                <div className="flex items-center space-x-3">
                  {['#D97706', '#2563EB', '#16A34A', '#9333EA', '#DC2626', '#0891B2'].map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => setColor(c)}
                      className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                        color === c ? 'border-slate-900 scale-110 shadow-xs' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c }}
                    ></button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800 cursor-pointer shadow-xs"
                >
                  Save Locker
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
