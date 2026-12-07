import {
  AWNING_SIDE_CODES,
  AirconOption,
  AwningSideCode,
  BomLineItem,
  InverterOption,
  MattressOption,
  TrailerBuildOptions,
} from '../types/workshop';

export const BASE_TRAILER_PRICE_ZAR = 195000;

export const OPTION_PRICES = {
  awning: 14500,
  fridge: 19500,
  kitchenette: 12800,
  waterTank: 4800,
  geyser: 5500,
  mudflaps: 1450,
  cargoRails: 3200,
  groundSheet: 1850,
  portaPottiSlide: 2400,
  trailerCover: 4900,
  aircon: {
    None: 0,
    '7000': 9800,
    '9000': 12400,
  } as Record<AirconOption, number>,
  inverter: {
    No: 0,
    Delta: 16500,
    Other: 12000,
  } as Record<InverterOption, number>,
  mattress: {
    '100': 0,
    '150': 2800,
  } as Record<MattressOption, number>,
  awningSideUnit: 2100,
  awningSideFullSet: 13500,
};

export function addWeeksToDateInput(dateStr: string, weeks = 6): string {
  const base = dateStr ? new Date(`${dateStr}T00:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) {
    return new Date(Date.now() + weeks * 7 * 86400000).toISOString().slice(0, 10);
  }
  base.setDate(base.getDate() + weeks * 7);
  return base.toISOString().slice(0, 10);
}

export function getTodayDateInput(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getDaysUntilDate(dateStr: string): number {
  const target = new Date(`${dateStr}T00:00:00`).getTime();
  const today = new Date(`${getTodayDateInput()}T00:00:00`).getTime();
  return Math.round((target - today) / 86400000);
}

export function getAwningSidesPrice(sides: AwningSideCode[]): number {
  if (sides.length === 0) return 0;
  if (sides.length >= AWNING_SIDE_CODES.length) return OPTION_PRICES.awningSideFullSet;
  return sides.length * OPTION_PRICES.awningSideUnit;
}

export function formatAwningSidesLabel(sides: AwningSideCode[]): string {
  if (sides.length === 0) return 'None';
  if (sides.length >= AWNING_SIDE_CODES.length) return 'Full Set';
  return sides.join(', ');
}

export function calculateOptionsCost(options: TrailerBuildOptions): number {
  let total = 0;
  if (options.awning) total += OPTION_PRICES.awning;
  if (options.fridge) total += OPTION_PRICES.fridge;
  if (options.kitchenette) total += OPTION_PRICES.kitchenette;
  if (options.waterTank) total += OPTION_PRICES.waterTank;
  if (options.geyser) total += OPTION_PRICES.geyser;
  if (options.mudflaps) total += OPTION_PRICES.mudflaps;
  if (options.cargoRails) total += OPTION_PRICES.cargoRails;
  if (options.groundSheet) total += OPTION_PRICES.groundSheet;
  if (options.portaPottiSlide) total += OPTION_PRICES.portaPottiSlide;
  if (options.trailerCover) total += OPTION_PRICES.trailerCover;
  total += OPTION_PRICES.aircon[options.aircon] ?? 0;
  total += OPTION_PRICES.inverter[options.inverter] ?? 0;
  total += OPTION_PRICES.mattress[options.mattress] ?? 0;
  total += getAwningSidesPrice(options.awningSides);
  return total;
}

export function calculateTrailerTotalZar(options: TrailerBuildOptions): number {
  return BASE_TRAILER_PRICE_ZAR + calculateOptionsCost(options);
}

export function createEmptyBuildOptions(orderDate?: string): TrailerBuildOptions {
  const dateOfOrder = orderDate ?? getTodayDateInput();
  return {
    dateOfOrder,
    depositZar: 0,
    financed: false,
    deliveryDate: addWeeksToDateInput(dateOfOrder, 6),
    color: 'White',
    awning: false,
    fridge: false,
    kitchenette: false,
    aircon: 'None',
    waterTank: false,
    geyser: false,
    inverter: 'No',
    mudflaps: false,
    cargoRails: false,
    mattress: '100',
    groundSheet: false,
    portaPottiSlide: false,
    trailerCover: false,
    awningSides: [],
  };
}

export function buildBomFromOptions(options: TrailerBuildOptions): BomLineItem[] {
  const bom: BomLineItem[] = [
    { sku: 'SCT-SUS-3500', qty: 1 },
    { sku: 'SCT-CPL-ARTC', qty: 1 },
    { sku: 'SCT-ALU-25MM', qty: 4 },
    { sku: 'SCT-PLY-18MB', qty: 3 },
  ];
  if (options.awning) bom.push({ sku: 'SCT-AWN-270W', qty: 1 });
  if (options.fridge) bom.push({ sku: 'SCT-FRG-75DZ', qty: 1 });
  if (options.waterTank) bom.push({ sku: 'SCT-WTR-85LP', qty: 1 });
  if (options.geyser) bom.push({ sku: 'SCT-GEY-005L', qty: 1 });
  if (options.aircon !== 'None') bom.push({ sku: 'SCT-AIR-7000', qty: 1 });
  if (options.inverter !== 'No') {
    bom.push({ sku: 'SCT-INV-1200', qty: 1 });
    bom.push({ sku: 'SCT-BAT-105L', qty: 2 });
    bom.push({ sku: 'SCT-SOL-200W', qty: 2 });
  }
  return bom;
}

export function summarizeTrailerOptions(options: TrailerBuildOptions): string {
  const parts: string[] = [options.color];
  if (options.awning) parts.push('Awning');
  if (options.fridge) parts.push('Fridge');
  if (options.kitchenette) parts.push('Kitchenette');
  if (options.aircon !== 'None') parts.push(`${options.aircon} BTU Aircon`);
  if (options.waterTank) parts.push('Water Tank');
  if (options.geyser) parts.push('Geyser');
  if (options.inverter !== 'No') parts.push(`Inverter (${options.inverter})`);
  parts.push(`Mattress ${options.mattress}`);
  if (options.awningSides.length > 0) {
    parts.push(`Sides: ${formatAwningSidesLabel(options.awningSides)}`);
  }
  return parts.join(' · ');
}
