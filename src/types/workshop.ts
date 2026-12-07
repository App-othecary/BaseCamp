export type ViewId = 'command-center' | 'quotations' | 'stock' | 'team';

export const FABRICATION_STAGES = [
  'Quote Approved',
  'Chassis & Welding',
  'Body & Cladding',
  'Electrical & Plumbing',
  'Interior Fit-out',
  'Final QA & Handover',
] as const;

export type FabricationStageIndex = 1 | 2 | 3 | 4 | 5 | 6;

export type TradeKey = 'welding' | 'body' | 'electrical' | 'interior';

export const TRADE_LABELS: Record<TradeKey, string> = {
  welding: 'Chassis & Welding',
  body: 'Body & Cladding',
  electrical: '12V Electrical & Solar',
  interior: 'Interior Fit-out',
};

export type StaffDepartment =
  | 'Welding & Chassis'
  | 'Body & Cladding'
  | 'Electrical & Solar'
  | 'Interior & Carpentry'
  | 'Management & QA';

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  department: StaffDepartment;
  primaryTrade?: TradeKey;
  avatarUrl: string;
  phone: string;
  shift: string;
  certifications: string[];
}

export type StockCategory =
  | 'Suspension & Running Gear'
  | 'Solar & 12V Power'
  | 'Body & Sheet Metal'
  | 'Appliances & Plumbing'
  | 'Interior & Timber';

export type StockStatus = 'In Stock' | 'Low Stock' | 'Critical';

export interface InventoryItem {
  sku: string;
  name: string;
  category: StockCategory;
  currentQty: number;
  minThreshold: number;
  unitCostZar: number;
  supplier: string;
  unitLabel: string;
}

export interface BomLineItem {
  sku: string;
  qty: number;
}

export type CrewAssignments = Record<TradeKey, string>;

export interface StageLogEntry {
  stage: FabricationStageIndex;
  label: string;
  timestamp: string;
  note: string;
}

export type TrailerColor = 'White' | 'Green' | 'Gray' | 'Khaki';
export type AirconOption = 'None' | '7000' | '9000';
export type InverterOption = 'No' | 'Delta' | 'Other';
export type MattressOption = '100' | '150';
export type AwningSideCode = '1' | '2' | '3' | '6A' | '6B' | '7' | '8';

export const TRAILER_MODEL_NAME = 'Serenity Caravan';

export const TRAILER_COLORS: TrailerColor[] = ['White', 'Green', 'Gray', 'Khaki'];
export const AIRCON_OPTIONS: AirconOption[] = ['None', '7000', '9000'];
export const INVERTER_OPTIONS: InverterOption[] = ['No', 'Delta', 'Other'];
export const MATTRESS_OPTIONS: MattressOption[] = ['100', '150'];
export const AWNING_SIDE_CODES: AwningSideCode[] = ['1', '2', '3', '6A', '6B', '7', '8'];

export interface TrailerBuildOptions {
  dateOfOrder: string; // YYYY-MM-DD
  depositZar: number; // 0 or Rand value
  financed: boolean;
  deliveryDate: string; // YYYY-MM-DD (defaults to +6 weeks from dateOfOrder)
  color: TrailerColor;
  awning: boolean;
  fridge: boolean;
  kitchenette: boolean;
  aircon: AirconOption;
  waterTank: boolean;
  geyser: boolean;
  inverter: InverterOption;
  mudflaps: boolean;
  cargoRails: boolean;
  mattress: MattressOption;
  groundSheet: boolean;
  portaPottiSlide: boolean;
  trailerCover: boolean;
  awningSides: AwningSideCode[]; // empty = None, all 7 = Full Set
}

export interface TrailerBuild {
  id: string;
  unitNumber: number;
  modelName: string;
  clientName: string;
  quoteRef: string;
  valueZar: number;
  currentStage: FabricationStageIndex;
  completed: boolean;
  completedAt?: string;
  crew: CrewAssignments;
  bom: BomLineItem[];
  stageHistory: StageLogEntry[];
  options: TrailerBuildOptions;
  notes: string;
}

export type QuotationStatus = 'Pending' | 'Approved';

export interface Quotation {
  id: string;
  quoteNumber: string;
  modelName: string;
  clientName: string;
  clientContact: string;
  valueZar: number;
  createdAtIso: string;
  status: QuotationStatus;
  approvedUnitId?: string;
  specSummary: string;
  options: TrailerBuildOptions;
  bom: BomLineItem[];
}

export type AlertCategory = 'job_complete' | 'stock_reorder' | 'stage_advance' | 'build_launch' | 'restock';

export type AlertPriority = 'high' | 'normal';

export interface ManagerAlert {
  id: string;
  category: AlertCategory;
  priority: AlertPriority;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  relatedId?: string;
}

export interface ToastNotification {
  id: string;
  category: AlertCategory;
  priority: AlertPriority;
  title: string;
  message: string;
}

export interface WorkshopState {
  builds: TrailerBuild[];
  quotes: Quotation[];
  inventory: InventoryItem[];
  staff: StaffMember[];
  alerts: ManagerAlert[];
  nextUnitNumber: number;
  nextQuoteNumber: number;
}
