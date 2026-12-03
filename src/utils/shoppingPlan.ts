import type { SupplyItem, InventoryItemMetadata, ReadinessProfile } from "@/contexts/SupplyContext";

export function buildShoppingPlan(items: SupplyItem[], metadata: Record<string, InventoryItemMetadata>, readiness: ReadinessProfile, budget: number) {
  let remaining = Math.max(0, budget);
  return items.filter(item => Number.isFinite(item.recommendedAmount) && item.recommendedAmount > 0 && item.currentAmount < item.recommendedAmount).map(item => {
    const meta = metadata[item.id] || {};
    const missing = Math.max(0, item.recommendedAmount - Math.max(0, item.currentAmount));
    const shortage = missing / item.recommendedAmount;
    const text = `${item.name} ${item.category}`.toLowerCase();
    const criticality = item.criticality || (/water|first aid|medication|sanitation/.test(text) ? 5 : /blanket|sleeping|radio|flashlight|battery/.test(text) ? 4 : 2);
    let score = criticality * shortage;
    const reasons = [`${Math.round(shortage * 100)}% below your target`, `Importance ${criticality}/5`];
    if (readiness.needs.some(need => (need === "infant-care" && /infant|baby|diaper|formula/.test(text)) || (need === "pet-care" && /pet|dog|cat\b/.test(text)) || (need.includes("medic") && /medical|medication|power|battery/.test(text)) || (need === "mobility-support" && /mobility|walking|cane/.test(text)))) {
      score += 2; reasons.push("Matches a household need you selected");
    }
    if (readiness.hazards.some(hazard => (hazard === "water-outage" && /water|sanitation/.test(text)) || (hazard === "power-outage" && /light|battery|radio|power/.test(text)) || (hazard === "winter-storm" && /blanket|warm|sleeping/.test(text)) || (hazard === "extreme-heat" && /water|cool/.test(text)))) {
      score += 1; reasons.push("Matches a disruption in your plan");
    }
    if (item.type === "food" && meta.regularlyUsed) { score += .25; reasons.push("A food your household regularly uses"); }
    const warnings: string[] = [];
    if (item.type === "food" && /rice|bean|pasta|grain|flour/.test(text) && (readiness.cookingFuelDays < readiness.targetDays || readiness.capabilityScores.water < 2)) warnings.push("Check cooking water, fuel and safe equipment before buying more dry staples.");
    if (meta.expirationDate && new Date(`${meta.expirationDate}T23:59:59`).getTime() <= Date.now() + 90 * 86400000 && item.currentAmount > 0) warnings.push("Review the dated stock first. Rotate usable food; inspect safety separately.");
    const packageSize = Number(meta.packageSize) > 0 ? Number(meta.packageSize) : 1;
    const packageCost = Number(meta.packageCost) > 0 ? Number(meta.packageCost) : null;
    return { ...item, score, missing, reasons, warnings, packageSize, packageCost, packagesNeeded: Math.ceil(missing / packageSize) };
  }).sort((a,b) => b.score - a.score || a.name.localeCompare(b.name)).map(item => {
    const packagesThisTrip = item.packageCost ? Math.min(item.packagesNeeded, Math.floor((remaining + 1e-8) / item.packageCost)) : null;
    const estimatedCost = packagesThisTrip === null ? null : Math.round(packagesThisTrip * item.packageCost! * 100) / 100;
    if (estimatedCost !== null) remaining = Math.max(0, remaining - estimatedCost);
    return { ...item, packagesThisTrip, estimatedCost, remainingBudget: remaining };
  });
}
