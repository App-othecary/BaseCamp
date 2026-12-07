import React from 'react';
import {
  AIRCON_OPTIONS,
  AWNING_SIDE_CODES,
  AwningSideCode,
  INVERTER_OPTIONS,
  MATTRESS_OPTIONS,
  TRAILER_COLORS,
  TrailerBuildOptions,
  TrailerColor,
} from '../types/workshop';
import { formatZar } from '../utils/formatters';
import {
  BASE_TRAILER_PRICE_ZAR,
  OPTION_PRICES,
  addWeeksToDateInput,
  calculateOptionsCost,
  calculateTrailerTotalZar,
  formatAwningSidesLabel,
  getAwningSidesPrice,
} from '../utils/trailerPricing';

interface TrailerOptionsEditorProps {
  options: TrailerBuildOptions;
  onChange: (next: TrailerBuildOptions) => void;
}

interface ToggleSwitchRowProps {
  label: string;
  checked: boolean;
  priceZar?: number;
  onToggle: () => void;
}

const ToggleSwitchRow: React.FC<ToggleSwitchRowProps> = ({
  label,
  checked,
  priceZar,
  onToggle,
}) => {
  return (
    <div
      onClick={onToggle}
      className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-md border cursor-pointer transition-colors select-none ${
        checked
          ? 'border-[#1F1D1C]/30 bg-white'
          : 'border-stone-200 bg-stone-50/70 hover:bg-stone-100/70'
      }`}
    >
      <div className="min-w-0">
        <div className="text-xs font-semibold text-[#1F1D1C]">{label}</div>
        {typeof priceZar === 'number' && (
          <div
            className={`font-mono text-[11px] tabular-nums mt-0.5 transition-colors ${
              checked ? 'text-[#1F1D1C] font-semibold' : 'text-stone-400'
            }`}
          >
            + {formatZar(priceZar)}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <span
          className={`text-[11px] font-semibold w-6 text-right ${
            checked ? 'text-[#1F1D1C]' : 'text-stone-400'
          }`}
        >
          {checked ? 'Yes' : 'No'}
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={checked}
          aria-label={label}
          onClick={(e) => {
            e.stopPropagation();
            onToggle();
          }}
          className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97F5D] ${
            checked ? 'bg-[#D97F5D]' : 'bg-stone-300'
          }`}
        >
          <span
            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform duration-150 ${
              checked ? 'translate-x-[18px]' : 'translate-x-[3px]'
            }`}
          />
        </button>
      </div>
    </div>
  );
};

export const TrailerOptionsEditor: React.FC<TrailerOptionsEditorProps> = ({
  options,
  onChange,
}) => {
  const optionsTotal = calculateOptionsCost(options);
  const grandTotal = calculateTrailerTotalZar(options);
  const balanceDue = Math.max(0, grandTotal - (options.depositZar || 0));

  const awningSidesPrice = getAwningSidesPrice(options.awningSides);
  const isFullSet = options.awningSides.length === AWNING_SIDE_CODES.length;

  const toggleBool = (
    key:
      | 'financed'
      | 'awning'
      | 'fridge'
      | 'kitchenette'
      | 'waterTank'
      | 'geyser'
      | 'mudflaps'
      | 'cargoRails'
      | 'groundSheet'
      | 'portaPottiSlide'
      | 'trailerCover'
  ) => {
    onChange({
      ...options,
      [key]: !options[key],
    });
  };

  const toggleAwningSide = (code: AwningSideCode) => {
    const exists = options.awningSides.includes(code);
    const nextSides = exists
      ? options.awningSides.filter((c) => c !== code)
      : [...options.awningSides, code].sort(
          (a, b) => AWNING_SIDE_CODES.indexOf(a) - AWNING_SIDE_CODES.indexOf(b)
        );
    onChange({
      ...options,
      awningSides: nextSides,
    });
  };

  const handleOrderDateChange = (nextDate: string) => {
    onChange({
      ...options,
      dateOfOrder: nextDate,
      deliveryDate: addWeeksToDateInput(nextDate, 6),
    });
  };

  const booleanRows: Array<{
    key:
      | 'awning'
      | 'fridge'
      | 'kitchenette'
      | 'waterTank'
      | 'geyser'
      | 'mudflaps'
      | 'cargoRails'
      | 'groundSheet'
      | 'portaPottiSlide'
      | 'trailerCover';
    label: string;
    price: number;
  }> = [
    { key: 'awning', label: 'Awning', price: OPTION_PRICES.awning },
    { key: 'fridge', label: 'Fridge', price: OPTION_PRICES.fridge },
    { key: 'kitchenette', label: 'Kitchenette', price: OPTION_PRICES.kitchenette },
    { key: 'waterTank', label: 'Water Tank', price: OPTION_PRICES.waterTank },
    { key: 'geyser', label: 'Geyser', price: OPTION_PRICES.geyser },
    { key: 'mudflaps', label: 'Mudflaps', price: OPTION_PRICES.mudflaps },
    { key: 'cargoRails', label: 'Cargo Rails', price: OPTION_PRICES.cargoRails },
    { key: 'groundSheet', label: 'Ground Sheet', price: OPTION_PRICES.groundSheet },
    { key: 'portaPottiSlide', label: 'Port Potty Slide', price: OPTION_PRICES.portaPottiSlide },
    { key: 'trailerCover', label: 'Trailer Cover', price: OPTION_PRICES.trailerCover },
  ];

  const airconPrice = OPTION_PRICES.aircon[options.aircon] ?? 0;
  const inverterPrice = OPTION_PRICES.inverter[options.inverter] ?? 0;
  const mattressPrice = OPTION_PRICES.mattress[options.mattress] ?? 0;

  return (
    <div className="space-y-5">
      {/* Order Timing, Finance, Deposit & Color */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        <div>
          <label className="block text-[11px] font-semibold text-stone-600 mb-1">
            Date of Order
          </label>
          <input
            type="date"
            value={options.dateOfOrder}
            onChange={(e) => handleOrderDateChange(e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-stone-300 bg-white text-xs font-mono text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#D97F5D]"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-[11px] font-semibold text-stone-600">
              Delivery Date (6 wks default)
            </label>
            <button
              type="button"
              onClick={() =>
                onChange({
                  ...options,
                  deliveryDate: addWeeksToDateInput(options.dateOfOrder, 6),
                })
              }
              className="text-[10px] font-semibold text-[#C66A48] hover:underline"
            >
              Reset +6 wks
            </button>
          </div>
          <input
            type="date"
            value={options.deliveryDate}
            onChange={(e) => onChange({ ...options, deliveryDate: e.target.value })}
            className="w-full px-3 py-2 rounded-md border border-stone-300 bg-white text-xs font-mono text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#D97F5D]"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-stone-600 mb-1">
            Color
          </label>
          <select
            value={options.color}
            onChange={(e) => onChange({ ...options, color: e.target.value as TrailerColor })}
            className="w-full px-3 py-2 rounded-md border border-stone-300 bg-white text-xs font-medium text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#D97F5D]"
          >
            {TRAILER_COLORS.map((color) => (
              <option key={color} value={color}>
                {color}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-stone-600 mb-1">
            Deposit (ZAR · 0 or Rand value)
          </label>
          <input
            type="number"
            min={0}
            step={500}
            value={options.depositZar}
            onChange={(e) =>
              onChange({
                ...options,
                depositZar: Math.max(0, Number(e.target.value) || 0),
              })
            }
            className="w-full px-3 py-2 rounded-md border border-stone-300 bg-white text-xs font-mono tabular-nums text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#D97F5D]"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-2 flex items-end">
          <div className="w-full">
            <ToggleSwitchRow
              label="Financed"
              checked={options.financed}
              onToggle={() => toggleBool('financed')}
            />
          </div>
        </div>
      </div>

      {/* Multi-Choice Priced Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {/* Aircon */}
        <div className="p-3 rounded-md border border-stone-200 bg-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#1F1D1C]">Aircon</span>
            <span
              className={`font-mono text-[11px] tabular-nums ${
                airconPrice > 0 ? 'text-[#1F1D1C] font-semibold' : 'text-stone-400'
              }`}
            >
              {airconPrice > 0 ? `+ ${formatZar(airconPrice)}` : formatZar(0)}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1 p-1 bg-stone-100 rounded-md">
            {AIRCON_OPTIONS.map((opt) => {
              const active = options.aircon === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onChange({ ...options, aircon: opt })}
                  className={`py-1.5 rounded text-[11px] font-semibold transition-colors ${
                    active
                      ? 'bg-[#1F1D1C] text-white'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        {/* Inverter */}
        <div className="p-3 rounded-md border border-stone-200 bg-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#1F1D1C]">Inverter</span>
            <span
              className={`font-mono text-[11px] tabular-nums ${
                inverterPrice > 0 ? 'text-[#1F1D1C] font-semibold' : 'text-stone-400'
              }`}
            >
              {inverterPrice > 0 ? `+ ${formatZar(inverterPrice)}` : formatZar(0)}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1 p-1 bg-stone-100 rounded-md">
            {INVERTER_OPTIONS.map((opt) => {
              const active = options.inverter === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onChange({ ...options, inverter: opt })}
                  className={`py-1.5 rounded text-[11px] font-semibold transition-colors ${
                    active
                      ? 'bg-[#1F1D1C] text-white'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mattress 100 or 150 */}
        <div className="p-3 rounded-md border border-stone-200 bg-white">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#1F1D1C]">Mattress</span>
            <span
              className={`font-mono text-[11px] tabular-nums ${
                mattressPrice > 0 ? 'text-[#1F1D1C] font-semibold' : 'text-stone-400'
              }`}
            >
              {mattressPrice > 0 ? `+ ${formatZar(mattressPrice)}` : 'Included'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-1 p-1 bg-stone-100 rounded-md">
            {MATTRESS_OPTIONS.map((opt) => {
              const active = options.mattress === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onChange({ ...options, mattress: opt })}
                  className={`py-1.5 rounded text-[11px] font-semibold transition-colors font-mono ${
                    active
                      ? 'bg-[#1F1D1C] text-white'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {opt}mm
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Yes/No Option Sliders */}
      <div>
        <div className="text-xs font-bold text-[#1F1D1C] mb-2">
          Optional Trailer Equipment (Toggle Sliders)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {booleanRows.map((row) => (
            <ToggleSwitchRow
              key={row.key}
              label={row.label}
              checked={options[row.key]}
              priceZar={row.price}
              onToggle={() => toggleBool(row.key)}
            />
          ))}
        </div>
      </div>

      {/* Awning Sides Multi-Selector (1, 2, 3, 6A, 6B, 7, 8 or Full Set) */}
      <div className="p-3.5 rounded-md border border-stone-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div>
            <span className="text-xs font-semibold text-[#1F1D1C]">Awning Sides</span>
            <span className="ml-2 text-[11px] text-stone-500">
              Selected: {formatAwningSidesLabel(options.awningSides)}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`font-mono text-xs tabular-nums ${
                awningSidesPrice > 0 ? 'text-[#1F1D1C] font-semibold' : 'text-stone-400'
              }`}
            >
              {awningSidesPrice > 0
                ? `+ ${formatZar(awningSidesPrice)}`
                : `+ ${formatZar(OPTION_PRICES.awningSideFullSet)} (Full Set)`}
            </span>

            <button
              type="button"
              onClick={() =>
                onChange({
                  ...options,
                  awningSides: isFullSet ? [] : [...AWNING_SIDE_CODES],
                })
              }
              className={`px-2.5 py-1 rounded text-[11px] font-semibold border transition-colors ${
                isFullSet
                  ? 'bg-[#D97F5D] text-white border-[#D97F5D]'
                  : 'bg-stone-50 text-stone-700 border-stone-300 hover:bg-stone-100'
              }`}
            >
              {isFullSet ? 'Full Set Selected' : 'Select Full Set'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {AWNING_SIDE_CODES.map((code) => {
            const active = options.awningSides.includes(code);
            return (
              <button
                key={code}
                type="button"
                onClick={() => toggleAwningSide(code)}
                className={`min-w-[44px] px-3 py-1.5 rounded-md font-mono text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-[#1F1D1C] text-white border-[#1F1D1C]'
                    : 'bg-stone-50 text-stone-600 border-stone-200 hover:border-stone-300'
                }`}
              >
                {code}
              </button>
            );
          })}
          {options.awningSides.length > 0 && (
            <button
              type="button"
              onClick={() => onChange({ ...options, awningSides: [] })}
              className="px-2.5 py-1.5 text-[11px] font-medium text-stone-500 hover:text-stone-800 underline underline-offset-2"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Live Cost Breakdown Bar */}
      <div className="rounded-lg bg-[#1F1D1C] text-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
          <div>
            <span className="text-stone-400">Base Caravan:</span>{' '}
            <span className="font-mono font-semibold tabular-nums">
              {formatZar(BASE_TRAILER_PRICE_ZAR)}
            </span>
          </div>
          <div>
            <span className="text-stone-400">Selected Options:</span>{' '}
            <span className="font-mono font-semibold text-[#D97F5D] tabular-nums">
              + {formatZar(optionsTotal)}
            </span>
          </div>
          {options.depositZar > 0 && (
            <div>
              <span className="text-stone-400">Deposit:</span>{' '}
              <span className="font-mono font-semibold text-emerald-400 tabular-nums">
                - {formatZar(options.depositZar)}
              </span>
            </div>
          )}
        </div>

        <div className="text-left sm:text-right shrink-0">
          <div className="text-[10px] uppercase tracking-wider text-stone-400">
            Total Build Cost {options.depositZar > 0 ? `(Bal: ${formatZar(balanceDue)})` : ''}
          </div>
          <div className="font-mono text-lg font-bold text-white tabular-nums">
            {formatZar(grandTotal)}
          </div>
        </div>
      </div>
    </div>
  );
};
