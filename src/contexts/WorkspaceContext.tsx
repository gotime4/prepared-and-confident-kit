import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { Navigate, useParams } from "react-router-dom";
import { useAuth } from "./AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import { workspaceRequest, type Organization } from "@/utils/workspaceApi";

type WorkspaceState = {
  organizations: Organization[]; preferences: { intent: string; guided: number }; onboardingComplete: boolean;
  helping: { id: number; name: string }[]; helpers: { id: number; name: string; email: string }[];
  invitations: { id: string; email: string; role: string; organization_id: string | null; expires_at: string }[];
};
const empty: WorkspaceState = { organizations: [], preferences: { intent: "household", guided: 0 }, onboardingComplete: false, helping: [], helpers: [], invitations: [] };
const Context = createContext<WorkspaceState & { loading: boolean; error: string; organization?: Organization; selectOrganization: (id: string) => void; refresh: () => Promise<void> }>(null!);
export const WorkspaceProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [data, setData] = useState(empty);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const selectOrganization = useCallback((id: string) => {
    setSelected(id); localStorage.setItem("active_organization", id);
    if (user) localStorage.setItem(`organization_${user.id}`, id);
  }, [user]);
  const refresh = useCallback(async () => {
    if (!user) { setData(empty); setSelected(""); localStorage.removeItem("active_organization"); setLoading(false); return; }
    setLoading(true); setError("");
    try {
      const next = await workspaceRequest<WorkspaceState>("/workspaces");
      setData(next);
      const saved = localStorage.getItem(`organization_${user.id}`);
      selectOrganization(next.organizations.find(org => org.id === saved)?.id || next.organizations[0]?.id || "");
    } catch (err) { setError((err as Error).message); setData(empty); }
    finally { setLoading(false); }
  }, [user, selectOrganization]);
  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => { document.documentElement.classList.toggle("guided-reading", !!data.preferences.guided); }, [data.preferences.guided]);
  return <Context.Provider value={{ ...data, loading, error, organization: data.organizations.find(org => org.id === selected), selectOrganization, refresh }}>{children}</Context.Provider>;
};
export const useWorkspace = () => useContext(Context);
const OrganizationAccess = ({ children }: { children: ReactNode }) => {
  const { loading, error, organization, refresh, selectOrganization } = useWorkspace();
  const { id } = useParams();
  const [resolved, setResolved] = useState<{id:string; error?:string} | null>(null);
  useEffect(() => {
    if (!id || loading) return;
    let cancelled = false;
    workspaceRequest<{campaign:{organizationId:string}}>(`/surveys/${encodeURIComponent(id)}`).then(result => {
      if (cancelled) return;
      selectOrganization(result.campaign.organizationId); setResolved({id});
    }).catch(err => {if(!cancelled)setResolved({id,error:err.message});});
    return () => {cancelled=true;};
  },[id,loading,selectOrganization]);
  if (loading && !organization) return <div className="p-8" role="status">Opening organization workspace…</div>;
  if (error) return <div className="p-8" role="alert">{error} <button className="underline p-3" onClick={() => void refresh()}>Try again</button></div>;
  if (id && resolved?.id !== id) return <div className="p-8" role="status">Checking campaign access…</div>;
  if (id && resolved?.error) return <div className="p-8" role="alert">{resolved.error}</div>;
  if (!organization) return <Navigate to="/workspaces?setup=organization" replace />;
  return <div key={organization.id}>{children}</div>;
};
export const OrganizationRoute = ({ children }: { children: ReactNode }) => <ProtectedRoute><OrganizationAccess>{children}</OrganizationAccess></ProtectedRoute>;
export const isOrganizationPath = (path: string) => /^\/(organization|surveys|specialist|newsletter|activity-builder|resource-scout|ward-pilot)(\/|$)/.test(path);
