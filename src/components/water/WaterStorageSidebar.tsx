import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { HouseholdProfile } from "@/contexts/SupplyContext";

interface WaterStorageSidebarProps {
  profile: HouseholdProfile;
  onChange: (updates: Partial<HouseholdProfile>) => void;
}

const WaterStorageSidebar = ({ profile, onChange }: WaterStorageSidebarProps) => {
  const people = Math.max(1, profile.adults + profile.children + profile.infants);
  const pets = profile.dogs + profile.cats;
  const humanGallons = people * profile.homeWaterDays;
  const petGallons = pets * profile.petWaterGallonsPerDay * profile.homeWaterDays;
  const reserveGallons = (humanGallons + petGallons) * (profile.extraWaterPercent / 100);
  const total = Math.ceil(humanGallons + petGallons + reserveGallons);

  return (
    <aside className="min-w-0 lg:col-span-1">
      <div className="space-y-6 lg:sticky lg:top-24">
        <Card>
          <CardContent className="space-y-5 p-5">
            <div>
              <h2 className="font-semibold text-slate-950">Your water target</h2>
              <p className="mt-1 text-sm text-slate-600">
                {people} {people === 1 ? "person" : "people"}
                {pets > 0 ? ` and ${pets} ${pets === 1 ? "pet" : "pets"}` : ""}
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="water-days">Days of supply</Label>
              <Select value={String(profile.homeWaterDays)} onValueChange={value => onChange({ homeWaterDays: Number(value) })}>
                <SelectTrigger id="water-days" className="h-11"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3 days</SelectItem>
                  <SelectItem value="7">7 days</SelectItem>
                  <SelectItem value="14">14 days</SelectItem>
                  <SelectItem value="30">30 days</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="water-buffer">Extra reserve</Label>
              <Select value={String(profile.extraWaterPercent)} onValueChange={value => onChange({ extraWaterPercent: Number(value) })}>
                <SelectTrigger id="water-buffer" className="h-11"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">No added reserve</SelectItem>
                  <SelectItem value="25">25% extra</SelectItem>
                  <SelectItem value="50">50% extra</SelectItem>
                  <SelectItem value="100">100% extra</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="border-t pt-4">
              <p className="text-sm text-slate-600">Human baseline: {humanGallons} gal</p>
              {pets > 0 && <p className="text-sm text-slate-600">Pet allocation: {petGallons.toFixed(1)} gal</p>}
              {reserveGallons > 0 && <p className="text-sm text-slate-600">Extra reserve: {reserveGallons.toFixed(1)} gal</p>}
              <p className="mt-2 text-3xl font-bold text-sky-700">{total} gallons</p>
              <p className="mt-1 text-xs text-slate-500">Rounded up. Human baseline is one gallon per person per day for drinking and sanitation.</p>
            </div>
          </CardContent>
        </Card>
        <div className="rounded-lg border border-sky-100 bg-sky-50 p-4">
          <h3 className="text-sm font-semibold text-sky-950">Storage basics</h3>
          <ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-sky-900">
            <li>Use unopened commercial water or food-grade containers.</li>
            <li>Label home-filled containers and replace the water every six months.</li>
            <li>Keep containers cool, away from sunlight and harmful chemicals.</li>
            <li>Store a treatment method and the instructions with your supply.</li>
          </ul>
        </div>
      </div>
    </aside>
  );
};

export default WaterStorageSidebar;
