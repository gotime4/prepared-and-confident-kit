import { isSurveyOtherAnswer, surveyOtherText, type SurveyAnswer, type SurveyResponseRecord } from "@/types/surveys";

export type InsightSeverity = "urgent" | "watch" | "strength";

export interface SurveySignal {
  severity: InsightSeverity;
  title: string;
  detail: string;
  private?: boolean;
}

export interface NeedCapacityMatch {
  need: string;
  households: number;
  helpers: number;
  suggestedAction: string;
}

const answerValues = (answer: SurveyAnswer | undefined): string[] => {
  if (answer === undefined || answer === null || answer === "") return [];
  const values = Array.isArray(answer) ? answer : [answer];
  return values.map(value => isSurveyOtherAnswer(value) ? surveyOtherText(value) : String(value));
};

export const responseValues = (response: SurveyResponseRecord, questionId: string) => answerValues(response.answers[questionId]);
export const responseHas = (response: SurveyResponseRecord, questionId: string, value: string) => responseValues(response, questionId).includes(value);

export const optionCounts = (responses: SurveyResponseRecord[], questionId: string) => {
  const counts = new Map<string, number>();
  responses.forEach(response => {
    const answer = response.answers[questionId];
    const values = Array.isArray(answer) ? answer : typeof answer === "string" ? [answer] : [];
    [...new Set(values)].filter(value => value && !isSurveyOtherAnswer(value)).forEach(value => counts.set(value, (counts.get(value) || 0) + 1));
  });
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
};

const readinessDays: Record<string, number> = {
  "Less than 3 days": 2,
  "3–7 days": 7,
  "3-7 days": 7,
  "8–14 days": 14,
  "8-14 days": 14,
  "15–30 days": 30,
  "15-30 days": 30,
  "31–90 days": 90,
  "31-90 days": 90,
  "More than 90 days": 120,
};

export const readinessFor = (response: SurveyResponseRecord) => readinessDays[responseValues(response, "readiness-window")[0]] ?? null;

const considerationIsFlagged = (response: SurveyResponseRecord) => responseValues(response, "considerations")
  .some(value => !/none|prefer not/i.test(value));

export const buildSurveyInsights = (responses: SurveyResponseRecord[]) => {
  const under14 = responses.filter(response => (readinessFor(response) ?? Infinity) <= 14).length;
  const under30 = responses.filter(response => (readinessFor(response) ?? Infinity) <= 30).length;
  const lowConfidence = responses.filter(response => Number(response.answers.confidence || 0) > 0 && Number(response.answers.confidence) <= 2).length;
  const contactable = responses.filter(response => response.answers["follow-up"] === true || responseValues(response, "follow-up")[0] === "Yes").length;
  const privateConsiderations = responses.filter(considerationIsFlagged).length;
  const activeFollowUps = responses.filter(response => !["resolved", "no_action"].includes(response.followUp.status)).length;
  const overdue = responses.filter(response => response.followUp.nextFollowUp && new Date(response.followUp.nextFollowUp).getTime() < Date.now() && !["resolved", "no_action"].includes(response.followUp.status)).length;
  const topGap = optionCounts(responses, "gaps")[0] || null;
  const topTraining = optionCounts(responses, "training")[0] || null;
  const topSkill = optionCounts(responses, "skills")[0] || null;
  const signals: SurveySignal[] = [];

  if (under14) signals.push({ severity: "watch", title: `${under14} response${under14 === 1 ? "" : "s"} report two weeks or less`, detail: "Offer a manageable next step for water, food, medication continuity, and communication." });
  if (privateConsiderations) signals.push({ severity: "urgent", title: `${privateConsiderations} private planning indicator${privateConsiderations === 1 ? "" : "s"}`, detail: "Review privately and follow up only through appropriate ward channels.", private: true });
  if (lowConfidence) signals.push({ severity: "watch", title: `${lowConfidence} household${lowConfidence === 1 ? "" : "s"} report low confidence`, detail: "Offer a small first step instead of a broad preparedness assignment." });
  if (topGap) signals.push({ severity: "watch", title: `Most common gap: ${topGap[0]}`, detail: `${topGap[1]} response${topGap[1] === 1 ? "" : "s"} selected this need.` });
  if (contactable) signals.push({ severity: "strength", title: `${contactable} household${contactable === 1 ? " is" : "s are"} open to follow-up`, detail: "Use the private queue to assign outreach and record the next step." });
  if (topSkill) signals.push({ severity: "strength", title: `Community strength: ${topSkill[0]}`, detail: `${topSkill[1]} household${topSkill[1] === 1 ? "" : "s"} reported this skill.` });

  const mappings: Array<{ need: string; capacity: string[]; action: string }> = [
    { need: "Water storage or treatment", capacity: ["Water treatment or distribution", "Plumbing or water systems"], action: "Run a water-storage and treatment workshop." },
    { need: "Food storage or meal planning", capacity: ["Meal preparation", "Cooking for groups", "Food preservation or canning"], action: "Host a practical pantry and meal-planning activity." },
    { need: "Cooking fuel or equipment", capacity: ["Meal preparation", "Cooking for groups"], action: "Demonstrate safe no-power cooking methods." },
    { need: "Backup power or charging", capacity: ["Device charging or backup power", "Electrical work"], action: "Create a safe charging and backup-power guide." },
    { need: "Sanitation and hygiene", capacity: ["Water treatment or distribution", "Basic repairs or cleanup"], action: "Teach a low-cost emergency sanitation setup." },
    { need: "First aid, medications, or health planning", capacity: ["First aid or medical care"], action: "Offer first-aid and medication continuity planning." },
    { need: "Safe heating or cooling", capacity: ["Electrical work", "Carpentry or construction", "Basic repairs or cleanup"], action: "Prepare a seasonal home-safety checklist." },
    { need: "Emergency communication", capacity: ["Radio or neighborhood communications", "Radio, communications, or IT"], action: "Practice a neighborhood communication check-in." },
    { need: "Transportation", capacity: ["Transportation or deliveries"], action: "Map voluntary transportation capacity and constraints." },
    { need: "Family communication or reunification plan", capacity: ["Planning and volunteer coordination", "Radio or neighborhood communications"], action: "Hold a 20-minute family-plan workshop." },
    { need: "Hands-on practice", capacity: ["Teaching a preparedness skill"], action: "Build a rotating hands-on skills calendar." },
    { need: "Cost or limited storage space", capacity: ["Organizing volunteers or supplies", "Planning and volunteer coordination"], action: "Create a low-cost, small-space pathway." },
    { need: "Not sure where to start", capacity: ["Planning and volunteer coordination", "Teaching a preparedness skill"], action: "Offer a private preparedness checkup and one next step." },
  ];

  const matches: NeedCapacityMatch[] = mappings.map(mapping => ({
    need: mapping.need,
    households: responses.filter(response => responseHas(response, "gaps", mapping.need)).length,
    helpers: responses.filter(response => (response.answers["follow-up"] === true || responseValues(response,"follow-up")[0] === "Yes") && mapping.capacity.some(value => responseHas(response, "skills", value) || responseHas(response, "help-offered", value))).length,
    suggestedAction: mapping.action,
  })).filter(match => match.households > 0 || match.helpers > 0).sort((a, b) => b.households - a.households || b.helpers - a.helpers);

  return { under14, under30, lowConfidence, contactable, privateConsiderations, activeFollowUps, overdue, topGap, topTraining, topSkill, signals, matches };
};

export const hasFlaggedConsideration = considerationIsFlagged;
