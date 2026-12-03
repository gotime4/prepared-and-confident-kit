import type { LucideIcon } from "lucide-react";
import {
  BadgeDollarSign,
  BriefcaseBusiness,
  GraduationCap,
  HandHeart,
  HeartPulse,
  House,
  Languages,
  PackageCheck,
  RadioTower,
  ShieldCheck,
  Soup,
  Users,
} from "lucide-react";

export type ResourceCategory =
  | "Preparedness"
  | "Finances"
  | "Employment"
  | "Education"
  | "Well-being"
  | "Community";

export interface CuratedResource {
  id: string;
  title: string;
  organization: string;
  category: ResourceCategory;
  summary: string;
  whyItMatters: string;
  url: string;
  official: boolean;
  icon: LucideIcon;
  tags: string[];
}

export const CURATED_RESOURCES: CuratedResource[] = [
  {
    id: "ready-kit",
    title: "Build a Kit",
    organization: "Ready.gov",
    category: "Preparedness",
    summary: "A practical federal baseline for emergency supplies, medications, documents, power, and household needs.",
    whyItMatters: "A reliable starting point that is easy to adapt for apartments, children, older adults, and pets.",
    url: "https://www.ready.gov/kit",
    official: true,
    icon: PackageCheck,
    tags: ["kit", "family", "emergency"],
  },
  {
    id: "ready-plan",
    title: "Make a Family Plan",
    organization: "Ready.gov",
    category: "Preparedness",
    summary: "Communication, shelter, evacuation, accessibility, and reunification planning for households.",
    whyItMatters: "Supplies help, but a practiced plan is what helps people act together when normal communication fails.",
    url: "https://www.ready.gov/plan",
    official: true,
    icon: ShieldCheck,
    tags: ["plan", "communication", "evacuation"],
  },
  {
    id: "cert",
    title: "Community Emergency Response Team",
    organization: "FEMA",
    category: "Community",
    summary: "Local volunteer training in disaster preparedness, fire safety, light search and rescue, and team organization.",
    whyItMatters: "CERT is one of the best ways to turn household preparedness into useful, locally coordinated skills.",
    url: "https://community.fema.gov/PreparednessCommunity/s/cert-trainings",
    official: true,
    icon: RadioTower,
    tags: ["training", "volunteer", "local"],
  },
  {
    id: "usu-food",
    title: "Food Storage and Preservation",
    organization: "Utah State University Extension",
    category: "Preparedness",
    summary: "Evidence-based guidance for storing food, preserving safely, rotating inventory, and understanding shelf life.",
    whyItMatters: "University extension guidance is more specific and testable than most viral preparedness advice.",
    url: "https://extension.usu.edu/preserve-the-harvest/",
    official: true,
    icon: Soup,
    tags: ["food", "preservation", "rotation"],
  },
  {
    id: "church-courses",
    title: "Self-Reliance Courses",
    organization: "The Church of Jesus Christ of Latter-day Saints",
    category: "Community",
    summary: "Current course options for finances, employment, education, business, emotional resilience, English, and life skills.",
    whyItMatters: "Members and community participants can learn through official materials without RelianceHQ trying to recreate them.",
    url: "https://www.churchofjesuschrist.org/life/self-reliance/courses?lang=eng",
    official: true,
    icon: Users,
    tags: ["courses", "groups", "church"],
  },
  {
    id: "personal-finances",
    title: "Personal Finances for Self-Reliance",
    organization: "The Church of Jesus Christ of Latter-day Saints",
    category: "Finances",
    summary: "Official course material for budgeting, debt, savings, protection from hardship, and long-term stewardship.",
    whyItMatters: "Financial preparedness is often more immediately useful to a household than buying additional emergency equipment.",
    url: "https://www.churchofjesuschrist.org/life/self-reliance/personal-finances?lang=eng",
    official: true,
    icon: BadgeDollarSign,
    tags: ["budget", "debt", "savings"],
  },
  {
    id: "employment-services",
    title: "Employment Services",
    organization: "The Church of Jesus Christ of Latter-day Saints",
    category: "Employment",
    summary: "Employment resources, coaching, workshops, and job-search support available online and in many areas.",
    whyItMatters: "Specialists can point people toward qualified, current help rather than becoming the employment counselor themselves.",
    url: "https://www.churchofjesuschrist.org/life/employment-services?lang=eng",
    official: true,
    icon: BriefcaseBusiness,
    tags: ["jobs", "resume", "coaching"],
  },
  {
    id: "englishconnect",
    title: "EnglishConnect",
    organization: "The Church of Jesus Christ of Latter-day Saints",
    category: "Education",
    summary: "English-language learning supported by faith, practice, local groups, and online resources.",
    whyItMatters: "Language confidence can improve employment, education, relationships, and participation in the community.",
    url: "https://www.englishconnect.org/",
    official: true,
    icon: Languages,
    tags: ["english", "language", "education"],
  },
  {
    id: "byu-pathway",
    title: "BYU–Pathway Worldwide",
    organization: "Church Educational System",
    category: "Education",
    summary: "Online certificates and degrees designed around accessible, supported pathways to education and employment.",
    whyItMatters: "It gives specialists a concrete education option to share without evaluating someone’s private circumstances.",
    url: "https://www.byupathway.edu/",
    official: true,
    icon: GraduationCap,
    tags: ["college", "certificate", "online"],
  },
  {
    id: "emotional-resilience",
    title: "Finding Strength in the Lord",
    organization: "The Church of Jesus Christ of Latter-day Saints",
    category: "Well-being",
    summary: "Official emotional-resilience course information covering healthy thinking, stress, relationships, and coping skills.",
    whyItMatters: "It supports learning and connection while clearly remaining separate from professional mental-health treatment.",
    url: "https://www.churchofjesuschrist.org/life/self-reliance/emotional-resilience?lang=eng",
    official: true,
    icon: HeartPulse,
    tags: ["resilience", "stress", "relationships"],
  },
  {
    id: "211",
    title: "211 Community Resources",
    organization: "211",
    category: "Community",
    summary: "A searchable connection point for local food, housing, utility, health, transportation, and family services in the United States.",
    whyItMatters: "It can reveal legitimate local programs that are difficult to discover through a general web search.",
    url: "https://www.211.org/",
    official: false,
    icon: House,
    tags: ["local", "housing", "utilities", "food"],
  },
  {
    id: "justserve",
    title: "JustServe",
    organization: "JustServe",
    category: "Community",
    summary: "A community-service directory connecting volunteers with participating local organizations and projects.",
    whyItMatters: "Self-reliance includes the capacity to contribute, build relationships, and strengthen the community around us.",
    url: "https://www.justserve.org/",
    official: true,
    icon: HandHeart,
    tags: ["service", "volunteer", "community"],
  },
];

export interface LearningGuide {
  id: string;
  title: string;
  eyebrow: string;
  summary: string;
  time: string;
  route: string;
  category: ResourceCategory;
}

export const LEARNING_GUIDES: LearningGuide[] = [
  { id: "household-plan", title: "Create the plan before the emergency", eyebrow: "Start here", summary: "Contacts, meeting places, evacuation, special needs, and a practice schedule.", time: "12 min", route: "/family-emergency-plan", category: "Preparedness" },
  { id: "water", title: "How much water does your household need?", eyebrow: "Calculator", summary: "Build a practical target for people, pets, climate, sanitation, and storage constraints.", time: "8 min", route: "/water", category: "Preparedness" },
  { id: "pantry", title: "Build a pantry your family will actually eat", eyebrow: "Food storage", summary: "Choose a realistic duration, familiar meals, and a rotation rhythm that avoids waste.", time: "10 min", route: "/food", category: "Preparedness" },
  { id: "kit", title: "A better 72-hour kit", eyebrow: "Checklist", summary: "Prioritize documents, medication, communication, comfort, and mobility—not just survival gadgets.", time: "15 min", route: "/kit", category: "Preparedness" },
  { id: "pathways", title: "Choose one area of self-reliance to strengthen", eyebrow: "Private reflection", summary: "Review eight practical pathways and commit to one small action you can finish.", time: "7 min", route: "/pathways", category: "Community" },
  { id: "courses", title: "Find the right self-reliance course", eyebrow: "Official courses", summary: "Compare current course options and privately record what would be most useful.", time: "6 min", route: "/groups", category: "Education" },
];

export interface ActivityTemplate {
  id: string;
  title: string;
  theme: string;
  description: string;
  supplies: string[];
  agenda: { minutes: number; title: string; detail: string }[];
  takeHome: string;
}

export const ACTIVITY_TEMPLATES: ActivityTemplate[] = [
  {
    id: "family-plan-night",
    title: "Family emergency plan workshop",
    theme: "Preparedness",
    description: "Help each household leave with contacts, meeting places, and one scheduled practice.",
    supplies: ["Printed plan worksheets or phones", "Local evacuation-zone information", "Pens", "QR code to the RelianceHQ plan"],
    agenda: [
      { minutes: 5, title: "Welcome and purpose", detail: "Preparedness should create calm, not fear." },
      { minutes: 10, title: "What plans need", detail: "Contacts, reunification, evacuation, shelter, accessibility, and pets." },
      { minutes: 20, title: "Household work time", detail: "Participants complete their own private plans; no one collects them." },
      { minutes: 10, title: "Scenario check", detail: "Walk through a power outage or evacuation and identify one gap." },
      { minutes: 5, title: "Commit and close", detail: "Choose a date to practice and one person to inform." },
    ],
    takeHome: "Practice the communication plan once this month and update anything that did not work.",
  },
  {
    id: "water-lab",
    title: "Water storage reality lab",
    theme: "Preparedness",
    description: "Move from abstract gallon totals to safe containers, storage locations, treatment, and rotation.",
    supplies: ["Several container types", "Measuring pitcher", "Unscented household bleach label for discussion", "Water calculator QR code"],
    agenda: [
      { minutes: 5, title: "Start with local risk", detail: "Discuss the most likely causes of interrupted water service." },
      { minutes: 10, title: "Calculate", detail: "Each household estimates a starting target for people and pets." },
      { minutes: 15, title: "Container comparison", detail: "Compare weight, portability, food-grade materials, cost, and storage." },
      { minutes: 10, title: "Treatment boundaries", detail: "Use current official public-health instructions; avoid improvised claims." },
      { minutes: 5, title: "One-week challenge", detail: "Choose the first container or improve one storage location." },
    ],
    takeHome: "Store or inspect one week of water before expanding the goal.",
  },
  {
    id: "pantry-challenge",
    title: "Build-and-rotate pantry challenge",
    theme: "Nutrition",
    description: "Create a food plan around familiar meals, a sustainable budget, and regular use.",
    supplies: ["Meal-planning worksheet", "Sample shelf-stable ingredients", "Markers", "Food calculator QR code"],
    agenda: [
      { minutes: 5, title: "Why rotation wins", detail: "A smaller pantry you eat is more useful than forgotten bulk food." },
      { minutes: 15, title: "Three dependable meals", detail: "Households choose meals they already like and can prepare during disruption." },
      { minutes: 10, title: "Find the gaps", detail: "List required ingredients, water, fuel, dietary accommodations, and equipment." },
      { minutes: 10, title: "Budget the next month", detail: "Choose a small repeatable purchasing amount." },
      { minutes: 5, title: "Rotation commitment", detail: "Put one stored meal on next week’s menu." },
    ],
    takeHome: "Cook one complete meal from stored ingredients and record what was missing.",
  },
  {
    id: "resource-fair",
    title: "Local self-reliance resource fair",
    theme: "Community",
    description: "Connect people with current public and official resources without collecting private needs or case notes.",
    supplies: ["Verified resource cards", "Category signs", "Course information", "Private take-home interest cards"],
    agenda: [
      { minutes: 10, title: "Open resource browsing", detail: "Participants explore employment, education, preparedness, and community tables." },
      { minutes: 10, title: "Two-minute resource spotlights", detail: "Explain what each provider offers and how to verify current eligibility." },
      { minutes: 15, title: "Private planning", detail: "Each person chooses resources to contact; organizers do not collect selections." },
      { minutes: 10, title: "Course overview", detail: "Share official self-reliance course options and how groups work." },
      { minutes: 5, title: "Next action", detail: "Everyone writes one call, application, or conversation to complete." },
    ],
    takeHome: "Contact one verified resource and confirm the information is still current.",
  },
];
