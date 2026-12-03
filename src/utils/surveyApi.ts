import type {
  SurveyCampaign,
  SurveyDraftInput,
  SurveyResultsPayload,
  SurveyAnswer,
  SurveyFollowUp,
} from "@/types/surveys";

const API_URL = import.meta.env.VITE_API_URL || "https://auth-worker.petersenrj.workers.dev/api";
const AUTH_TOKEN_KEY = "auth_token";

const authHeaders = () => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  return {
    "Content-Type": "application/json",
    "X-Organization-Id": localStorage.getItem("active_organization") || "",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const readJson = async <T>(response: Response): Promise<T> => {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "The survey service could not complete that request.");
  return data as T;
};

export const listSurveyCampaigns = async () => {
  const response = await fetch(`${API_URL}/surveys`, { headers: authHeaders(), cache: "no-store" });
  return readJson<{ campaigns: SurveyCampaign[] }>(response);
};

export const getSurveyCampaign = async (id: string) => {
  const response = await fetch(`${API_URL}/surveys/${encodeURIComponent(id)}`, { headers: authHeaders(), cache: "no-store" });
  return readJson<{ campaign: SurveyCampaign }>(response);
};

export const createSurveyCampaign = async (input: SurveyDraftInput) => {
  const response = await fetch(`${API_URL}/surveys`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(input),
  });
  return readJson<{ campaign: SurveyCampaign }>(response);
};

export const updateSurveyCampaign = async (id: string, input: SurveyDraftInput) => {
  const response = await fetch(`${API_URL}/surveys/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify(input),
  });
  return readJson<{ campaign: SurveyCampaign }>(response);
};

export const draftSurveyFromBrief = async (brief: string) => {
  const response = await fetch(`${API_URL}/surveys/from-brief`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ brief }),
  });
  return readJson<{ draft: SurveyDraftInput }>(response);
};

export const getSurveyResults = async (id: string) => {
  const response = await fetch(`${API_URL}/surveys/${encodeURIComponent(id)}/results`, { headers: authHeaders(), cache: "no-store" });
  return readJson<SurveyResultsPayload>(response);
};

export const updateSurveyResponseFollowUp = async (
  campaignId: string,
  responseId: string,
  followUp: Pick<SurveyFollowUp, "status" | "assignedTo" | "notes" | "nextFollowUp">,
) => {
  const response = await fetch(`${API_URL}/surveys/${encodeURIComponent(campaignId)}/responses/${encodeURIComponent(responseId)}/follow-up`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify(followUp),
  });
  return readJson<{ followUp: SurveyFollowUp }>(response);
};

export const getPublicSurvey = async (slug: string) => {
  const response = await fetch(`${API_URL}/public/surveys/${encodeURIComponent(slug)}`, { cache: "no-store" });
  return readJson<{ campaign: SurveyCampaign }>(response);
};

export const submitPublicSurvey = async (
  slug: string,
  payload: {
    answers: Record<string, SurveyAnswer>;
    source: string;
    channel: string;
    startedAt: string;
    website: string;
  },
) => {
  const response = await fetch(`${API_URL}/public/surveys/${encodeURIComponent(slug)}/responses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return readJson<{ success: boolean; message: string }>(response);
};
