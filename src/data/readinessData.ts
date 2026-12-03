import type { LucideIcon } from "lucide-react";
import {
  Banknote,
  BatteryCharging,
  CookingPot,
  Droplets,
  HeartPulse,
  Home,
  MessageCircleMore,
  RadioTower,
  ShieldCheck,
  Soup,
  ThermometerSun,
  Users,
} from "lucide-react";
import type {
  HouseholdHazardId,
  HouseholdNeedId,
  PreparednessCapabilityId,
  ReadinessHorizon,
} from "@/contexts/SupplyContext";

export interface PreparednessCapabilityDefinition {
  id: PreparednessCapabilityId;
  title: string;
  shortTitle: string;
  description: string;
  firstAction: string;
  drill: string;
  sourceLabel: string;
  sourceUrl: string;
  reviewedAt: string;
  icon: LucideIcon;
  relatedHazards: HouseholdHazardId[];
  relatedNeeds?: HouseholdNeedId[];
}

export const READINESS_HORIZONS: Array<{
  days: ReadinessHorizon;
  label: string;
  name: string;
  description: string;
}> = [
  { days: 3, label: "72 hours", name: "Immediate", description: "A safe starting point for the first disruption." },
  { days: 14, label: "2 weeks", name: "Stable", description: "A practical household buffer when services are delayed." },
  { days: 30, label: "30 days", name: "Extended", description: "More resilience for regional or seasonal disruptions." },
  { days: 90, label: "90 days", name: "Advanced", description: "A gradual goal requiring replenishment, skills, and community." },
];

export const HOUSEHOLD_HAZARDS: Array<{
  id: HouseholdHazardId;
  label: string;
  description: string;
}> = [
  { id: "power-outage", label: "Power outage", description: "Lighting, refrigeration, charging, heating, or cooling could stop." },
  { id: "water-outage", label: "Water disruption", description: "Tap water may stop or become unsafe." },
  { id: "winter-storm", label: "Winter storm", description: "Cold, blocked roads, and frozen infrastructure." },
  { id: "extreme-heat", label: "Extreme heat", description: "Cooling and safe indoor temperatures may fail." },
  { id: "wildfire-smoke", label: "Smoke or poor air", description: "Outdoor air may be unsafe for sensitive people." },
  { id: "earthquake", label: "Earthquake", description: "Utilities, roads, structures, and communications may be damaged." },
  { id: "flood", label: "Flood or sewer backup", description: "Water, sanitation, and safe access may be affected." },
  { id: "evacuation", label: "Evacuation", description: "Your household may need to leave quickly." },
  { id: "income-loss", label: "Income disruption", description: "A financial emergency can interrupt normal household needs." },
];

export const HOUSEHOLD_NEEDS: Array<{
  id: HouseholdNeedId;
  label: string;
  description: string;
}> = [
  { id: "prescriptions", label: "Daily prescriptions", description: "Medication continuity needs a refill and records plan." },
  { id: "powered-medical-device", label: "Powered medical device", description: "A critical device depends on electricity or charging." },
  { id: "mobility-support", label: "Mobility or accessibility support", description: "Evacuation and daily routines need an accessible alternative." },
  { id: "temperature-sensitive-medication", label: "Refrigerated medication", description: "Medication requires a safe temperature plan." },
  { id: "infant-care", label: "Infant care", description: "Feeding, diapering, sanitation, and temperature needs are different." },
  { id: "pet-care", label: "Pets or service animals", description: "Water, food, medication, transport, and shelter need planning." },
];

export const PREPAREDNESS_CAPABILITIES: PreparednessCapabilityDefinition[] = [
  {
    id: "water",
    title: "Safe water",
    shortTitle: "Water",
    description: "Stored drinking water plus a realistic source, treatment, container, and rotation plan.",
    firstAction: "Store or inspect the first seven days of drinking water in food-grade containers.",
    drill: "Use only your planned stored water for one day and record what you underestimated.",
    sourceLabel: "CDC emergency water guidance",
    sourceUrl: "https://www.cdc.gov/water-emergency/about/how-to-create-and-store-an-emergency-water-supply.html",
    reviewedAt: "2026-10-28",
    icon: Droplets,
    relatedHazards: ["water-outage", "earthquake", "flood"],
    relatedNeeds: ["infant-care", "pet-care"],
  },
  {
    id: "food",
    title: "Food and nutrition",
    shortTitle: "Food",
    description: "Familiar meals with calories, protein, fat, dietary accommodations, water, and rotation considered together.",
    firstAction: "Choose three shelf-stable meals your household already eats and list every ingredient.",
    drill: "Prepare a complete day of meals from stored food without shopping.",
    sourceLabel: "USU Extension food storage",
    sourceUrl: "https://extension.usu.edu/preserve-the-harvest/research/food-storage-in-home",
    reviewedAt: "2026-10-28",
    icon: Soup,
    relatedHazards: ["power-outage", "winter-storm", "earthquake", "income-loss"],
    relatedNeeds: ["infant-care"],
  },
  {
    id: "cooking",
    title: "Cooking and fuel",
    shortTitle: "Cooking",
    description: "Meals, equipment, fuel consumption, ventilation, fire safety, and a no-cook fallback work as one system.",
    firstAction: "Cook one stored meal with your backup method outdoors or exactly as the manufacturer directs.",
    drill: "Measure the fuel used for three normal meals and estimate—not guess—your fuel duration.",
    sourceLabel: "CDC carbon monoxide safety",
    sourceUrl: "https://www.cdc.gov/natural-disasters/psa-toolkit/avoiding-carbon-monoxide-poisoning.html",
    reviewedAt: "2026-10-28",
    icon: CookingPot,
    relatedHazards: ["power-outage", "winter-storm", "earthquake"],
  },
  {
    id: "sanitation",
    title: "Sanitation and hygiene",
    shortTitle: "Sanitation",
    description: "Toileting, handwashing, waste disposal, diapers, menstrual needs, dental care, laundry, and pests are covered.",
    firstAction: "Build a temporary handwashing station and document the local waste-disposal instructions.",
    drill: "Set up the emergency toilet and handwashing station without using household plumbing.",
    sourceLabel: "CDC emergency hygiene guidance",
    sourceUrl: "https://www.cdc.gov/water-emergency/safety/guidelines-for-personal-hygiene-during-an-emergency.html",
    reviewedAt: "2026-10-28",
    icon: ShieldCheck,
    relatedHazards: ["water-outage", "earthquake", "flood"],
    relatedNeeds: ["infant-care", "mobility-support"],
  },
  {
    id: "medical",
    title: "Medical continuity",
    shortTitle: "Medical",
    description: "Prescriptions, records, powered equipment, refrigeration, mobility, first aid, and routes to professional care.",
    firstAction: "Create a current medication and equipment list, then discuss continuity with the appropriate clinician or pharmacist.",
    drill: "Walk through one day without normal power, refrigeration, transport, or pharmacy access.",
    sourceLabel: "Ready.gov disability and health planning",
    sourceUrl: "https://www.ready.gov/disability",
    reviewedAt: "2026-10-28",
    icon: HeartPulse,
    relatedHazards: ["power-outage", "winter-storm", "extreme-heat", "evacuation"],
    relatedNeeds: ["prescriptions", "powered-medical-device", "mobility-support", "temperature-sensitive-medication"],
  },
  {
    id: "temperature",
    title: "Safe temperature and air",
    shortTitle: "Temperature",
    description: "Cold, heat, smoke, ventilation, sheltering, alarms, and a clear leave-before-it-is-dangerous trigger.",
    firstAction: "Write the indoor temperature, air-quality, or alarm condition that means your household will leave.",
    drill: "Practice maintaining one safe room for four hours without normal heating or cooling.",
    sourceLabel: "Ready.gov extreme weather guidance",
    sourceUrl: "https://www.ready.gov/power-outages",
    reviewedAt: "2026-10-28",
    icon: ThermometerSun,
    relatedHazards: ["power-outage", "winter-storm", "extreme-heat", "wildfire-smoke"],
    relatedNeeds: ["infant-care", "temperature-sensitive-medication"],
  },
  {
    id: "power",
    title: "Critical backup power",
    shortTitle: "Power",
    description: "Critical loads are measured in watt-hours and matched to stored energy, safe generation, charging, and fuel.",
    firstAction: "List only critical devices and record their watts and hours of daily use.",
    drill: "Run critical devices from backup power for one evening and measure the energy used.",
    sourceLabel: "Ready.gov power outage guidance",
    sourceUrl: "https://www.ready.gov/power-outages",
    reviewedAt: "2026-10-28",
    icon: BatteryCharging,
    relatedHazards: ["power-outage", "winter-storm", "extreme-heat", "wildfire-smoke"],
    relatedNeeds: ["powered-medical-device", "temperature-sensitive-medication"],
  },
  {
    id: "communication",
    title: "Information and communication",
    shortTitle: "Communication",
    description: "Official alerts, radio, family contacts, reunification, paper records, maps, and charging have backups.",
    firstAction: "Choose an out-of-area contact and make sure every household member can reach them.",
    drill: "Run a family check-in using only the backup contact and printed plan.",
    sourceLabel: "Ready.gov family communication plan",
    sourceUrl: "https://www.ready.gov/plan",
    reviewedAt: "2026-10-28",
    icon: RadioTower,
    relatedHazards: ["power-outage", "earthquake", "evacuation", "wildfire-smoke"],
  },
  {
    id: "home-safety",
    title: "Home safety and evacuation",
    shortTitle: "Safety",
    description: "Smoke and CO alarms, extinguishers, utility shutoffs, escape routes, go-kits, transport, and evacuation triggers.",
    firstAction: "Test smoke and carbon-monoxide alarms and identify two ways out of the home.",
    drill: "Time a household evacuation to the meeting place with medications, mobility aids, and pets.",
    sourceLabel: "Ready.gov make a plan",
    sourceUrl: "https://www.ready.gov/plan",
    reviewedAt: "2026-10-28",
    icon: Home,
    relatedHazards: ["earthquake", "flood", "evacuation", "wildfire-smoke"],
    relatedNeeds: ["mobility-support", "infant-care", "pet-care"],
  },
  {
    id: "financial",
    title: "Financial continuity",
    shortTitle: "Finances",
    description: "Emergency savings, small cash, insurance, identification, account access, and income disruption are planned.",
    firstAction: "Place essential financial and identity records in a secure offline and waterproof backup.",
    drill: "Review one week of essential expenses and decide what would continue during an outage or income loss.",
    sourceLabel: "FEMA Emergency Financial First Aid Kit",
    sourceUrl: "https://www.ready.gov/financial-preparedness",
    reviewedAt: "2026-10-28",
    icon: Banknote,
    relatedHazards: ["evacuation", "income-loss"],
  },
  {
    id: "community",
    title: "Neighbors and community",
    shortTitle: "Community",
    description: "Trusted contacts, voluntary skills, welfare checks, local resources, and privacy boundaries strengthen the household plan.",
    firstAction: "Identify two trusted nearby contacts and agree on a simple check-in method.",
    drill: "Run a voluntary neighbor check-in without sharing household inventories or sensitive needs publicly.",
    sourceLabel: "FEMA Community Emergency Response Team",
    sourceUrl: "https://community.fema.gov/PreparednessCommunity/s/cert-trainings",
    reviewedAt: "2026-10-28",
    icon: Users,
    relatedHazards: ["power-outage", "water-outage", "winter-storm", "extreme-heat", "earthquake", "flood"],
  },
];

export const CAPABILITY_SCORE_LABELS = [
  "Not reviewed",
  "Major gap",
  "Started",
  "Functional",
  "Practiced",
] as const;

export const READINESS_DRILLS = [
  { id: "no-power-evening", title: "No-power evening", detail: "Use backup lighting, communication, meals, and charging for four hours.", category: "Skills" as const },
  { id: "water-day", title: "Stored-water day", detail: "Use only planned stored water for drinking, cooking, and basic hygiene for one day.", category: "Skills" as const },
  { id: "evacuation", title: "Ten-minute evacuation", detail: "Leave for the meeting place with people, medication, documents, mobility aids, and pets.", category: "Plan" as const },
  { id: "pantry-day", title: "No-shopping meal day", detail: "Prepare every meal from current storage and record missing ingredients, water, and fuel.", category: "Supplies" as const },
];

export const planningDaysLabel = (days: ReadinessHorizon) =>
  READINESS_HORIZONS.find(item => item.days === days)?.label || `${days} days`;

