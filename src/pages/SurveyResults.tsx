import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft, BarChart3, CalendarClock, CheckCircle2, ClipboardEdit, ClipboardList, Clock3, Copy, FileDown, LockKeyhole, Mail, MonitorPlay, Phone, Printer, Search, Share2, ShieldCheck, Sparkles, UserRound, Users, X } from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getSurveyResults, updateSurveyCampaign, updateSurveyResponseFollowUp } from "@/utils/surveyApi";
import { isSurveyContactAnswer, isSurveyOtherAnswer, surveyOtherText, type SurveyAnswer, type SurveyCampaign, type SurveyFollowUp, type SurveyFollowUpStatus, type SurveyQuestion, type SurveyResponseRecord, type SurveyResultsPayload } from "@/types/surveys";
import { buildSurveyInsights, hasFlaggedConsideration, readinessFor, responseHas } from "@/utils/surveyInsights";

const contactParts = (answer: SurveyAnswer | undefined) => isSurveyContactAnswer(answer)
  ? answer
  : { name: typeof answer === "string" ? answer : "", email: "", phone: "" };

type AdminFilters = {
  readiness: "all" | "under7" | "under14" | "under30" | "90plus";
  gap: string;
  skill: string;
  contact: "all" | "yes" | "no";
  consideration: "all" | "flagged" | "none";
  workflow: "all" | "unassigned" | SurveyFollowUpStatus;
};

const defaultFilters: AdminFilters = { readiness: "all", gap: "all", skill: "all", contact: "all", consideration: "all", workflow: "all" };

const SurveyResults = () => {
  const { id = "" } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const presentation = searchParams.get("present") === "1";
  const [data, setData] = useState<SurveyResultsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [responseQuery, setResponseQuery] = useState("");
  const [filters, setFilters] = useState<AdminFilters>(defaultFilters);

  useEffect(() => { getSurveyResults(id).then(setData).catch(err => setError(err instanceof Error ? err.message : "Results could not be loaded.")).finally(() => setLoading(false)); }, [id]);

  const sourceCounts = useMemo(() => {
    const counts = new Map<string, number>();
    data?.responses.forEach(response => counts.set(response.source || "direct", (counts.get(response.source || "direct") || 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [data]);
  const averageSeconds = data?.responses.length ? Math.round(data.responses.reduce((sum, response) => sum + (response.completionSeconds || 0), 0) / data.responses.length) : 0;
  const publicUrl = data ? `${window.location.origin}/s/${data.campaign.slug}` : "";
  const insights = useMemo(() => buildSurveyInsights(data?.responses || []), [data]);
  const filteredResponses = useMemo(() => {
    if (!data) return [];
    const query = responseQuery.trim().toLowerCase();
    return data.responses.filter(response => {
      const days = readinessFor(response);
      const matchesQuery = !query || JSON.stringify(response.answers).toLowerCase().includes(query)
        || response.followUp.notes.toLowerCase().includes(query)
        || response.followUp.assignedTo.toLowerCase().includes(query)
        || response.source.toLowerCase().includes(query)
        || response.channel.toLowerCase().includes(query);
      const matchesReadiness = filters.readiness === "all"
        || (filters.readiness === "under7" && days !== null && days <= 7)
        || (filters.readiness === "under14" && days !== null && days <= 14)
        || (filters.readiness === "under30" && days !== null && days <= 30)
        || (filters.readiness === "90plus" && days !== null && days > 90);
      const followUpAnswer = response.answers["follow-up"] === true || String(response.answers["follow-up"]).toLowerCase() === "yes";
      return matchesQuery
        && matchesReadiness
        && (filters.gap === "all" || responseHas(response, "gaps", filters.gap))
        && (filters.skill === "all" || responseHas(response, "skills", filters.skill) || responseHas(response, "help-offered", filters.skill))
        && (filters.contact === "all" || (filters.contact === "yes" ? followUpAnswer : !followUpAnswer))
        && (filters.consideration === "all" || (filters.consideration === "flagged" ? hasFlaggedConsideration(response) : !hasFlaggedConsideration(response)))
        && (filters.workflow === "all" || (filters.workflow === "unassigned" ? !response.followUp.assignedTo && !["resolved", "no_action"].includes(response.followUp.status) : response.followUp.status === filters.workflow));
    });
  }, [data, responseQuery, filters]);

  const saveFollowUp = async (responseId: string, followUp: Pick<SurveyFollowUp, "status" | "assignedTo" | "notes" | "nextFollowUp">) => {
    if (!data) return;
    const saved = await updateSurveyResponseFollowUp(data.campaign.id, responseId, followUp);
    setData(current => current ? { ...current, responses: current.responses.map(response => response.id === responseId ? { ...response, followUp: saved.followUp } : response) } : current);
  };

  const copyLink = async () => { await navigator.clipboard.writeText(publicUrl); toast.success("Public survey link copied"); };
  const changeStatus = async (status: SurveyCampaign["status"]) => {
    if (!data) return;
    try {
      const { campaign } = await updateSurveyCampaign(data.campaign.id, {
        title: data.campaign.title, description: data.campaign.description, audience: data.campaign.audience,
        status, questions: data.campaign.questions, settings: data.campaign.settings,
        opensAt: data.campaign.opensAt, closesAt: data.campaign.closesAt,
      });
      setData({ ...data, campaign }); toast.success(status === "closed" ? "Campaign closed" : "Campaign reopened");
    } catch (err) { toast.error(err instanceof Error ? err.message : "Campaign status could not be changed"); }
  };

  const exportCsv = () => {
    if (!data) return;
    const escape = (value: unknown) => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const columns = data.campaign.questions.flatMap(question => question.type === "contact_info"
      ? [
        { questionId: question.id, label: `${question.prompt} — Name`, value: (answer: SurveyAnswer | undefined) => contactParts(answer).name },
        { questionId: question.id, label: `${question.prompt} — Email`, value: (answer: SurveyAnswer | undefined) => contactParts(answer).email },
        { questionId: question.id, label: `${question.prompt} — Phone`, value: (answer: SurveyAnswer | undefined) => contactParts(answer).phone },
      ]
      : [{ questionId: question.id, label: question.prompt, value: (answer: SurveyAnswer | undefined) => Array.isArray(answer) ? answer.join("; ") : answer ?? "" }]);
    const header = ["Submitted", "Source", "Channel", "Completion seconds", ...columns.map(column => column.label)];
    const rows = data.responses.map(response => [response.submittedAt, response.source, response.channel, response.completionSeconds ?? "", ...columns.map(column => column.value(response.answers[column.questionId]))]);
    const csv = [header, ...rows].map(row => row.map(escape).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${data.campaign.slug}-responses.csv`; anchor.click(); URL.revokeObjectURL(url);
  };

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-[#eef0f3] text-sm text-stone-500">Loading results…</div>;
  if (!data) return <div className="p-10 text-center text-rose-800">{error || "Results are unavailable."}</div>;

  const content = (
    <main className={`${presentation ? "min-h-screen bg-[#f5f6f8]" : "bg-[#eef0f3] pb-24 pt-16 lg:pb-16"}`}>
      <section className="border-b border-stone-200 bg-white print:border-0">
        <div className="page-wrap py-5 sm:py-6">
          {!presentation && <Link to="/surveys" className="mb-2 inline-flex items-center text-xs font-bold text-stone-500 print:hidden"><ArrowLeft className="mr-1.5 h-3.5 w-3.5" />Survey campaigns</Link>}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="eyebrow">Campaign results</p><h1 className="mt-1 text-2xl font-extrabold tracking-[-0.04em] text-emerald-950 sm:text-3xl">{data.campaign.title}</h1><p className="mt-1 text-sm text-stone-500">{data.campaign.audience || "Community feedback"} · {data.campaign.status}</p></div>
            <div className="flex flex-wrap gap-2 print:hidden"><Button variant="outline" onClick={copyLink}><Copy className="mr-2 h-4 w-4" />Share link</Button><Button asChild variant="outline"><a href={`/s/${data.campaign.slug}?source=paper&channel=manual-entry&entry=paper`} target="_blank" rel="noreferrer"><ClipboardEdit className="mr-2 h-4 w-4" />Enter paper response</a></Button><Button variant="outline" onClick={exportCsv}><FileDown className="mr-2 h-4 w-4" />CSV</Button><Button variant="outline" onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" />PDF</Button>{presentation ? <Button onClick={() => setSearchParams({})}>Exit presentation</Button> : <Button onClick={() => setSearchParams({ present: "1" })}><MonitorPlay className="mr-2 h-4 w-4" />Present</Button>}</div>
          </div>
        </div>
      </section>

      <div className="page-wrap py-6 sm:py-8">
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4"><ResultMetric icon={Users} value={data.responses.length} label="Responses" /><ResultMetric icon={Clock3} value={averageSeconds ? `${averageSeconds}s` : "—"} label="Average completion" /><ResultMetric icon={Share2} value={sourceCounts.length} label="Response sources" /><ResultMetric icon={CheckCircle2} value={data.campaign.questions.length} label="Questions" /></section>

        {data.responses.length > 0 && <ReadinessBrief insights={insights} total={data.responses.length} presentation={presentation} />}

        {data.responses.length > 0 && <PrioritySignals signals={insights.signals} presentation={presentation} />}

        {data.responses.length > 0 && <NeedsCapacity matches={insights.matches} />}

        {!presentation && data.responses.length > 0 && <FollowUpQueue responses={data.responses} filters={filters} onFilterChange={setFilters} />}

        {!presentation && data.responses.length > 0 && <IndividualResponses campaign={data.campaign} responses={filteredResponses} total={data.responses.length} query={responseQuery} onQueryChange={setResponseQuery} filters={filters} onFiltersChange={setFilters} onSaveFollowUp={saveFollowUp} />}

        {data.responses.length === 0 ? <section className="field-card mt-6 px-6 py-16 text-center"><BarChart3 className="mx-auto h-8 w-8 text-stone-400" /><h2 className="mt-4 text-2xl font-extrabold text-emerald-950">No responses yet</h2><p className="mt-2 text-sm text-stone-500">Open the campaign and share its public link or print the blank form.</p><div className="mt-5 flex justify-center gap-2 print:hidden"><Button onClick={copyLink}>Copy public link</Button><Button asChild variant="outline"><Link to={`/surveys/${data.campaign.id}/print`}>Print blank form</Link></Button></div></section> : (
          <>
            <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
              <div className="space-y-5">{data.campaign.questions.filter(question => !presentation || (!["contact_info", "short_text", "long_text"].includes(question.type) && question.id !== "considerations")).map((question, index) => <QuestionResult key={question.id} question={question} responses={data.responses} index={index} aggregateOnly={presentation} />)}</div>
              <aside className="space-y-5">
                <section className={`field-card p-5 print:hidden ${presentation ? "hidden" : ""}`}><p className="eyebrow">Attribution</p><h2 className="mt-2 text-xl font-extrabold text-emerald-950">Where responses came from</h2><div className="mt-5 space-y-4">{sourceCounts.map(([source, count]) => <DistributionBar key={source} label={source} count={count} total={data.responses.length} />)}</div><p className="mt-5 text-xs leading-5 text-stone-500">Sources come from the public link’s <code>?source=</code> tag. RelianceHQ does not infer identity from devices or IP addresses.</p></section>
                <section className="field-card p-5 print:hidden"><p className="eyebrow">Campaign controls</p><h2 className="mt-2 font-extrabold text-emerald-950">{data.campaign.status === "active" ? "Accepting responses" : data.campaign.status === "closed" ? "Campaign closed" : "Draft campaign"}</h2><p className="mt-2 text-xs leading-5 text-stone-500">Close the campaign to stop the public link. Existing results remain available.</p><Button className="mt-4 w-full" variant={data.campaign.status === "active" ? "outline" : "default"} onClick={() => changeStatus(data.campaign.status === "active" ? "closed" : "active")}>{data.campaign.status === "active" ? "Close campaign" : "Open campaign"}</Button><Button asChild variant="ghost" className="mt-2 w-full"><Link to={`/surveys/${data.campaign.id}/edit`}>Edit campaign</Link></Button><Button asChild variant="ghost" className="w-full"><Link to={`/surveys/${data.campaign.id}/print`}>Print blank survey</Link></Button></section>
              </aside>
            </section>
          </>
        )}
        <p className="mt-8 text-center text-[0.65rem] leading-5 text-stone-500 print:mt-12">Generated by RelianceHQ on {new Date().toLocaleDateString()}. Results reflect voluntary responses and should not be treated as a representative census unless the campaign design supports that conclusion.</p>
      </div>
    </main>
  );

  if (presentation) return content;
  return <div className="min-h-screen"><Navbar />{content}<Footer /></div>;
};

type SurveyInsights = ReturnType<typeof buildSurveyInsights>;

const percentOf = (value: number, total: number) => total ? Math.round(value / total * 100) : 0;

const ReadinessBrief = ({ insights, total, presentation }: { insights: SurveyInsights; total: number; presentation: boolean }) => {
  const primaryAction = insights.topTraining?.[0] || insights.topGap?.[0] || "Start with a 14-day household baseline";
  return <section className="mt-6 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-slate-950 text-white shadow-sm print:border-stone-300 print:bg-white print:text-stone-950">
    <div className="grid gap-6 p-6 sm:p-8 xl:grid-cols-[minmax(0,1.2fr)_minmax(22rem,0.8fr)]">
      <div><div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-amber-300 print:text-stone-600"><ShieldCheck className="h-4 w-4" />Leadership readiness brief</div><h2 className="mt-3 max-w-3xl text-2xl font-extrabold tracking-[-0.035em] sm:text-3xl">What the responses suggest—and what to do next</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 print:text-stone-600">A decision-ready summary for planning activities, assigning appropriate follow-up, and using the skills already present in the community.</p>
        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 print:border-stone-200 print:bg-stone-50"><p className="text-xs font-bold uppercase tracking-wider text-slate-400 print:text-stone-500">Recommended next action</p><p className="mt-2 text-lg font-extrabold text-white print:text-stone-900">{primaryAction}</p><p className="mt-1 text-sm text-slate-300 print:text-stone-600">Use the need/capacity matches below to choose a teacher, helper, or practical activity.</p></div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <BriefStat value={`${percentOf(insights.under14, total)}%`} label="Two weeks or less" note={`${insights.under14} of ${total}`} tone="rose" />
        <BriefStat value={insights.contactable} label="Open to follow-up" note={`${percentOf(insights.contactable, total)}% of responses`} tone="amber" />
        <BriefStat value={insights.activeFollowUps} label="Active queue" note={insights.overdue ? `${insights.overdue} overdue` : "No overdue dates"} tone="sky" />
        <BriefStat value={insights.topGap?.[1] || 0} label="Top shared gap" note={insights.topGap?.[0] || "No gap selected"} tone="emerald" />
      </div>
    </div>
    {!presentation && insights.privateConsiderations > 0 && <div className="border-t border-white/10 bg-rose-500/10 px-6 py-3 text-xs leading-5 text-rose-100 print:hidden sm:px-8"><LockKeyhole className="mr-2 inline h-3.5 w-3.5" />{insights.privateConsiderations} response{insights.privateConsiderations === 1 ? " includes" : "s include"} a household consideration. Review only in the private organizer workspace.</div>}
  </section>;
};

const BriefStat = ({ value, label, note, tone }: { value: string | number; label: string; note: string; tone: "rose" | "amber" | "sky" | "emerald" }) => {
  const colors = { rose: "text-rose-300 print:text-rose-800", amber: "text-amber-300 print:text-amber-800", sky: "text-sky-300 print:text-sky-800", emerald: "text-emerald-300 print:text-emerald-800" };
  return <div className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.06] p-4 print:border-stone-200 print:bg-stone-50"><strong className={`block text-3xl font-extrabold ${colors[tone]}`}>{value}</strong><span className="mt-1 block text-xs font-extrabold text-white print:text-stone-900">{label}</span><span className="mt-1 block truncate text-[0.7rem] text-slate-400 print:text-stone-500" title={note}>{note}</span></div>;
};

const signalStyles = {
  urgent: { icon: AlertTriangle, shell: "border-rose-200 bg-rose-50", iconStyle: "bg-rose-100 text-rose-700", label: "Priority" },
  watch: { icon: ClipboardList, shell: "border-amber-200 bg-amber-50", iconStyle: "bg-amber-100 text-amber-800", label: "Plan" },
  strength: { icon: Sparkles, shell: "border-emerald-200 bg-emerald-50", iconStyle: "bg-emerald-100 text-emerald-800", label: "Strength" },
};

const PrioritySignals = ({ signals, presentation }: { signals: SurveyInsights["signals"]; presentation: boolean }) => {
  const visibleSignals = signals.filter(signal => !presentation || !signal.private);
  if (!visibleSignals.length) return null;
  return <section className="mt-6"><div className="mb-3 flex items-end justify-between"><div><p className="eyebrow">Priority signals</p><h2 className="mt-1 text-xl font-extrabold text-emerald-950">What deserves attention</h2></div><span className="text-xs text-stone-500">Based on current responses</span></div><div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{visibleSignals.map((signal, index) => { const style = signalStyles[signal.severity]; const Icon = style.icon; return <article key={`${signal.title}-${index}`} className={`rounded-2xl border p-4 ${style.shell} ${signal.private ? "print:hidden" : ""}`}><div className="flex gap-3"><span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${style.iconStyle}`}><Icon className="h-4 w-4" /></span><div><p className="text-[0.65rem] font-extrabold uppercase tracking-wider text-stone-500">{style.label}</p><h3 className="mt-1 text-sm font-extrabold leading-5 text-stone-900">{signal.title}</h3><p className="mt-1 text-xs leading-5 text-stone-600">{signal.detail}</p></div></div></article>; })}</div></section>;
};

const NeedsCapacity = ({ matches }: { matches: SurveyInsights["matches"] }) => {
  if (!matches.length) return null;
  return <section className="field-card mt-6 overflow-hidden"><div className="border-b border-stone-200 p-5 sm:p-6"><p className="eyebrow">Needs ↔ capacity</p><h2 className="mt-1 text-xl font-extrabold text-emerald-950">Turn survey answers into an action plan</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-stone-600">This matches reported gaps with respondents who reported relevant skills or help and agreed to follow-up. Confirm availability and qualifications privately. Counts are aggregate; contact details remain in the private workspace.</p></div><div className="divide-y divide-stone-200">{matches.slice(0, 8).map(match => <div key={match.need} className="grid gap-3 px-5 py-4 xl:grid-cols-[minmax(0,1fr)_8rem_8rem_minmax(0,1.2fr)] sm:items-center sm:px-6"><div><p className="font-extrabold text-stone-900">{match.need}</p></div><div className="rounded-xl bg-rose-50 px-3 py-2"><strong className="text-lg text-rose-900">{match.households}</strong><span className="ml-1 text-xs text-rose-700">need</span></div><div className="rounded-xl bg-emerald-50 px-3 py-2"><strong className="text-lg text-emerald-900">{match.helpers}</strong><span className="ml-1 text-xs text-emerald-700">helpers</span></div><p className="text-xs font-semibold leading-5 text-stone-600">{match.suggestedAction}</p></div>)}</div></section>;
};

const FollowUpQueue = ({ responses, filters, onFilterChange }: { responses: SurveyResponseRecord[]; filters: AdminFilters; onFilterChange: (filters: AdminFilters) => void }) => {
  const counts = responses.reduce<Record<SurveyFollowUpStatus, number>>((acc, response) => { acc[response.followUp.status] += 1; return acc; }, { new: 0, review: 0, planned: 0, contacted: 0, resolved: 0, no_action: 0 });
  const unassigned = responses.filter(response => !response.followUp.assignedTo && !["resolved", "no_action"].includes(response.followUp.status)).length;
  return <section className="mt-6 rounded-[1.5rem] border border-sky-200 bg-sky-50/70 p-5 print:hidden sm:p-6"><div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div><p className="eyebrow text-sky-700">Private workflow</p><h2 className="mt-1 text-xl font-extrabold text-emerald-950">Follow-up queue</h2><p className="mt-1 text-sm text-stone-600">Assign ownership, schedule the next contact, and keep private notes with each household.</p></div><div className="flex flex-wrap gap-2"><QueueButton label="New" count={counts.new} active={filters.workflow === "new"} onClick={() => onFilterChange({ ...filters, workflow: filters.workflow === "new" ? "all" : "new" })} /><QueueButton label="Review" count={counts.review} active={filters.workflow === "review"} onClick={() => onFilterChange({ ...filters, workflow: filters.workflow === "review" ? "all" : "review" })} /><QueueButton label="Planned" count={counts.planned} active={filters.workflow === "planned"} onClick={() => onFilterChange({ ...filters, workflow: filters.workflow === "planned" ? "all" : "planned" })} /><QueueButton label="Unassigned" count={unassigned} active={filters.workflow === "unassigned"} onClick={() => onFilterChange({ ...filters, workflow: filters.workflow === "unassigned" ? "all" : "unassigned" })} /></div></div></section>;
};

const QueueButton = ({ label, count, active, onClick }: { label: string; count: number; active: boolean; onClick: () => void }) => <button type="button" onClick={onClick} className={`min-h-11 rounded-xl border px-3 text-xs font-extrabold transition ${active ? "border-sky-700 bg-sky-800 text-white" : "border-sky-200 bg-white text-sky-900 hover:border-sky-400"}`}>{label} <span className="ml-1 opacity-70">{count}</span></button>;

const responseSectionTitles: Record<string, string> = {
  "readiness-window": "Current readiness",
  resources: "Supplies & equipment",
  skills: "Skills they can use or teach",
  "help-offered": "Help they may offer",
  gaps: "Preparedness gaps",
  considerations: "Household considerations",
  confidence: "Two-week confidence",
  "follow-up": "Open to follow-up",
  training: "Requested training",
};

const answerIsEmpty = (answer: SurveyAnswer | undefined) => answer === undefined || answer === null || answer === "" || (Array.isArray(answer) && answer.length === 0);
const responseSectionTone = (questionId: string) => {
  if (questionId === "gaps") return { border: "border-l-rose-400", chip: "border-rose-200 bg-rose-50 text-rose-950", dot: "bg-rose-500" };
  if (questionId === "training") return { border: "border-l-amber-400", chip: "border-amber-200 bg-amber-50 text-amber-950", dot: "bg-amber-500" };
  if (questionId === "skills" || questionId === "help-offered") return { border: "border-l-emerald-500", chip: "border-emerald-200 bg-emerald-50 text-emerald-950", dot: "bg-emerald-600" };
  return { border: "border-l-sky-400", chip: "border-sky-200 bg-sky-50 text-sky-950", dot: "bg-sky-500" };
};

const ResponseAnswer = ({ question, answer }: { question: SurveyQuestion; answer: SurveyAnswer | undefined }) => {
  const tone = responseSectionTone(question.id);
  if (answerIsEmpty(answer)) return <span className="text-sm italic text-stone-400">No response</span>;
  if (Array.isArray(answer)) return <ul className="flex flex-wrap gap-2">{answer.map((item, index) => <li key={`${item}-${index}`} className={`rounded-lg border px-3 py-2 text-xs font-semibold leading-5 ${tone.chip}`}>{item}</li>)}</ul>;
  if (question.type === "rating") return <span className="inline-flex items-baseline rounded-xl bg-amber-50 px-4 py-2 text-2xl font-extrabold text-amber-950">{String(answer)}<span className="ml-1 text-xs font-bold text-amber-700">/ 5</span></span>;
  if (typeof answer === "boolean") return <span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-extrabold ${answer ? "bg-emerald-100 text-emerald-900" : "bg-stone-200 text-stone-700"}`}>{answer ? "Yes" : "No"}</span>;
  return <span className="text-base font-bold leading-6 text-stone-800">{isSurveyContactAnswer(answer) ? answer.name : String(answer)}</span>;
};

const IndividualResponses = ({ campaign, responses, total, query, onQueryChange, filters, onFiltersChange, onSaveFollowUp }: { campaign: SurveyCampaign; responses: SurveyResponseRecord[]; total: number; query: string; onQueryChange: (value: string) => void; filters: AdminFilters; onFiltersChange: (filters: AdminFilters) => void; onSaveFollowUp: (responseId: string, followUp: Pick<SurveyFollowUp, "status" | "assignedTo" | "notes" | "nextFollowUp">) => Promise<void> }) => {
  const contactQuestion = campaign.questions.find(question => question.type === "contact_info");
  const questionOptions = (id: string) => campaign.questions.find(question => question.id === id)?.options || [];
  const skillOptions = [...new Set([...questionOptions("skills"), ...questionOptions("help-offered")])];
  const filterCount = Object.values(filters).filter(value => value !== "all").length;
  const clearFilters = () => { onFiltersChange(defaultFilters); onQueryChange(""); };
  return <section className="field-card mt-6 overflow-hidden print:hidden">
    <div className="border-b border-stone-200 p-5 sm:p-6"><div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"><div><p className="eyebrow">Private organizer view</p><h2 className="mt-1 text-2xl font-extrabold text-emerald-950">Households & follow-up</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600">Find the right households, understand what they reported, and record an appropriate next step.</p></div><div className="relative w-full lg:max-w-sm"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" /><Input aria-label="Search individual responses" placeholder="Search names, skills, needs, or notes" value={query} onChange={event => onQueryChange(event.target.value)} className="min-h-11 pl-9" /></div></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3"><FilterSelect label="Readiness" value={filters.readiness} onChange={value => onFiltersChange({ ...filters, readiness: value as AdminFilters["readiness"] })} options={[['all', 'Any readiness'], ['under7', '7 days or less'], ['under14', '14 days or less'], ['under30', '30 days or less'], ['90plus', 'More than 90 days']]} /><FilterSelect label="Preparedness gap" value={filters.gap} onChange={value => onFiltersChange({ ...filters, gap: value })} options={[["all", "Any gap"], ...questionOptions("gaps").map(option => [option, option] as [string, string])]} /><FilterSelect label="Skill or help" value={filters.skill} onChange={value => onFiltersChange({ ...filters, skill: value })} options={[["all", "Any skill or help"], ...skillOptions.map(option => [option, option] as [string, string])]} /><FilterSelect label="Open to contact" value={filters.contact} onChange={value => onFiltersChange({ ...filters, contact: value as AdminFilters["contact"] })} options={[["all", "Either"], ["yes", "Yes"], ["no", "No"]]} /><FilterSelect label="Household considerations" value={filters.consideration} onChange={value => onFiltersChange({ ...filters, consideration: value as AdminFilters["consideration"] })} options={[["all", "Either"], ["flagged", "Has considerations"], ["none", "None reported"]]} /><FilterSelect label="Workflow status" value={filters.workflow} onChange={value => onFiltersChange({ ...filters, workflow: value as AdminFilters["workflow"] })} options={followUpStatusOptions.map(option => [option.value, option.label])} /></div>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-start gap-2 rounded-xl bg-sky-50 px-3 py-2.5 text-xs leading-5 text-sky-900"><LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span>Private organizer data. Always hidden from presentations and printed aggregate reports.</span></div><div className="flex items-center gap-3"><span className="text-xs font-bold text-stone-500">Showing {responses.length} of {total}</span>{(filterCount > 0 || query) && <Button type="button" variant="ghost" size="sm" onClick={clearFilters}><X className="mr-1.5 h-3.5 w-3.5" />Clear {filterCount ? `${filterCount} filters` : "search"}</Button>}</div></div>
    </div>
    <div className="divide-y divide-stone-200">
      {responses.length ? responses.map((response, responseIndex) => {
        const contact = contactParts(contactQuestion ? response.answers[contactQuestion.id] : undefined);
        const submitted = new Date(response.submittedAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
        return <details key={response.id} className="group" open={total === 1}><summary className="flex min-h-20 cursor-pointer list-none items-center gap-3 px-5 py-4 marker:hidden sm:px-6"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-stone-100 text-stone-600"><UserRound className="h-4 w-4" /></span><span className="min-w-0 flex-1"><strong className="block truncate text-sm text-emerald-950">{contact.name || `Response ${responseIndex + 1}`}</strong><span className="mt-0.5 block text-xs text-stone-500">{submitted} · {response.source || "direct"}</span></span><FollowUpPill status={response.followUp.status} /><span className="hidden text-xs font-bold text-amber-700 sm:inline group-open:hidden">View</span><span className="hidden text-xs font-bold text-amber-700 group-open:sm:inline">Hide</span></summary><div className="border-t border-stone-100 bg-stone-50/70 px-5 py-5 sm:px-6">
          <div className="flex flex-wrap gap-2">{contact.email && <a href={`mailto:${contact.email}`} className="inline-flex min-h-11 items-center rounded-xl border border-stone-200 bg-white px-3 text-xs font-bold text-stone-700 hover:border-amber-400"><Mail className="mr-2 h-3.5 w-3.5" />{contact.email}</a>}{contact.phone && <a href={`tel:${contact.phone}`} className="inline-flex min-h-11 items-center rounded-xl border border-stone-200 bg-white px-3 text-xs font-bold text-stone-700 hover:border-amber-400"><Phone className="mr-2 h-3.5 w-3.5" />{contact.phone}</a>}{!contact.email && !contact.phone && <span className="text-xs text-stone-500">No email or phone provided.</span>}</div>
          <FollowUpEditor responseId={response.id} followUp={response.followUp} onSave={onSaveFollowUp} />
          <dl className="mt-5 grid gap-3 lg:grid-cols-2">{campaign.questions.filter(question => question.type !== "contact_info").map(question => { const tone = responseSectionTone(question.id); const wide = question.type === "multiple_choice" || question.type === "long_text"; return <div key={question.id} className={`rounded-xl border border-l-4 border-stone-200 bg-white p-4 sm:p-5 ${tone.border} ${wide ? "lg:col-span-2" : ""}`}><dt className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.08em] text-stone-500"><span className={`h-2 w-2 shrink-0 rounded-full ${tone.dot}`} />{responseSectionTitles[question.id] || question.prompt}</dt><dd className="mt-3"><ResponseAnswer question={question} answer={response.answers[question.id]} /></dd></div>; })}</dl>
        </div></details>;
      }) : <div className="px-6 py-12 text-center"><Search className="mx-auto h-6 w-6 text-stone-400" /><p className="mt-3 text-sm font-bold text-stone-700">No households match these filters.</p><button type="button" onClick={clearFilters} className="mt-2 min-h-11 text-xs font-bold text-amber-700">Clear search and filters</button></div>}
    </div>
  </section>;
};

const FilterSelect = ({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: Array<[string, string]> }) => <div><Label className="mb-1.5 block text-[0.68rem] font-extrabold uppercase tracking-wider text-stone-500">{label}</Label><Select value={value} onValueChange={onChange}><SelectTrigger className="min-h-11 bg-white"><SelectValue /></SelectTrigger><SelectContent>{options.map(([optionValue, optionLabel]) => <SelectItem key={optionValue} value={optionValue}>{optionLabel}</SelectItem>)}</SelectContent></Select></div>;

const followUpStatusOptions: Array<{ value: AdminFilters["workflow"]; label: string }> = [
  { value: "all", label: "Any status" },
  { value: "new", label: "New" },
  { value: "review", label: "Needs review" },
  { value: "planned", label: "Contact planned" },
  { value: "contacted", label: "Contacted" },
  { value: "resolved", label: "Resolved" },
  { value: "no_action", label: "No action needed" },
  { value: "unassigned", label: "Unassigned active items" },
];

const FollowUpPill = ({ status }: { status: SurveyFollowUpStatus }) => {
  const label = followUpStatusOptions.find(option => option.value === status)?.label || status;
  const tone = status === "resolved" || status === "no_action" ? "bg-emerald-100 text-emerald-800" : status === "review" ? "bg-rose-100 text-rose-800" : status === "planned" ? "bg-sky-100 text-sky-800" : "bg-amber-100 text-amber-800";
  return <span className={`shrink-0 rounded-full px-2.5 py-1 text-[0.65rem] font-extrabold ${tone}`}>{label}</span>;
};

const FollowUpEditor = ({ responseId, followUp, onSave }: { responseId: string; followUp: SurveyFollowUp; onSave: (responseId: string, followUp: Pick<SurveyFollowUp, "status" | "assignedTo" | "notes" | "nextFollowUp">) => Promise<void> }) => {
  const [draft, setDraft] = useState(followUp);
  const [saving, setSaving] = useState(false);
  useEffect(() => setDraft(followUp), [followUp]);
  const save = async () => { setSaving(true); try { await onSave(responseId, { status: draft.status, assignedTo: draft.assignedTo, notes: draft.notes, nextFollowUp: draft.nextFollowUp }); toast.success("Follow-up saved"); } catch (error) { toast.error(error instanceof Error ? error.message : "Follow-up could not be saved"); } finally { setSaving(false); } };
  const dateValue = draft.nextFollowUp ? draft.nextFollowUp.slice(0, 10) : "";
  return <section className="mt-5 rounded-2xl border border-sky-200 bg-sky-50 p-4 sm:p-5"><div className="flex items-center gap-2"><CalendarClock className="h-4 w-4 text-sky-700" /><h3 className="text-sm font-extrabold text-sky-950">Private follow-up</h3></div><div className="mt-4 grid gap-3 md:grid-cols-3"><div><Label className="mb-1.5 block text-xs font-bold text-stone-600">Status</Label><Select value={draft.status} onValueChange={value => setDraft({ ...draft, status: value as SurveyFollowUpStatus })}><SelectTrigger className="min-h-11 bg-white"><SelectValue /></SelectTrigger><SelectContent>{followUpStatusOptions.filter(option => option.value !== "all" && option.value !== "unassigned").map(option => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent></Select></div><div><Label htmlFor={`owner-${responseId}`} className="mb-1.5 block text-xs font-bold text-stone-600">Assigned to</Label><Input id={`owner-${responseId}`} value={draft.assignedTo} onChange={event => setDraft({ ...draft, assignedTo: event.target.value })} placeholder="Name or calling" className="min-h-11 bg-white" /></div><div><Label htmlFor={`date-${responseId}`} className="mb-1.5 block text-xs font-bold text-stone-600">Next follow-up</Label><Input id={`date-${responseId}`} type="date" value={dateValue} onChange={event => setDraft({ ...draft, nextFollowUp: event.target.value ? `${event.target.value}T12:00:00.000Z` : null })} className="min-h-11 bg-white" /></div></div><div className="mt-3"><Label htmlFor={`notes-${responseId}`} className="mb-1.5 block text-xs font-bold text-stone-600">Private notes</Label><Textarea id={`notes-${responseId}`} value={draft.notes} onChange={event => setDraft({ ...draft, notes: event.target.value })} placeholder="Context, agreed next step, or outcome. Keep notes brief and appropriate." className="min-h-24 bg-white" /></div><div className="mt-3 flex items-center justify-between gap-3"><p className="text-[0.68rem] leading-4 text-stone-500">Visible to authorized organization team members.</p><Button type="button" size="sm" onClick={save} disabled={saving}>{saving ? "Saving…" : "Save follow-up"}</Button></div></section>;
};

const ResultMetric = ({ icon: Icon, value, label }: { icon: typeof Users; value: string | number; label: string }) => <div className="field-card p-4 sm:p-5"><div className="flex items-center justify-between"><span className="grid h-9 w-9 place-items-center rounded-xl bg-stone-100 text-amber-700"><Icon className="h-4 w-4" /></span><strong className="text-2xl font-extrabold text-emerald-950 sm:text-3xl">{value}</strong></div><p className="mt-3 text-xs font-bold text-stone-500">{label}</p></div>;

const QuestionResult = ({ question, responses, index, aggregateOnly = false }: { question: SurveyQuestion; responses: SurveyResponseRecord[]; index: number; aggregateOnly?: boolean }) => {
  const answers = responses.map(response => response.answers[question.id]).filter(value => value !== undefined && value !== null && value !== "");
  const responseRate = responses.length ? Math.round(answers.length / responses.length * 100) : 0;
  if (question.type === "short_text" || question.type === "long_text") return <section className="field-card p-5 sm:p-6 print:hidden"><ResultHeader question={question} index={index} count={answers.length} responseRate={responseRate} /><div className="mt-5 grid gap-3 sm:grid-cols-2">{answers.length ? answers.slice(0, 24).map((answer, answerIndex) => <blockquote key={answerIndex} className="rounded-2xl bg-stone-50 p-4 text-sm leading-6 text-stone-700">“{String(answer)}”</blockquote>) : <p className="text-sm text-stone-500">No written responses.</p>}</div>{answers.length > 24 && <p className="mt-3 text-xs text-stone-500">Showing 24 of {answers.length} written responses. Export CSV for all answers.</p>}</section>;
  if (question.type === "contact_info") return <section className="field-card p-5 print:hidden sm:p-6"><ResultHeader question={question} index={index} count={answers.length} responseRate={responseRate} /><div className="mt-5 grid gap-3 sm:grid-cols-2">{answers.length ? answers.slice(0, 48).map((answer, answerIndex) => { const contact = contactParts(answer); return <div key={answerIndex} className="rounded-2xl border border-stone-200 bg-stone-50 p-4"><p className="font-extrabold text-emerald-950">{contact.name || "Name unavailable"}</p>{contact.email && <p className="mt-2 break-all text-sm text-stone-600">{contact.email}</p>}{contact.phone && <p className="mt-1 text-sm text-stone-600">{contact.phone}</p>}{!contact.email && !contact.phone && <p className="mt-2 text-xs text-stone-400">No email or phone provided</p>}</div>; }) : <p className="text-sm text-stone-500">No contact information submitted.</p>}</div>{answers.length > 48 && <p className="mt-3 text-xs text-stone-500">Showing 48 of {answers.length} contacts. Export CSV for the complete list.</p>}</section>;

  const labels = question.type === "rating" ? ["1", "2", "3", "4", "5"] : question.type === "yes_no" ? ["Yes", "No"] : [...(question.options || []), ...(question.allowOther ? ["Other / write-in"] : [])];
  const counts = new Map(labels.map(label => [label, 0]));
  const writeIns: string[] = [];
  answers.forEach(answer => { const values = Array.isArray(answer) ? answer : [question.type === "yes_no" ? (answer ? "Yes" : "No") : String(answer)]; values.forEach(value => { const label = isSurveyOtherAnswer(value) ? "Other / write-in" : String(value); if (isSurveyOtherAnswer(value)) writeIns.push(surveyOtherText(value)); counts.set(label, (counts.get(label) || 0) + 1); }); });
  const ratingAverage = question.type === "rating" && answers.length ? (answers.reduce<number>((sum, answer) => sum + Number(answer), 0) / answers.length).toFixed(1) : null;
  return <section className={`field-card p-5 sm:p-6 ${question.id === "considerations" ? "print:hidden" : ""}`}><ResultHeader question={question} index={index} count={answers.length} responseRate={responseRate} />{ratingAverage && <div className="mt-5 rounded-2xl bg-amber-50 p-5"><p className="text-xs font-bold uppercase tracking-wider text-amber-800">Average rating</p><p className="mt-1 text-4xl font-extrabold text-amber-950">{ratingAverage}<span className="text-base text-amber-900/60"> / 5</span></p></div>}<div className="mt-5 space-y-4">{[...counts.entries()].map(([label, count]) => <DistributionBar key={label} label={label} count={count} total={answers.length} />)}</div>{!aggregateOnly && writeIns.length > 0 && <div className="mt-6 rounded-2xl bg-stone-50 p-4 print:hidden"><p className="text-xs font-extrabold uppercase tracking-wider text-stone-500">Write-in answers</p><div className="mt-3 flex flex-wrap gap-2">{writeIns.slice(0, 24).map((answer, answerIndex) => <span key={`${answer}-${answerIndex}`} className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700">{answer}</span>)}</div>{writeIns.length > 24 && <p className="mt-3 text-xs text-stone-500">Showing 24 of {writeIns.length}. Export CSV for all answers.</p>}</div>}</section>;
};

const ResultHeader = ({ question, index, count, responseRate }: { question: SurveyQuestion; index: number; count: number; responseRate: number }) => <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-xs font-extrabold uppercase tracking-wider text-amber-700">Question {index + 1}</p><h2 className="mt-1 text-xl font-extrabold leading-7 text-emerald-950">{question.prompt}</h2></div><div className="shrink-0 text-left text-xs text-stone-500 sm:text-right"><strong className="block text-sm text-emerald-950">{count} answers</strong>{responseRate}% response rate</div></div>;
const DistributionBar = ({ label, count, total }: { label: string; count: number; total: number }) => { const percent = total ? Math.round(count / total * 100) : 0; return <div><div className="mb-1.5 flex items-center justify-between gap-3 text-xs"><span className="font-bold text-stone-700">{label}</span><span className="shrink-0 text-stone-500">{count} · {percent}%</span></div><div className="h-2.5 overflow-hidden rounded-full bg-stone-100"><div className="h-full rounded-full bg-amber-600" style={{ width: `${percent}%` }} /></div></div>; };

export default SurveyResults;
