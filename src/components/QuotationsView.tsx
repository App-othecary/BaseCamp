import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FilePlus2,
  Package,
  UserCheck,
  X,
} from 'lucide-react';
import {
  CrewAssignments,
  InventoryItem,
  Quotation,
  StaffMember,
  TRADE_LABELS,
  TRAILER_MODEL_NAME,
  TradeKey,
  TrailerBuildOptions,
} from '../types/workshop';
import { formatShortDate, formatZar } from '../utils/formatters';
import {
  buildBomFromOptions,
  createEmptyBuildOptions,
  formatAwningSidesLabel,
} from '../utils/trailerPricing';
import { StaffAvatar } from './StaffAvatar';
import { TrailerOptionsEditor } from './TrailerOptionsEditor';

interface QuotationsViewProps {
  quotes: Quotation[];
  inventory: InventoryItem[];
  staff: StaffMember[];
  onApproveAndLaunch: (quoteId: string, crew: CrewAssignments) => void;
  onCreateQuote: (input: {
    clientName: string;
    clientContact: string;
    options: TrailerBuildOptions;
  }) => void;
  onViewCommandCenter: () => void;
}

const TRADE_KEYS: TradeKey[] = ['welding', 'body', 'electrical', 'interior'];

export const QuotationsView: React.FC<QuotationsViewProps> = ({
  quotes,
  inventory,
  staff,
  onApproveAndLaunch,
  onCreateQuote,
  onViewCommandCenter,
}) => {
  const [statusFilter, setStatusFilter] = useState<'Pending' | 'Approved' | 'All'>('Pending');
  const [approvingQuoteId, setApprovingQuoteId] = useState<string | null>(null);
  const [draftCrew, setDraftCrew] = useState<Record<TradeKey, string>>({
    welding: '',
    body: '',
    electrical: '',
    interior: '',
  });
  const [showNewQuoteModal, setShowNewQuoteModal] = useState(false);

  // New Quote Form State — all Yes/No options default to No
  const [newClient, setNewClient] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newOptions, setNewOptions] = useState<TrailerBuildOptions>(() => createEmptyBuildOptions());

  const inventoryMap = useMemo(() => {
    const map = new Map<string, InventoryItem>();
    inventory.forEach((item) => map.set(item.sku, item));
    return map;
  }, [inventory]);

  const tradesStaff = useMemo(
    () => staff.filter((s) => s.department !== 'Management & QA'),
    [staff]
  );

  const filteredQuotes = useMemo(() => {
    if (statusFilter === 'All') return quotes;
    return quotes.filter((q) => q.status === statusFilter);
  }, [quotes, statusFilter]);

  const pendingCount = quotes.filter((q) => q.status === 'Pending').length;
  const approvedCount = quotes.filter((q) => q.status === 'Approved').length;

  const approvingQuote = quotes.find((q) => q.id === approvingQuoteId) ?? null;
  const allTradesAssigned = TRADE_KEYS.every((k) => Boolean(draftCrew[k]));

  const openNewQuoteModal = () => {
    setNewClient('');
    setNewContact('');
    setNewOptions(createEmptyBuildOptions());
    setShowNewQuoteModal(true);
  };

  const openApprovalModal = (quoteId: string) => {
    setApprovingQuoteId(quoteId);
    setDraftCrew({
      welding: '',
      body: '',
      electrical: '',
      interior: '',
    });
  };

  const assignRecommendedLeads = () => {
    const findLead = (trade: TradeKey) =>
      tradesStaff.find((s) => s.primaryTrade === trade)?.id ?? tradesStaff[0]?.id ?? '';
    setDraftCrew({
      welding: findLead('welding'),
      body: findLead('body'),
      electrical: findLead('electrical'),
      interior: findLead('interior'),
    });
  };

  const handleConfirmApproval = (e: React.FormEvent) => {
    e.preventDefault();
    if (!approvingQuote || !allTradesAssigned) return;
    onApproveAndLaunch(approvingQuote.id, {
      welding: draftCrew.welding,
      body: draftCrew.body,
      electrical: draftCrew.electrical,
      interior: draftCrew.interior,
    });
    setApprovingQuoteId(null);
    onViewCommandCenter();
  };

  const handleCreateQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClient.trim()) return;

    onCreateQuote({
      clientName: newClient.trim(),
      clientContact: newContact.trim() || 'sales@serenitycampers.co.za',
      options: newOptions,
    });

    setShowNewQuoteModal(false);
    setStatusFilter('Pending');
  };

  const newQuoteBomPreview = useMemo(() => buildBomFromOptions(newOptions), [newOptions]);

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Quotation status filter"
          className="inline-flex items-center gap-1 p-1 bg-stone-200/75 rounded-lg self-start"
        >
          {(['Pending', 'Approved', 'All'] as const).map((tab) => {
            const count =
              tab === 'Pending' ? pendingCount : tab === 'Approved' ? approvedCount : quotes.length;
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap flex items-center gap-2 ${
                  active
                    ? 'bg-white text-[#1F1D1C] shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <span>{tab}</span>
                <span className="font-mono text-[11px] tabular-nums text-stone-500">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={openNewQuoteModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-[#1F1D1C] hover:bg-[#312D2B] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <FilePlus2 className="h-4 w-4" />
          <span>New Quotation</span>
        </button>
      </div>

      {/* Quotes List */}
      {filteredQuotes.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-lg p-10 text-center">
          <p className="text-sm font-semibold text-[#1F1D1C]">
            No {statusFilter.toLowerCase()} quotations
          </p>
          <p className="text-xs text-stone-500 mt-1">
            Create a new customer quotation to queue it for workshop intake and stock allocation.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {filteredQuotes.map((quote) => {
            const isPending = quote.status === 'Pending';
            const bomCost = quote.bom.reduce((sum, line) => {
              const part = inventoryMap.get(line.sku);
              return sum + (part ? part.unitCostZar * line.qty : 0);
            }, 0);
            const lowItemsAfterLaunch = quote.bom.filter((line) => {
              const part = inventoryMap.get(line.sku);
              if (!part) return false;
              return Math.max(0, part.currentQty - line.qty) <= part.minThreshold;
            });

            return (
              <article
                key={quote.id}
                className="bg-white border border-stone-200 rounded-lg flex flex-col justify-between"
              >
                <div>
                  <div className="p-5 pb-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs font-mono text-stone-500 tabular-nums">
                          <span className="font-semibold text-stone-800">
                            Quote #{quote.quoteNumber}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {quote.options.depositZar > 0
                              ? `Dep ${formatZar(quote.options.depositZar)}`
                              : 'Dep R 0'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{quote.options.financed ? 'Financed' : 'Cash / Direct'}</span>
                        </div>
                        <h2 className="font-display text-xl font-bold text-[#1F1D1C] mt-1">
                          {quote.modelName} — {quote.clientName}
                        </h2>
                        <div className="text-xs text-stone-600 mt-0.5">
                          <span>Ordered {formatShortDate(quote.options.dateOfOrder)}</span>
                          <span className="mx-1.5 text-stone-300">·</span>
                          <span>Delivery {formatShortDate(quote.options.deliveryDate)}</span>
                          <span className="mx-1.5 text-stone-300">·</span>
                          <span className="text-stone-500">{quote.clientContact}</span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="font-mono text-base font-bold text-[#1F1D1C] tabular-nums">
                          {formatZar(quote.valueZar)}
                        </div>
                        <div className="mt-1">
                          {isPending ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-[#D97F5D]/10 text-[#B85D3B] border border-[#D97F5D]/30">
                              Pending Approval
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-[#059669] border border-emerald-200">
                              <CheckCircle2 className="h-3 w-3" />
                              <span>Build Launched</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-stone-100 text-[11px] text-stone-600 flex flex-wrap gap-x-2 gap-y-1">
                      <span className="font-semibold text-stone-800">{quote.options.color}</span>
                      <span className="text-stone-300">·</span>
                      <span>Awning: {quote.options.awning ? 'Yes' : 'No'}</span>
                      <span className="text-stone-300">·</span>
                      <span>Fridge: {quote.options.fridge ? 'Yes' : 'No'}</span>
                      <span className="text-stone-300">·</span>
                      <span>Aircon: {quote.options.aircon}</span>
                      <span className="text-stone-300">·</span>
                      <span>Inverter: {quote.options.inverter}</span>
                      <span className="text-stone-300">·</span>
                      <span>Mattress: {quote.options.mattress}mm</span>
                      <span className="text-stone-300">·</span>
                      <span>Sides: {formatAwningSidesLabel(quote.options.awningSides)}</span>
                    </div>
                  </div>

                  {/* Predefined Bill of Materials Table */}
                  <div className="px-5 py-3.5 border-t border-stone-100 bg-stone-50/70">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-stone-700 inline-flex items-center gap-1.5">
                        <Package className="h-3.5 w-3.5 text-stone-500" />
                        <span>Bill of Materials ({quote.bom.length} parts)</span>
                      </span>
                      <span className="text-[11px] font-mono text-stone-500 tabular-nums">
                        Est. Parts: {formatZar(bomCost)}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                      {quote.bom.map((line) => {
                        const part = inventoryMap.get(line.sku);
                        const postQty = part ? Math.max(0, part.currentQty - line.qty) : 0;
                        const willTriggerLow =
                          isPending && part && postQty <= part.minThreshold;
                        return (
                          <div
                            key={line.sku}
                            className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-white border border-stone-200/80"
                          >
                            <span className="truncate text-stone-700" title={part?.name ?? line.sku}>
                              {part?.name ?? line.sku}
                            </span>
                            <span className="font-mono text-[11px] tabular-nums shrink-0 flex items-center gap-1.5">
                              <span className="font-semibold text-stone-900">×{line.qty}</span>
                              {willTriggerLow && (
                                <span
                                  title={`Post-launch stock will be ${postQty} (min ${part?.minThreshold})`}
                                  className="text-[#DC2626] font-semibold"
                                >
                                  (→{postQty})
                                </span>
                              )}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="px-5 py-3.5 border-t border-stone-100 flex items-center justify-between gap-3">
                  {isPending ? (
                    <>
                      <div className="text-xs text-stone-500">
                        {lowItemsAfterLaunch.length > 0 ? (
                          <span className="inline-flex items-center gap-1.5 text-[#B85D3B] font-medium">
                            <AlertTriangle className="h-3.5 w-3.5 text-[#D97F5D] shrink-0" />
                            <span>
                              {lowItemsAfterLaunch.length} part
                              {lowItemsAfterLaunch.length === 1 ? '' : 's'} will hit reorder threshold
                            </span>
                          </span>
                        ) : (
                          <span>All BOM parts above threshold</span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => openApprovalModal(quote.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#D97F5D] hover:bg-[#C66A48] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                        <span>Approve & Assign Crew</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="text-xs text-stone-500">
                        Stock deducted and crew assigned
                      </span>
                      <button
                        type="button"
                        onClick={onViewCommandCenter}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md border border-stone-200 hover:bg-stone-50 text-xs font-semibold text-stone-700 transition-colors"
                      >
                        <span>View in Command Center</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Approve Quote & Assign Crew Modal */}
      {approvingQuote && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[1px]"
          onClick={() => setApprovingQuoteId(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="approve-quote-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white rounded-lg border border-stone-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="px-6 py-4 bg-[#1F1D1C] text-white flex items-center justify-between">
              <div>
                <div className="text-xs font-mono text-[#D97F5D]">
                  Quote #{approvingQuote.quoteNumber} · {formatZar(approvingQuote.valueZar)}
                </div>
                <h2 id="approve-quote-title" className="font-display text-xl font-bold mt-0.5">
                  Approve & Launch: {approvingQuote.clientName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setApprovingQuoteId(null)}
                aria-label="Close approval modal"
                className="p-1.5 rounded-md text-stone-300 hover:text-white hover:bg-[#2F2B29]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmApproval} className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Required Trade Assignments */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#1F1D1C]">
                      Assign Workshop Crew (Required for All 4 Trades)
                    </h3>
                    <p className="text-xs text-stone-500">
                      Every trade role must be assigned before launching the build to Stage 1.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={assignRecommendedLeads}
                    className="px-3 py-1.5 rounded-md border border-stone-300 bg-stone-50 hover:bg-stone-100 text-xs font-semibold text-stone-700 transition-colors"
                  >
                    Assign Recommended Leads
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {TRADE_KEYS.map((tradeKey) => {
                    const selectedMember = tradesStaff.find((s) => s.id === draftCrew[tradeKey]);
                    return (
                      <div
                        key={tradeKey}
                        className={`p-3 rounded-md border ${
                          draftCrew[tradeKey]
                            ? 'border-stone-200 bg-white'
                            : 'border-[#D97F5D]/50 bg-[#D97F5D]/5'
                        }`}
                      >
                        <label
                          htmlFor={`crew-select-${tradeKey}`}
                          className="block text-xs font-semibold text-stone-800 mb-2"
                        >
                          {TRADE_LABELS[tradeKey]}
                        </label>
                        <div className="flex items-center gap-2.5">
                          {selectedMember && (
                            <StaffAvatar
                              name={selectedMember.name}
                              avatarUrl={selectedMember.avatarUrl}
                              size="sm"
                            />
                          )}
                          <select
                            id={`crew-select-${tradeKey}`}
                            required
                            value={draftCrew[tradeKey]}
                            onChange={(e) =>
                              setDraftCrew((prev) => ({ ...prev, [tradeKey]: e.target.value }))
                            }
                            className="w-full px-2.5 py-2 rounded-md border border-stone-300 bg-white text-xs font-medium text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#D97F5D]"
                          >
                            <option value="">Select technician...</option>
                            {tradesStaff.map((member) => (
                              <option key={member.id} value={member.id}>
                                {member.name} — {member.role}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Automated BOM Stock Deduction Preview */}
              <div>
                <h3 className="text-sm font-bold text-[#1F1D1C] mb-2">
                  Automated BOM Stock Deduction Preview
                </h3>
                <div className="border border-stone-200 rounded-lg overflow-hidden">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-semibold text-stone-500">
                        <th className="py-2 px-3">Part</th>
                        <th className="py-2 px-3 text-right">Current</th>
                        <th className="py-2 px-3 text-right">Deduct</th>
                        <th className="py-2 px-3 text-right">Post-Launch</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {approvingQuote.bom.map((line) => {
                        const item = inventoryMap.get(line.sku);
                        const current = item?.currentQty ?? 0;
                        const post = Math.max(0, current - line.qty);
                        const hitsThreshold = item ? post <= item.minThreshold : false;
                        return (
                          <tr key={line.sku}>
                            <td className="py-2 px-3 font-medium text-stone-800">
                              {item?.name ?? line.sku}
                            </td>
                            <td className="py-2 px-3 text-right font-mono tabular-nums text-stone-600">
                              {current}
                            </td>
                            <td className="py-2 px-3 text-right font-mono tabular-nums text-stone-900 font-semibold">
                              -{line.qty}
                            </td>
                            <td
                              className={`py-2 px-3 text-right font-mono tabular-nums font-semibold ${
                                hitsThreshold ? 'text-[#DC2626]' : 'text-[#059669]'
                              }`}
                            >
                              {post} {hitsThreshold ? '(Low Stock Alert)' : ''}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setApprovingQuoteId(null)}
                  className="px-4 py-2 rounded-md border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!allTradesAssigned}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#D97F5D] hover:bg-[#C66A48] disabled:bg-stone-300 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors"
                >
                  <ClipboardCheck className="h-4 w-4" />
                  <span>Approve & Launch Build</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Quotation Modal with All Yes/No Sliders Initially Set to No */}
      {showNewQuoteModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-[1px]"
          onClick={() => setShowNewQuoteModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-quote-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl bg-white rounded-lg border border-stone-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
          >
            <div className="px-6 py-4 bg-[#1F1D1C] text-white flex items-center justify-between">
              <div>
                <div className="text-[11px] font-mono text-[#D97F5D] uppercase tracking-wider">
                  {TRAILER_MODEL_NAME}
                </div>
                <h2 id="new-quote-title" className="font-display text-xl font-bold">
                  New Trailer Quotation
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowNewQuoteModal(false)}
                aria-label="Close new quotation modal"
                className="p-1.5 rounded-md text-stone-300 hover:text-white hover:bg-[#2F2B29]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateQuoteSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Client Name
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. T. van Zyl"
                    value={newClient}
                    onChange={(e) => setNewClient(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-stone-300 text-xs focus:outline-none focus:ring-2 focus:ring-[#D97F5D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Client Email / Contact
                  </label>
                  <input
                    type="text"
                    placeholder="client@example.co.za"
                    value={newContact}
                    onChange={(e) => setNewContact(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border border-stone-300 text-xs focus:outline-none focus:ring-2 focus:ring-[#D97F5D]"
                  />
                </div>
              </div>

              <TrailerOptionsEditor options={newOptions} onChange={setNewOptions} />

              <div className="text-[11px] text-stone-500">
                Auto-mapped BOM: {newQuoteBomPreview.length} workshop stock lines will be reserved
                on approval.
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setShowNewQuoteModal(false)}
                  className="px-4 py-2 rounded-md border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-[#D97F5D] hover:bg-[#C66A48] text-white text-xs font-semibold"
                >
                  Save Pending Quotation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
