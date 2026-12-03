import React, { createContext, useContext, useState, useEffect, ReactNode, useRef, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { fetchUserData, saveUserData } from '@/utils/apiUtils';
import { toast } from "@/components/ui/use-toast";
import { buildShoppingPlan } from '@/utils/shoppingPlan';

// Types for our supply items
export interface SupplyItem {
  id: string;
  name: string;
  recommendedAmount: number;
  currentAmount: number;
  unit: string;
  category: string;
  type: 'food' | 'kit';
  isCustom?: boolean;
  criticality?: 1 | 2 | 3 | 4 | 5;
  guidanceLevel?: 'essential' | 'recommended' | 'household-specific';
  sourceLabel?: string;
  sourceUrl?: string;
  consumptionRatePerWeek?: number;
}

export interface InventoryItemMetadata {
  countedAt?: string;
  packageSize?: number;
  packageCost?: number;
  regularlyUsed?: boolean;
  expirationDate?: string;
  storageLocation?: string;
  lastReviewedAt?: string;
  notes?: string;
}

export interface MaintenanceTask {
  id: string;
  title: string;
  category: 'Supplies' | 'Plan' | 'Safety' | 'Skills';
  dueDate: string;
  completed: boolean;
  completedAt?: string;
}

export interface EmergencyPlanData {
  householdName: string;
  primaryContactName: string;
  primaryContactPhone: string;
  outOfAreaContactName: string;
  outOfAreaContactPhone: string;
  nearHomeMeetingPlace: string;
  awayMeetingPlace: string;
  evacuationNotes: string;
  specialNeedsNotes: string;
  emergencyNotes: string;
  lastReviewedAt?: string;
}

export interface PreparednessSnapshot {
  date: string;
  score: number;
}

export interface HouseholdProfile {
  adults: number;
  children: number;
  infants: number;
  dogs: number;
  cats: number;
  vehicles: number;
  homeWaterDays: number;
  pantryWeeks: number;
  longTermMonths: number;
  extraWaterPercent: number;
  petWaterGallonsPerDay: number;
}

export type ReadinessHorizon = 3 | 14 | 30 | 90;

export type HouseholdHazardId =
  | 'power-outage'
  | 'water-outage'
  | 'winter-storm'
  | 'extreme-heat'
  | 'wildfire-smoke'
  | 'earthquake'
  | 'flood'
  | 'evacuation'
  | 'income-loss';

export type HouseholdNeedId =
  | 'prescriptions'
  | 'powered-medical-device'
  | 'mobility-support'
  | 'temperature-sensitive-medication'
  | 'infant-care'
  | 'pet-care';

export type PreparednessCapabilityId =
  | 'water'
  | 'food'
  | 'cooking'
  | 'sanitation'
  | 'medical'
  | 'temperature'
  | 'power'
  | 'communication'
  | 'home-safety'
  | 'financial'
  | 'community';

export interface ReadinessProfile {
  targetDays: ReadinessHorizon;
  dwelling: 'not-set' | 'apartment' | 'house' | 'rural' | 'other';
  climate: 'not-set' | 'cold' | 'hot' | 'mixed' | 'mild';
  storageSpace: 'not-set' | 'limited' | 'moderate' | 'ample';
  hazards: HouseholdHazardId[];
  needs: HouseholdNeedId[];
  capabilityScores: Record<PreparednessCapabilityId, 0 | 1 | 2 | 3 | 4>;
  storedWaterGallons: number;
  storedFoodCalories: number;
  cookingFuelDays: number;
  sanitationDays: number;
  medicationDays: number;
  criticalPowerWhPerDay: number;
  backupPowerWh: number;
  dailyRechargeWh: number;
  onboardingComplete: boolean;
  updatedAt?: string;
}

export type SelfReliancePathwayId =
  | 'emergency-preparedness'
  | 'personal-finances'
  | 'employment'
  | 'education'
  | 'emotional-resilience'
  | 'nutrition-health'
  | 'household-stability'
  | 'service-capacity';

export interface PathwayAssessment {
  confidence: 0 | 1 | 2 | 3 | 4;
  isPriority: boolean;
  updatedAt?: string;
}

export interface SelfRelianceGoal {
  id: string;
  pathwayId: SelfReliancePathwayId;
  title: string;
  nextAction: string;
  dueDate?: string;
  completed: boolean;
  createdAt: string;
  completedAt?: string;
}

export type CourseInterestStatus =
  | 'not-selected'
  | 'interested'
  | 'enrolled'
  | 'completed';

export interface CourseInterest {
  status: CourseInterestStatus;
  formatPreference: 'no-preference' | 'in-person' | 'online' | 'hybrid';
  updatedAt?: string;
}

export interface PilotPreferences {
  allowAnonymousAggregation: boolean;
  allowGroupContact: boolean;
  allowSuccessStoryContact: boolean;
  preferredLanguage: string;
  updatedAt?: string;
}

export type LocalResourceCategory =
  | 'Employment'
  | 'Education'
  | 'Food'
  | 'Housing'
  | 'Childcare'
  | 'Transportation'
  | 'Health'
  | 'Emergency'
  | 'Other';

export interface LocalResource {
  id: string;
  name: string;
  category: LocalResourceCategory;
  description: string;
  phone?: string;
  url?: string;
  eligibilityNotes?: string;
  lastVerifiedAt?: string;
  createdAt: string;
}

export interface PreparednessData {
  monthlyBudget: number;
  inventoryMetadata: Record<string, InventoryItemMetadata>;
  maintenanceTasks: MaintenanceTask[];
  emergencyPlan: EmergencyPlanData;
  history: PreparednessSnapshot[];
  householdProfile: HouseholdProfile;
  readinessProfile: ReadinessProfile;
  pathwayAssessments: Record<SelfReliancePathwayId, PathwayAssessment>;
  selfRelianceGoals: SelfRelianceGoal[];
  courseInterests: Record<string, CourseInterest>;
  pilotPreferences: PilotPreferences;
  localResources: LocalResource[];
}

// Context interface
interface SupplyContextType {
  foodItems: SupplyItem[];
  kitItems: SupplyItem[];
  peopleCount: number;
  setPeopleCount: (count: number) => void;
  kitPeopleCount: number;
  setKitPeopleCount: (count: number) => void;
  updateFoodItem: (id: string, amount: number) => void;
  updateKitItem: (id: string, amount: number, recommendedAmount?: number) => void;
  initializeFoodItems: (items: SupplyItem[]) => void;
  initializeKitItems: (items: SupplyItem[]) => void;
  updateFoodItemsRecommendedAmounts: (items: SupplyItem[]) => void;
  calculateProgress: (items: SupplyItem[]) => number;
  getPriorities: () => SupplyItem[];
  getCompletedCount: () => { complete: number, inProgress: number, notStarted: number };
  getOverallScore: () => number;
  isSyncing: boolean;
  lastSavedAt: string | null;
  lastSyncedAt: string | null;
  syncError: boolean;
  preparednessData: PreparednessData;
  updateHouseholdProfile: (updates: Partial<HouseholdProfile>) => void;
  updateReadinessProfile: (updates: Partial<ReadinessProfile>) => void;
  updateCapabilityScore: (id: PreparednessCapabilityId, score: 0 | 1 | 2 | 3 | 4) => void;
  updatePathwayAssessment: (
    id: SelfReliancePathwayId,
    updates: Partial<PathwayAssessment>,
  ) => void;
  addSelfRelianceGoal: (
    goal: Pick<SelfRelianceGoal, 'pathwayId' | 'title' | 'nextAction' | 'dueDate'>,
  ) => void;
  updateSelfRelianceGoal: (
    id: string,
    updates: Partial<Pick<SelfRelianceGoal, 'title' | 'nextAction' | 'dueDate'>>,
  ) => void;
  toggleSelfRelianceGoal: (id: string) => void;
  deleteSelfRelianceGoal: (id: string) => void;
  updateCourseInterest: (courseId: string, updates: Partial<CourseInterest>) => void;
  updatePilotPreferences: (updates: Partial<PilotPreferences>) => void;
  addLocalResource: (
    resource: Pick<
      LocalResource,
      'name' | 'category' | 'description' | 'phone' | 'url' | 'eligibilityNotes'
    >,
  ) => void;
  updateLocalResource: (id: string, updates: Partial<LocalResource>) => void;
  deleteLocalResource: (id: string) => void;
  markLocalResourceVerified: (id: string) => void;
  updateInventoryMetadata: (id: string, updates: Partial<InventoryItemMetadata>) => void;
  updateCustomTarget: (type: 'food' | 'kit', id: string, target: number) => void;
  setMonthlyBudget: (amount: number) => void;
  addMaintenanceTask: (task: Omit<MaintenanceTask, 'id' | 'completed'>) => void;
  toggleMaintenanceTask: (id: string) => void;
  deleteMaintenanceTask: (id: string) => void;
  updateEmergencyPlan: (updates: Partial<EmergencyPlanData>) => void;
  recordPreparednessSnapshot: () => void;
  addCustomSupplyItem: (
    type: 'food' | 'kit',
    item: Pick<SupplyItem, 'name' | 'recommendedAmount' | 'unit' | 'category'> &
      Partial<
        Pick<
          SupplyItem,
          | 'criticality'
          | 'guidanceLevel'
          | 'sourceLabel'
          | 'sourceUrl'
          | 'consumptionRatePerWeek'
          | 'currentAmount'
        >
      >
  ) => void;
  removeSupplyItem: (type: 'food' | 'kit', id: string) => void;
}

const SupplyContext = createContext<SupplyContextType | undefined>(undefined);

export const useSupply = () => {
  const context = useContext(SupplyContext);
  if (context === undefined) {
    throw new Error('useSupply must be used within a SupplyProvider');
  }
  return context;
};

interface SupplyProviderProps {
  children: ReactNode;
}

const addMonths = (months: number) => {
  const date = new Date();
  date.setMonth(date.getMonth() + months);
  return date.toISOString().slice(0, 10);
};

const pathwayIds: SelfReliancePathwayId[] = [
  'emergency-preparedness',
  'personal-finances',
  'employment',
  'education',
  'emotional-resilience',
  'nutrition-health',
  'household-stability',
  'service-capacity',
];

const capabilityIds: PreparednessCapabilityId[] = [
  'water',
  'food',
  'cooking',
  'sanitation',
  'medical',
  'temperature',
  'power',
  'communication',
  'home-safety',
  'financial',
  'community',
];

const hazardIds: HouseholdHazardId[] = [
  'power-outage',
  'water-outage',
  'winter-storm',
  'extreme-heat',
  'wildfire-smoke',
  'earthquake',
  'flood',
  'evacuation',
  'income-loss',
];

const needIds: HouseholdNeedId[] = [
  'prescriptions',
  'powered-medical-device',
  'mobility-support',
  'temperature-sensitive-medication',
  'infant-care',
  'pet-care',
];

const createDefaultCapabilityScores = (): ReadinessProfile['capabilityScores'] =>
  Object.fromEntries(capabilityIds.map(id => [id, 0])) as ReadinessProfile['capabilityScores'];

const createDefaultReadinessProfile = (): ReadinessProfile => ({
  targetDays: 14,
  dwelling: 'not-set',
  climate: 'not-set',
  storageSpace: 'not-set',
  hazards: [],
  needs: [],
  capabilityScores: createDefaultCapabilityScores(),
  storedWaterGallons: 0,
  storedFoodCalories: 0,
  cookingFuelDays: 0,
  sanitationDays: 0,
  medicationDays: 0,
  criticalPowerWhPerDay: 0,
  backupPowerWh: 0,
  dailyRechargeWh: 0,
  onboardingComplete: false,
});

const createDefaultPathwayAssessments = (): Record<
  SelfReliancePathwayId,
  PathwayAssessment
> =>
  Object.fromEntries(
    pathwayIds.map(id => [id, { confidence: 0, isPriority: false }]),
  ) as Record<SelfReliancePathwayId, PathwayAssessment>;

const createDefaultPreparednessData = (): PreparednessData => ({
  monthlyBudget: 25,
  inventoryMetadata: {},
  maintenanceTasks: [
    {
      id: 'review-emergency-kit',
      title: 'Review 72-hour kit and replace expired items',
      category: 'Supplies',
      dueDate: addMonths(1),
      completed: false,
    },
    {
      id: 'practice-family-plan',
      title: 'Practice the family communication plan',
      category: 'Plan',
      dueDate: addMonths(2),
      completed: false,
    },
    {
      id: 'test-safety-equipment',
      title: 'Test flashlights, alarms, and backup batteries',
      category: 'Safety',
      dueDate: addMonths(1),
      completed: false,
    },
  ],
  emergencyPlan: {
    householdName: '',
    primaryContactName: '',
    primaryContactPhone: '',
    outOfAreaContactName: '',
    outOfAreaContactPhone: '',
    nearHomeMeetingPlace: '',
    awayMeetingPlace: '',
    evacuationNotes: '',
    specialNeedsNotes: '',
    emergencyNotes: '',
  },
  history: [],
  householdProfile: {
    adults: 1,
    children: 0,
    infants: 0,
    dogs: 0,
    cats: 0,
    vehicles: 1,
    homeWaterDays: 14,
    pantryWeeks: 12,
    longTermMonths: 3,
    extraWaterPercent: 0,
    petWaterGallonsPerDay: 0,
  },
  readinessProfile: createDefaultReadinessProfile(),
  pathwayAssessments: createDefaultPathwayAssessments(),
  selfRelianceGoals: [],
  courseInterests: {},
  pilotPreferences: {
    allowAnonymousAggregation: false,
    allowGroupContact: false,
    allowSuccessStoryContact: false,
    preferredLanguage: 'English',
  },
  localResources: [],
});

const normalizePreparednessData = (
  value?: Partial<PreparednessData>,
  legacyPeopleCount = 1,
): PreparednessData => {
  const defaults = createDefaultPreparednessData();
  const fallbackPeopleCount = Math.max(
    1,
    Number.isFinite(legacyPeopleCount) ? Math.floor(legacyPeopleCount) : 1,
  );
  const householdProfile = value?.householdProfile
    ? {
        ...defaults.householdProfile,
        ...value.householdProfile,
      }
    : {
        ...defaults.householdProfile,
        adults: fallbackPeopleCount,
      };
  const pathwayAssessments = createDefaultPathwayAssessments();
  for (const id of pathwayIds) {
    const assessment = value?.pathwayAssessments?.[id];
    pathwayAssessments[id] = {
      confidence: Math.max(
        0,
        Math.min(4, Math.floor(Number(assessment?.confidence) || 0)),
      ) as PathwayAssessment['confidence'],
      isPriority: Boolean(assessment?.isPriority),
      updatedAt: assessment?.updatedAt,
    };
  }

  const incomingReadiness = value?.readinessProfile;
  const readinessDefaults = createDefaultReadinessProfile();
  const allowedHorizons: ReadinessHorizon[] = [3, 14, 30, 90];
  const requestedHorizon = Number(incomingReadiness?.targetDays);
  const capabilityScores = createDefaultCapabilityScores();
  for (const id of capabilityIds) {
    capabilityScores[id] = Math.max(
      0,
      Math.min(4, Math.floor(Number(incomingReadiness?.capabilityScores?.[id]) || 0)),
    ) as 0 | 1 | 2 | 3 | 4;
  }
  const readinessProfile: ReadinessProfile = {
    ...readinessDefaults,
    ...(incomingReadiness || {}),
    dwelling: ['not-set', 'apartment', 'house', 'rural', 'other'].includes(String(incomingReadiness?.dwelling))
      ? incomingReadiness!.dwelling
      : readinessDefaults.dwelling,
    climate: ['not-set', 'cold', 'hot', 'mixed', 'mild'].includes(String(incomingReadiness?.climate))
      ? incomingReadiness!.climate
      : readinessDefaults.climate,
    storageSpace: ['not-set', 'limited', 'moderate', 'ample'].includes(String(incomingReadiness?.storageSpace))
      ? incomingReadiness!.storageSpace
      : readinessDefaults.storageSpace,
    targetDays: allowedHorizons.includes(requestedHorizon as ReadinessHorizon)
      ? (requestedHorizon as ReadinessHorizon)
      : readinessDefaults.targetDays,
    hazards: Array.isArray(incomingReadiness?.hazards)
      ? incomingReadiness.hazards.filter(id => hazardIds.includes(id)).slice(0, hazardIds.length)
      : [],
    needs: Array.isArray(incomingReadiness?.needs)
      ? incomingReadiness.needs.filter(id => needIds.includes(id)).slice(0, needIds.length)
      : [],
    capabilityScores,
    storedWaterGallons: Math.max(0, Number(incomingReadiness?.storedWaterGallons) || 0),
    storedFoodCalories: Math.max(0, Number(incomingReadiness?.storedFoodCalories) || 0),
    cookingFuelDays: Math.max(0, Math.floor(Number(incomingReadiness?.cookingFuelDays) || 0)),
    sanitationDays: Math.max(0, Math.floor(Number(incomingReadiness?.sanitationDays) || 0)),
    medicationDays: Math.max(0, Math.floor(Number(incomingReadiness?.medicationDays) || 0)),
    criticalPowerWhPerDay: Math.max(0, Number(incomingReadiness?.criticalPowerWhPerDay) || 0),
    backupPowerWh: Math.max(0, Number(incomingReadiness?.backupPowerWh) || 0),
    dailyRechargeWh: Math.max(0, Number(incomingReadiness?.dailyRechargeWh) || 0),
    onboardingComplete: Boolean(incomingReadiness?.onboardingComplete),
  };

  return {
    ...defaults,
    ...value,
    inventoryMetadata: value?.inventoryMetadata || {},
    maintenanceTasks:
      Array.isArray(value?.maintenanceTasks) && value.maintenanceTasks.length > 0
        ? value.maintenanceTasks
        : defaults.maintenanceTasks,
    emergencyPlan: {
      ...defaults.emergencyPlan,
      ...(value?.emergencyPlan || {}),
    },
    history: Array.isArray(value?.history) ? value.history.slice(-24) : [],
    pathwayAssessments,
    readinessProfile,
    selfRelianceGoals: Array.isArray(value?.selfRelianceGoals)
      ? value.selfRelianceGoals
          .filter(goal => goal && pathwayIds.includes(goal.pathwayId))
          .map(goal => ({
            ...goal,
            title: String(goal.title || '').slice(0, 160),
            nextAction: String(goal.nextAction || '').slice(0, 300),
            completed: Boolean(goal.completed),
          }))
          .slice(-100)
      : [],
    courseInterests:
      value?.courseInterests && typeof value.courseInterests === 'object'
        ? value.courseInterests
        : {},
    pilotPreferences: {
      ...defaults.pilotPreferences,
      ...(value?.pilotPreferences || {}),
      allowAnonymousAggregation: Boolean(
        value?.pilotPreferences?.allowAnonymousAggregation,
      ),
      allowGroupContact: Boolean(value?.pilotPreferences?.allowGroupContact),
      allowSuccessStoryContact: Boolean(
        value?.pilotPreferences?.allowSuccessStoryContact,
      ),
      preferredLanguage: String(
        value?.pilotPreferences?.preferredLanguage || 'English',
      ).slice(0, 60),
    },
    localResources: Array.isArray(value?.localResources)
      ? value.localResources
          .filter(resource => resource && resource.name)
          .map(resource => ({
            ...resource,
            name: String(resource.name).slice(0, 160),
            description: String(resource.description || '').slice(0, 500),
            phone: resource.phone ? String(resource.phone).slice(0, 80) : undefined,
            url: resource.url ? String(resource.url).slice(0, 500) : undefined,
            eligibilityNotes: resource.eligibilityNotes
              ? String(resource.eligibilityNotes).slice(0, 500)
              : undefined,
          }))
          .slice(-250)
      : [],
    householdProfile: {
      adults: Math.max(0, Math.floor(householdProfile.adults || 0)),
      children: Math.max(0, Math.floor(householdProfile.children || 0)),
      infants: Math.max(0, Math.floor(householdProfile.infants || 0)),
      dogs: Math.max(0, Math.floor(householdProfile.dogs || 0)),
      cats: Math.max(0, Math.floor(householdProfile.cats || 0)),
      vehicles: Math.max(0, Math.floor(householdProfile.vehicles || 0)),
      homeWaterDays: Math.max(3, Math.floor(householdProfile.homeWaterDays || 14)),
      pantryWeeks: Math.max(1, Math.floor(householdProfile.pantryWeeks || 12)),
      longTermMonths: Math.max(1, Math.floor(householdProfile.longTermMonths || 3)),
      extraWaterPercent: Math.max(
        0,
        Math.min(100, Math.floor(householdProfile.extraWaterPercent || 0)),
      ),
      petWaterGallonsPerDay: Math.max(
        0,
        Number(householdProfile.petWaterGallonsPerDay) || 0,
      ),
    },
  };
};

// Add these helper functions at the top before the SupplyProvider component
const deepEqual = (a: unknown, b: unknown): boolean => {
  if (a === b) return true;
  
  if (typeof a !== 'object' || a === null || typeof b !== 'object' || b === null) {
    return false;
  }

  const recordA = a as Record<string, unknown>;
  const recordB = b as Record<string, unknown>;
  const keysA = Object.keys(recordA);
  const keysB = Object.keys(recordB);

  if (keysA.length !== keysB.length) return false;

  for (const key of keysA) {
    if (!keysB.includes(key)) return false;
    if (!deepEqual(recordA[key], recordB[key])) return false;
  }

  return true;
};

// Helper for comparing arrays of SupplyItems
const areSupplyItemsEqual = (arr1: SupplyItem[], arr2: SupplyItem[]): boolean => {
  if (arr1.length !== arr2.length) return false;
  
  // Create maps for faster lookups
  const map1 = new Map<string, SupplyItem>();
  arr1.forEach(item => map1.set(item.id, item));
  
  // Compare each item from arr2 with corresponding item in arr1
  for (const item2 of arr2) {
    const item1 = map1.get(item2.id);
    if (!item1) return false;
    
    // Compare only the relevant properties
    if (
      item1.currentAmount !== item2.currentAmount ||
      item1.recommendedAmount !== item2.recommendedAmount ||
      item1.name !== item2.name ||
      item1.unit !== item2.unit ||
      item1.category !== item2.category ||
      item1.criticality !== item2.criticality ||
      item1.guidanceLevel !== item2.guidanceLevel ||
      item1.sourceLabel !== item2.sourceLabel ||
      item1.sourceUrl !== item2.sourceUrl ||
      item1.consumptionRatePerWeek !== item2.consumptionRatePerWeek
    ) {
      return false;
    }
  }
  
  return true;
};

const completionRatio = (item: SupplyItem) => {
  if (!Number.isFinite(item.recommendedAmount) || item.recommendedAmount <= 0) return 0;
  const currentAmount = Math.max(
    0,
    Number.isFinite(item.currentAmount) ? item.currentAmount : 0,
  );
  return Math.max(0, Math.min(1, currentAmount / item.recommendedAmount));
};

export const SupplyProvider: React.FC<SupplyProviderProps> = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const cache = React.useMemo(() => ({
    getItem: (key: string) => localStorage.getItem(`rhq:${user?.id || 'guest'}:${key}`) ?? (!user && !localStorage.getItem('user_info') ? localStorage.getItem(key) : null),
    setItem: (key: string, value: string) => localStorage.setItem(`rhq:${user?.id || 'guest'}:${key}`, value),
  }), [user?.id]);
  // Initialize with empty arrays
  const [foodItems, setFoodItems] = useState<SupplyItem[]>([]);
  const [kitItems, setKitItems] = useState<SupplyItem[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const isSyncingRef = useRef(false);
  const [preparednessData, setPreparednessData] = useState<PreparednessData>(() => {
    const saved = cache.getItem('preparednessData');
    if (!saved) return createDefaultPreparednessData();
    try {
      const legacyCount = Number(cache.getItem('foodPeopleCount')) || 1;
      return normalizePreparednessData(JSON.parse(saved), legacyCount);
    } catch {
      return createDefaultPreparednessData();
    }
  });
  const lastSyncedStateRef = useRef<{
    foodItems: SupplyItem[];
    kitItems: SupplyItem[];
    preparednessData: PreparednessData;
  }>({
    foodItems: [],
    kitItems: [],
    preparednessData: createDefaultPreparednessData(),
  });
  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [peopleCount, setPeopleCount] = useState<number>(() => {
    const saved = cache.getItem('foodPeopleCount');
    const parsed = saved ? parseInt(saved) : 1;
    return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
  });
  const [kitPeopleCount, setKitPeopleCount] = useState<number>(() => {
    const saved = cache.getItem('kitPeopleCount');
    const parsed = saved ? parseInt(saved) : 1;
    return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
  });

  // Load data from API when authenticated - this is the primary data source
  useEffect(() => {
    const loadData = async () => {
      if (!isAuthenticated) {
        return;
      }
      
      const authToken = localStorage.getItem('auth_token');
      if (!authToken) {
        return;
      }
      
      setIsSyncing(true);
      isSyncingRef.current = true;
      try {
        const userData = await fetchUserData(authToken);
        
        if (userData.storage) {
          setFoodItems(userData.storage);
          cache.setItem('foodItems', JSON.stringify(userData.storage));
        }
        
        if (userData.kit) {
          setKitItems(userData.kit);
          cache.setItem('kitItems', JSON.stringify(userData.kit));
        }

        if (userData.peopleCount && !isNaN(userData.peopleCount)) {
          setPeopleCount(userData.peopleCount);
          cache.setItem('foodPeopleCount', String(userData.peopleCount));
        }

        if (userData.kitPeopleCount && !isNaN(userData.kitPeopleCount)) {
          setKitPeopleCount(userData.kitPeopleCount);
          cache.setItem('kitPeopleCount', String(userData.kitPeopleCount));
        }

        if (userData.preparedness) {
          const normalized = normalizePreparednessData(
            userData.preparedness,
            userData.peopleCount || userData.kitPeopleCount || 1,
          );
          setPreparednessData(normalized);
          const householdCount = Math.max(
            1,
            normalized.householdProfile.adults +
              normalized.householdProfile.children +
              normalized.householdProfile.infants,
          );
          setPeopleCount(householdCount);
          setKitPeopleCount(householdCount);
          cache.setItem('preparednessData', JSON.stringify(normalized));
        }
        
        setIsDataLoaded(true);
      } catch (error) {
        console.error('Failed to load data from API:', error);
        toast({
          title: "Data Sync Error",
          description: "Could not load your household. Cloud saving is paused to protect your saved data. Reload to retry.",
          variant: "destructive"
        });
        // We'll fall back to localStorage below
      } finally {
        setIsSyncing(false);
        isSyncingRef.current = false;
      }
    };
    
    loadData();
  }, [isAuthenticated]);

  // Fallback to localStorage if no API data
  useEffect(() => {
    if (isDataLoaded || isAuthenticated) return;
    
    const loadFromLocalStorage = () => {
      if (foodItems.length === 0) {
        const savedFoodItems = cache.getItem('foodItems');
        if (savedFoodItems) {
          try {
            const parsedItems = JSON.parse(savedFoodItems);
            setFoodItems(parsedItems);
          } catch (e) {
            console.error('Error parsing food items from localStorage:', e);
          }
        }
      }
      
      if (kitItems.length === 0) {
        const savedKitItems = cache.getItem('kitItems');
        if (savedKitItems) {
          try {
            const parsedItems = JSON.parse(savedKitItems);
            setKitItems(parsedItems);
          } catch (e) {
            console.error('Error parsing kit items from localStorage:', e);
          }
        }
      }

      const savedPreparednessData = cache.getItem('preparednessData');
      if (savedPreparednessData) {
        try {
          const legacyCount = Number(cache.getItem('foodPeopleCount')) || 1;
          setPreparednessData(
            normalizePreparednessData(JSON.parse(savedPreparednessData), legacyCount),
          );
        } catch (e) {
          console.error('Error parsing preparedness data from localStorage:', e);
        }
      }
    };
    
    loadFromLocalStorage();
    setIsDataLoaded(true);
  }, [isDataLoaded, isAuthenticated]);

  // Save peopleCount to localStorage on change
  useEffect(() => {
    cache.setItem('foodPeopleCount', String(peopleCount));
  }, [peopleCount]);

  useEffect(() => {
    cache.setItem('kitPeopleCount', String(kitPeopleCount));
  }, [kitPeopleCount]);

  const householdProfile = preparednessData.householdProfile;
  useEffect(() => {
    const profile = householdProfile;
    const householdCount = Math.max(1, profile.adults + profile.children + profile.infants);
    setPeopleCount(householdCount);
    setKitPeopleCount(householdCount);
  }, [householdProfile]);

  // Function to save data to the database
  const saveDataToDb = useCallback(async () => {
    if (!isAuthenticated || !isDataLoaded) {
      return;
    }
    
    const authToken = localStorage.getItem('auth_token');
    
    if (!authToken) {
      return;
    }
    
    setIsSyncing(true);
    setSyncError(false);
    isSyncingRef.current = true;
    try {
      const result = await saveUserData(authToken, {
        kit: kitItems,
        storage: foodItems,
        peopleCount,
        kitPeopleCount,
        preparedness: preparednessData,
        report: null
      });
      
      if (result) {
        toast({
          title: "Data Synced",
          description: "Your data has been saved to the cloud",
          variant: "default"
        });
        lastSyncedStateRef.current = { foodItems, kitItems, preparednessData };
        setLastSyncedAt(new Date().toISOString());
      } else {
        setSyncError(true);
        console.error('Failed to save data to database');
        toast({
          title: "Sync Error",
          description: "Failed to sync your data. Please try again.",
          variant: "destructive"
        });
      }
    } catch (error) {
      setSyncError(true);
      console.error('Failed to save data:', error);
      toast({
        title: "Sync Error",
        description: "Failed to sync your data. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSyncing(false);
      isSyncingRef.current = false;
    }
  }, [
    isAuthenticated,
    kitItems,
    foodItems,
    peopleCount,
    kitPeopleCount,
    preparednessData,
    isDataLoaded,
  ]);

  // Save to database whenever items change and user is authenticated
  useEffect(() => {
    // Skip initial render or when no data
    if (!isDataLoaded) {
      return;
    }
    
    if (isAuthenticated && !isSyncingRef.current && !syncError) {
      const hasStateChanged =
        !areSupplyItemsEqual(lastSyncedStateRef.current.foodItems, foodItems) ||
        !areSupplyItemsEqual(lastSyncedStateRef.current.kitItems, kitItems) ||
        !deepEqual(lastSyncedStateRef.current.preparednessData, preparednessData);

      if (hasStateChanged) {
        if (syncTimeoutRef.current) {
          clearTimeout(syncTimeoutRef.current);
        }
        syncTimeoutRef.current = setTimeout(() => {
          saveDataToDb();
        }, 1000); // Debounce to prevent too many API calls
      }
    }
    return () => { if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current); };
  }, [
    foodItems,
    kitItems,
    preparednessData,
    isAuthenticated,
    isDataLoaded,
    saveDataToDb,
    isSyncing,
    syncError,
  ]);

  // Also save to localStorage as fallback
  useEffect(() => {
    if (isDataLoaded) {
      cache.setItem('foodItems', JSON.stringify(foodItems));
      setLastSavedAt(new Date().toISOString());
    }
  }, [foodItems, isDataLoaded]);
  
  useEffect(() => {
    if (isDataLoaded) {
      cache.setItem('kitItems', JSON.stringify(kitItems));
      setLastSavedAt(new Date().toISOString());
    }
  }, [kitItems, isDataLoaded]);

  useEffect(() => {
    if (!isDataLoaded) return;
    cache.setItem('preparednessData', JSON.stringify(preparednessData));
    setLastSavedAt(new Date().toISOString());
  }, [preparednessData, isDataLoaded]);

  // Memoized and guarded context setters
  const updateFoodItem = useCallback((id: string, amount: number) => {
    const safeAmount = Math.max(0, Number.isFinite(amount) ? amount : 0);
    setFoodItems(prev => {
      const updated = prev.map(item =>
        item.id === id && item.currentAmount !== safeAmount
          ? { ...item, currentAmount: safeAmount }
          : item
      );
      return areSupplyItemsEqual(prev, updated) ? prev : updated;
    });
    setPreparednessData(prev => ({
      ...prev,
      inventoryMetadata: {
        ...prev.inventoryMetadata,
        [id]: {
          ...prev.inventoryMetadata[id],
          countedAt: new Date().toISOString(),
          lastReviewedAt: new Date().toISOString(),
        },
      },
    }));
  }, []);

  const updateKitItem = useCallback((id: string, amount: number, recommendedAmount?: number) => {
    const safeAmount = Math.max(0, Number.isFinite(amount) ? amount : 0);
    setKitItems(prev => {
      const updated = prev.map(item =>
        item.id === id && (item.currentAmount !== safeAmount || (recommendedAmount !== undefined && item.recommendedAmount !== recommendedAmount))
          ? { ...item, currentAmount: safeAmount, ...(recommendedAmount !== undefined && { recommendedAmount: Math.max(0, recommendedAmount) }) }
          : item
      );
      return areSupplyItemsEqual(prev, updated) ? prev : updated;
    });
    setPreparednessData(prev => ({
      ...prev,
      inventoryMetadata: {
        ...prev.inventoryMetadata,
        [id]: {
          ...prev.inventoryMetadata[id],
          // Planner target recalculations are not a household stock count.
          ...(recommendedAmount === undefined ? { countedAt: new Date().toISOString() } : {}),
          lastReviewedAt: new Date().toISOString(),
        },
      },
    }));
  }, []);

  const updateInventoryMetadata = useCallback(
    (id: string, updates: Partial<InventoryItemMetadata>) => {
      setPreparednessData(prev => ({
        ...prev,
        inventoryMetadata: {
          ...prev.inventoryMetadata,
          [id]: {
            ...prev.inventoryMetadata[id],
            ...updates,
            lastReviewedAt: new Date().toISOString(),
          },
        },
      }));
    },
    [],
  );

  const setMonthlyBudget = useCallback((amount: number) => {
    setPreparednessData(prev => ({
      ...prev,
      monthlyBudget: Math.max(0, Number.isFinite(amount) ? amount : 0),
    }));
  }, []);

  const updateHouseholdProfile = useCallback((updates: Partial<HouseholdProfile>) => {
    setPreparednessData(prev => {
      const profile = normalizePreparednessData({
        ...prev,
        householdProfile: {
          ...prev.householdProfile,
          ...updates,
        },
      }).householdProfile;
      return {
        ...prev,
        householdProfile: profile,
      };
    });
  }, []);

  const updateReadinessProfile = useCallback((updates: Partial<ReadinessProfile>) => {
    setPreparednessData(prev => ({
      ...prev,
      readinessProfile: normalizePreparednessData({
        ...prev,
        readinessProfile: {
          ...prev.readinessProfile,
          ...updates,
          capabilityScores: {
            ...prev.readinessProfile.capabilityScores,
            ...(updates.capabilityScores || {}),
          },
          updatedAt: new Date().toISOString(),
        },
      }).readinessProfile,
    }));
  }, []);

  const updateCapabilityScore = useCallback(
    (id: PreparednessCapabilityId, score: 0 | 1 | 2 | 3 | 4) => {
      setPreparednessData(prev => ({
        ...prev,
        readinessProfile: {
          ...prev.readinessProfile,
          capabilityScores: {
            ...prev.readinessProfile.capabilityScores,
            [id]: Math.max(0, Math.min(4, Math.floor(score))) as 0 | 1 | 2 | 3 | 4,
          },
          updatedAt: new Date().toISOString(),
        },
      }));
    },
    [],
  );

  const updatePathwayAssessment = useCallback(
    (id: SelfReliancePathwayId, updates: Partial<PathwayAssessment>) => {
      setPreparednessData(prev => {
        const current = prev.pathwayAssessments[id];
        return {
          ...prev,
          pathwayAssessments: {
            ...prev.pathwayAssessments,
            [id]: {
              ...current,
              ...updates,
              confidence:
                updates.confidence === undefined
                  ? current.confidence
                  : (Math.max(
                      0,
                      Math.min(4, Math.floor(updates.confidence)),
                    ) as PathwayAssessment['confidence']),
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [],
  );

  const addSelfRelianceGoal = useCallback(
    (
      goal: Pick<
        SelfRelianceGoal,
        'pathwayId' | 'title' | 'nextAction' | 'dueDate'
      >,
    ) => {
      const title = goal.title.trim().slice(0, 160);
      const nextAction = goal.nextAction.trim().slice(0, 300);
      if (!title || !nextAction) return;
      setPreparednessData(prev => ({
        ...prev,
        selfRelianceGoals: [
          ...prev.selfRelianceGoals,
          {
            ...goal,
            title,
            nextAction,
            id:
              typeof crypto.randomUUID === 'function'
                ? crypto.randomUUID()
                : `goal-${Date.now()}`,
            completed: false,
            createdAt: new Date().toISOString(),
          },
        ].slice(-100),
      }));
    },
    [],
  );

  const updateSelfRelianceGoal = useCallback(
    (
      id: string,
      updates: Partial<
        Pick<SelfRelianceGoal, 'title' | 'nextAction' | 'dueDate'>
      >,
    ) => {
      setPreparednessData(prev => ({
        ...prev,
        selfRelianceGoals: prev.selfRelianceGoals.map(goal =>
          goal.id === id
            ? {
                ...goal,
                ...updates,
                ...(updates.title !== undefined
                  ? { title: updates.title.trim().slice(0, 160) }
                  : {}),
                ...(updates.nextAction !== undefined
                  ? { nextAction: updates.nextAction.trim().slice(0, 300) }
                  : {}),
              }
            : goal,
        ),
      }));
    },
    [],
  );

  const toggleSelfRelianceGoal = useCallback((id: string) => {
    setPreparednessData(prev => ({
      ...prev,
      selfRelianceGoals: prev.selfRelianceGoals.map(goal =>
        goal.id === id
          ? {
              ...goal,
              completed: !goal.completed,
              completedAt: !goal.completed ? new Date().toISOString() : undefined,
            }
          : goal,
      ),
    }));
  }, []);

  const deleteSelfRelianceGoal = useCallback((id: string) => {
    setPreparednessData(prev => ({
      ...prev,
      selfRelianceGoals: prev.selfRelianceGoals.filter(goal => goal.id !== id),
    }));
  }, []);

  const updateCourseInterest = useCallback(
    (courseId: string, updates: Partial<CourseInterest>) => {
      setPreparednessData(prev => ({
        ...prev,
        courseInterests: {
          ...prev.courseInterests,
          [courseId]: {
            status: 'not-selected',
            formatPreference: 'no-preference',
            ...(prev.courseInterests[courseId] || {}),
            ...updates,
            updatedAt: new Date().toISOString(),
          },
        },
      }));
    },
    [],
  );

  const updatePilotPreferences = useCallback(
    (updates: Partial<PilotPreferences>) => {
      setPreparednessData(prev => ({
        ...prev,
        pilotPreferences: {
          ...prev.pilotPreferences,
          ...updates,
          updatedAt: new Date().toISOString(),
        },
      }));
    },
    [],
  );

  const addLocalResource = useCallback(
    (
      resource: Pick<
        LocalResource,
        'name' | 'category' | 'description' | 'phone' | 'url' | 'eligibilityNotes'
      >,
    ) => {
      const name = resource.name.trim().slice(0, 160);
      if (!name) return;
      setPreparednessData(prev => ({
        ...prev,
        localResources: [
          ...prev.localResources,
          {
            ...resource,
            name,
            description: resource.description.trim().slice(0, 500),
            phone: resource.phone?.trim().slice(0, 80),
            url: resource.url?.trim().slice(0, 500),
            eligibilityNotes: resource.eligibilityNotes?.trim().slice(0, 500),
            id:
              typeof crypto.randomUUID === 'function'
                ? crypto.randomUUID()
                : `resource-${Date.now()}`,
            createdAt: new Date().toISOString(),
          },
        ].slice(-250),
      }));
    },
    [],
  );

  const updateLocalResource = useCallback(
    (id: string, updates: Partial<LocalResource>) => {
      setPreparednessData(prev => ({
        ...prev,
        localResources: prev.localResources.map(resource =>
          resource.id === id ? { ...resource, ...updates } : resource,
        ),
      }));
    },
    [],
  );

  const deleteLocalResource = useCallback((id: string) => {
    setPreparednessData(prev => ({
      ...prev,
      localResources: prev.localResources.filter(resource => resource.id !== id),
    }));
  }, []);

  const markLocalResourceVerified = useCallback((id: string) => {
    setPreparednessData(prev => ({
      ...prev,
      localResources: prev.localResources.map(resource =>
        resource.id === id
          ? { ...resource, lastVerifiedAt: new Date().toISOString() }
          : resource,
      ),
    }));
  }, []);

  const addMaintenanceTask = useCallback(
    (task: Omit<MaintenanceTask, 'id' | 'completed'>) => {
      setPreparednessData(prev => ({
        ...prev,
        maintenanceTasks: [
          ...prev.maintenanceTasks,
          {
            ...task,
            id:
              typeof crypto.randomUUID === 'function'
                ? crypto.randomUUID()
                : `task-${Date.now()}`,
            completed: false,
          },
        ],
      }));
    },
    [],
  );

  const toggleMaintenanceTask = useCallback((id: string) => {
    setPreparednessData(prev => ({
      ...prev,
      maintenanceTasks: prev.maintenanceTasks.map(task =>
        task.id === id
          ? {
              ...task,
              completed: !task.completed,
              completedAt: !task.completed ? new Date().toISOString() : undefined,
            }
          : task
      ),
    }));
  }, []);

  const deleteMaintenanceTask = useCallback((id: string) => {
    setPreparednessData(prev => ({
      ...prev,
      maintenanceTasks: prev.maintenanceTasks.filter(task => task.id !== id),
    }));
  }, []);

  const updateEmergencyPlan = useCallback((updates: Partial<EmergencyPlanData>) => {
    setPreparednessData(prev => ({
      ...prev,
      emergencyPlan: {
        ...prev.emergencyPlan,
        ...updates,
      },
    }));
  }, []);

  const addCustomSupplyItem = useCallback(
    (
      type: 'food' | 'kit',
      item: Pick<SupplyItem, 'name' | 'recommendedAmount' | 'unit' | 'category'> &
        Partial<
          Pick<
            SupplyItem,
            | 'criticality'
            | 'guidanceLevel'
            | 'sourceLabel'
            | 'sourceUrl'
            | 'consumptionRatePerWeek'
            | 'currentAmount'
          >
        >
    ) => {
      const customItem: SupplyItem = {
        ...item,
        id:
          typeof crypto.randomUUID === 'function'
            ? `custom-${type}-${crypto.randomUUID()}`
            : `custom-${type}-${Date.now()}`,
        currentAmount: Math.max(0, item.currentAmount || 0),
        type,
        isCustom: true,
      };
      if (type === 'food') {
        setFoodItems(prev => [...prev, customItem]);
      } else {
        setKitItems(prev => [...prev, customItem]);
      }
    },
    [],
  );

  const updateCustomTarget = useCallback((type: 'food' | 'kit', id: string, target: number) => {
    const safeTarget = Math.max(0, Number.isFinite(target) ? target : 0);
    const setter = type === 'food' ? setFoodItems : setKitItems;
    setter(items => items.map(item => item.id === id && item.isCustom ? { ...item, recommendedAmount: safeTarget } : item));
  }, []);
  const removeSupplyItem = useCallback((type: 'food' | 'kit', id: string) => {
    if (type === 'food') {
      setFoodItems(prev => prev.filter(item => item.id !== id));
    } else {
      setKitItems(prev => prev.filter(item => item.id !== id));
    }
    setPreparednessData(prev => {
      const inventoryMetadata = { ...prev.inventoryMetadata };
      delete inventoryMetadata[id];
      return { ...prev, inventoryMetadata };
    });
  }, []);

  const initializeFoodItems = useCallback((items: SupplyItem[]) => {
    const zeroedItems = items.map(item => ({ ...item, currentAmount: 0 }));
    setFoodItems(prev => {
      if (prev.length === 0) return zeroedItems;
      const previousById = new Map(prev.map(item => [item.id, item]));
      const standardItems = items.map(item => {
        const existing = previousById.get(item.id);
        return existing
          ? { ...item, currentAmount: Math.max(0, existing.currentAmount) }
          : { ...item, currentAmount: 0 };
      });
      const customItems = prev.filter(item => item.isCustom);
      const merged = [...standardItems, ...customItems];
      return deepEqual(prev, merged) ? prev : merged;
    });
  }, []);

  const initializeKitItems = useCallback((items: SupplyItem[]) => {
    const zeroedItems = items.map(item => ({ ...item, currentAmount: 0 }));
    setKitItems(prev => {
      if (prev.length === 0) return zeroedItems;
      const previousById = new Map(prev.map(item => [item.id, item]));
      const standardItems = items.map(item => {
        const existing = previousById.get(item.id);
        return existing
          ? { ...item, currentAmount: Math.max(0, existing.currentAmount) }
          : { ...item, currentAmount: 0 };
      });
      const customItems = prev.filter(item => item.isCustom);
      const merged = [...standardItems, ...customItems];
      return deepEqual(prev, merged) ? prev : merged;
    });
  }, []);

  const updateFoodItemsRecommendedAmounts = useCallback((items: SupplyItem[]) => {
    setFoodItems(prev => {
      let changed = false;
      const updated = prev.map(item => {
        const updatedItem = items.find(updated => updated.id === item.id);
        if (updatedItem && item.recommendedAmount !== updatedItem.recommendedAmount) {
          changed = true;
          return { ...item, recommendedAmount: updatedItem.recommendedAmount };
        }
        return item;
      });
      return changed ? updated : prev;
    });
  }, []);

  // Normalize every item before weighting it so pounds, cans, and equipment are
  // never added together as though they were the same unit.
  const calculateProgress = useCallback((items: SupplyItem[]): number => {
    const trackedItems = items.filter(item => item.recommendedAmount > 0);
    if (trackedItems.length === 0) return 0;
    const totalWeight = trackedItems.reduce(
      (sum, item) => sum + Math.max(1, item.criticality || 2),
      0,
    );
    const completedWeight = trackedItems.reduce(
      (sum, item) =>
        sum + completionRatio(item) * Math.max(1, item.criticality || 2),
      0,
    );
    return Math.round((completedWeight / totalWeight) * 100);
  }, []);

  // Missing essentials outrank optional items regardless of their raw unit.
  const getPriorities = useCallback((): SupplyItem[] => {
    return buildShoppingPlan([...foodItems, ...kitItems], preparednessData.inventoryMetadata, preparednessData.readinessProfile, preparednessData.monthlyBudget).slice(0, 8);
  }, [foodItems, kitItems, preparednessData.inventoryMetadata, preparednessData.readinessProfile, preparednessData.monthlyBudget]);

  // Get counts of completed, in-progress, and not-started items
  const getCompletedCount = () => {
    const allItems = [...foodItems, ...kitItems];
    
    return {
      complete: allItems.filter(item => item.recommendedAmount > 0 && completionRatio(item) >= 1).length,
      inProgress: allItems.filter(item => item.recommendedAmount > 0 && completionRatio(item) > 0 && completionRatio(item) < 1).length,
      notStarted: allItems.filter(item => item.recommendedAmount > 0 && completionRatio(item) === 0).length
    };
  };

  // Calculate overall readiness score
  const getOverallScore = (): number => {
    const allItems = [...foodItems, ...kitItems];
    const suppliesScore = calculateProgress(allItems);
    const planValues = Object.entries(preparednessData.emergencyPlan)
      .filter(([key]) => key !== 'lastReviewedAt')
      .map(([, value]) => value);
    const planScore =
      planValues.length > 0
        ? (planValues.filter(value => typeof value === 'string' && value.trim()).length /
            planValues.length) *
          100
        : 0;
    return Math.round(suppliesScore * 0.85 + planScore * 0.15);
  };

  const recordPreparednessSnapshot = useCallback(() => {
    const suppliesScore = calculateProgress([...foodItems, ...kitItems]);
    const planValues = Object.entries(preparednessData.emergencyPlan)
      .filter(([key]) => key !== 'lastReviewedAt')
      .map(([, value]) => value);
    const planScore =
      planValues.length > 0
        ? (planValues.filter(value => typeof value === 'string' && value.trim()).length /
            planValues.length) *
          100
        : 0;
    const score = Math.round(suppliesScore * 0.85 + planScore * 0.15);
    const date = new Date().toISOString().slice(0, 10);
    setPreparednessData(prev => {
      const withoutToday = prev.history.filter(snapshot => snapshot.date !== date);
      return {
        ...prev,
        history: [...withoutToday, { date, score }].slice(-24),
      };
    });
  }, [calculateProgress, foodItems, kitItems, preparednessData.emergencyPlan]);

  const value = {
    foodItems,
    kitItems,
    peopleCount,
    setPeopleCount,
    kitPeopleCount,
    setKitPeopleCount,
    updateFoodItem,
    updateKitItem,
    initializeFoodItems,
    initializeKitItems,
    updateFoodItemsRecommendedAmounts,
    calculateProgress,
    getPriorities,
    getCompletedCount,
    getOverallScore,
    isSyncing,
    lastSavedAt,
    lastSyncedAt,
    syncError,
    preparednessData,
    updateHouseholdProfile,
    updateReadinessProfile,
    updateCapabilityScore,
    updatePathwayAssessment,
    addSelfRelianceGoal,
    updateSelfRelianceGoal,
    toggleSelfRelianceGoal,
    deleteSelfRelianceGoal,
    updateCourseInterest,
    updatePilotPreferences,
    addLocalResource,
    updateLocalResource,
    deleteLocalResource,
    markLocalResourceVerified,
    updateInventoryMetadata,
    updateCustomTarget,
    setMonthlyBudget,
    addMaintenanceTask,
    toggleMaintenanceTask,
    deleteMaintenanceTask,
    updateEmergencyPlan,
    recordPreparednessSnapshot,
    addCustomSupplyItem,
    removeSupplyItem,
  };

  return (
    <SupplyContext.Provider value={value}>
      {isAuthenticated && !isDataLoaded ? <div className="p-8" role="status">{isSyncing ? 'Loading your private household…' : 'Your household could not be loaded. Saving is paused.'}{!isSyncing && <button className="m-3 rounded-lg border p-3" onClick={() => location.reload()}>Retry</button>}</div> : children}
    </SupplyContext.Provider>
  );
};
