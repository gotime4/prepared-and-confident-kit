import type { SupplyItem, InventoryItemMetadata } from "../contexts/SupplyContext";

// Older lastReviewedAt timestamps also came from automatic target recalculation.
// Only an explicit quantity count distinguishes a tracked zero from a suggestion.
export const isCounted = (item: SupplyItem, metadata?: InventoryItemMetadata) =>
  item.currentAmount > 0 || !!item.isCustom || !!metadata?.countedAt;

export function needsDateReview(item: SupplyItem, metadata?: InventoryItemMetadata, now = new Date()) {
  if (item.currentAmount <= 0 || !metadata?.expirationDate) return false;
  const limit = new Date(now);
  limit.setDate(limit.getDate() + 90);
  return new Date(`${metadata.expirationDate}T12:00:00`) <= limit;
}
