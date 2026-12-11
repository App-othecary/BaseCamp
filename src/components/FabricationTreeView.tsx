import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  GitBranch,
  Layers,
  Play,
  SlidersHorizontal,
  Table2,
  Users,
} from 'lucide-react';
import {
  FabricationTask,
  StaffMember,
  TECH_ROLE_META,
  TechCode,
  TrailerBuild,
} from '../types/workshop';
import { getStageName } from '../utils/formatters';
import { StaffAvatar } from './StaffAvatar';

type TreeMode = 'tree' | 'matrix';
type ScopeFilter = 'all' | 'current' | 'next-trailer';
type RoleFilter = 'ALL' | TechCode;

interface FabricationTreeViewProps {
  builds: TrailerBuild[];
  staff: StaffMember[];
  selectedBuildId: string | null;
  onSelectBuild: (buildId: string) => void;
  onToggleTask: (buildId: string, taskId: string) => void;
  onInspectBuild: (buildId: string) => void;
}

const TECH_ORDER: TechCode[] = ['NG', 'M', 'Z', 'C', 'B'];
const SEQUENCE_DAYS: Array<1 | 2 | 3 | 4 | 5 | 6 | 7> = [1, 2, 3, 4, 5, 6, 7];

function formatDaysLabel(days: number | null): string {
  if (days === null) return '—';
  return `${days}d`;
}

export const FabricationTreeView: React.FC<FabricationTreeViewProps> = ({
  builds,
  staff,
  selectedBuildId,
  onSelectBuild,
  onToggleTask,
  onInspectBuild,
}) => {
  const [treeMode, setTreeMode] = useState<TreeMode>('tree');
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('all');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('ALL');

  const orderedBuilds = useMemo(() => {
    const active = builds.filter((b) => !b.completed);
    const done = builds.filter((b) => b.completed);
    return [...active, ...done];
  }, [builds]);

  const activeBuild = useMemo(() => {
    if (selectedBuildId) {
      const found = orderedBuilds.find((b) => b.id === selectedBuildId);
      if (found) return found;
    }
    return orderedBuilds[0] ?? null;
  }, [orderedBuilds, selectedBuildId]);

  const staffByTechCode = useMemo(() => {
    const map = new Map<TechCode, StaffMember>();
    staff.forEach((s) => {
      if (s.techCode) map.set(s.techCode, s);
    });
    return map;
  }, [staff]);

  const filteredTasks = useMemo(() => {
    if (!activeBuild) return [];
    return activeBuild.fabricationTasks.filter((task) => {
      if (scopeFilter === 'current' && task.isNextTrailerParallel) return false;
      if (scopeFilter === 'next-trailer' && !task.isNextTrailerParallel) return false;
      if (roleFilter !== 'ALL' && task.owner !== roleFilter) return false;
      return true;
    });
  }, [activeBuild, scopeFilter, roleFilter]);

  const buildStats = useMemo(() => {
    if (!activeBuild) {
      return {
        totalJobs: 0,
        doneJobs: 0,
        totalDays: 0,
        doneDays: 0,
        parallelJobs: 0,
        parallelDone: 0,
      };
    }
    const all = activeBuild.fabricationTasks;
    const done = all.filter((t) => t.status === 'done');
    const parallel = all.filter((t) => t.isNextTrailerParallel);
    const parallelDone = parallel.filter((t) => t.status === 'done');
    return {
      totalJobs: all.length,
      doneJobs: done.length,
      totalDays: all.reduce((s, t) => s + (t.days ?? 0), 0),
      doneDays: done.reduce((s, t) => s + (t.days ?? 0), 0),
      parallelJobs: parallel.length,
      parallelDone: parallelDone.length,
    };
  }, [activeBuild]);

  const visibleTechCodes = useMemo(
    () => (roleFilter === 'ALL' ? TECH_ORDER : TECH_ORDER.filter((c) => c === roleFilter)),
    [roleFilter]
  );

  if (!activeBuild) {
    return (
      <div className="bg-white border border-stone-200 rounded-lg p-10 text-center">
        <p className="text-sm font-semibold text-[#1F1D1C]">No trailer builds available</p>
        <p className="text-xs text-stone-500 mt-1">
          Approve a quotation to generate a fabrication process tree.
        </p>
      </div>
    );
  }

  const percentComplete =
    buildStats.totalJobs > 0
      ? Math.round((buildStats.doneJobs / buildStats.totalJobs) * 100)
      : 0;

  return (
    <div className="space-y-5">
      {/* Unit Switcher Bar */}
      <div className="bg-white border border-stone-200 rounded-lg p-4 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-wider font-semibold text-[#C66A48]">
              Sequential Fabrication Overview Tree (Days 1 – 7)
            </div>
            <h2 className="font-display text-2xl font-bold text-[#1F1D1C] mt-0.5">
              Unit #{activeBuild.unitNumber} · {activeBuild.modelName} — {activeBuild.clientName}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onInspectBuild(activeBuild.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700 transition-colors"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-stone-500" />
              <span>Options & BOM</span>
            </button>

            <div
              role="group"
              aria-label="Fabrication tree display mode"
              className="inline-flex items-center gap-1 p-1 bg-stone-100 rounded-lg border border-stone-200"
            >
              <button
                type="button"
                onClick={() => setTreeMode('tree')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                  treeMode === 'tree'
                    ? 'bg-white text-[#1F1D1C] shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <GitBranch className="h-3.5 w-3.5" />
                <span>Process Tree</span>
              </button>
              <button
                type="button"
                onClick={() => setTreeMode('matrix')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                  treeMode === 'matrix'
                    ? 'bg-white text-[#1F1D1C] shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                <span>Day 1–7 Matrix</span>
              </button>
            </div>
          </div>
        </div>

        {/* Select Trailer Unit Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {orderedBuilds.map((unit) => {
            const isSelected = unit.id === activeBuild.id;
            const unitDone = unit.fabricationTasks.filter((t) => t.status === 'done').length;
            const unitTotal = unit.fabricationTasks.length;
            const surname = unit.clientName.trim().split(/\s+/).slice(-1)[0] || unit.clientName;

            return (
              <button
                key={unit.id}
                type="button"
                onClick={() => onSelectBuild(unit.id)}
                className={`px-3 py-2 rounded-md border text-left transition-colors ${
                  isSelected
                    ? 'bg-[#1F1D1C] text-white border-[#1F1D1C]'
                    : 'bg-stone-50 hover:bg-stone-100 text-stone-800 border-stone-200'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <span>
                    Unit #{unit.unitNumber} · {surname}
                  </span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isSelected ? 'text-[#D97F5D]' : 'text-stone-500'
                    }`}
                  >
                    {unitDone}/{unitTotal}
                  </span>
                </div>
                <div
                  className={`text-[10px] mt-0.5 ${
                    isSelected ? 'text-stone-300' : 'text-stone-500'
                  }`}
                >
                  {unit.completed ? 'Handed Over' : `Stage ${unit.currentStage}/6 · ${getStageName(unit.currentStage)}`}
                </div>
              </button>
            );
          })}
        </div>

        {/* Metrics & Filters Row */}
        <div className="pt-3 border-t border-stone-200 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div>
              <span className="text-stone-500">Completed Jobs</span>
              <span className="ml-1.5 font-mono font-semibold text-[#1F1D1C] tabular-nums">
                {buildStats.doneJobs}/{buildStats.totalJobs} ({percentComplete}%)
              </span>
            </div>
            <span aria-hidden="true" className="text-stone-300">
              ·
            </span>
            <div>
              <span className="text-stone-500">Labour Hours / Days</span>
              <span className="ml-1.5 font-mono font-semibold text-[#1F1D1C] tabular-nums">
                {buildStats.doneDays.toFixed(2)}d / {buildStats.totalDays.toFixed(2)}d
              </span>
            </div>
            <span aria-hidden="true" className="text-stone-300">
              ·
            </span>
            <div className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-xs bg-amber-300 border border-amber-500" />
              <span className="text-stone-600">
                Next Trailer Parallel Prep ({buildStats.parallelDone}/{buildStats.parallelJobs})
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Scope Filter */}
            <div className="inline-flex items-center gap-1 p-1 bg-stone-100 rounded-md border border-stone-200">
              {(
                [
                  { id: 'all', label: 'All Jobs' },
                  { id: 'current', label: 'Current Trailer' },
                  { id: 'next-trailer', label: 'Next Trailer (Yellow)' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setScopeFilter(item.id)}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
                    scopeFilter === item.id
                      ? 'bg-white text-[#1F1D1C] shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Technician Branch Filter */}
            <div className="inline-flex items-center gap-1 p-1 bg-stone-100 rounded-md border border-stone-200">
              <button
                type="button"
                onClick={() => setRoleFilter('ALL')}
                className={`px-2 py-1 rounded text-[11px] font-semibold transition-colors ${
                  roleFilter === 'ALL'
                    ? 'bg-white text-[#1F1D1C] shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                All Roles
              </button>
              {TECH_ORDER.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setRoleFilter(code)}
                  className={`px-2 py-1 rounded font-mono text-[11px] font-semibold transition-colors ${
                    roleFilter === code
                      ? 'bg-[#1F1D1C] text-white'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Tree or Day 1-7 Matrix */}
      {treeMode === 'tree' ? (
        <div className="space-y-5">
          {/* Tree Root Summary Node */}
          <div className="bg-[#1F1D1C] text-white rounded-lg p-4 border border-[#312D2B] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-md bg-[#D97F5D]/20 border border-[#D97F5D]/40 text-[#D97F5D] flex items-center justify-center shrink-0">
                <Layers className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-white">
                  Master Process Tree Root · Unit #{activeBuild.unitNumber}
                </div>
                <div className="text-[11px] text-stone-300 mt-0.5">
                  5 Technician Branches (NG, M, Z, C, B) · Completing a job automatically advances that technician to the next sequential job (Day 1 → 7).
                </div>
              </div>
            </div>

            <div className="w-full sm:w-56 shrink-0 space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                <span className="text-stone-300">Overall Tree Progress</span>
                <span className="text-white font-semibold">{percentComplete}%</span>
              </div>
              <div className="h-2 bg-[#312D2B] rounded-sm overflow-hidden">
                <div
                  className="h-full bg-[#059669] transition-all duration-200"
                  style={{ width: `${percentComplete}%` }}
                />
              </div>
            </div>
          </div>

          {/* 5 Technician Role Branches */}
          <div className="space-y-4">
            {visibleTechCodes.map((techCode) => {
              const meta = TECH_ROLE_META[techCode];
              const member = staffByTechCode.get(techCode);
              const allBranchTasks = activeBuild.fabricationTasks.filter(
                (t) => t.owner === techCode
              );
              const visibleBranchTasks = filteredTasks.filter((t) => t.owner === techCode);

              const doneCount = allBranchTasks.filter((t) => t.status === 'done').length;
              const remainingDays = allBranchTasks
                .filter((t) => t.status !== 'done')
                .reduce((sum, t) => sum + (t.days ?? 0), 0);
              const activeTask = allBranchTasks.find((t) => t.status === 'in_progress') ?? null;

              const tasksByDay = new Map<number, FabricationTask[]>();
              visibleBranchTasks.forEach((task) => {
                const list = tasksByDay.get(task.sequenceDay) ?? [];
                list.push(task);
                tasksByDay.set(task.sequenceDay, list);
              });

              const activeDaysForBranch = SEQUENCE_DAYS.filter(
                (day) => (tasksByDay.get(day)?.length ?? 0) > 0
              );

              return (
                <section
                  key={techCode}
                  className="bg-white border border-stone-200 rounded-lg overflow-hidden"
                >
                  {/* Branch Trunk Header + Active Next Job Action */}
                  <div className="p-4 sm:p-5 bg-stone-50/80 border-b border-stone-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-start sm:items-center gap-3 min-w-0">
                      <StaffAvatar
                        name={member?.name ?? meta.name}
                        avatarUrl={member?.avatarUrl}
                        size="md"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#1F1D1C] text-white font-mono text-xs font-bold">
                            {techCode}
                          </span>
                          <h3 className="font-display text-lg font-bold text-[#1F1D1C]">
                            {meta.name}
                          </h3>
                          <span className="text-xs text-stone-500">· {meta.role}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 mt-1 text-xs font-mono tabular-nums text-stone-600">
                          <span>
                            {doneCount}/{allBranchTasks.length} jobs done
                          </span>
                          <span aria-hidden="true" className="text-stone-300">
                            ·
                          </span>
                          <span>{remainingDays.toFixed(2)}d remaining</span>
                        </div>
                      </div>
                    </div>

                    {/* Current Active Job Callout with 1-Click Complete & Advance */}
                    {activeTask ? (
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3 bg-white border border-[#D97F5D]/40 rounded-md px-3.5 py-2.5 max-w-2xl">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                            <span className="inline-flex items-center gap-1 text-[#C66A48]">
                              <Play className="h-3 w-3 fill-current" />
                              <span>
                                Current Active · Day {activeTask.sequenceDay}
                                {activeTask.sequenceEndDay
                                  ? `–${activeTask.sequenceEndDay}`
                                  : ''}
                              </span>
                            </span>
                            {activeTask.isNextTrailerParallel && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-semibold">
                                Next Trailer Prep
                              </span>
                            )}
                            <span className="font-mono text-stone-500 tabular-nums">
                              {formatDaysLabel(activeTask.days)}
                            </span>
                          </div>
                          <div className="text-xs font-semibold text-[#1F1D1C] mt-0.5 truncate">
                            {activeTask.title}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleTask(activeBuild.id, activeTask.id)}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1F1D1C] hover:bg-[#312D2B] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                        >
                          <Check className="h-3.5 w-3.5 text-[#D97F5D]" />
                          <span>Mark Done & Move Next</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md bg-emerald-50 border border-emerald-200 text-[#059669] text-xs font-semibold shrink-0">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>All {techCode} Jobs Complete</span>
                      </div>
                    )}
                  </div>

                  {/* Sequential Tree Nodes (Days 1 -> 7) */}
                  <div className="p-4 sm:p-5">
                    {activeDaysForBranch.length === 0 ? (
                      <p className="text-xs text-stone-500">
                        No jobs match the selected scope filter for {meta.name}.
                      </p>
                    ) : (
                      <div className="relative pl-4 sm:pl-6 space-y-4">
                        {/* Vertical Tree Spine */}
                        <div
                          aria-hidden="true"
                          className="absolute left-1.5 sm:left-2.5 top-2 bottom-2 w-px bg-stone-200"
                        />

                        {activeDaysForBranch.map((day) => {
                          const dayTasks = tasksByDay.get(day) ?? [];
                          const dayAllDone = dayTasks.every((t) => t.status === 'done');
                          const dayHasActive = dayTasks.some((t) => t.status === 'in_progress');

                          return (
                            <div key={day} className="relative">
                              {/* Horizontal Tree Branch Connector */}
                              <span
                                aria-hidden="true"
                                className={`absolute -left-3.5 sm:-left-4 top-2.5 h-2.5 w-2.5 rounded-full border ${
                                  dayAllDone
                                    ? 'bg-[#059669] border-[#059669]'
                                    : dayHasActive
                                    ? 'bg-[#D97F5D] border-[#D97F5D]'
                                    : 'bg-white border-stone-300'
                                }`}
                              />

                              <div className="flex items-center gap-2 mb-2">
                                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#1F1D1C]">
                                  <CalendarDays className="h-3 w-3 text-stone-400" />
                                  <span>Sequence Day {day}</span>
                                </span>
                                <span className="text-[11px] font-mono tabular-nums text-stone-400">
                                  ({dayTasks.filter((t) => t.status === 'done').length}/
                                  {dayTasks.length})
                                </span>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
                                {dayTasks.map((task) => {
                                  const isDone = task.status === 'done';
                                  const isActive = task.status === 'in_progress';
                                  const isParallel = task.isNextTrailerParallel;

                                  return (
                                    <button
                                      key={task.id}
                                      type="button"
                                      onClick={() => onToggleTask(activeBuild.id, task.id)}
                                      className={`text-left p-3 rounded-md border transition-colors flex items-start gap-2.5 ${
                                        isDone
                                          ? 'bg-emerald-50/50 border-emerald-200/80 text-stone-600'
                                          : isActive
                                          ? isParallel
                                            ? 'bg-amber-50 border-[#D97F5D] ring-1 ring-[#D97F5D]/30'
                                            : 'bg-[#D97F5D]/5 border-[#D97F5D] ring-1 ring-[#D97F5D]/20'
                                          : isParallel
                                          ? 'bg-amber-50/70 border-amber-300 hover:bg-amber-50'
                                          : 'bg-white border-stone-200 hover:border-stone-300 hover:bg-stone-50/60'
                                      }`}
                                    >
                                      {/* Status Checkbox */}
                                      <span
                                        className={`mt-0.5 h-4 w-4 rounded flex items-center justify-center shrink-0 border transition-colors ${
                                          isDone
                                            ? 'bg-[#059669] border-[#059669] text-white'
                                            : isActive
                                            ? 'bg-[#D97F5D] border-[#D97F5D] text-white'
                                            : 'bg-white border-stone-300 text-transparent'
                                        }`}
                                      >
                                        {isDone ? (
                                          <Check className="h-3 w-3" />
                                        ) : isActive ? (
                                          <Play className="h-2.5 w-2.5 fill-current" />
                                        ) : null}
                                      </span>

                                      <div className="min-w-0 flex-1">
                                        <div
                                          className={`text-xs leading-snug ${
                                            isDone
                                              ? 'line-through text-stone-500 font-medium'
                                              : 'font-semibold text-[#1F1D1C]'
                                          }`}
                                        >
                                          {task.title}
                                        </div>

                                        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px]">
                                          <span className="px-1.5 py-0.5 rounded bg-stone-100 border border-stone-200 font-mono font-semibold text-stone-700 tabular-nums">
                                            {formatDaysLabel(task.days)}
                                          </span>

                                          {task.sequenceEndDay && (
                                            <span className="px-1.5 py-0.5 rounded bg-stone-100 border border-stone-200 font-mono text-stone-600 tabular-nums">
                                              Day {task.sequenceDay}–{task.sequenceEndDay}
                                            </span>
                                          )}

                                          {isActive && (
                                            <span className="px-1.5 py-0.5 rounded bg-[#D97F5D]/15 text-[#B85D3B] border border-[#D97F5D]/30 font-semibold">
                                              Active Next
                                            </span>
                                          )}

                                          {isDone && (
                                            <span className="px-1.5 py-0.5 rounded bg-emerald-100/80 text-[#059669] border border-emerald-200 font-semibold">
                                              Done
                                            </span>
                                          )}

                                          {isParallel && (
                                            <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 font-semibold">
                                              Next Trailer Prep
                                            </span>
                                          )}

                                          {task.collaborators && task.collaborators.length > 0 && (
                                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-stone-100 text-stone-700 border border-stone-200 font-mono">
                                              <Users className="h-2.5 w-2.5" />
                                              <span>+{task.collaborators.join('/')}</span>
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      ) : (
        /* Day 1-7 Gantt Matrix View matching PDF columns */
        <div className="bg-white border border-stone-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-stone-200 bg-stone-50 flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold text-[#1F1D1C]">
              Day 1–7 Technician Schedule Matrix · Click any job to toggle complete and advance that technician
            </div>
            <div className="text-[11px] text-stone-500">
              Yellow-highlighted cells = next trailer parallel fabrication
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1280px]">
              <thead>
                <tr className="bg-[#1F1D1C] text-stone-200 text-[11px] uppercase tracking-wider font-semibold">
                  <th className="py-2.5 px-3 sticky left-0 bg-[#1F1D1C] z-10 border-r border-[#312D2B] w-48">
                    Technician
                  </th>
                  {SEQUENCE_DAYS.map((day) => (
                    <th
                      key={day}
                      className="py-2.5 px-3 text-center border-l border-[#312D2B] font-mono tabular-nums"
                    >
                      Day {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {visibleTechCodes.map((techCode) => {
                  const meta = TECH_ROLE_META[techCode];
                  const member = staffByTechCode.get(techCode);
                  const branchTasks = filteredTasks.filter((t) => t.owner === techCode);

                  return (
                    <tr key={techCode} className="align-top">
                      <td className="p-3 sticky left-0 bg-white z-10 border-r border-stone-200">
                        <div className="flex items-center gap-2.5">
                          <StaffAvatar
                            name={member?.name ?? meta.name}
                            avatarUrl={member?.avatarUrl}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-[#1F1D1C] text-white">
                                {techCode}
                              </span>
                              <span className="text-xs font-bold text-[#1F1D1C] truncate">
                                {meta.name}
                              </span>
                            </div>
                            <div className="text-[10px] text-stone-500 mt-0.5 truncate max-w-[140px]">
                              {meta.role}
                            </div>
                          </div>
                        </div>
                      </td>

                      {SEQUENCE_DAYS.map((day) => {
                        const cellTasks = branchTasks.filter((t) => t.sequenceDay === day);

                        return (
                          <td
                            key={day}
                            className="p-2 border-l border-stone-200 bg-stone-50/30 min-w-[165px]"
                          >
                            {cellTasks.length === 0 ? (
                              <div className="text-[11px] text-stone-300 text-center py-2">—</div>
                            ) : (
                              <div className="space-y-1.5">
                                {cellTasks.map((task) => {
                                  const isDone = task.status === 'done';
                                  const isActive = task.status === 'in_progress';
                                  const isParallel = task.isNextTrailerParallel;

                                  return (
                                    <button
                                      key={task.id}
                                      type="button"
                                      onClick={() => onToggleTask(activeBuild.id, task.id)}
                                      className={`w-full text-left p-2 rounded border text-[11px] transition-colors ${
                                        isDone
                                          ? 'bg-emerald-50 border-emerald-200 text-stone-500'
                                          : isActive
                                          ? isParallel
                                            ? 'bg-amber-100/90 border-[#D97F5D]'
                                            : 'bg-[#D97F5D]/10 border-[#D97F5D]'
                                          : isParallel
                                          ? 'bg-amber-50 border-amber-300 hover:bg-amber-100/70'
                                          : 'bg-white border-stone-200 hover:border-stone-300'
                                      }`}
                                    >
                                      <div className="flex items-start justify-between gap-1.5">
                                        <span
                                          className={`leading-snug ${
                                            isDone
                                              ? 'line-through font-medium'
                                              : 'font-semibold text-[#1F1D1C]'
                                          }`}
                                        >
                                          {task.title}
                                        </span>
                                      </div>

                                      <div className="mt-1.5 flex flex-wrap items-center gap-1 font-mono text-[10px]">
                                        <span className="text-stone-600 font-semibold tabular-nums">
                                          {formatDaysLabel(task.days)}
                                        </span>
                                        {task.sequenceEndDay && (
                                          <span className="text-stone-500 tabular-nums">
                                            (D{task.sequenceDay}–{task.sequenceEndDay})
                                          </span>
                                        )}
                                        {isActive && (
                                          <span className="text-[#B85D3B] font-sans font-semibold">
                                            · Active
                                          </span>
                                        )}
                                        {isDone && (
                                          <span className="text-[#059669] font-sans font-semibold">
                                            · Done
                                          </span>
                                        )}
                                        {isParallel && (
                                          <span className="text-amber-900 font-sans font-semibold">
                                            · Next Trailer
                                          </span>
                                        )}
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
