import { MapPin, Trash2 } from "lucide-react";
import { useSupply } from "@/contexts/SupplyContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface InventoryDetailsProps {
  itemId: string;
  itemName: string;
  type: "food" | "kit";
  isCustom?: boolean;
  expanded?: boolean;
}

const InventoryDetails = ({
  itemId,
  itemName,
  type,
  isCustom = false,
  expanded = false,
}: InventoryDetailsProps) => {
  const { preparednessData, updateInventoryMetadata, removeSupplyItem, foodItems, kitItems, updateCustomTarget } = useSupply();
  const metadata = preparednessData.inventoryMetadata[itemId] || {};
  const item = (type === "food" ? foodItems : kitItems).find(value => value.id === itemId);

  const Wrapper = expanded ? "div" : "details";
  return (
    <Wrapper className="mt-3 border-t border-slate-100 pt-3 text-sm">
      {!expanded && <summary className="min-h-11 cursor-pointer select-none py-2 font-medium text-sky-700 hover:text-sky-900">
        Storage & rotation details
      </summary>}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor={`${itemId}-expiration`} className="text-xs text-slate-600">
            Earliest best-by / review date
          </Label>
          <Input
            id={`${itemId}-expiration`}
            type="date"
            value={metadata.expirationDate || ""}
            onChange={(event) =>
              updateInventoryMetadata(itemId, { expirationDate: event.target.value })
            }
            className="h-9"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor={`${itemId}-location`} className="text-xs text-slate-600">
            Storage location
          </Label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              id={`${itemId}-location`}
              value={metadata.storageLocation || ""}
              onChange={(event) =>
                updateInventoryMetadata(itemId, { storageLocation: event.target.value })
              }
              placeholder="Pantry, garage shelf…"
              className="h-9 pl-8"
            />
          </div>
        </div>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {isCustom && item && <label>My target ({item.unit})<Input type="number" min="0" step="any" value={item.recommendedAmount} onChange={e => updateCustomTarget(type,itemId,Number(e.target.value))} /></label>}
        <label>Units in one package<Input type="number" min="0.01" step="any" value={metadata.packageSize || ""} placeholder="1" onChange={e => updateInventoryMetadata(itemId, {packageSize: Math.max(0, Number(e.target.value))})} /></label>
        <label>Price per package ($)<Input type="number" min="0" step="0.01" value={metadata.packageCost || ""} placeholder="Unknown" onChange={e => updateInventoryMetadata(itemId, {packageCost: Math.max(0, Number(e.target.value))})} /></label>
        {type === "food" && <label className="flex min-h-12 items-center gap-3 sm:col-span-2"><input type="checkbox" className="h-5 w-5" checked={!!metadata.regularlyUsed} onChange={e => updateInventoryMetadata(itemId,{regularlyUsed:e.target.checked})} />We regularly eat this food</label>}
        <p className="text-xs text-stone-600 sm:col-span-2">Use the same units as your supply target. Prices are your estimates, not live store prices.</p>
      </div>
      {isCustom && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => { if (window.confirm(`Remove ${itemName} and its storage details?`)) removeSupplyItem(type, itemId); }}
          className="mt-3 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Remove {itemName}
        </Button>
      )}
    </Wrapper>
  );
};

export default InventoryDetails;
