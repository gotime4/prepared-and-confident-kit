export type SurveyQuestionType =
  | "short_text"
  | "long_text"
  | "single_choice"
  | "multiple_choice"
  | "rating"
  | "yes_no"
  | "contact_info";

export interface SurveyQuestion {
  id: string;
  type: SurveyQuestionType;
  prompt: string;
  description?: string;
  required: boolean;
  options?: string[];
  allowOther?: boolean;
}

export const SURVEY_OTHER_PREFIX = "Other: ";
export const isSurveyOtherAnswer = (value: unknown): value is string => typeof value === "string" && value.startsWith(SURVEY_OTHER_PREFIX);
export const surveyOtherText = (value: unknown) => isSurveyOtherAnswer(value) ? value.slice(SURVEY_OTHER_PREFIX.length) : "";

export interface SurveySettings {
  confirmationMessage: string;
  privacyNote: string;
  allowMultipleResponses: boolean;
}

export type SurveyCampaignStatus = "draft" | "active" | "closed";

export interface SurveyCampaign {
  id: string;
  organizationId?: string;
  slug: string;
  title: string;
  description: string;
  audience: string;
  status: SurveyCampaignStatus;
  questions: SurveyQuestion[];
  settings: SurveySettings;
  opensAt: string | null;
  closesAt: string | null;
  createdAt: string;
  updatedAt: string;
  responseCount?: number;
}

export interface SurveyContactAnswer {
  name: string;
  email: string;
  phone: string;
}

export type SurveyFollowUpStatus = "new" | "review" | "planned" | "contacted" | "resolved" | "no_action";

export interface SurveyFollowUp {
  status: SurveyFollowUpStatus;
  assignedTo: string;
  notes: string;
  nextFollowUp: string | null;
  updatedAt: string | null;
}

export const isSurveyContactAnswer = (value: unknown): value is SurveyContactAnswer =>
  Boolean(value && typeof value === "object" && !Array.isArray(value) && "name" in value);

export type SurveyAnswer = string | string[] | number | boolean | SurveyContactAnswer | null;

export interface SurveyResponseRecord {
  id: string;
  answers: Record<string, SurveyAnswer>;
  source: string;
  channel: string;
  completionSeconds: number | null;
  submittedAt: string;
  followUp: SurveyFollowUp;
}

export interface SurveyResultsPayload {
  campaign: SurveyCampaign;
  responses: SurveyResponseRecord[];
}

export interface SurveyDraftInput {
  title: string;
  description: string;
  audience: string;
  status: SurveyCampaignStatus;
  questions: SurveyQuestion[];
  settings: SurveySettings;
  opensAt?: string | null;
  closesAt?: string | null;
}

export const DEFAULT_SURVEY_SETTINGS: SurveySettings = {
  confirmationMessage: "Thank you. Your response has been recorded.",
  privacyNote: "Responses are shared with the campaign’s authorized organization team. Do not include private welfare, medical, or financial details.",
  allowMultipleResponses: false,
};

export const newSurveyQuestion = (type: SurveyQuestionType = "single_choice"): SurveyQuestion => ({
  id: crypto.randomUUID(),
  type,
  prompt: "",
  required: type === "contact_info",
  options: type === "single_choice" || type === "multiple_choice" ? ["Option 1", "Option 2"] : undefined,
});
