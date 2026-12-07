import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardCheck,
  Package,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';
import {
  CrewAssignments,
  FABRICATION_STAGES,
  InventoryItem,
  StaffMember,
  TRADE_LABELS,
  TradeKey,
  TrailerBuild,
  TrailerBuildOptions,
} from '../types/workshop';
import { formatShortDate, formatZar } from '../utils/formatters';
import { getDaysUntilDate } from '../utils/trailerPricing';
import { StaffAvatar } from './StaffAvatar';
import { TrailerOptionsEditor } from './TrailerOptionsEditor';

interface BuildDetailModalProps {
  build: TrailerBuild | null;
  staff: StaffMember[];
  inventory: InventoryItem[];
  onClose: () => void;
  onReassignCrew: (buildId: string, crew: CrewAssignments) => void;
  onUpdateOptions: (buildId: string, options: TrailerBuildOptions) => void;
  onAdvanceStage: (buildId: string) => void;
  onCompleteFinalQa: (buildId: string) => void;
}

const TRADE_KEYS: TradeKey[] = ['welding', 'body', 'electrical', 'interior'];

export const BuildDetailModal: React.FC<BuildDetailModalProps> = ({
  build,
  staff,
  inventory,
  onClose,
  onReassignCrew,
  onUpdateOptions,
  onAdvanceStage,
  onCompleteFinalQa,
}) => {
  const [draftCrew, setDraftCrew] = useState<CrewAssignments | null>(null);
  const [draftOptions, setDraftOptions] = useState<TrailerBuildOptions | null>(null);
  const [activeSection, setActiveSection] = useState<'specs' | 'crew' | 'bom' | 'history'>('specs');

  useEffect(() => {
    if (build) {
      setDraftCrew({ ...build.crew });
      setDraftOptions({ ...build.options });
    } else {
      setDraftCrew(null);
      setDraftOptions(null);
    }
  }, [build]);

  const inventoryMap = useMemo(() => {
    const map = new Map<string, InventoryItem>();
    inventory.forEach((i) => map.set(i.sku, i));
    return map;
  }, [inventory]);

  if (!build || !draftCrew || !draftOptions) return null;

  const hasCrewChanges = TRADE_KEYS.some((k) => draftCrew[k] !== build.crew[k]);
  const hasOptionChanges = JSON.stringify(draftOptions) !== JSON.stringify(build.options);
  const daysUntilDelivery = getDaysUntilDate(build.options.deliveryDate);

  const bomTotalCost = build.bom.reduce((sum, line) => {
    const item = inventoryMap.get(line.sku);
    return sum + (item ? item.unitCostZar * line.qty : 0);
  }, 0);

  const handleSaveCrew = () => {
    onReassignCrew(build.id, draftCrew);
  };

  const handleSaveOptions = () => {
    onUpdateOptions(build.id, draftOptions);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="build-detail-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-white h-full shadow-2xl border-l border-stone-200 flex flex-col"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#312D2B] flex items-start justify-between gap-4 bg-[#1F1D1C] text-white">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-mono text-stone-300 tabular-nums">
              <span>Unit #{build.unitNumber}</span>
              <span aria-hidden="true">·</span>
              <span>Quote #{build.quoteRef}</span>
              <span aria-hidden="true">·</span>
              <span>{formatZar(build.valueZar)}</span>
            </div>
            <h2 id="build-detail-title" className="font-display text-2xl font-bold text-white mt-1">
              {build.modelName} — {build.clientName}
            </h2>
            <p className="text-xs text-stone-300 mt-1">
              Ordered {formatShortDate(build.options.dateOfOrder)} ·{' '}
              {build.completed
                ? `Completed ${build.completedAt ? formatShortDate(build.completedAt) : ''}`
                : `Delivery ${formatShortDate(build.options.deliveryDate)} (${daysUntilDelivery}d)`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close build details"
            className="p-2 rounded-md text-stone-300 hover:text-white hover:bg-[#2F2B29] transition-colors shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 6-Stage Compact Ribbon */}
        <div className="px-6 py-4 border-b border-stone-200 bg-stone-50">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {FABRICATION_STAGES.map((stageLabel, index) => {
              const stageNum = index + 1;
              const isDone = build.completed || stageNum < build.currentStage;
              const isCurrent = !build.completed && stageNum === build.currentStage;
              return (
                <div key={stageLabel} className="space-y-1">
                  <div
                    className={`h-1.5 rounded-sm ${
                      isDone
                        ? 'bg-[#059669]'
                        : isCurrent
                        ? stageNum === 6
                          ? 'bg-[#DC2626]'
                          : 'bg-[#D97F5D]'
                        : 'bg-stone-200'
                    }`}
                  />
                  <div className="text-[11px] leading-tight">
                    <span
                      className={`font-mono font-semibold mr-1 ${
                        isDone
                          ? 'text-[#059669]'
                          : isCurrent
                          ? stageNum === 6
                            ? 'text-[#DC2626]'
                            : 'text-[#C66A48]'
                          : 'text-stone-400'
                      }`}
                    >
                      {stageNum}.
                    </span>
                    <span
                      className={
                        isDone || isCurrent ? 'text-stone-800 font-medium' : 'text-stone-400'
                      }
                    >
                      {stageLabel.split(' ')[0]}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="px-6 pt-3 border-b border-stone-200 flex items-center gap-5 overflow-x-auto text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveSection('specs')}
            className={`pb-3 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeSection === 'specs'
                ? 'border-[#D97F5D] text-[#1F1D1C]'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Build Options</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('crew')}
            className={`pb-3 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeSection === 'crew'
                ? 'border-[#D97F5D] text-[#1F1D1C]'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>Crew Assignments</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('bom')}
            className={`pb-3 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeSection === 'bom'
                ? 'border-[#D97F5D] text-[#1F1D1C]'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Package className="h-3.5 w-3.5" />
            <span>BOM ({build.bom.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('history')}
            className={`pb-3 border-b-2 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              activeSection === 'history'
                ? 'border-[#D97F5D] text-[#1F1D1C]'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            <span>Stage Log ({build.stageHistory.length})</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeSection === 'specs' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#1F1D1C]">
                    Trailer Configuration & Options
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Toggle options to update build specifications and total cost.
                  </p>
                </div>
                {hasOptionChanges && (
                  <button
                    type="button"
                    onClick={handleSaveOptions}
                    className="px-3.5 py-1.5 rounded-md bg-[#D97F5D] hover:bg-[#C66A48] text-white text-xs font-semibold transition-colors shrink-0"
                  >
                    Save Options
                  </button>
                )}
              </div>

              <TrailerOptionsEditor options={draftOptions} onChange={setDraftOptions} />
            </div>
          )}

          {activeSection === 'crew' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[#1F1D1C]">
                    Trade Role Assignments
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Reassign workshop technicians for any fabrication trade on Unit #{build.unitNumber}.
                  </p>
                </div>
                {hasCrewChanges && (
                  <button
                    type="button"
                    onClick={handleSaveCrew}
                    className="px-3.5 py-1.5 rounded-md bg-[#D97F5D] hover:bg-[#C66A48] text-white text-xs font-semibold transition-colors"
                  >
                    Save Crew Changes
                  </button>
                )}
              </div>

              <div className="divide-y divide-stone-200 border border-stone-200 rounded-lg bg-white">
                {TRADE_KEYS.map((tradeKey) => {
                  const selectedMember = staff.find((s) => s.id === draftCrew[tradeKey]);
                  return (
                    <div
                      key={tradeKey}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <StaffAvatar
                          name={selectedMember?.name ?? 'Unassigned'}
                          avatarUrl={selectedMember?.avatarUrl}
                          size="md"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#1F1D1C]">
                            {TRADE_LABELS[tradeKey]}
                          </div>
                          <div className="text-xs text-stone-500 truncate">
                            {selectedMember ? selectedMember.role : 'No technician assigned'}
                          </div>
                        </div>
                      </div>

                      <select
                        aria-label={`Assign ${TRADE_LABELS[tradeKey]}`}
                        value={draftCrew[tradeKey]}
                        onChange={(e) =>
                          setDraftCrew((prev) =>
                            prev ? { ...prev, [tradeKey]: e.target.value } : prev
                          )
                        }
                        className="px-3 py-2 rounded-md border border-stone-300 bg-white text-xs font-medium text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#D97F5D] sm:w-56"
                      >
                        {staff
                          .filter((s) => s.department !== 'Management & QA')
                          .map((member) => (
                            <option key={member.id} value={member.id}>
                              {member.name} ({member.department.split(' ')[0]})
                            </option>
                          ))}
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeSection === 'bom' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[#1F1D1C]">
                    Allocated Bill of Materials
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Parts reserved and deducted from workshop inventory for this build.
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-stone-500">Material Cost</div>
                  <div className="text-sm font-mono font-bold text-[#1F1D1C] tabular-nums">
                    {formatZar(bomTotalCost)}
                  </div>
                </div>
              </div>

              <div className="border border-stone-200 rounded-lg overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-semibold text-stone-500">
                      <th className="py-2.5 px-3.5">SKU & Part</th>
                      <th className="py-2.5 px-3 text-right">Qty</th>
                      <th className="py-2.5 px-3.5 text-right">Line Cost</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-xs">
                    {build.bom.map((line) => {
                      const item = inventoryMap.get(line.sku);
                      const lineCost = (item?.unitCostZar ?? 0) * line.qty;
                      return (
                        <tr key={line.sku} className="hover:bg-stone-50/70">
                          <td className="py-2.5 px-3.5">
                            <div className="font-medium text-stone-900">
                              {item?.name ?? line.sku}
                            </div>
                            <div className="font-mono text-[11px] text-stone-500">
                              {line.sku} · {item?.category ?? 'Workshop Part'}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-semibold text-stone-800 tabular-nums">
                            {line.qty} {item?.unitLabel ?? 'ea'}
                          </td>
                          <td className="py-2.5 px-3.5 text-right font-mono text-stone-700 tabular-nums">
                            {formatZar(lineCost)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeSection === 'history' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-[#1F1D1C]">
                Fabrication Stage Progression
              </h3>
              <div className="divide-y divide-stone-200 border border-stone-200 rounded-lg">
                {[...build.stageHistory].reverse().map((entry, idx) => (
                  <div key={`${entry.stage}-${idx}`} className="p-4 flex items-start gap-3">
                    <div className="h-6 w-6 rounded-md bg-emerald-50 border border-emerald-200 text-[#059669] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-stone-900">
                          Stage {entry.stage}: {entry.label}
                        </span>
                        <span className="font-mono text-[11px] text-stone-500 tabular-nums shrink-0">
                          {formatShortDate(entry.timestamp)}
                        </span>
                      </div>
                      <p className="text-xs text-stone-600 mt-1">{entry.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Action Bar */}
        <div className="px-6 py-4 border-t border-stone-200 bg-stone-50 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md border border-stone-300 bg-white hover:bg-stone-100 text-xs font-semibold text-stone-700 transition-colors"
          >
            Close
          </button>

          <div className="flex items-center gap-2.5">
            {hasOptionChanges && activeSection === 'specs' && (
              <button
                type="button"
                onClick={handleSaveOptions}
                className="px-4 py-2 rounded-md border border-[#D97F5D]/40 bg-[#D97F5D]/10 hover:bg-[#D97F5D]/20 text-xs font-semibold text-[#B85D3B] transition-colors"
              >
                Save Options
              </button>
            )}

            {hasCrewChanges && activeSection === 'crew' && (
              <button
                type="button"
                onClick={handleSaveCrew}
                className="px-4 py-2 rounded-md border border-[#D97F5D]/40 bg-[#D97F5D]/10 hover:bg-[#D97F5D]/20 text-xs font-semibold text-[#B85D3B] transition-colors"
              >
                Save Crew
              </button>
            )}

            {build.completed ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669]">
                <CheckCircle2 className="h-4 w-4" />
                <span>Final QA Complete</span>
              </span>
            ) : build.currentStage === 6 ? (
              <button
                type="button"
                onClick={() => onCompleteFinalQa(build.id)}
                className="px-4 py-2 rounded-md bg-[#DC2626] hover:bg-red-700 text-white text-xs font-semibold transition-colors"
              >
                Complete Final QA & Notify Manager
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onAdvanceStage(build.id)}
                className="px-4 py-2 rounded-md bg-[#1F1D1C] hover:bg-[#312D2B] text-white text-xs font-semibold transition-colors"
              >
                Advance to Stage {build.currentStage + 1}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
