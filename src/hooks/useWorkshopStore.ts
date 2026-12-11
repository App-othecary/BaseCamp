import { useCallback, useEffect, useState } from 'react';
import {
  createBuildFabricationTasks,
  normalizeBranchProgression,
} from '../data/fabricationChart';
import { INITIAL_WORKSHOP_STATE } from '../data/seedData';
import {
  BomLineItem,
  CrewAssignments,
  FabricationStageIndex,
  ManagerAlert,
  Quotation,
  StaffMember,
  TECH_ROLE_META,
  TRAILER_MODEL_NAME,
  ToastNotification,
  TrailerBuild,
  TrailerBuildOptions,
  WorkshopState,
} from '../types/workshop';
import { getStageName } from '../utils/formatters';
import {
  buildBomFromOptions,
  calculateTrailerTotalZar,
  summarizeTrailerOptions,
} from '../utils/trailerPricing';

const STORAGE_KEY = 'basecamp_workshop_state_v4';

function cloneSeed(): WorkshopState {
  return JSON.parse(JSON.stringify(INITIAL_WORKSHOP_STATE)) as WorkshopState;
}

function loadState(): WorkshopState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneSeed();
    const parsed = JSON.parse(raw) as Partial<WorkshopState>;
    if (
      !parsed ||
      !Array.isArray(parsed.builds) ||
      !Array.isArray(parsed.quotes) ||
      !Array.isArray(parsed.inventory) ||
      !Array.isArray(parsed.staff) ||
      !Array.isArray(parsed.alerts)
    ) {
      return cloneSeed();
    }
    return {
      builds: parsed.builds.map((b) => ({
        ...b,
        fabricationTasks: Array.isArray(b.fabricationTasks)
          ? normalizeBranchProgression(b.fabricationTasks)
          : createBuildFabricationTasks(b.id, b.completed ? 7 : Math.max(0, b.currentStage - 1)),
      })),
      quotes: parsed.quotes,
      inventory: parsed.inventory,
      staff: parsed.staff,
      alerts: parsed.alerts,
      nextUnitNumber: typeof parsed.nextUnitNumber === 'number' ? parsed.nextUnitNumber : 107,
      nextQuoteNumber: typeof parsed.nextQuoteNumber === 'number' ? parsed.nextQuoteNumber : 211,
    };
  } catch {
    return cloneSeed();
  }
}

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function useWorkshopStore() {
  const [state, setState] = useState<WorkshopState>(() => loadState());
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToasts = useCallback((incoming: ToastNotification[]) => {
    if (incoming.length === 0) return;
    setToasts((prev) => [...incoming, ...prev].slice(0, 4));
    incoming.forEach((toast) => {
      const duration = toast.priority === 'high' ? 6500 : 4200;
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== toast.id));
      }, duration);
    });
  }, []);

  const toggleFabricationTask = useCallback(
    (buildId: string, taskId: string) => {
      const build = state.builds.find((b) => b.id === buildId);
      if (!build) return;
      const targetTask = build.fabricationTasks.find((t) => t.id === taskId);
      if (!targetTask) return;

      const markingDone = targetTask.status !== 'done';
      const nowIso = new Date().toISOString();

      const updatedRaw = build.fabricationTasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: markingDone ? ('done' as const) : ('pending' as const),
              completedAt: markingDone ? nowIso : undefined,
            }
          : t
      );

      const normalized = normalizeBranchProgression(updatedRaw);
      const nextActiveForTech = normalized.find(
        (t) => t.owner === targetTask.owner && t.status === 'in_progress'
      );
      const techMeta = TECH_ROLE_META[targetTask.owner];

      setState((prev) => ({
        ...prev,
        builds: prev.builds.map((b) =>
          b.id === buildId ? { ...b, fabricationTasks: normalized } : b
        ),
      }));

      if (markingDone) {
        pushToasts([
          {
            id: createId('toast'),
            category: 'stage_advance',
            priority: 'normal',
            title: `${techMeta.code} (${techMeta.name}) · Job Done on Unit #${build.unitNumber}`,
            message: nextActiveForTech
              ? `Next up (Day ${nextActiveForTech.sequenceDay}): ${nextActiveForTech.title}`
              : `${techMeta.name} completed all assigned jobs on Unit #${build.unitNumber}.`,
          },
        ]);
      }
    },
    [state.builds, pushToasts]
  );

  const advanceBuildStage = useCallback(
    (buildId: string) => {
      const target = state.builds.find((b) => b.id === buildId);
      if (!target || target.completed || target.currentStage >= 6) return;

      const nextStage = (target.currentStage + 1) as FabricationStageIndex;
      const nextLabel = getStageName(nextStage);
      const nowIso = new Date().toISOString();

      const alert: ManagerAlert = {
        id: createId('alert'),
        category: 'stage_advance',
        priority: nextStage === 6 ? 'high' : 'normal',
        title: `Unit #${target.unitNumber} Advanced to Stage ${nextStage}`,
        message: `${target.modelName} (${target.clientName}) moved from ${getStageName(
          target.currentStage
        )} to ${nextLabel}.`,
        timestamp: nowIso,
        read: false,
        relatedId: target.id,
      };

      setState((prev) => ({
        ...prev,
        builds: prev.builds.map((b) =>
          b.id === buildId
            ? {
                ...b,
                currentStage: nextStage,
                stageHistory: [
                  ...b.stageHistory,
                  {
                    stage: nextStage,
                    label: nextLabel,
                    timestamp: nowIso,
                    note: `Stage ${nextStage} (${nextLabel}) initiated on workshop floor.`,
                  },
                ],
              }
            : b
        ),
        alerts: [alert, ...prev.alerts],
      }));

      pushToasts([
        {
          id: createId('toast'),
          category: alert.category,
          priority: alert.priority,
          title: alert.title,
          message: alert.message,
        },
      ]);
    },
    [state.builds, pushToasts]
  );

  const completeFinalQa = useCallback(
    (buildId: string) => {
      const target = state.builds.find((b) => b.id === buildId);
      if (!target || target.completed) return;

      const nowIso = new Date().toISOString();
      const alert: ManagerAlert = {
        id: createId('alert'),
        category: 'job_complete',
        priority: 'high',
        title: `Job Complete · Unit #${target.unitNumber} Passed Final QA`,
        message: `${target.modelName} for ${target.clientName} passed Stage 6 Final QA & Handover. Ready for client delivery.`,
        timestamp: nowIso,
        read: false,
        relatedId: target.id,
      };

      setState((prev) => ({
        ...prev,
        builds: prev.builds.map((b) =>
          b.id === buildId
            ? {
                ...b,
                currentStage: 6,
                completed: true,
                completedAt: nowIso,
                stageHistory: [
                  ...b.stageHistory,
                  {
                    stage: 6,
                    label: 'Final QA Signed Off',
                    timestamp: nowIso,
                    note: 'Final QA inspection cleared and Production Manager notified for client handover.',
                  },
                ],
              }
            : b
        ),
        alerts: [alert, ...prev.alerts],
      }));

      pushToasts([
        {
          id: createId('toast'),
          category: 'job_complete',
          priority: 'high',
          title: alert.title,
          message: alert.message,
        },
      ]);
    },
    [state.builds, pushToasts]
  );

  const reassignCrew = useCallback(
    (buildId: string, crew: CrewAssignments) => {
      const target = state.builds.find((b) => b.id === buildId);
      if (!target) return;

      setState((prev) => ({
        ...prev,
        builds: prev.builds.map((b) => (b.id === buildId ? { ...b, crew } : b)),
      }));

      pushToasts([
        {
          id: createId('toast'),
          category: 'stage_advance',
          priority: 'normal',
          title: `Crew Updated · Unit #${target.unitNumber}`,
          message: `Trade assignments updated for ${target.clientName}.`,
        },
      ]);
    },
    [state.builds, pushToasts]
  );

  const updateBuildOptions = useCallback(
    (buildId: string, options: TrailerBuildOptions) => {
      const target = state.builds.find((b) => b.id === buildId);
      if (!target) return;

      const updatedValue = calculateTrailerTotalZar(options);
      const updatedNotes = summarizeTrailerOptions(options);

      setState((prev) => ({
        ...prev,
        builds: prev.builds.map((b) =>
          b.id === buildId
            ? {
                ...b,
                options,
                valueZar: updatedValue,
                notes: updatedNotes,
              }
            : b
        ),
      }));

      pushToasts([
        {
          id: createId('toast'),
          category: 'stage_advance',
          priority: 'normal',
          title: `Build Options Saved · Unit #${target.unitNumber}`,
          message: `Updated specs & total cost for ${target.clientName}.`,
        },
      ]);
    },
    [state.builds, pushToasts]
  );

  const approveQuoteAndLaunchBuild = useCallback(
    (quoteId: string, crew: CrewAssignments) => {
      const quote = state.quotes.find((q) => q.id === quoteId && q.status === 'Pending');
      if (!quote) return;

      const unitNumber = state.nextUnitNumber;
      const nowIso = new Date().toISOString();
      const newBuildId = `build-${unitNumber}`;

      const bomMap = new Map<string, number>();
      quote.bom.forEach((line) => {
        bomMap.set(line.sku, (bomMap.get(line.sku) ?? 0) + line.qty);
      });

      const reorderAlerts: ManagerAlert[] = [];
      const updatedInventory = state.inventory.map((item) => {
        const deducted = bomMap.get(item.sku) ?? 0;
        if (deducted === 0) return item;
        const nextQty = Math.max(0, item.currentQty - deducted);
        if (nextQty <= item.minThreshold) {
          reorderAlerts.push({
            id: createId('alert'),
            category: 'stock_reorder',
            priority: 'high',
            title: `Low Stock Reorder Alert · ${item.sku}`,
            message: `${item.name} dropped to ${nextQty} ${item.unitLabel} after BOM allocation for Unit #${unitNumber} (min threshold: ${item.minThreshold}).`,
            timestamp: nowIso,
            read: false,
            relatedId: item.sku,
          });
        }
        return {
          ...item,
          currentQty: nextQty,
        };
      });

      const launchAlert: ManagerAlert = {
        id: createId('alert'),
        category: 'build_launch',
        priority: 'normal',
        title: `Build Launched · Unit #${unitNumber} (${quote.clientName})`,
        message: `Quote #${quote.quoteNumber} for ${quote.clientName} approved. Crew assigned and ${quote.bom.length} BOM stock lines deducted.`,
        timestamp: nowIso,
        read: false,
        relatedId: newBuildId,
      };

      const newBuild: TrailerBuild = {
        id: newBuildId,
        unitNumber,
        modelName: TRAILER_MODEL_NAME,
        clientName: quote.clientName,
        quoteRef: quote.quoteNumber,
        valueZar: quote.valueZar,
        currentStage: 1,
        completed: false,
        crew,
        options: { ...quote.options },
        bom: quote.bom,
        fabricationTasks: createBuildFabricationTasks(newBuildId, 0),
        stageHistory: [
          {
            stage: 1,
            label: 'Quote Approved',
            timestamp: nowIso,
            note: `Approved from ${quote.quoteNumber}. Materials deducted from workshop stock.`,
          },
        ],
        notes: quote.specSummary,
      };

      setState((prev) => ({
        ...prev,
        nextUnitNumber: prev.nextUnitNumber + 1,
        builds: [newBuild, ...prev.builds],
        quotes: prev.quotes.map((q) =>
          q.id === quoteId
            ? {
                ...q,
                status: 'Approved',
                approvedUnitId: newBuildId,
              }
            : q
        ),
        inventory: updatedInventory,
        alerts: [...reorderAlerts, launchAlert, ...prev.alerts],
      }));

      const newToasts: ToastNotification[] = [
        {
          id: createId('toast'),
          category: 'build_launch',
          priority: 'normal',
          title: launchAlert.title,
          message: launchAlert.message,
        },
        ...reorderAlerts.map((alert) => ({
          id: createId('toast'),
          category: 'stock_reorder' as const,
          priority: 'high' as const,
          title: alert.title,
          message: alert.message,
        })),
      ];
      pushToasts(newToasts);

      return newBuildId;
    },
    [state.quotes, state.nextUnitNumber, state.inventory, pushToasts]
  );

  const createQuote = useCallback(
    (input: {
      clientName: string;
      clientContact: string;
      options: TrailerBuildOptions;
      bom?: BomLineItem[];
      specSummary?: string;
    }) => {
      const quoteNum = `Q-${state.nextQuoteNumber}`;
      const computedValue = calculateTrailerTotalZar(input.options);
      const computedBom = input.bom ?? buildBomFromOptions(input.options);
      const computedSummary = input.specSummary?.trim() || summarizeTrailerOptions(input.options);

      const newQuote: Quotation = {
        id: createId('quote'),
        quoteNumber: quoteNum,
        modelName: TRAILER_MODEL_NAME,
        clientName: input.clientName,
        clientContact: input.clientContact,
        valueZar: computedValue,
        createdAtIso: new Date().toISOString(),
        status: 'Pending',
        specSummary: computedSummary,
        options: input.options,
        bom: computedBom,
      };

      setState((prev) => ({
        ...prev,
        nextQuoteNumber: prev.nextQuoteNumber + 1,
        quotes: [newQuote, ...prev.quotes],
      }));

      pushToasts([
        {
          id: createId('toast'),
          category: 'build_launch',
          priority: 'normal',
          title: `Quotation #${quoteNum} Created`,
          message: `${TRAILER_MODEL_NAME} for ${input.clientName} queued at R ${computedValue.toLocaleString('en-ZA')}.`,
        },
      ]);

      return newQuote.id;
    },
    [state.nextQuoteNumber, pushToasts]
  );

  const restockItem = useCallback(
    (sku: string, amount = 5) => {
      const item = state.inventory.find((i) => i.sku === sku);
      if (!item) return;

      const nextQty = item.currentQty + amount;
      const nowIso = new Date().toISOString();
      const wasLow = item.currentQty <= item.minThreshold;
      const nowHealthy = nextQty > item.minThreshold;

      const restockAlert: ManagerAlert = {
        id: createId('alert'),
        category: 'restock',
        priority: 'normal',
        title: `Restock Confirmed · ${item.sku} (+${amount})`,
        message: `${item.name} replenished to ${nextQty} ${item.unitLabel}${
          wasLow && nowHealthy ? ' — low-stock flag cleared.' : '.'
        }`,
        timestamp: nowIso,
        read: false,
        relatedId: item.sku,
      };

      setState((prev) => ({
        ...prev,
        inventory: prev.inventory.map((i) =>
          i.sku === sku ? { ...i, currentQty: i.currentQty + amount } : i
        ),
        alerts: [restockAlert, ...prev.alerts],
      }));

      pushToasts([
        {
          id: createId('toast'),
          category: 'restock',
          priority: 'normal',
          title: restockAlert.title,
          message: restockAlert.message,
        },
      ]);
    },
    [state.inventory, pushToasts]
  );

  const addStaffMember = useCallback(
    (member: Omit<StaffMember, 'id' | 'avatarUrl'>) => {
      const newMember: StaffMember = {
        ...member,
        id: createId('staff'),
        avatarUrl: '',
      };

      setState((prev) => ({
        ...prev,
        staff: [...prev.staff, newMember],
      }));

      pushToasts([
        {
          id: createId('toast'),
          category: 'stage_advance',
          priority: 'normal',
          title: `Team Member Added`,
          message: `${member.name} (${member.role}) added to workshop roster.`,
        },
      ]);
    },
    [pushToasts]
  );

  const markAlertRead = useCallback((alertId: string) => {
    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) => (a.id === alertId ? { ...a, read: true } : a)),
    }));
  }, []);

  const markAllAlertsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) => ({ ...a, read: true })),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = cloneSeed();
    setState(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage error
    }
    pushToasts([
      {
        id: createId('toast'),
        category: 'stage_advance',
        priority: 'normal',
        title: 'Demo Data Restored',
        message: 'Workshop builds, fabrication trees, quotes, and stock reset to defaults.',
      },
    ]);
  }, [pushToasts]);

  return {
    state,
    toasts,
    dismissToast,
    toggleFabricationTask,
    advanceBuildStage,
    completeFinalQa,
    reassignCrew,
    updateBuildOptions,
    approveQuoteAndLaunchBuild,
    createQuote,
    restockItem,
    addStaffMember,
    markAlertRead,
    markAllAlertsRead,
    resetDemoData,
  };
}
