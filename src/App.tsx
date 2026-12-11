import { useMemo, useState } from 'react';
import { BuildDetailModal } from './components/BuildDetailModal';
import { CommandCenterView } from './components/CommandCenterView';
import { NotificationDrawer } from './components/NotificationDrawer';
import { QuotationsView } from './components/QuotationsView';
import { Sidebar } from './components/Sidebar';
import { StockInventoryView } from './components/StockInventoryView';
import { ToastContainer } from './components/ToastContainer';
import { TopHeader } from './components/TopHeader';
import { WorkshopTeamView } from './components/WorkshopTeamView';
import { useWorkshopStore } from './hooks/useWorkshopStore';
import { ManagerAlert, StockStatus, ViewId } from './types/workshop';
import { getStockStatus } from './utils/formatters';

export default function App() {
  const {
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
  } = useWorkshopStore();

  const [activeView, setActiveView] = useState<ViewId>('command-center');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [selectedBuildId, setSelectedBuildId] = useState<string | null>(null);
  const [stockInitialFilter, setStockInitialFilter] = useState<'All' | StockStatus>('All');

  const activeBuildsCount = useMemo(
    () => state.builds.filter((b) => !b.completed).length,
    [state.builds]
  );

  const pendingQuotesCount = useMemo(
    () => state.quotes.filter((q) => q.status === 'Pending').length,
    [state.quotes]
  );

  const lowStockCount = useMemo(
    () =>
      state.inventory.filter((item) => {
        const status = getStockStatus(item);
        return status === 'Low Stock' || status === 'Critical';
      }).length,
    [state.inventory]
  );

  const unreadAlertCount = useMemo(
    () => state.alerts.filter((a) => !a.read).length,
    [state.alerts]
  );

  const selectedBuild = useMemo(
    () => state.builds.find((b) => b.id === selectedBuildId) ?? null,
    [state.builds, selectedBuildId]
  );

  const handleSelectView = (view: ViewId) => {
    if (view === 'stock') {
      setStockInitialFilter('All');
    }
    setActiveView(view);
  };

  const handleViewLowStock = () => {
    setStockInitialFilter('Low Stock');
    setActiveView('stock');
  };

  const handleNavigateFromAlert = (alert: ManagerAlert) => {
    setNotificationsOpen(false);
    if (alert.category === 'stock_reorder' || alert.category === 'restock') {
      setStockInitialFilter(alert.category === 'stock_reorder' ? 'Low Stock' : 'All');
      setActiveView('stock');
      return;
    }

    setActiveView('command-center');
    if (alert.relatedId) {
      const exists = state.builds.some((b) => b.id === alert.relatedId);
      if (exists) {
        setSelectedBuildId(alert.relatedId);
      }
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F7F5F2] text-[#1F1D1C]">
      <Sidebar
        activeView={activeView}
        onSelectView={handleSelectView}
        pendingQuotesCount={pendingQuotesCount}
        lowStockCount={lowStockCount}
        activeBuildsCount={activeBuildsCount}
        staffCount={state.staff.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onResetDemo={resetDemoData}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopHeader
          activeView={activeView}
          activeBuildCount={activeBuildsCount}
          lowStockCount={lowStockCount}
          unreadAlertCount={unreadAlertCount}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onQuickApproveBuild={() => setActiveView('quotations')}
          onViewLowStock={handleViewLowStock}
          onToggleNotifications={() => setNotificationsOpen(true)}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1600px] w-full mx-auto">
          {activeView === 'command-center' && (
            <CommandCenterView
              builds={state.builds}
              staff={state.staff}
              onAdvanceStage={advanceBuildStage}
              onCompleteFinalQa={completeFinalQa}
              onInspectBuild={(id) => setSelectedBuildId(id)}
              onToggleFabricationTask={toggleFabricationTask}
              onOpenQuotations={() => setActiveView('quotations')}
            />
          )}

          {activeView === 'quotations' && (
            <QuotationsView
              quotes={state.quotes}
              inventory={state.inventory}
              staff={state.staff}
              onApproveAndLaunch={approveQuoteAndLaunchBuild}
              onCreateQuote={(input) => {
                createQuote(input);
              }}
              onViewCommandCenter={() => setActiveView('command-center')}
            />
          )}

          {activeView === 'stock' && (
            <StockInventoryView
              key={stockInitialFilter}
              inventory={state.inventory}
              initialStatusFilter={stockInitialFilter}
              onRestockItem={restockItem}
            />
          )}

          {activeView === 'team' && (
            <WorkshopTeamView
              staff={state.staff}
              builds={state.builds}
              onInspectBuild={(id) => {
                setActiveView('command-center');
                setSelectedBuildId(id);
              }}
              onAddStaffMember={addStaffMember}
            />
          )}
        </main>
      </div>

      <BuildDetailModal
        build={selectedBuild}
        staff={state.staff}
        inventory={state.inventory}
        onClose={() => setSelectedBuildId(null)}
        onReassignCrew={reassignCrew}
        onUpdateOptions={updateBuildOptions}
        onAdvanceStage={advanceBuildStage}
        onCompleteFinalQa={completeFinalQa}
      />

      <NotificationDrawer
        open={notificationsOpen}
        alerts={state.alerts}
        onClose={() => setNotificationsOpen(false)}
        onMarkRead={markAlertRead}
        onMarkAllRead={markAllAlertsRead}
        onNavigateFromAlert={handleNavigateFromAlert}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
