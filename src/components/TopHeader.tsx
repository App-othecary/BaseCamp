import React from 'react';
import { AlertTriangle, Bell, Menu, Plus } from 'lucide-react';
import { ViewId } from '../types/workshop';

interface TopHeaderProps {
  activeView: ViewId;
  activeBuildCount: number;
  lowStockCount: number;
  unreadAlertCount: number;
  onOpenMobileMenu: () => void;
  onQuickApproveBuild: () => void;
  onViewLowStock: () => void;
  onToggleNotifications: () => void;
}

const VIEW_TITLES: Record<ViewId, string> = {
  'command-center': 'Command Center',
  quotations: 'Quotations & Intake',
  stock: 'Stock & Parts',
  team: 'Workshop Team',
};

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeView,
  activeBuildCount,
  lowStockCount,
  unreadAlertCount,
  onOpenMobileMenu,
  onQuickApproveBuild,
  onViewLowStock,
  onToggleNotifications,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-stone-200">
      <div className="flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 h-16">
        {/* Left: Mobile Trigger + View Title + Active Count */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 -ml-2 rounded-md text-stone-600 hover:text-stone-900 hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-[#D97F5D]"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex items-baseline gap-3 min-w-0">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#1F1D1C] truncate">
              {VIEW_TITLES[activeView]}
            </h1>
            <span className="hidden sm:inline-block text-xs text-stone-500 font-medium tabular-nums whitespace-nowrap">
              <span aria-hidden="true" className="mr-2 text-stone-300">
                /
              </span>
              {activeBuildCount} Active {activeBuildCount === 1 ? 'Trailer' : 'Trailers'}
            </span>
          </div>
        </div>

        {/* Right: Low-Stock Warning + Quick CTA + Notification Bell */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {lowStockCount > 0 && (
            <button
              type="button"
              onClick={onViewLowStock}
              title="View low stock parts"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-red-50 border border-red-200 text-red-700 hover:bg-red-100 transition-colors text-xs font-semibold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-red-600"
            >
              <AlertTriangle className="h-3.5 w-3.5 text-red-600 shrink-0" />
              <span className="tabular-nums">{lowStockCount} Low Stock</span>
            </button>
          )}

          <button
            type="button"
            onClick={onQuickApproveBuild}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#D97F5D] hover:bg-[#C66A48] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97F5D]"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" />
            <span>Approve Quote & Start Build</span>
          </button>

          <button
            type="button"
            onClick={onQuickApproveBuild}
            aria-label="Approve Quote and Start Build"
            className="sm:hidden inline-flex items-center justify-center h-9 w-9 rounded-md bg-[#D97F5D] hover:bg-[#C66A48] text-white transition-colors shrink-0"
          >
            <Plus className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleNotifications}
            aria-label={`Production Manager Alerts (${unreadAlertCount} unread)`}
            className="relative inline-flex items-center justify-center h-9 w-9 rounded-md border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 hover:text-stone-900 transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-[#D97F5D]"
          >
            <Bell className="h-4 w-4" />
            {unreadAlertCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#DC2626] text-white font-mono text-[10px] font-semibold tabular-nums flex items-center justify-center border-2 border-white">
                {unreadAlertCount > 9 ? '9+' : unreadAlertCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
