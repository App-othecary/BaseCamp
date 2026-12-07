import {
  FABRICATION_STAGES,
  FabricationStageIndex,
  InventoryItem,
  StockStatus,
} from '../types/workshop';

export function formatZar(amount: number): string {
  return `R ${amount.toLocaleString('en-ZA')}`;
}

export function getStageName(stage: FabricationStageIndex): string {
  return FABRICATION_STAGES[stage - 1] ?? 'Quote Approved';
}

export function getStockStatus(item: Pick<InventoryItem, 'currentQty' | 'minThreshold'>): StockStatus {
  if (item.currentQty <= 1 || item.currentQty < item.minThreshold * 0.5) {
    return 'Critical';
  }
  if (item.currentQty <= item.minThreshold) {
    return 'Low Stock';
  }
  return 'In Stock';
}

export function formatRelativeTime(isoString: string): string {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

export function formatShortDate(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleDateString('en-ZA', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}
