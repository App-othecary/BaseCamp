import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Check,
  CheckCheck,
  CheckCircle2,
  PackageCheck,
  X,
} from 'lucide-react';
import { AlertCategory, ManagerAlert } from '../types/workshop';
import { formatRelativeTime } from '../utils/formatters';

type AlertFilter = 'all' | 'job_completions' | 'stock_reorders';

interface NotificationDrawerProps {
  open: boolean;
  alerts: ManagerAlert[];
  onClose: () => void;
  onMarkRead: (alertId: string) => void;
  onMarkAllRead: () => void;
  onNavigateFromAlert: (alert: ManagerAlert) => void;
}

const CATEGORY_META: Record<
  AlertCategory,
  { label: string; badgeClass: string; icon: React.FC<{ className?: string }> }
> = {
  job_complete: {
    label: 'Job Complete',
    badgeClass: 'bg-red-50 text-[#DC2626] border-red-200',
    icon: CheckCircle2,
  },
  stock_reorder: {
    label: 'Stock Reorder',
    badgeClass: 'bg-red-50 text-[#DC2626] border-red-200',
    icon: AlertTriangle,
  },
  stage_advance: {
    label: 'Stage Update',
    badgeClass: 'bg-[#D97F5D]/10 text-[#B85D3B] border-[#D97F5D]/30',
    icon: ArrowRight,
  },
  build_launch: {
    label: 'Build Launch',
    badgeClass: 'bg-stone-100 text-stone-800 border-stone-200',
    icon: Check,
  },
  restock: {
    label: 'Restock Logged',
    badgeClass: 'bg-emerald-50 text-[#059669] border-emerald-200',
    icon: PackageCheck,
  },
};

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  open,
  alerts,
  onClose,
  onMarkRead,
  onMarkAllRead,
  onNavigateFromAlert,
}) => {
  const [filter, setFilter] = useState<AlertFilter>('all');

  const unreadCount = useMemo(
    () => alerts.filter((a) => !a.read).length,
    [alerts]
  );

  const filteredAlerts = useMemo(() => {
    if (filter === 'job_completions') {
      return alerts.filter((a) => a.category === 'job_complete');
    }
    if (filter === 'stock_reorders') {
      return alerts.filter((a) => a.category === 'stock_reorder');
    }
    return alerts;
  }, [alerts, filter]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="manager-alerts-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white h-full shadow-2xl border-l border-stone-200 flex flex-col"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[#1F1D1C] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Bell className="h-4 w-4 text-[#D97F5D] shrink-0" />
            <div className="min-w-0">
              <h2 id="manager-alerts-title" className="font-display text-lg font-bold truncate">
                Production Manager Alerts
              </h2>
              <p className="text-[11px] text-stone-300 truncate">
                Matthew (M · QA Lead) · {unreadCount} unread
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#2E2A28] hover:bg-[#3B3634] text-[11px] font-semibold text-stone-100 transition-colors"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                <span>Mark All Read</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close alert drawer"
              className="p-1.5 rounded text-stone-300 hover:text-white hover:bg-[#2F2B29]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="px-5 py-3 border-b border-stone-200 bg-stone-50">
          <div
            role="tablist"
            aria-label="Filter manager alerts"
            className="grid grid-cols-3 gap-1 p-1 bg-stone-200/80 rounded-md"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'job_completions', label: 'Job Completions' },
                { id: 'stock_reorders', label: 'Stock Reorders' },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`px-2 py-1.5 rounded text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-[#1F1D1C] shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Alerts Feed */}
        <div className="flex-1 overflow-y-auto divide-y divide-stone-100">
          {filteredAlerts.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-semibold text-[#1F1D1C]">No alerts in this view</p>
              <p className="text-xs text-stone-500 mt-1">
                New stage updates, QA handovers, and stock reorder alerts appear here automatically.
              </p>
            </div>
          ) : (
            filteredAlerts.map((alert) => {
              const meta = CATEGORY_META[alert.category];
              const Icon = meta.icon;
              const isHigh = alert.priority === 'high';

              return (
                <div
                  key={alert.id}
                  className={`p-4 transition-colors ${
                    !alert.read
                      ? isHigh
                        ? 'bg-red-50/40'
                        : 'bg-[#D97F5D]/5'
                      : 'bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold border ${meta.badgeClass}`}
                    >
                      <Icon className="h-3 w-3 shrink-0" />
                      <span>{meta.label}</span>
                    </span>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-[11px] text-stone-400 tabular-nums">
                        {formatRelativeTime(alert.timestamp)}
                      </span>
                      {!alert.read && (
                        <button
                          type="button"
                          onClick={() => onMarkRead(alert.id)}
                          className="text-[11px] font-semibold text-stone-600 hover:text-stone-900 underline underline-offset-2"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                  </div>

                  <h3
                    className={`text-xs mt-2 ${
                      alert.read ? 'font-semibold text-stone-800' : 'font-bold text-[#1F1D1C]'
                    }`}
                  >
                    {alert.title}
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed mt-1">{alert.message}</p>

                  {alert.relatedId && (
                    <button
                      type="button"
                      onClick={() => {
                        onMarkRead(alert.id);
                        onNavigateFromAlert(alert);
                      }}
                      className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#C66A48] hover:text-[#A85334]"
                    >
                      <span>
                        {alert.category === 'stock_reorder' || alert.category === 'restock'
                          ? 'Inspect in Stock & Parts'
                          : 'Inspect Trailer Build'}
                      </span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
};
