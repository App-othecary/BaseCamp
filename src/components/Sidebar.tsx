import React, { useState } from 'react';
import {
  ClipboardList,
  Hammer,
  Package,
  RotateCcw,
  Users,
  X,
} from 'lucide-react';
import { ViewId } from '../types/workshop';

interface SidebarProps {
  activeView: ViewId;
  onSelectView: (view: ViewId) => void;
  pendingQuotesCount: number;
  lowStockCount: number;
  activeBuildsCount: number;
  staffCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onResetDemo: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  pendingQuotesCount,
  lowStockCount,
  activeBuildsCount,
  staffCount,
  mobileOpen,
  onCloseMobile,
  onResetDemo,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const navItems: Array<{
    id: ViewId;
    label: string;
    subtitle: string;
    icon: React.FC<{ className?: string }>;
    count?: number;
    alertCount?: number;
  }> = [
    {
      id: 'command-center',
      label: 'Command Center',
      subtitle: 'Pipeline & Build Board',
      icon: Hammer,
      count: activeBuildsCount,
    },
    {
      id: 'quotations',
      label: 'Quotations & Intake',
      subtitle: 'Approve & Assign Crew',
      icon: ClipboardList,
      count: pendingQuotesCount,
    },
    {
      id: 'stock',
      label: 'Stock & Parts',
      subtitle: 'Inventory & Thresholds',
      icon: Package,
      alertCount: lowStockCount,
    },
    {
      id: 'team',
      label: 'Workshop Team',
      subtitle: 'Directory & Trade Roles',
      icon: Users,
      count: staffCount,
    },
  ];

  const handleNavClick = (id: ViewId) => {
    onSelectView(id);
    onCloseMobile();
  };

  const handleResetClick = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      window.setTimeout(() => setConfirmReset(false), 4000);
      return;
    }
    onResetDemo();
    setConfirmReset(false);
  };

  const sidebarContent = (
    <div className="relative flex h-full flex-col bg-[#1F1D1C] text-[#F5F3F0] select-none overflow-hidden">
      {/* Subtle Topographic Contour Motif matching serenitycampers.co.za */}
      <svg
        aria-hidden="true"
        viewBox="0 0 260 220"
        className="pointer-events-none absolute -top-6 -right-8 w-56 h-48 text-white/[0.04]"
        fill="none"
      >
        <path
          d="M40 180C80 140 60 90 120 70C170 53 190 10 240 30"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M20 200C75 155 50 105 118 82C175 62 205 22 250 48"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M65 210C105 170 85 125 135 104C185 83 215 48 255 72"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>

      {/* Brand Header */}
      <div className="relative flex items-center justify-between px-5 py-5 border-b border-[#312D2B]">
        <div className="min-w-0">
          <div className="font-display text-2xl font-semibold tracking-tight text-white leading-none truncate">
            Base Camp
          </div>
          <div className="text-[11px] uppercase tracking-[0.14em] text-[#D97F5D] font-semibold truncate mt-1.5">
            Serenity Campers
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 rounded-md text-stone-400 hover:text-white hover:bg-[#2E2A28] focus-visible:outline-2 focus-visible:outline-[#D97F5D]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav aria-label="Workshop Views" className="relative flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-md text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#D97F5D] ${
                isActive
                  ? 'bg-[#2C2826] text-white border border-[#3E3936]'
                  : 'text-stone-300 hover:bg-[#292524] hover:text-white border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-[#D97F5D]' : 'text-stone-400'
                  }`}
                />
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold leading-tight truncate">
                    {item.label}
                  </div>
                  <div className="text-[11px] text-stone-400 truncate mt-0.5">
                    {item.subtitle}
                  </div>
                </div>
              </div>

              {typeof item.alertCount === 'number' && item.alertCount > 0 ? (
                <span className="shrink-0 font-mono text-[11px] font-semibold tabular-nums px-1.5 py-0.5 rounded bg-red-600/20 text-red-300 border border-red-500/30">
                  {item.alertCount}
                </span>
              ) : typeof item.count === 'number' && item.count > 0 ? (
                <span
                  className={`shrink-0 font-mono text-[11px] tabular-nums ${
                    isActive ? 'text-[#D97F5D] font-semibold' : 'text-stone-400'
                  }`}
                >
                  {item.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* Footer with Subtle Reset Demo Data */}
      <div className="relative px-4 py-4 border-t border-[#312D2B] space-y-3">
        <div className="flex items-center justify-between text-xs text-stone-400 px-1">
          <span>QA & Floor Lead</span>
          <span className="text-stone-200 font-medium">Matthew (M)</span>
        </div>
        <button
          type="button"
          onClick={handleResetClick}
          className={`w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#D97F5D] ${
            confirmReset
              ? 'bg-red-600/20 text-red-200 border border-red-500/40 hover:bg-red-600/30'
              : 'text-stone-400 hover:text-stone-100 hover:bg-[#2C2826] border border-[#312D2B]'
          }`}
        >
          <RotateCcw className="h-3.5 w-3.5 shrink-0" />
          <span>{confirmReset ? 'Click again to confirm reset' : 'Reset Demo Data'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Static Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[#312D2B] bg-[#1F1D1C]">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
