import { GoldItem, Locker, MarketRates, Purity } from '../types';

export interface PortfolioSummary {
  totalItems: number;
  totalGrossWeightGrams: number;
  totalNetGoldWeightGrams: number;
  totalSovereigns: number; // 8 grams per sovereign
  totalTroyOunces: number; // 31.1035 grams per oz
  totalCostPaid: number;
  totalCurrentValue: number;
  totalUnrealizedProfit: number;
  totalProfitPercentage: number;
  
  // Breakdown by Purity
  purityBreakdown: Array<{
    purity: Purity;
    weightGrams: number;
    costPaid: number;
    currentValue: number;
    itemCount: number;
    color: string;
  }>;

  // Breakdown by Category
  categoryBreakdown: Array<{
    category: string;
    weightGrams: number;
    costPaid: number;
    currentValue: number;
    itemCount: number;
  }>;

  // Breakdown by Locker
  lockerBreakdown: Array<{
    lockerId: string;
    lockerName: string;
    bankName?: string;
    weightGrams: number;
    costPaid: number;
    currentValue: number;
    itemCount: number;
    color?: string;
  }>;
}

export function getGoldRateForPurity(purity: Purity, rates: MarketRates): number {
  switch (purity) {
    case '24K':
      return rates.rate24KPerGram;
    case '22K':
      return rates.rate22KPerGram;
    case '18K':
      return rates.rate18KPerGram;
    case '14K':
      return rates.rate14KPerGram;
    default:
      return rates.rate22KPerGram;
  }
}

export function calculateItemCurrentValue(item: GoldItem, rates: MarketRates): number {
  const ratePerGram = getGoldRateForPurity(item.purity, rates);
  return Math.round(item.netGoldWeightGrams * ratePerGram);
}

export function calculatePortfolioSummary(
  items: GoldItem[],
  lockers: Locker[],
  rates: MarketRates
): PortfolioSummary {
  let totalGrossWeightGrams = 0;
  let totalNetGoldWeightGrams = 0;
  let totalCostPaid = 0;
  let totalCurrentValue = 0;

  const purityMap: Record<Purity, { weight: number; cost: number; value: number; count: number }> = {
    '24K': { weight: 0, cost: 0, value: 0, count: 0 },
    '22K': { weight: 0, cost: 0, value: 0, count: 0 },
    '18K': { weight: 0, cost: 0, value: 0, count: 0 },
    '14K': { weight: 0, cost: 0, value: 0, count: 0 },
  };

  const categoryMap: Record<string, { weight: number; cost: number; value: number; count: number }> = {};
  const lockerMap: Record<string, { weight: number; cost: number; value: number; count: number }> = {};

  // Initialize locker map
  lockers.forEach((l) => {
    lockerMap[l.id] = { weight: 0, cost: 0, value: 0, count: 0 };
  });

  items.forEach((item) => {
    const currentValue = calculateItemCurrentValue(item, rates);

    totalGrossWeightGrams += item.grossWeightGrams;
    totalNetGoldWeightGrams += item.netGoldWeightGrams;
    totalCostPaid += item.totalCostPaid;
    totalCurrentValue += currentValue;

    // Purity stats
    if (purityMap[item.purity]) {
      purityMap[item.purity].weight += item.netGoldWeightGrams;
      purityMap[item.purity].cost += item.totalCostPaid;
      purityMap[item.purity].value += currentValue;
      purityMap[item.purity].count += 1;
    }

    // Category stats
    if (!categoryMap[item.category]) {
      categoryMap[item.category] = { weight: 0, cost: 0, value: 0, count: 0 };
    }
    categoryMap[item.category].weight += item.netGoldWeightGrams;
    categoryMap[item.category].cost += item.totalCostPaid;
    categoryMap[item.category].value += currentValue;
    categoryMap[item.category].count += 1;

    // Locker stats
    if (lockerMap[item.lockerId]) {
      lockerMap[item.lockerId].weight += item.netGoldWeightGrams;
      lockerMap[item.lockerId].cost += item.totalCostPaid;
      lockerMap[item.lockerId].value += currentValue;
      lockerMap[item.lockerId].count += 1;
    } else if (item.lockerId) {
      lockerMap[item.lockerId] = {
        weight: item.netGoldWeightGrams,
        cost: item.totalCostPaid,
        value: currentValue,
        count: 1,
      };
    }
  });

  const totalUnrealizedProfit = totalCurrentValue - totalCostPaid;
  const totalProfitPercentage = totalCostPaid > 0 ? (totalUnrealizedProfit / totalCostPaid) * 100 : 0;

  const PURITY_COLORS: Record<Purity, string> = {
    '24K': '#F59E0B', // Amber 500
    '22K': '#EAB308', // Yellow 500
    '18K': '#D97706', // Amber 600
    '14K': '#B45309', // Amber 700
  };

  const purityBreakdown = (['24K', '22K', '18K', '14K'] as Purity[])
    .filter((p) => purityMap[p].count > 0)
    .map((p) => ({
      purity: p,
      weightGrams: Math.round(purityMap[p].weight * 100) / 100,
      costPaid: purityMap[p].cost,
      currentValue: purityMap[p].value,
      itemCount: purityMap[p].count,
      color: PURITY_COLORS[p],
    }));

  const categoryBreakdown = Object.keys(categoryMap).map((cat) => ({
    category: cat,
    weightGrams: Math.round(categoryMap[cat].weight * 100) / 100,
    costPaid: categoryMap[cat].cost,
    currentValue: categoryMap[cat].value,
    itemCount: categoryMap[cat].count,
  }));

  const lockerBreakdown = lockers.map((l) => ({
    lockerId: l.id,
    lockerName: l.name,
    bankName: l.bankName,
    weightGrams: Math.round((lockerMap[l.id]?.weight || 0) * 100) / 100,
    costPaid: lockerMap[l.id]?.cost || 0,
    currentValue: lockerMap[l.id]?.value || 0,
    itemCount: lockerMap[l.id]?.count || 0,
    color: l.color,
  }));

  return {
    totalItems: items.length,
    totalGrossWeightGrams: Math.round(totalGrossWeightGrams * 100) / 100,
    totalNetGoldWeightGrams: Math.round(totalNetGoldWeightGrams * 100) / 100,
    totalSovereigns: Math.round((totalNetGoldWeightGrams / 8) * 100) / 100,
    totalTroyOunces: Math.round((totalNetGoldWeightGrams / 31.1035) * 1000) / 1000,
    totalCostPaid,
    totalCurrentValue,
    totalUnrealizedProfit,
    totalProfitPercentage: Math.round(totalProfitPercentage * 10) / 10,
    purityBreakdown,
    categoryBreakdown,
    lockerBreakdown,
  };
}

export function formatCurrency(amount: number, symbol: string = '₹'): string {
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(amount);
  return `${symbol}${formatted}`;
}
