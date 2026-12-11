import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  GitBranch,
  LayoutGrid,
  SlidersHorizontal,
  Table2,
} from 'lucide-react';
import {
  FABRICATION_STAGES,
  StaffMember,
  TRADE_LABELS,
  TradeKey,
  TrailerBuild,
} from '../types/workshop';
import { formatShortDate, formatZar, getStageName } from '../utils/formatters';
import {
  formatAwningSidesLabel,
  getDaysUntilDate,
  summarizeTrailerOptions,
} from '../utils/trailerPricing';
import { FabricationTreeView } from './FabricationTreeView';
import { StaffAvatar } from './StaffAvatar';

type FilterTab = 'all-active' | 'in-fabrication' | 'ready-qa' | 'completed';
type LayoutMode = 'cards' | 'board' | 'tree';

interface CommandCenterViewProps {
  builds: TrailerBuild[];
  staff: StaffMember[];
  onAdvanceStage: (buildId: string) => void;
  onCompleteFinalQa: (buildId: string) => void;
  onInspectBuild: (buildId: string) => void;
  onToggleFabricationTask: (buildId: string, taskId: string) => void;
  onOpenQuotations: () => void;
}

const STAGE_TO_TRADE: Partial<Record<number, TradeKey>> = {
  2: 'welding',
  3: 'body',
  4: 'electrical',
  5: 'interior',
};

const TRADE_KEYS: TradeKey[] = ['welding', 'body', 'electrical', 'interior'];

export const CommandCenterView: React.FC<CommandCenterViewProps> = ({
  builds,
  staff,
  onAdvanceStage,
  onCompleteFinalQa,
  onInspectBuild,
  onToggleFabricationTask,
  onOpenQuotations,
}) => {
  const [activeTab, setActiveTab] = useState<FilterTab>('all-active');
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('cards');
  const [selectedTreeBuildId, setSelectedTreeBuildId] = useState<string | null>(null);

  const staffMap = useMemo(() => {
    const map = new Map<string, StaffMember>();
    staff.forEach((s) => map.set(s.id, s));
    return map;
  }, [staff]);

  const counts = useMemo(() => {
    const allActive = builds.filter((b) => !b.completed).length;
    const inFab = builds.filter((b) => !b.completed && b.currentStage < 6).length;
    const readyQa = builds.filter((b) => !b.completed && b.currentStage === 6).length;
    const completed = builds.filter((b) => b.completed).length;
    return { allActive, inFab, readyQa, completed };
  }, [builds]);

  const filteredBuilds = useMemo(() => {
    return builds.filter((build) => {
      if (activeTab === 'all-active') return !build.completed;
      if (activeTab === 'in-fabrication') return !build.completed && build.currentStage < 6;
      if (activeTab === 'ready-qa') return !build.completed && build.currentStage === 6;
      return build.completed;
    });
  }, [builds, activeTab]);

  const activePipelineValue = useMemo(() => {
    return builds
      .filter((b) => !b.completed)
      .reduce((acc, b) => acc + b.valueZar, 0);
  }, [builds]);

  const tabs: Array<{ id: FilterTab; label: string; count: number }> = [
    { id: 'all-active', label: 'All Active', count: counts.allActive },
    { id: 'in-fabrication', label: 'In Fabrication', count: counts.inFab },
    { id: 'ready-qa', label: 'Ready for QA', count: counts.readyQa },
    { id: 'completed', label: 'Completed', count: counts.completed },
  ];

  const yesNoMark = (val: boolean) => (
    <span
      className={`font-mono text-[11px] font-semibold ${
        val ? 'text-[#059669]' : 'text-stone-400'
      }`}
    >
      {val ? 'Yes' : 'No'}
    </span>
  );

  return (
    <div className="space-y-6">
      {/* Top Pipeline Overview Strip + Filter Tabs + Layout Switcher */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Trailer build status filter"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-stone-200/75 rounded-lg"
          >
            {tabs.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-[#D97F5D] ${
                    isSelected
                      ? 'bg-white text-[#1F1D1C] shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isSelected ? 'text-[#D97F5D]' : 'text-stone-500'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Cards vs Production Whiteboard Toggle */}
          <div
            role="group"
            aria-label="Command Center view mode"
            className="inline-flex items-center gap-1 p-1 bg-stone-200/75 rounded-lg"
          >
            <button
              type="button"
              onClick={() => setLayoutMode('cards')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                layoutMode === 'cards'
                  ? 'bg-white text-[#1F1D1C] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('board')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                layoutMode === 'board'
                  ? 'bg-white text-[#1F1D1C] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" />
              <span>Production Board</span>
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('tree')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                layoutMode === 'tree'
                  ? 'bg-white text-[#1F1D1C] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <GitBranch className="h-3.5 w-3.5" />
              <span>Fabrication Tree</span>
            </button>
          </div>
        </div>

        {/* Clean Tabular Summary Metrics */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-stone-600">
          <div>
            <span className="text-stone-500">Active Pipeline Value</span>
            <span className="ml-2 font-mono font-semibold text-[#1F1D1C] tabular-nums">
              {formatZar(activePipelineValue)}
            </span>
          </div>
          <span aria-hidden="true" className="hidden sm:inline text-stone-300">
            ·
          </span>
          <div>
            <span className="text-stone-500">Awaiting QA Sign-off</span>
            <span
              className={`ml-2 font-mono font-semibold tabular-nums ${
                counts.readyQa > 0 ? 'text-[#DC2626]' : 'text-[#1F1D1C]'
              }`}
            >
              {counts.readyQa} {counts.readyQa === 1 ? 'unit' : 'units'}
            </span>
          </div>
        </div>
      </div>

      {/* Fabrication Tree View OR Empty State / Cards / Board */}
      {layoutMode === 'tree' ? (
        <FabricationTreeView
          builds={builds}
          staff={staff}
          selectedBuildId={selectedTreeBuildId}
          onSelectBuild={setSelectedTreeBuildId}
          onToggleTask={onToggleFabricationTask}
          onInspectBuild={onInspectBuild}
        />
      ) : filteredBuilds.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-lg p-10 text-center">
          <p className="text-sm font-semibold text-[#1F1D1C]">
            No trailers in &ldquo;{tabs.find((t) => t.id === activeTab)?.label}&rdquo;
          </p>
          <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
            {activeTab === 'completed'
              ? 'Mark a Stage 6 trailer complete from Final QA & Handover to log it here.'
              : 'Approve a pending quotation to launch a new trailer build into the workshop.'}
          </p>
          {activeTab !== 'completed' && (
            <button
              type="button"
              onClick={onOpenQuotations}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#1F1D1C] hover:bg-[#2F2B29] text-white text-xs font-semibold transition-colors"
            >
              <span>Go to Quotations & Intake</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      ) : layoutMode === 'board' ? (
        /* Workshop Whiteboard Matrix View */
        <div className="bg-white border border-stone-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-stone-200 bg-stone-50 flex items-center justify-between gap-2">
            <div className="text-xs font-semibold text-[#1F1D1C]">
              Workshop Production Board · Click any row to edit trailer options or reassign crew
            </div>
            <div className="text-[11px] text-stone-500 font-mono tabular-nums">
              Showing {filteredBuilds.length} {filteredBuilds.length === 1 ? 'unit' : 'units'}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1900px]">
              <thead>
                <tr className="bg-[#1F1D1C] text-stone-200 text-[10px] uppercase tracking-wider font-semibold">
                  <th className="py-2.5 px-3 sticky left-0 bg-[#1F1D1C] z-10 border-r border-[#312D2B]">
                    Unit / Client
                  </th>
                  <th className="py-2.5 px-3">Date of Order</th>
                  <th className="py-2.5 px-3 text-right">Deposit</th>
                  <th className="py-2.5 px-2.5 text-center">Financed</th>
                  <th className="py-2.5 px-3">Delivery Date</th>
                  <th className="py-2.5 px-3">Color</th>
                  <th className="py-2.5 px-2.5 text-center">Awning</th>
                  <th className="py-2.5 px-2.5 text-center">Fridge</th>
                  <th className="py-2.5 px-2.5 text-center">Kitchenette</th>
                  <th className="py-2.5 px-3">Aircon</th>
                  <th className="py-2.5 px-2.5 text-center">Water Tank</th>
                  <th className="py-2.5 px-2.5 text-center">Geyser</th>
                  <th className="py-2.5 px-3">Inverter</th>
                  <th className="py-2.5 px-2.5 text-center">Mudflaps</th>
                  <th className="py-2.5 px-2.5 text-center">Cargo Rails</th>
                  <th className="py-2.5 px-3">Mattress</th>
                  <th className="py-2.5 px-2.5 text-center">Ground Sheet</th>
                  <th className="py-2.5 px-2.5 text-center">Port Potty Slide</th>
                  <th className="py-2.5 px-2.5 text-center">Trailer Cover</th>
                  <th className="py-2.5 px-3">Awning Sides</th>
                  <th className="py-2.5 px-3 text-right">Total Cost</th>
                  <th className="py-2.5 px-3">Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 text-xs">
                {filteredBuilds.map((build) => (
                  <tr
                    key={build.id}
                    onClick={() => onInspectBuild(build.id)}
                    className="hover:bg-stone-50 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-3 sticky left-0 bg-white border-r border-stone-200 z-10">
                      <div className="font-semibold text-[#1F1D1C]">
                        #{build.unitNumber} · {build.clientName}
                      </div>
                      <div className="text-[11px] text-stone-500">{build.modelName}</div>
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-stone-600 tabular-nums whitespace-nowrap">
                      {formatShortDate(build.options.dateOfOrder)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-[11px] text-stone-800 tabular-nums whitespace-nowrap">
                      {formatZar(build.options.depositZar)}
                    </td>
                    <td className="py-3 px-2.5 text-center">{yesNoMark(build.options.financed)}</td>
                    <td className="py-3 px-3 font-mono text-[11px] text-stone-700 tabular-nums whitespace-nowrap">
                      {build.completed ? 'Delivered' : formatShortDate(build.options.deliveryDate)}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap font-medium text-stone-800">
                      {build.options.color}
                    </td>
                    <td className="py-3 px-2.5 text-center">{yesNoMark(build.options.awning)}</td>
                    <td className="py-3 px-2.5 text-center">{yesNoMark(build.options.fridge)}</td>
                    <td className="py-3 px-2.5 text-center">{yesNoMark(build.options.kitchenette)}</td>
                    <td className="py-3 px-3 whitespace-nowrap font-mono text-[11px] text-stone-700">
                      {build.options.aircon === 'None' ? 'None' : `${build.options.aircon} BTU`}
                    </td>
                    <td className="py-3 px-2.5 text-center">{yesNoMark(build.options.waterTank)}</td>
                    <td className="py-3 px-2.5 text-center">{yesNoMark(build.options.geyser)}</td>
                    <td className="py-3 px-3 whitespace-nowrap font-medium text-stone-800">
                      {build.options.inverter}
                    </td>
                    <td className="py-3 px-2.5 text-center">{yesNoMark(build.options.mudflaps)}</td>
                    <td className="py-3 px-2.5 text-center">{yesNoMark(build.options.cargoRails)}</td>
                    <td className="py-3 px-3 whitespace-nowrap font-mono text-[11px] text-stone-800">
                      {build.options.mattress}mm
                    </td>
                    <td className="py-3 px-2.5 text-center">{yesNoMark(build.options.groundSheet)}</td>
                    <td className="py-3 px-2.5 text-center">{yesNoMark(build.options.portaPottiSlide)}</td>
                    <td className="py-3 px-2.5 text-center">{yesNoMark(build.options.trailerCover)}</td>
                    <td className="py-3 px-3 whitespace-nowrap font-mono text-[11px] text-stone-700">
                      {formatAwningSidesLabel(build.options.awningSides)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-semibold text-[#1F1D1C] tabular-nums whitespace-nowrap">
                      {formatZar(build.valueZar)}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      {build.completed ? (
                        <span className="text-[11px] font-semibold text-[#059669]">
                          Handed Over
                        </span>
                      ) : (
                        <span
                          className={`font-mono text-[11px] font-semibold ${
                            build.currentStage === 6 ? 'text-[#DC2626]' : 'text-[#D97F5D]'
                          }`}
                        >
                          S{build.currentStage}/6 · {getStageName(build.currentStage)}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Build Cards Grid */
        <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-5">
          {filteredBuilds.map((build) => {
            const isStage6 = !build.completed && build.currentStage === 6;
            const activeTrade = build.completed ? undefined : STAGE_TO_TRADE[build.currentStage];
            const currentStageName = getStageName(build.currentStage);
            const daysRemaining = getDaysUntilDate(build.options.deliveryDate);

            return (
              <article
                key={build.id}
                onClick={() => onInspectBuild(build.id)}
                className="bg-white border border-stone-200 hover:border-stone-300 rounded-lg flex flex-col justify-between transition-colors cursor-pointer group"
              >
                <div>
                  {/* Card Header */}
                  <div className="p-5 pb-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-stone-500 font-mono tabular-nums">
                          <span className="font-semibold text-stone-800">
                            Unit #{build.unitNumber}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {build.options.depositZar > 0
                              ? `Dep ${formatZar(build.options.depositZar)}`
                              : 'Dep R 0'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{build.options.financed ? 'Financed' : 'Direct'}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatZar(build.valueZar)}</span>
                        </div>
                        <h2 className="font-display text-xl font-bold text-[#1F1D1C] mt-1 truncate group-hover:text-[#C66A48] transition-colors">
                          {build.modelName} — {build.clientName}
                        </h2>
                        <div className="text-xs text-stone-600 mt-0.5 flex flex-wrap items-center gap-x-2">
                          <span>Ordered {formatShortDate(build.options.dateOfOrder)}</span>
                          <span aria-hidden="true" className="text-stone-300">
                            ·
                          </span>
                          {build.completed ? (
                            <span className="text-[#059669] font-medium">
                              Completed {build.completedAt ? formatShortDate(build.completedAt) : ''}
                            </span>
                          ) : (
                            <span
                              className={`tabular-nums font-medium ${
                                daysRemaining <= 3 ? 'text-[#DC2626]' : 'text-stone-600'
                              }`}
                            >
                              Delivery {formatShortDate(build.options.deliveryDate)} (
                              {daysRemaining >= 0 ? `${daysRemaining}d left` : `${Math.abs(daysRemaining)}d overdue`})
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Stage Status Indicator */}
                      {build.completed ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold bg-emerald-50 text-[#059669] border border-emerald-200 whitespace-nowrap shrink-0">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          <span>Handed Over</span>
                        </span>
                      ) : isStage6 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold bg-red-50 text-[#DC2626] border border-red-200 whitespace-nowrap shrink-0">
                          <ClipboardCheck className="h-3.5 w-3.5 shrink-0" />
                          <span>QA Ready</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold bg-[#D97F5D]/10 text-[#B85D3B] border border-[#D97F5D]/30 whitespace-nowrap shrink-0 font-mono tabular-nums">
                          <span>Stage {build.currentStage}/6</span>
                        </span>
                      )}
                    </div>

                    {/* Selected Build Options Summary */}
                    <div className="mt-3 pt-3 border-t border-stone-100 text-[11px] text-stone-600 leading-relaxed">
                      {summarizeTrailerOptions(build.options)}
                    </div>
                  </div>

                  {/* 6-Step Fabrication Progress Tracker */}
                  <div className="px-5 py-3.5 border-t border-stone-100 bg-stone-50/70">
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-semibold text-[#1F1D1C]">
                        {build.completed
                          ? '6. Final QA & Handover'
                          : `${build.currentStage}. ${currentStageName}`}
                      </span>
                      <div className="flex items-center gap-2 font-mono text-[11px] text-stone-500 tabular-nums">
                        <span>
                          {build.fabricationTasks.filter((t) => t.status === 'done').length}/
                          {build.fabricationTasks.length} jobs
                        </span>
                        <span aria-hidden="true" className="text-stone-300">
                          ·
                        </span>
                        <span>
                          {build.completed ? '100%' : `${Math.round((build.currentStage / 6) * 100)}%`}
                        </span>
                      </div>
                    </div>

                    <div
                      className="grid grid-cols-6 gap-1.5"
                      aria-label={`Fabrication progress: stage ${build.currentStage} of 6`}
                    >
                      {FABRICATION_STAGES.map((stageName, idx) => {
                        const stepNum = idx + 1;
                        const isDone = build.completed || stepNum < build.currentStage;
                        const isCurrent = !build.completed && stepNum === build.currentStage;

                        return (
                          <div key={stageName} title={`${stepNum}. ${stageName}`} className="space-y-1">
                            <div
                              className={`h-2 rounded-sm transition-colors ${
                                isDone
                                  ? 'bg-[#059669]'
                                  : isCurrent
                                  ? isStage6
                                    ? 'bg-[#DC2626]'
                                    : 'bg-[#D97F5D]'
                                  : 'bg-stone-200'
                              }`}
                            />
                            <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-stone-400">
                              <span
                                className={
                                  isDone
                                    ? 'text-[#059669] font-semibold'
                                    : isCurrent
                                    ? isStage6
                                      ? 'text-[#DC2626] font-semibold'
                                      : 'text-[#C66A48] font-semibold'
                                    : ''
                                }
                              >
                                S{stepNum}
                              </span>
                              {isDone && <Check className="h-2.5 w-2.5 text-[#059669]" />}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Assigned Crew Badges Per Trade */}
                  <div className="px-5 py-3.5 border-t border-stone-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-semibold text-stone-500">
                        Assigned Workshop Crew
                      </span>
                      <span className="text-[11px] text-stone-400">Click to edit options & crew</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {TRADE_KEYS.map((tradeKey) => {
                        const member = staffMap.get(build.crew[tradeKey]);
                        const isTradeActive = activeTrade === tradeKey;

                        return (
                          <div
                            key={tradeKey}
                            className={`flex items-center gap-2 px-2 py-1.5 rounded-md border text-xs min-w-0 ${
                              isTradeActive
                                ? 'bg-[#D97F5D]/10 border-[#D97F5D]/40 text-[#1F1D1C]'
                                : 'bg-stone-50/80 border-stone-200/80 text-stone-700'
                            }`}
                          >
                            <StaffAvatar
                              name={member?.name ?? 'Unassigned'}
                              avatarUrl={member?.avatarUrl}
                              size="xs"
                            />
                            <div className="min-w-0">
                              <div className="text-[10px] text-stone-500 leading-none truncate">
                                {TRADE_LABELS[tradeKey].split(' ')[0]}
                              </div>
                              <div className="text-xs font-medium text-[#1F1D1C] truncate mt-0.5">
                                {member ? member.name.split(' ')[0] : 'Unassigned'}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="px-5 py-3.5 border-t border-stone-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onInspectBuild(build.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5 text-stone-500" />
                      <span>Options</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTreeBuildId(build.id);
                        setLayoutMode('tree');
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
                    >
                      <GitBranch className="h-3.5 w-3.5 text-[#C66A48]" />
                      <span>Tree</span>
                    </button>
                  </div>

                  {build.completed ? (
                    <span className="text-xs font-medium text-[#059669] inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>QA Signed Off</span>
                    </span>
                  ) : isStage6 ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCompleteFinalQa(build.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#DC2626] hover:bg-red-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-red-600"
                    >
                      <ClipboardCheck className="h-3.5 w-3.5 shrink-0" />
                      <span>Complete Final QA & Notify Manager</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onAdvanceStage(build.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#1F1D1C] hover:bg-[#312D2B] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1F1D1C]"
                    >
                      <span>Advance Stage</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
