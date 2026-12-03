import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Plus, SlidersHorizontal } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SupplyItemComponent from "@/components/SupplyItem";
import HouseholdProfileCard from "@/components/HouseholdProfileCard";
import { useSupply, type SupplyItem } from "@/contexts/SupplyContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const CHURCH_SOURCE =
  "https://www.churchofjesuschrist.org/topics/food-storage/longer-term-food-supply?lang=eng";

type FoodDefinition = Omit<SupplyItem, "recommendedAmount" | "currentAmount" | "type"> & {
  annualPerPerson: number;
  horizon: "long-term" | "pantry";
  info: string;
};

const FOOD_DEFINITIONS: FoodDefinition[] = [
  { id: "wheat", name: "Wheat", annualPerPerson: 120, unit: "lbs", category: "Grains", horizon: "long-term", criticality: 4, guidanceLevel: "recommended", sourceLabel: "Church long-term food guidance", sourceUrl: CHURCH_SOURCE, info: "A durable grain for bread and other staples. Store dry in sealed, food-grade packaging." },
  { id: "rice", name: "White Rice", annualPerPerson: 90, unit: "lbs", category: "Grains", horizon: "long-term", criticality: 4, guidanceLevel: "recommended", sourceLabel: "Church long-term food guidance", sourceUrl: CHURCH_SOURCE, info: "A versatile, shelf-stable grain. White rice stores longer than brown rice because it contains less oil." },
  { id: "oats", name: "Rolled Oats", annualPerPerson: 45, unit: "lbs", category: "Grains", horizon: "long-term", criticality: 3, guidanceLevel: "recommended", sourceLabel: "Church long-term food guidance", sourceUrl: CHURCH_SOURCE, info: "Useful for breakfast and baking. Keep sealed, cool, and dry." },
  { id: "pasta", name: "Pasta", annualPerPerson: 45, unit: "lbs", category: "Grains", horizon: "long-term", criticality: 3, guidanceLevel: "recommended", sourceLabel: "Church long-term food guidance", sourceUrl: CHURCH_SOURCE, info: "Easy to portion and prepare. Store sealed and protect it from moisture and pests." },
  { id: "black-beans", name: "Black Beans", annualPerPerson: 15, unit: "lbs", category: "Legumes", horizon: "long-term", criticality: 4, guidanceLevel: "recommended", sourceLabel: "Church long-term food guidance", sourceUrl: CHURCH_SOURCE, info: "Protein- and fiber-rich. Older dry beans may need longer soaking and cooking." },
  { id: "pinto-beans", name: "Pinto Beans", annualPerPerson: 20, unit: "lbs", category: "Legumes", horizon: "long-term", criticality: 4, guidanceLevel: "recommended", sourceLabel: "Church long-term food guidance", sourceUrl: CHURCH_SOURCE, info: "A versatile dry legume. Include cooking fuel and water in your plan." },
  { id: "lentils", name: "Lentils", annualPerPerson: 15, unit: "lbs", category: "Legumes", horizon: "long-term", criticality: 4, guidanceLevel: "recommended", sourceLabel: "Church long-term food guidance", sourceUrl: CHURCH_SOURCE, info: "Lentils cook faster than many dry beans and add useful protein and variety." },
  { id: "split-peas", name: "Split Peas", annualPerPerson: 10, unit: "lbs", category: "Legumes", horizon: "long-term", criticality: 3, guidanceLevel: "recommended", sourceLabel: "Church long-term food guidance", sourceUrl: CHURCH_SOURCE, info: "A compact protein source that works well in soups and cooks faster than whole beans." },
  { id: "vegetable-oil", name: "Vegetable Oil", annualPerPerson: 3, unit: "gallons", category: "Fats & Oils", horizon: "pantry", criticality: 3, guidanceLevel: "household-specific", info: "Energy-dense and useful for cooking. Oils have a shorter shelf life, so buy what you use and rotate it." },
  { id: "shortening", name: "Shortening", annualPerPerson: 3, unit: "lbs", category: "Fats & Oils", horizon: "pantry", criticality: 2, guidanceLevel: "household-specific", info: "Useful for baking. Check package dates and rotate regularly." },
  { id: "peanut-butter", name: "Peanut Butter", annualPerPerson: 5, unit: "lbs", category: "Fats & Oils", horizon: "pantry", criticality: 3, guidanceLevel: "household-specific", info: "Ready-to-eat protein and fat. Account for allergies and rotate unopened jars." },
  { id: "white-sugar", name: "White Sugar", annualPerPerson: 20, unit: "lbs", category: "Sugars", horizon: "pantry", criticality: 1, guidanceLevel: "household-specific", info: "Useful for cooking and preserving; store airtight and only in quantities your household uses." },
  { id: "brown-sugar", name: "Brown Sugar", annualPerPerson: 5, unit: "lbs", category: "Sugars", horizon: "pantry", criticality: 1, guidanceLevel: "household-specific", info: "A rotating pantry item. Store airtight to slow hardening." },
  { id: "honey", name: "Honey", annualPerPerson: 5, unit: "lbs", category: "Sugars", horizon: "pantry", criticality: 1, guidanceLevel: "household-specific", info: "A shelf-stable sweetener. Do not feed honey to infants under 12 months." },
  ...[
    ["tuna", "Tuna", "Canned Proteins"], ["chicken", "Chicken", "Canned Proteins"],
    ["salmon", "Salmon", "Canned Proteins"], ["beef", "Beef", "Canned Proteins"],
    ["peaches", "Peaches", "Canned Fruits"], ["pears", "Pears", "Canned Fruits"],
    ["pineapple", "Pineapple", "Canned Fruits"], ["applesauce", "Applesauce", "Canned Fruits"],
    ["green-beans", "Green Beans", "Canned Vegetables"], ["corn", "Corn", "Canned Vegetables"],
    ["carrots", "Carrots", "Canned Vegetables"], ["tomatoes", "Tomatoes", "Canned Vegetables"],
    ["peas", "Peas", "Canned Vegetables"], ["mixed-vegetables", "Mixed Vegetables", "Canned Vegetables"],
  ].map(([id, name, category], index) => ({
    id, name, category, annualPerPerson: index < 4 ? (index < 2 ? 12 : 6) : 12,
    unit: "cans", horizon: "pantry" as const, criticality: (index < 4 ? 3 : 2) as 1 | 2 | 3 | 4 | 5,
    guidanceLevel: "household-specific" as const,
    info: "A rotating pantry item. Choose sizes and varieties your household already eats, and use the oldest first.",
  })),
  { id: "raisins", name: "Raisins", annualPerPerson: 5, unit: "lbs", category: "Dried Fruits", horizon: "pantry", criticality: 2, guidanceLevel: "household-specific", info: "A compact snack. Store airtight and rotate for best quality." },
  { id: "apricots", name: "Dried Apricots", annualPerPerson: 3, unit: "lbs", category: "Dried Fruits", horizon: "pantry", criticality: 2, guidanceLevel: "household-specific", info: "A rotating dried-fruit option that adds variety and fiber." },
  { id: "apple-slices", name: "Dried Apple Slices", annualPerPerson: 3, unit: "lbs", category: "Dried Fruits", horizon: "pantry", criticality: 2, guidanceLevel: "household-specific", info: "Store airtight in a cool, dry place and rotate." },
  { id: "banana-chips", name: "Banana Chips", annualPerPerson: 2, unit: "lbs", category: "Dried Fruits", horizon: "pantry", criticality: 1, guidanceLevel: "household-specific", info: "A shelf-stable snack; check ingredients and rotate because added oils can become rancid." },
];

const formatTarget = (value: number) =>
  Number.isInteger(value) ? value : Number(value.toFixed(1));

const FoodStorage = () => {
  const {
    foodItems,
    initializeFoodItems,
    updateFoodItemsRecommendedAmounts,
    updateFoodItem,
    calculateProgress,
    preparednessData,
    addCustomSupplyItem,
  } = useSupply();
  const profile = preparednessData.householdProfile;
  const people = Math.max(1, profile.adults + profile.children + profile.infants);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [name, setName] = useState("");
  const [weeklyUse, setWeeklyUse] = useState(1);
  const [unit, setUnit] = useState("cans");

  const standardItems = useMemo<SupplyItem[]>(
    () =>
      FOOD_DEFINITIONS.map(item => {
        const horizonFraction =
          item.horizon === "long-term"
            ? profile.longTermMonths / 12
            : profile.pantryWeeks / 52;
        return {
          ...item,
          recommendedAmount: formatTarget(item.annualPerPerson * people * horizonFraction),
          currentAmount: 0,
          type: "food",
        };
      }),
    [people, profile.longTermMonths, profile.pantryWeeks],
  );

  useEffect(() => {
    initializeFoodItems(standardItems);
  }, [initializeFoodItems, standardItems]);

  const visibleItems = useMemo(
    () =>
      foodItems.map(item =>
        item.isCustom && item.consumptionRatePerWeek
          ? {
              ...item,
              recommendedAmount: formatTarget(
                item.consumptionRatePerWeek * profile.pantryWeeks,
              ),
            }
          : item,
      ),
    [foodItems, profile.pantryWeeks],
  );

  useEffect(() => {
    updateFoodItemsRecommendedAmounts(visibleItems);
  }, [updateFoodItemsRecommendedAmounts, visibleItems]);

  const groups = {
    staples: visibleItems.filter(item =>
      ["Grains", "Legumes", "Fats & Oils", "Sugars"].includes(item.category),
    ),
    canned: visibleItems.filter(item =>
      ["Canned Proteins", "Canned Fruits", "Canned Vegetables"].includes(item.category),
    ),
    household: visibleItems.filter(
      item =>
        item.isCustom ||
        ["Dried Fruits", "Nuts & Seeds", "Freeze-Dried", "Household Foods"].includes(
          item.category,
        ),
    ),
  };

  const addHouseholdFood = () => {
    if (!name.trim() || weeklyUse <= 0) return;
    addCustomSupplyItem("food", {
      name: name.trim(),
      unit,
      category: "Household Foods",
      recommendedAmount: formatTarget(weeklyUse * profile.pantryWeeks),
      consumptionRatePerWeek: weeklyUse,
      criticality: 2,
      guidanceLevel: "household-specific",
    });
    setName("");
    setWeeklyUse(1);
    setDialogOpen(false);
  };

  const renderItems = (items: SupplyItem[]) =>
    items.map(item => {
      const definition = FOOD_DEFINITIONS.find(definition => definition.id === item.id);
      return (
        <SupplyItemComponent
          key={item.id}
          {...item}
          onUpdateCurrentAmount={updateFoodItem}
          infoTooltip={definition?.info || "A household-specific rotating pantry item."}
          sourceLabel={item.sourceLabel}
          sourceUrl={item.sourceUrl}
        />
      );
    });

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <header className="pt-20 bg-white border-b">
        <div className="container mx-auto px-4 py-10 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-3xl font-bold text-slate-950 sm:text-4xl">Food resilience planner</h1>
            <p className="mt-4 text-base text-slate-600 sm:text-lg">
              Build a rotating pantry from foods you use, then add durable staples at a pace your
              household can afford and manage.
            </p>
          </div>
        </div>
      </header>

      <main className="container mx-auto flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-4">
          <aside className="min-w-0 space-y-5 lg:col-span-1">
            <HouseholdProfileCard />
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-700">Weighted progress</span>
                  <span className="text-2xl font-bold text-sky-700">{calculateProgress(visibleItems)}%</span>
                </div>
                <Progress value={calculateProgress(visibleItems)} className="mt-3 h-2" />
                <p className="mt-3 text-xs text-slate-500">Each item is normalized before safety weighting, so pounds and cans are never added together.</p>
              </CardContent>
            </Card>
          </aside>

          <section className="min-w-0 lg:col-span-3">
            <Card>
              <CardHeader className="gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <CardTitle>Household food targets</CardTitle>
                  <p className="mt-2 text-sm text-slate-600">
                    {people} {people === 1 ? "person" : "people"} · {profile.pantryWeeks}-week
                    rotating pantry · {profile.longTermMonths}-month durable-staple target
                  </p>
                </div>
                <Button className="min-h-11" onClick={() => setDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" /> Add food you use
                </Button>
              </CardHeader>
              <CardContent>
                <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                  <div className="flex gap-2">
                    <SlidersHorizontal className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>
                      Grains and legumes use the Church’s broad long-term categories as a planning
                      framework. The mix shown here is an editable starting point—not a nutrition
                      prescription. Account for allergies, medical needs, cooking fuel, water, and
                      foods your family will actually eat.
                    </p>
                  </div>
                  <a href={CHURCH_SOURCE} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center font-medium text-amber-800 hover:underline">
                    Review the source guidance <ExternalLink className="ml-1 h-3.5 w-3.5" />
                  </a>
                </div>

                <Tabs defaultValue="staples">
                  <TabsList className="grid h-auto w-full grid-cols-3">
                    <TabsTrigger className="min-h-11 px-2 text-xs sm:text-sm" value="staples">Staples</TabsTrigger>
                    <TabsTrigger className="min-h-11 px-2 text-xs sm:text-sm" value="canned">Canned</TabsTrigger>
                    <TabsTrigger className="min-h-11 px-2 text-xs sm:text-sm" value="household">My foods</TabsTrigger>
                  </TabsList>
                  <TabsContent value="staples" className="mt-5 space-y-2">{renderItems(groups.staples)}</TabsContent>
                  <TabsContent value="canned" className="mt-5 space-y-2">{renderItems(groups.canned)}</TabsContent>
                  <TabsContent value="household" className="mt-5 space-y-2">
                    {groups.household.length ? renderItems(groups.household) : (
                      <div className="rounded-lg border border-dashed p-8 text-center text-sm text-slate-600">
                        Add the foods your household already eats. Their targets will scale from your
                        weekly use and pantry horizon.
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </section>
        </div>
      </main>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a household food</DialogTitle>
            <DialogDescription>Use your real weekly consumption so the target remains useful and rotates naturally.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="space-y-2"><Label htmlFor="custom-food-name">Food</Label><Input id="custom-food-name" className="h-11" value={name} onChange={event => setName(event.target.value)} placeholder="Shelf-stable milk" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><Label htmlFor="weekly-use">Used per week</Label><Input id="weekly-use" className="h-11" type="number" min="0.1" step="0.1" value={weeklyUse} onChange={event => setWeeklyUse(Math.max(0, Number(event.target.value)))} /></div>
              <div className="space-y-2"><Label>Unit</Label><Select value={unit} onValueChange={setUnit}><SelectTrigger className="h-11"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="cans">cans</SelectItem><SelectItem value="jars">jars</SelectItem><SelectItem value="packages">packages</SelectItem><SelectItem value="lbs">lbs</SelectItem><SelectItem value="gallons">gallons</SelectItem></SelectContent></Select></div>
            </div>
            <p className="text-sm text-slate-600">Target: {formatTarget(weeklyUse * profile.pantryWeeks)} {unit} for {profile.pantryWeeks} weeks.</p>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button onClick={addHouseholdFood}>Add food</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <Footer />
    </div>
  );
};

export default FoodStorage;
