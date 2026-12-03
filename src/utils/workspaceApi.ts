const API = import.meta.env.VITE_API_URL || "https://auth-worker.petersenrj.workers.dev/api";
export const workspaceRequest = async <T,>(path: string, method = "GET", body?: unknown): Promise<T> => {
  const response = await fetch(`${API}${path}`, {
    method, cache: "no-store",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("auth_token") || ""}` },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Could not save. Please try again.");
  return result;
};
export type Organization = { id: string; name: string; kind: string; role: "owner" | "admin" | "coordinator"; retention_days: number };
export type OrgDocument = { id: string; kind: "activity" | "communication" | "resource" | "report"; title: string; content: Record<string, string>; revision: number; updatedAt: string };
export type OrganizationData = {
  organization: Organization; role: Organization["role"]; documents: OrgDocument[];
  members: { id: number; name: string; email: string; role: Organization["role"] }[];
  audit: { actor: string; action: string; target_id: string; created_at: string }[];
  campaigns: { id: string; title: string; status: string; responses: number }[];
};
export const downloadJson = (name: string, data: unknown) => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  const anchor = document.createElement("a"); anchor.href = url; anchor.download = name; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
