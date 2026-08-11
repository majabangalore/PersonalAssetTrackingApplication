import React, { useState } from 'react';
import { X, TrendingUp, RefreshCw } from 'lucide-react';
import { MarketRates } from '../types';

interface MarketRatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  rates: MarketRates;
  setRates: React.Dispatch<React.SetStateAction<MarketRates>>;
}

export const MarketRatesModal: React.FC<MarketRatesModalProps> = ({
  isOpen,
  onClose,
  rates,
  setRates,
}) => {
  const [rate24K, setRate24K] = useState<number>(rates.rate24KPerGram);
  const [rate22K, setRate22K] = useState<number>(rates.rate22KPerGram);
  const [rate18K, setRate18K] = useState<number>(rates.rate18KPerGram);
  const [rate14K, setRate14K] = useState<number>(rates.rate14KPerGram);

  if (!isOpen) return null;

  const handle24KChange = (val: number) => {
    setRate24K(val);
    setRate22K(Math.round(val * 0.9167));
    setRate18K(Math.round(val * 0.75));
    setRate14K(Math.round(val * 0.5833));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setRates((prev) => ({
      ...prev,
      rate24KPerGram: rate24K,
      rate22KPerGram: rate22K,
      rate18KPerGram: rate18K,
      rate14KPerGram: rate14K,
      lastUpdated: new Date().toISOString().slice(0, 10),
    }));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
        
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">Adjust Spot Gold Rates</h2>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:text-slate-800 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <p className="text-slate-500">
            Set today&apos;s market gold price per gram ({rates.currencySymbol}). Portfolio values update automatically based on these rates.
          </p>

          <div>
            <label className="block text-amber-800 font-bold mb-1">24K Spot Rate (/gram) *</label>
            <input
              type="number"
              required
              value={rate24K}
              onChange={(e) => handle24KChange(parseFloat(e.target.value) || 0)}
              className="w-full bg-slate-50 border border-amber-300 rounded-xl p-2.5 font-mono text-amber-900 font-bold focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">22K Rate (/g)</label>
              <input
                type="number"
                value={rate22K}
                onChange={(e) => setRate22K(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 font-mono text-slate-900 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">18K Rate (/g)</label>
              <input
                type="number"
                value={rate18K}
                onChange={(e) => setRate18K(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 font-mono text-slate-900 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">14K Rate (/g)</label>
              <input
                type="number"
                value={rate14K}
                onChange={(e) => setRate14K(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 font-mono text-slate-900 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl cursor-pointer shadow-xs"
            >
              Update Rates
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
