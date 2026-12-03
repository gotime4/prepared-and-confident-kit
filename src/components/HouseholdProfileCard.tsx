import { CalendarDays, Dog, Settings2, Users } from "lucide-react";
import { useSupply, type HouseholdProfile } from "@/contexts/SupplyContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const wholeNumberFields: Array<{
  key: keyof Pick<
    HouseholdProfile,
    "adults" | "children" | "infants" | "dogs" | "cats" | "vehicles"
  >;
  label: string;
}> = [
  { key: "adults", label: "Adults" },
  { key: "children", label: "Children" },
  { key: "infants", label: "Infants" },
  { key: "dogs", label: "Dogs" },
  { key: "cats", label: "Cats" },
  { key: "vehicles", label: "Vehicles" },
];

const HouseholdProfileCard = () => {
  const { preparednessData, updateHouseholdProfile } = useSupply();
  const profile = preparednessData.householdProfile;
  const people = Math.max(1, profile.adults + profile.children + profile.infants);
  const pets = profile.dogs + profile.cats;

  const updateWholeNumber = (
    key: (typeof wholeNumberFields)[number]["key"],
    value: string,
  ) => {
    updateHouseholdProfile({
      [key]: Math.max(0, Math.floor(Number(value) || 0)),
    });
  };

  return (
    <Card className="border-sky-200 bg-white">
      <CardHeader className="flex flex-col items-start justify-between gap-4 space-y-0 sm:flex-row">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-sky-700" />
            Household plan
          </CardTitle>
          <CardDescription className="mt-2">
            One profile powers water, food, kit, pet, and vehicle recommendations.
          </CardDescription>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm" className="min-h-11 w-full shrink-0 sm:w-auto print:hidden">
              <Settings2 className="mr-2 h-4 w-4" />
              Edit
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Household preparedness profile</DialogTitle>
              <DialogDescription>
                Use only the details needed to calculate supplies. This information stays in
                your household account.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-2 sm:grid-cols-2 md:grid-cols-3">
              {wholeNumberFields.map(field => (
                <div className="space-y-2" key={field.key}>
                  <Label htmlFor={`profile-${field.key}`}>{field.label}</Label>
                  <Input
                    id={`profile-${field.key}`}
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={profile[field.key]}
                    onChange={event => updateWholeNumber(field.key, event.target.value)}
                    className="min-h-11"
                  />
                </div>
              ))}
            </div>

            <div className="grid gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Home water target</Label>
                <Select
                  value={String(profile.homeWaterDays)}
                  onValueChange={value =>
                    updateHouseholdProfile({ homeWaterDays: Number(value) })
                  }
                >
                  <SelectTrigger className="min-h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3">3 days — minimum</SelectItem>
                    <SelectItem value="7">7 days</SelectItem>
                    <SelectItem value="14">14 days — preferred</SelectItem>
                    <SelectItem value="30">30 days</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Extra water allowance</Label>
                <Select
                  value={String(profile.extraWaterPercent)}
                  onValueChange={value =>
                    updateHouseholdProfile({ extraWaterPercent: Number(value) })
                  }
                >
                  <SelectTrigger className="min-h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">No extra allowance</SelectItem>
                    <SelectItem value="25">25% extra</SelectItem>
                    <SelectItem value="50">50% extra</SelectItem>
                    <SelectItem value="100">100% extra</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Rotating pantry goal</Label>
                <Select
                  value={String(profile.pantryWeeks)}
                  onValueChange={value =>
                    updateHouseholdProfile({ pantryWeeks: Number(value) })
                  }
                >
                  <SelectTrigger className="min-h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 week</SelectItem>
                    <SelectItem value="4">1 month</SelectItem>
                    <SelectItem value="12">3 months</SelectItem>
                    <SelectItem value="26">6 months</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Long-term staple goal</Label>
                <Select
                  value={String(profile.longTermMonths)}
                  onValueChange={value =>
                    updateHouseholdProfile({ longTermMonths: Number(value) })
                  }
                >
                  <SelectTrigger className="min-h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 month</SelectItem>
                    <SelectItem value="3">3 months</SelectItem>
                    <SelectItem value="6">6 months</SelectItem>
                    <SelectItem value="12">12 months</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {pets > 0 && (
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="profile-pet-water">
                    Household pet water per day, gallons
                  </Label>
                  <Input
                    id="profile-pet-water"
                    type="number"
                    min={0}
                    step="0.25"
                    inputMode="decimal"
                    value={profile.petWaterGallonsPerDay}
                    onChange={event =>
                      updateHouseholdProfile({
                        petWaterGallonsPerDay: Math.max(
                          0,
                          Number(event.target.value) || 0,
                        ),
                      })
                    }
                    className="min-h-11"
                  />
                  <p className="text-xs text-slate-500">
                    Enter the combined daily amount recommended for your animals. Ask your
                    veterinarian if you are unsure.
                  </p>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 text-sm sm:grid-cols-3">
          <div className="rounded-lg bg-sky-50 p-3">
            <Users className="mb-2 h-4 w-4 text-sky-700" />
            <strong className="block text-slate-950">
              {people} {people === 1 ? "person" : "people"}
            </strong>
            <span className="text-slate-600">
              {profile.adults} adult · {profile.children} child · {profile.infants} infant
            </span>
          </div>
          <div className="rounded-lg bg-amber-50 p-3">
            <Dog className="mb-2 h-4 w-4 text-amber-700" />
            <strong className="block text-slate-950">
              {pets} {pets === 1 ? "pet" : "pets"}
            </strong>
            <span className="text-slate-600">
              {profile.dogs} dog · {profile.cats} cat
            </span>
          </div>
          <div className="rounded-lg bg-emerald-50 p-3">
            <CalendarDays className="mb-2 h-4 w-4 text-emerald-700" />
            <strong className="block text-slate-950">
              {profile.homeWaterDays} water days
            </strong>
            <span className="text-slate-600">
              {profile.pantryWeeks} pantry weeks · {profile.longTermMonths} staple months
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default HouseholdProfileCard;
