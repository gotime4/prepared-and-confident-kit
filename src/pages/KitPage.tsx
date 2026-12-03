import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Plus, ShieldAlert } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HouseholdProfileCard from "@/components/HouseholdProfileCard";
import InventoryDetails from "@/components/InventoryDetails";
import InfoTooltip from "@/components/ui/InfoTooltip";
import { useSupply, type HouseholdProfile, type SupplyItem } from "@/contexts/SupplyContext";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const FEMA_CHECKLIST =
  "https://www.fema.gov/sites/default/files/documents/fema_hm-emergency-supply-kit-checklist_english.pdf";
const CDC_PERSONAL_NEEDS =
  "https://www.cdc.gov/prepare-your-health/take-action/personal-needs.html";
const CDC_DISABILITY =
  "https://www.cdc.gov/disability-emergency-preparedness/people-with-disabilities/build-a-kit.html";

type Basis = "household" | "person" | "infant" | "pet" | "vehicle";
type KitDefinition = {
  id: string;
  category: string;
  name: string;
  quantity: number;
  unit: string;
  basis: Basis;
  criticality: 1 | 2 | 3 | 4 | 5;
  description: string;
  sourceLabel?: string;
  sourceUrl?: string;
};

const KIT_DEFINITIONS: KitDefinition[] = [
  { id: "water-bottle", category: "Water", name: "Emergency water reserve", quantity: 3, unit: "gallons", basis: "person", criticality: 5, description: "Three-day minimum at one gallon per person per day. Keep the larger home reserve in the Water planner.", sourceLabel: "FEMA basic emergency supply checklist", sourceUrl: FEMA_CHECKLIST },
  { id: "water-containers", category: "Water", name: "Portable water containers", quantity: 1, unit: "container", basis: "person", criticality: 4, description: "Use food-grade, portable containers sized for each household member." },
  { id: "water-filter", category: "Water", name: "Appropriate water treatment backup", quantity: 1, unit: "method", basis: "household", criticality: 4, description: "Choose a filter, disinfectant, or boiling plan appropriate to local hazards; not every filter removes viruses or chemicals.", sourceLabel: "CDC personal-needs guidance", sourceUrl: CDC_PERSONAL_NEEDS },
  { id: "ready-meals", category: "Food", name: "Ready-to-eat meal equivalents", quantity: 9, unit: "meals", basis: "person", criticality: 5, description: "Three days of familiar foods that can be eaten with little or no cooking; include infant-safe and allergy-safe foods.", sourceLabel: "FEMA basic emergency supply checklist", sourceUrl: FEMA_CHECKLIST },
  { id: "manual-can-opener", category: "Food", name: "Manual can opener", quantity: 1, unit: "opener", basis: "household", criticality: 3, description: "Required if any emergency foods lack pull tabs." },
  { id: "utensils", category: "Food", name: "Cup and eating utensils", quantity: 1, unit: "set", basis: "person", criticality: 2, description: "Choose reusable, easy-to-clean items." },
  { id: "first-aid-kit", category: "Health & medication", name: "First aid kit", quantity: 1, unit: "kit", basis: "household", criticality: 5, description: "Include wound care, gloves, first-aid instructions, and household-specific supplies.", sourceLabel: "FEMA basic emergency supply checklist", sourceUrl: FEMA_CHECKLIST },
  { id: "prescription-meds", category: "Health & medication", name: "Prescription medication reserve", quantity: 1, unit: "7-day supply", basis: "person", criticality: 5, description: "Work with clinicians, pharmacists, insurance, and local rules. Include a medication list and storage plan.", sourceLabel: "CDC disability emergency kit guidance", sourceUrl: CDC_DISABILITY },
  { id: "medical-devices", category: "Health & medication", name: "Medical-device supplies and backup power", quantity: 1, unit: "plan", basis: "household", criticality: 5, description: "Customize for oxygen, refrigeration, mobility, hearing, communication, or other essential equipment." },
  { id: "otc-meds", category: "Health & medication", name: "Household over-the-counter medicines", quantity: 1, unit: "set", basis: "household", criticality: 3, description: "Choose age-appropriate products your household can safely use; check dates." },
  { id: "change-clothes", category: "Clothing & warmth", name: "Weather-appropriate clothing", quantity: 1, unit: "change", basis: "person", criticality: 3, description: "Seal dry layers and socks in a waterproof bag." },
  { id: "rain-protection", category: "Clothing & warmth", name: "Rain and wind protection", quantity: 1, unit: "poncho", basis: "person", criticality: 3, description: "Select for local seasons and likely evacuation conditions." },
  { id: "warmth", category: "Clothing & warmth", name: "Sleeping bag or warm blanket", quantity: 1, unit: "item", basis: "person", criticality: 4, description: "A thin reflective blanket may supplement—but should not automatically replace—adequate warmth." },
  { id: "sturdy-shoes", category: "Clothing & warmth", name: "Sturdy walking shoes", quantity: 1, unit: "pair", basis: "person", criticality: 3, description: "Keep appropriately sized footwear accessible." },
  { id: "flashlight", category: "Tools & communication", name: "Flashlight or headlamp", quantity: 1, unit: "light", basis: "person", criticality: 4, description: "Test regularly and keep compatible batteries." },
  { id: "emergency-radio", category: "Tools & communication", name: "Battery or hand-crank radio", quantity: 1, unit: "radio", basis: "household", criticality: 4, description: "Receive official instructions when mobile networks are unavailable.", sourceLabel: "FEMA basic emergency supply checklist", sourceUrl: FEMA_CHECKLIST },
  { id: "phone-power-bank", category: "Tools & communication", name: "Charged phone power bank", quantity: 1, unit: "power bank", basis: "household", criticality: 4, description: "Recharge it on a recurring schedule." },
  { id: "whistle", category: "Tools & communication", name: "Emergency whistle", quantity: 1, unit: "whistle", basis: "person", criticality: 3, description: "Attach it somewhere each person can reach." },
  { id: "particle-mask", category: "Tools & communication", name: "NIOSH-approved particulate respirator", quantity: 3, unit: "masks", basis: "person", criticality: 3, description: "Fit and suitability vary by person and hazard; follow public-health instructions." },
  { id: "local-map", category: "Tools & communication", name: "Local paper map", quantity: 1, unit: "map", basis: "household", criticality: 2, description: "Mark meeting places, evacuation routes, and important services." },
  { id: "document-copies", category: "Documents & sanitation", name: "Protected copies of key documents", quantity: 1, unit: "packet", basis: "household", criticality: 4, description: "Include contacts, identification, insurance, and relevant medical information; minimize sensitive data." },
  { id: "emergency-cash", category: "Documents & sanitation", name: "Small cash reserve", quantity: 1, unit: "reserve", basis: "household", criticality: 3, description: "Choose an amount suitable for your circumstances, using small bills." },
  { id: "sanitation-supplies", category: "Documents & sanitation", name: "Sanitation and hygiene supplies", quantity: 1, unit: "kit", basis: "person", criticality: 4, description: "Include soap, wipes, waste bags, toilet paper, and menstrual or continence supplies as needed." },
  { id: "extra-keys", category: "Documents & sanitation", name: "Extra home and vehicle keys", quantity: 1, unit: "set", basis: "household", criticality: 3, description: "Store securely with the kit." },
  { id: "infant-feeding", category: "Infant needs", name: "Infant feeding plan and supplies", quantity: 1, unit: "3-day supply", basis: "infant", criticality: 5, description: "Use safe, age-appropriate feeding supplies and account for water and cleaning needs." },
  { id: "infant-diapers", category: "Infant needs", name: "Diapers, wipes, and changing supplies", quantity: 1, unit: "3-day supply", basis: "infant", criticality: 4, description: "Size appropriately and rotate as the child grows." },
  { id: "infant-carrier", category: "Infant needs", name: "Infant carrier or safe transport plan", quantity: 1, unit: "carrier", basis: "infant", criticality: 4, description: "Plan for evacuation when strollers are impractical." },
  { id: "pet-supplies", category: "Pet needs", name: "Pet food, medicines, and care supplies", quantity: 1, unit: "3-day kit", basis: "pet", criticality: 5, description: "Include identification, leash or carrier, waste supplies, records, and familiar food." },
  { id: "pet-water", category: "Pet needs", name: "Portable pet water", quantity: 1, unit: "3-day supply", basis: "pet", criticality: 5, description: "Use veterinarian-informed needs; configure the larger pet-water reserve in the household profile." },
  { id: "vehicle-kit", category: "Vehicle needs", name: "Vehicle emergency kit", quantity: 1, unit: "kit", basis: "vehicle", criticality: 3, description: "Add seasonal clothing, visibility gear, phone power, water, and local travel needs." },
];

const countForBasis = (basis: Basis, profile: HouseholdProfile) => {
  const people = Math.max(1, profile.adults + profile.children + profile.infants);
  if (basis === "person") return people;
  if (basis === "infant") return profile.infants;
  if (basis === "pet") return profile.dogs + profile.cats;
  if (basis === "vehicle") return profile.vehicles;
  return 1;
};

const KitPage = () => {
  const {
    kitItems,
    initializeKitItems,
    updateKitItem,
    calculateProgress,
    preparednessData,
    addCustomSupplyItem,
  } = useSupply();
  const profile = preparednessData.householdProfile;
  const [dialogOpen, setDialogOpen] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customCategory, setCustomCategory] = useState("Household additions");
  const [customQuantity, setCustomQuantity] = useState(1);

  const activeDefinitions = useMemo(
    () =>
      KIT_DEFINITIONS.filter(definition => countForBasis(definition.basis, profile) > 0),
    [profile],
  );
  const standardItems = useMemo<SupplyItem[]>(
    () =>
      activeDefinitions.map(definition => ({
        id: definition.id,
        name: definition.name,
        category: definition.category,
        unit: definition.unit,
        recommendedAmount: definition.quantity * countForBasis(definition.basis, profile),
        currentAmount: 0,
        type: "kit",
        criticality: definition.criticality,
        guidanceLevel: definition.criticality >= 4 ? "essential" : "recommended",
        sourceLabel: definition.sourceLabel,
        sourceUrl: definition.sourceUrl,
      })),
    [activeDefinitions, profile],
  );

  useEffect(() => {
    initializeKitItems(standardItems);
  }, [initializeKitItems, standardItems]);

  const categories = useMemo(() => {
    const ordered = [...new Set([...activeDefinitions.map(item => item.category), ...kitItems.filter(item => item.isCustom).map(item => item.category)])];
    return ordered.map(category => ({
      category,
      items: kitItems.filter(item => item.category === category),
    }));
  }, [activeDefinitions, kitItems]);

  const addCustomItem = () => {
    if (!customName.trim() || customQuantity <= 0) return;
    addCustomSupplyItem("kit", {
      name: customName.trim(),
      category: customCategory,
      unit: "item",
      recommendedAmount: customQuantity,
      criticality: 2,
      guidanceLevel: "household-specific",
    });
    setCustomName("");
    setCustomQuantity(1);
    setDialogOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <header className="border-b bg-white pt-20">
        <div className="container mx-auto px-4 py-10 text-center sm:px-6">
          <h1 className="text-3xl font-bold text-slate-950 sm:text-4xl">Emergency kit builder</h1>
          <p className="mx-auto mt-4 max-w-3xl text-base text-slate-600 sm:text-lg">
            A household-aware starting list for at least three days—plus medication,
            communication, infant, pet, and vehicle needs that generic lists often miss.
          </p>
          <a href={FEMA_CHECKLIST} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center text-sm font-medium text-sky-700 hover:underline">
            Review FEMA’s source checklist <ExternalLink className="ml-1 h-3.5 w-3.5" />
          </a>
        </div>
      </header>

      <main className="container mx-auto flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-4">
          <aside className="min-w-0 space-y-5 lg:col-span-1">
            <HouseholdProfileCard />
            <Card><CardContent className="p-5">
              <div className="flex items-center justify-between"><span className="font-medium text-slate-700">Weighted completion</span><span className="text-2xl font-bold text-sky-700">{calculateProgress(kitItems)}%</span></div>
              <Progress value={calculateProgress(kitItems)} className="mt-3 h-2" />
              <p className="mt-3 text-xs text-slate-500">Life-safety items carry more weight, and every item is normalized before scoring.</p>
            </CardContent></Card>
          </aside>

          <section className="min-w-0 space-y-5 lg:col-span-3">
            <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center">
              <ShieldAlert className="h-5 w-5 shrink-0 text-red-700" />
              <p className="text-sm text-red-950">
                Three days is a minimum starting point. Follow evacuation orders and local public
                safety guidance. Medication, disability, infant, and pet needs may require longer
                reserves and professional planning.
              </p>
            </div>
            <div className="flex justify-end">
              <Button className="min-h-11" onClick={() => setDialogOpen(true)}><Plus className="mr-2 h-4 w-4" /> Add household item</Button>
            </div>
            <Accordion type="multiple" defaultValue={["Water", "Health & medication"]} className="space-y-4">
              {categories.map(({ category, items }) => (
                <AccordionItem key={category} value={category} className="overflow-hidden rounded-xl border bg-white shadow-sm">
                  <AccordionTrigger className="min-h-14 px-4 text-left hover:bg-slate-50 sm:px-6">{category}</AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-3 border-t bg-slate-50 p-3 sm:p-5">
                      {items.map(item => {
                        const definition = KIT_DEFINITIONS.find(entry => entry.id === item.id);
                        const progress = item.recommendedAmount > 0 ? Math.min(100, Math.round((item.currentAmount / item.recommendedAmount) * 100)) : 0;
                        return (
                          <div key={item.id} className="rounded-lg border bg-white p-4">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                              <div>
                                <h3 className="flex items-center font-semibold text-slate-950">
                                  {item.name}
                                  <InfoTooltip label={`About ${item.name}`}>{definition?.description || "A household-specific item."}</InfoTooltip>
                                </h3>
                                <p className="mt-1 text-sm text-slate-600">{definition?.description}</p>
                                {item.sourceLabel && item.sourceUrl && <a className="mt-2 inline-flex text-xs font-medium text-sky-700 hover:underline" href={item.sourceUrl} target="_blank" rel="noreferrer">{item.sourceLabel} <ExternalLink className="ml-1 h-3 w-3" /></a>}
                              </div>
                              <div className="shrink-0 text-sm font-semibold text-slate-800">Target: {item.recommendedAmount} {item.unit}</div>
                            </div>
                            <div className="mt-4 grid gap-3 sm:grid-cols-[auto_1fr_auto] sm:items-center">
                              <Label htmlFor={`kit-${item.id}`} className="text-sm text-slate-600">What I have</Label>
                              <Input id={`kit-${item.id}`} type="number" min="0" step="1" inputMode="numeric" className="h-11 w-full sm:w-28" value={item.currentAmount || ""} placeholder="0" onChange={event => updateKitItem(item.id, Math.max(0, Number(event.target.value) || 0))} />
                              <span className="text-sm font-medium text-slate-600">{progress}% ready</span>
                            </div>
                            <Progress value={progress} className="mt-3 h-2" />
                            <InventoryDetails itemId={item.id} itemName={item.name} type="kit" isCustom={item.isCustom} />
                          </div>
                        );
                      })}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        </div>
      </main>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add a household-specific item</DialogTitle><DialogDescription>Add needs such as assistive equipment, cultural or faith items, comfort objects, or local-hazard supplies.</DialogDescription></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label htmlFor="custom-kit-name">Item</Label><Input id="custom-kit-name" className="h-11" value={customName} onChange={event => setCustomName(event.target.value)} placeholder="Backup hearing-aid batteries" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><Label>Category</Label><Select value={customCategory} onValueChange={setCustomCategory}><SelectTrigger className="h-11"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Household additions">Household additions</SelectItem><SelectItem value="Health & medication">Health & medication</SelectItem><SelectItem value="Tools & communication">Tools & communication</SelectItem><SelectItem value="Documents & sanitation">Documents & sanitation</SelectItem></SelectContent></Select></div>
              <div className="space-y-2"><Label htmlFor="custom-kit-quantity">Quantity</Label><Input id="custom-kit-quantity" className="h-11" type="number" min="1" value={customQuantity} onChange={event => setCustomQuantity(Math.max(1, Number(event.target.value) || 1))} /></div>
            </div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button onClick={addCustomItem}>Add item</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <Footer />
    </div>
  );
};

export default KitPage;
