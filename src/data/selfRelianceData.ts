import type { SelfReliancePathwayId } from "@/contexts/SupplyContext";

export interface SelfReliancePathwayDefinition {
  id: SelfReliancePathwayId;
  title: string;
  shortTitle: string;
  description: string;
  examples: string[];
  suggestedAction: string;
  appRoute?: string;
  sourceUrl: string;
}

export const SELF_RELIANCE_PATHWAYS: SelfReliancePathwayDefinition[] = [
  {
    id: "emergency-preparedness",
    title: "Emergency preparedness",
    shortTitle: "Preparedness",
    description: "Prepare for local disruptions with practical household plans and supplies.",
    examples: ["Food and water", "Emergency kits", "Communication plans", "Home safety and drills"],
    suggestedAction: "Choose one household emergency plan field or critical supply to complete.",
    appRoute: "/dashboard",
    sourceUrl:
      "https://www.churchofjesuschrist.org/bc/content/shared/english/life-help/Temporal-Preparedness-Guide-NANE-Area-Guide.pdf",
  },
  {
    id: "personal-finances",
    title: "Personal finances",
    shortTitle: "Finances",
    description: "Build stable habits for budgeting, emergencies, debt, and long-term stewardship.",
    examples: ["Budgeting", "Emergency savings", "Debt planning", "Protecting against hardship"],
    suggestedAction: "Schedule a private household review of one month of income and expenses.",
    sourceUrl:
      "https://www.churchofjesuschrist.org/life/self-reliance/personal-finances?lang=eng",
  },
  {
    id: "employment",
    title: "Employment and better work",
    shortTitle: "Employment",
    description: "Strengthen job-search skills, professional networks, and work opportunities.",
    examples: ["Résumé and skills", "Job-search plan", "Interview practice", "Professional connections"],
    suggestedAction: "Write one measurable employment action you can complete this week.",
    sourceUrl:
      "https://www.churchofjesuschrist.org/self-reliance/course-materials/find-a-better-job?lang=eng",
  },
  {
    id: "education",
    title: "Education and language",
    shortTitle: "Education",
    description: "Plan education, training, and language development that leads toward better work.",
    examples: ["Education plan", "Training programs", "EnglishConnect", "BYU–Pathway and local options"],
    suggestedAction: "Identify one program, credential, or application deadline to research.",
    sourceUrl:
      "https://www.churchofjesuschrist.org/life/education/what-education-resources-does-the-church-offer?lang=eng",
  },
  {
    id: "emotional-resilience",
    title: "Emotional resilience",
    shortTitle: "Resilience",
    description: "Develop healthy coping skills, relationships, and strength in the Lord.",
    examples: ["Healthy thinking", "Managing stress", "Relationships", "Knowing when to seek professional help"],
    suggestedAction: "Choose one healthy coping practice to use and review this week.",
    sourceUrl:
      "https://www.churchofjesuschrist.org/life/self-reliance/emotional-resilience?lang=eng",
  },
  {
    id: "nutrition-health",
    title: "Nutrition and household health",
    shortTitle: "Health",
    description: "Support daily well-being through realistic nutrition and health preparedness.",
    examples: ["Familiar meals", "Dietary needs", "Medication readiness", "Healthy household routines"],
    suggestedAction: "Plan one affordable, familiar, shelf-stable meal your household will rotate.",
    sourceUrl:
      "https://www.churchofjesuschrist.org/study/manual/general-handbook/22-providing-for-temporal-needs?lang=eng",
  },
  {
    id: "household-stability",
    title: "Household stability and resources",
    shortTitle: "Stability",
    description: "Identify practical support for housing, transport, childcare, healthcare, and other needs.",
    examples: ["Housing", "Transportation", "Childcare", "Government and community resources"],
    suggestedAction: "Verify one local resource before you need it and save the current contact information.",
    sourceUrl:
      "https://www.churchofjesuschrist.org/study/manual/general-handbook/22-providing-for-temporal-needs?lang=eng",
  },
  {
    id: "service-capacity",
    title: "Service, skills, and contribution",
    shortTitle: "Service",
    description: "Recognize strengths, skills, and time that can bless family and community.",
    examples: ["Mentoring", "Practical skills", "Volunteer service", "Community connections"],
    suggestedAction: "Write down one skill you could voluntarily use to strengthen someone else.",
    sourceUrl: "https://www.justserve.org/",
  },
];

export interface SelfRelianceCourseDefinition {
  id: string;
  pathwayId: SelfReliancePathwayId;
  title: string;
  summary: string;
  duration: string;
  officialUrl: string;
}

export const SELF_RELIANCE_COURSES: SelfRelianceCourseDefinition[] = [
  {
    id: "emotional-resilience",
    pathwayId: "emotional-resilience",
    title: "Finding Strength in the Lord: Emotional Resilience",
    summary: "Healthy thinking, stress, sadness, relationships, coping skills, and faith in Jesus Christ.",
    duration: "Usually 10 weekly sessions",
    officialUrl:
      "https://www.churchofjesuschrist.org/life/self-reliance/emotional-resilience?lang=eng",
  },
  {
    id: "personal-finances",
    pathwayId: "personal-finances",
    title: "Personal Finances for Self-Reliance",
    summary: "Budgeting, debt, financial hardship, savings, and long-term stewardship.",
    duration: "Usually 12 weekly sessions",
    officialUrl:
      "https://www.churchofjesuschrist.org/life/self-reliance/personal-finances?lang=eng",
  },
  {
    id: "find-better-job",
    pathwayId: "employment",
    title: "Find a Better Job",
    summary: "Job-search strategy, networking, résumé work, interviews, and accountable weekly action.",
    duration: "Course or accelerated workshop",
    officialUrl:
      "https://www.churchofjesuschrist.org/self-reliance/course-materials/find-a-better-job?lang=eng",
  },
  {
    id: "education-better-work",
    pathwayId: "education",
    title: "Education for Better Work",
    summary: "Choose training wisely, plan costs, and connect education to realistic employment.",
    duration: "Usually 12 weekly sessions",
    officialUrl:
      "https://www.churchofjesuschrist.org/self-reliance/course-materials/education-for-better-work?lang=eng",
  },
  {
    id: "starting-growing-business",
    pathwayId: "employment",
    title: "Starting and Growing My Business",
    summary: "Business planning, customers, profitability, cash flow, and weekly commitments.",
    duration: "Usually 12 weekly sessions",
    officialUrl:
      "https://www.churchofjesuschrist.org/self-reliance/course-materials/starting-and-growing-my-business?lang=eng",
  },
  {
    id: "englishconnect",
    pathwayId: "education",
    title: "EnglishConnect",
    summary: "English-language learning supported by faith, practice, and community.",
    duration: "Varies by local group",
    officialUrl: "https://www.englishconnect.org/",
  },
];

export const confidenceLabels = [
  "Not assessed",
  "Needs attention",
  "Getting started",
  "Making progress",
  "Confident",
] as const;
