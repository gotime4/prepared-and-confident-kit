import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { SupplyProvider } from "./contexts/SupplyContext";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import { WorkspaceProvider, OrganizationRoute } from "./contexts/WorkspaceContext";
import PageMetadata from "./components/PageMetadata";

const queryClient = new QueryClient();
const Index = lazy(() => import("./pages/Index"));
const KitPage = lazy(() => import("./pages/KitPage"));
const FoodStorage = lazy(() => import("./pages/FoodStorage"));
const WaterStorage = lazy(() => import("./pages/WaterStorage"));
const TrustedResources = lazy(() => import("./pages/TrustedResources"));
const NotFound = lazy(() => import("./pages/NotFound"));
const PrepReport = lazy(() => import("./pages/PrepReport"));
const Login = lazy(() => import("./pages/Login"));
const MissionPage = lazy(() => import("./pages/MissionPage"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsOfUse = lazy(() => import("./pages/TermsOfUse"));
const Account = lazy(() => import("./pages/Account"));
const FamilyEmergencyPlan = lazy(() => import("./pages/FamilyEmergencyPlan"));
const SeedBank = lazy(() => import("./pages/SeedBank"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Methodology = lazy(() => import("./pages/Methodology"));
const InventoryPage = lazy(() => import("./pages/InventoryPage"));
const ShoppingPage = lazy(() => import("./pages/ShoppingPage"));
const SelfReliancePathways = lazy(() => import("./pages/SelfReliancePathways"));
const SelfRelianceGroups = lazy(() => import("./pages/SelfRelianceGroups"));
const WardPilot = lazy(() => import("./pages/WardPilot"));
const LocalResources = lazy(() => import("./pages/LocalResources"));
const LearnHub = lazy(() => import("./pages/LearnHub"));
const ResourceScout = lazy(() => import("./pages/ResourceScout"));
const ReadinessPlanner = lazy(() => import("./pages/ReadinessPlanner"));
const SurveyCampaigns = lazy(() => import("./pages/SurveyCampaigns"));
const SurveyBuilder = lazy(() => import("./pages/SurveyBuilder"));
const SurveyResults = lazy(() => import("./pages/SurveyResults"));
const SurveyPrintForm = lazy(() => import("./pages/SurveyPrintForm"));
const PublicSurvey = lazy(() => import("./pages/PublicSurvey"));
const Today = lazy(() => import("./pages/Today"));
const GuidedSetup = lazy(() => import("./pages/GuidedSetup"));
const Workspaces = lazy(() => import("./pages/Workspaces"));
const AcceptInvitation = lazy(() => import("./pages/Workspaces").then(m=>({default:m.AcceptInvitation})));
const HelperView = lazy(() => import("./pages/Workspaces").then(m=>({default:m.HelperView})));
const OrganizationWorkspace = lazy(() => import("./pages/OrganizationWorkspace"));
const HouseholdBoundary = ({children}: {children: React.ReactNode}) => {
  const {user,isLoading} = useAuth();
  if (isLoading) return <div className="p-8" role="status">Opening RelianceHQ…</div>;
  return <SupplyProvider key={user?.id || "guest"}>{children}</SupplyProvider>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <HouseholdBoundary>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <PageMetadata />
            <WorkspaceProvider>
            <Suspense
              fallback={
                <div role="status" aria-live="polite" className="flex min-h-screen items-center justify-center text-slate-600">
                  Loading RelianceHQ…
                </div>
              }
            >
              <Routes>
              <Route path="/today" element={<Today />} />
              <Route path="/guided" element={<GuidedSetup />} />
              <Route path="/workspaces" element={<ProtectedRoute><Workspaces /></ProtectedRoute>} />
              <Route path="/join" element={<ProtectedRoute><AcceptInvitation /></ProtectedRoute>} />
              <Route path="/helping/:ownerId" element={<ProtectedRoute><HelperView /></ProtectedRoute>} />
              <Route path="/organization" element={<OrganizationRoute><OrganizationWorkspace /></OrganizationRoute>} />
              <Route path="/organization/:view" element={<OrganizationRoute><OrganizationWorkspace /></OrganizationRoute>} />
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/mission" element={<MissionPage />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<TermsOfUse />} />
              <Route path="/water" element={<WaterStorage />} />
              <Route path="/resources" element={<TrustedResources />} />
              <Route path="/family-emergency-plan" element={<FamilyEmergencyPlan />} />
              <Route path="/seedbank" element={<SeedBank />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/methodology" element={<Methodology />} />
              <Route path="/inventory" element={<InventoryPage />} />
              <Route path="/shopping" element={<ShoppingPage />} />
              <Route path="/pathways" element={<SelfReliancePathways />} />
              <Route path="/groups" element={<SelfRelianceGroups />} />
              <Route path="/ward-pilot" element={<OrganizationRoute><WardPilot /></OrganizationRoute>} />
              <Route path="/local-resources" element={<LocalResources />} />
              <Route path="/learn" element={<LearnHub />} />
              <Route path="/specialist" element={<Navigate to="/organization" replace />} />
              <Route path="/newsletter" element={<Navigate to="/organization/communications" replace />} />
              <Route path="/activity-builder" element={<Navigate to="/organization/activities" replace />} />
              <Route path="/resource-scout" element={<OrganizationRoute><ResourceScout /></OrganizationRoute>} />
              <Route path="/readiness" element={<ReadinessPlanner />} />
              <Route path="/s/:slug" element={<PublicSurvey />} />
              <Route path="/" element={<Index />} />
              {/* Protected Routes */}
              <Route path="/account" element={
                <ProtectedRoute>
                  <Account />
                </ProtectedRoute>
              } />
              <Route path="/kit" element={<KitPage />} />
              <Route path="/food" element={<FoodStorage />} />
              <Route path="/report" element={<PrepReport />} />
              <Route path="/surveys" element={<OrganizationRoute><SurveyCampaigns /></OrganizationRoute>} />
              <Route path="/surveys/new" element={<OrganizationRoute><SurveyBuilder /></OrganizationRoute>} />
              <Route path="/surveys/:id/edit" element={<OrganizationRoute><SurveyBuilder /></OrganizationRoute>} />
              <Route path="/surveys/:id/results" element={<OrganizationRoute><SurveyResults /></OrganizationRoute>} />
              <Route path="/surveys/:id/print" element={<OrganizationRoute><SurveyPrintForm /></OrganizationRoute>} />
              <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
            </WorkspaceProvider>
          </BrowserRouter>
        </HouseholdBoundary>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
