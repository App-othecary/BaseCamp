import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  PackagePlus,
  Search,
} from 'lucide-react';
import { InventoryItem, StockCategory, StockStatus } from '../types/workshop';
import { formatZar, getStockStatus } from '../utils/formatters';

interface StockInventoryViewProps {
  inventory: InventoryItem[];
  initialStatusFilter?: 'All' | StockStatus;
  onRestockItem: (sku: string, amount?: number) => void;
}

const CATEGORIES: Array<'All' | StockCategory> = [
  'All',
  'Suspension & Running Gear',
  'Solar & 12V Power',
  'Body & Sheet Metal',
  'Appliances & Plumbing',
  'Interior & Timber',
];

export const StockInventoryView: React.FC<StockInventoryViewProps> = ({
  inventory,
  initialStatusFilter = 'All',
  onRestockItem,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | StockCategory>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | StockStatus>(initialStatusFilter);

  const summary = useMemo(() => {
    let lowCount = 0;
    let criticalCount = 0;
    let totalValue = 0;

    inventory.forEach((item) => {
      const status = getStockStatus(item);
      if (status === 'Low Stock') lowCount += 1;
      if (status === 'Critical') criticalCount += 1;
      totalValue += item.currentQty * item.unitCostZar;
    });

    return {
      totalSkus: inventory.length,
      lowCount,
      criticalCount,
      totalValue,
    };
  }, [inventory]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inventory.filter((item) => {
      const status = getStockStatus(item);
      if (statusFilter !== 'All' && status !== statusFilter) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.sku.toLowerCase().includes(q) &&
        !item.supplier.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [inventory, searchQuery, categoryFilter, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Top Filter & Summary Row */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Stock status filter"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-stone-200/75 rounded-lg self-start"
        >
          {(['All', 'In Stock', 'Low Stock', 'Critical'] as const).map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-[#1F1D1C] shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-stone-600">
          <div>
            <span className="text-stone-500">Total Stock Valuation</span>
            <span className="ml-2 font-mono font-semibold text-[#1F1D1C] tabular-nums">
              {formatZar(summary.totalValue)}
            </span>
          </div>
          <span aria-hidden="true" className="hidden sm:inline text-stone-300">
            ·
          </span>
          <div>
            <span className="text-stone-500">Below Threshold</span>
            <span
              className={`ml-2 font-mono font-semibold tabular-nums ${
                summary.lowCount + summary.criticalCount > 0
                  ? 'text-[#DC2626]'
                  : 'text-[#059669]'
              }`}
            >
              {summary.lowCount + summary.criticalCount} SKUs
            </span>
          </div>
        </div>
      </div>

      {/* Search & Category Controls */}
      <div className="bg-white border border-stone-200 rounded-lg overflow-hidden">
        <div className="p-4 border-b border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="h-4 w-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search part name, SKU, or supplier..."
              aria-label="Search stock inventory"
              className="w-full pl-9 pr-3 py-2 rounded-md border border-stone-300 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-[#D97F5D]"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="category-filter" className="text-xs font-medium text-stone-500 shrink-0">
              Category
            </label>
            <select
              id="category-filter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'All' | StockCategory)}
              className="px-3 py-2 rounded-md border border-stone-300 bg-white text-xs font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#D97F5D]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* High-Density Inventory Table */}
        {filteredItems.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-[#1F1D1C]">No matching parts found</p>
            <p className="text-xs text-stone-500 mt-1">
              Clear your search filter or switch status tabs to inspect all workshop stock.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[820px]">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-semibold text-stone-500">
                  <th className="py-3 px-4">Part & SKU</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3 w-44">Stock Level</th>
                  <th className="py-3 px-3 text-right">Qty / Min</th>
                  <th className="py-3 px-3 text-right">Unit Cost</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-4 text-right">Replenish</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs">
                {filteredItems.map((item) => {
                  const status = getStockStatus(item);
                  const maxVisual = Math.max(item.minThreshold * 3, item.currentQty, 10);
                  const fillPercent = Math.min(100, Math.round((item.currentQty / maxVisual) * 100));
                  const thresholdPercent = Math.min(
                    100,
                    Math.round((item.minThreshold / maxVisual) * 100)
                  );

                  return (
                    <tr key={item.sku} className="hover:bg-stone-50/80 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#1F1D1C]">{item.name}</div>
                        <div className="font-mono text-[11px] text-stone-500 mt-0.5">
                          {item.sku} · {item.supplier}
                        </div>
                      </td>

                      <td className="py-3 px-3 text-stone-600">{item.category}</td>

                      <td className="py-3 px-3">
                        <div className="relative h-2.5 w-full rounded-sm bg-stone-200 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-200 ${
                              status === 'Critical'
                                ? 'bg-[#DC2626]'
                                : status === 'Low Stock'
                                ? 'bg-[#D97F5D]'
                                : 'bg-[#059669]'
                            }`}
                            style={{ width: `${fillPercent}%` }}
                          />
                          <div
                            title={`Min reorder threshold: ${item.minThreshold}`}
                            className="absolute top-0 bottom-0 w-0.5 bg-[#1F1D1C]/50"
                            style={{ left: `${thresholdPercent}%` }}
                          />
                        </div>
                      </td>

                      <td className="py-3 px-3 text-right font-mono tabular-nums">
                        <span
                          className={`font-bold ${
                            status === 'Critical'
                              ? 'text-[#DC2626]'
                              : status === 'Low Stock'
                              ? 'text-[#C66A48]'
                              : 'text-[#1F1D1C]'
                          }`}
                        >
                          {item.currentQty}
                        </span>
                        <span className="text-stone-400 mx-1">/</span>
                        <span className="text-stone-500">{item.minThreshold}</span>
                      </td>

                      <td className="py-3 px-3 text-right font-mono text-stone-700 tabular-nums">
                        {formatZar(item.unitCostZar)}
                      </td>

                      <td className="py-3 px-3">
                        {status === 'Critical' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-red-50 text-[#DC2626] border border-red-200 whitespace-nowrap">
                            <AlertOctagon className="h-3 w-3 shrink-0" />
                            <span>Critical</span>
                          </span>
                        ) : status === 'Low Stock' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-[#D97F5D]/10 text-[#B85D3B] border border-[#D97F5D]/30 whitespace-nowrap">
                            <AlertTriangle className="h-3 w-3 shrink-0" />
                            <span>Low Stock</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-[#059669] border border-emerald-200 whitespace-nowrap">
                            <CheckCircle2 className="h-3 w-3 shrink-0" />
                            <span>In Stock</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onRestockItem(item.sku, 5)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                            status === 'In Stock'
                              ? 'border border-stone-200 bg-white hover:bg-stone-50 text-stone-700'
                              : 'bg-[#1F1D1C] hover:bg-[#312D2B] text-white'
                          }`}
                        >
                          <PackagePlus className="h-3.5 w-3.5" />
                          <span>Order Restock (+5)</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
