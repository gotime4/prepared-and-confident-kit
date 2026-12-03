import { useEffect, useMemo, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Check, ChevronRight, ClipboardCheck, Compass, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getPublicSurvey, submitPublicSurvey } from "@/utils/surveyApi";
import { isSurveyContactAnswer, isSurveyOtherAnswer, SURVEY_OTHER_PREFIX, surveyOtherText, type SurveyAnswer, type SurveyCampaign, type SurveyContactAnswer, type SurveyQuestion } from "@/types/surveys";

const meaningfulString = (value: string) => value.trim() !== "" && (!isSurveyOtherAnswer(value) || surveyOtherText(value).trim() !== "");
const answerPresent = (value: SurveyAnswer | undefined) => {
  if (Array.isArray(value)) return value.some(item => meaningfulString(item));
  if (typeof value === "string") return meaningfulString(value);
  if (isSurveyContactAnswer(value)) return value.name.trim() !== "";
  return value !== undefined && value !== null;
};

const PublicSurvey = () => {
  const { slug = "" } = useParams();
  const [searchParams] = useSearchParams();
  const [campaign, setCampaign] = useState<SurveyCampaign | null>(null);
  const [answers, setAnswers] = useState<Record<string, SurveyAnswer>>({});
  const [startedAt] = useState(() => new Date().toISOString());
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [completeMessage, setCompleteMessage] = useState("");
  const source = searchParams.get("source") || searchParams.get("utm_source") || "direct";
  const channel = searchParams.get("channel") || searchParams.get("utm_medium") || "";
  const paperEntry = searchParams.get("entry") === "paper";

  useEffect(() => {
    getPublicSurvey(slug)
      .then(({ campaign: loaded }) => {
        setCampaign(loaded);
        const completed = localStorage.getItem(`survey-completed:${loaded.slug}`);
        if (completed && !loaded.settings.allowMultipleResponses && !paperEntry) setCompleteMessage("This browser has already submitted a response to this survey.");
      })
      .catch(err => setError(err instanceof Error ? err.message : "This survey could not be loaded."))
      .finally(() => setLoading(false));
  }, [paperEntry, slug]);

  const answered = useMemo(() => campaign?.questions.filter(question => answerPresent(answers[question.id])).length || 0, [answers, campaign]);
  const updateAnswer = (questionId: string, value: SurveyAnswer) => setAnswers(current => ({ ...current, [questionId]: value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!campaign) return;
    const missing = campaign.questions.find(question => question.required && !answerPresent(answers[question.id]));
    if (missing) { setError(`Please answer: ${missing.prompt}`); document.getElementById(`question-${missing.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    setSubmitting(true); setError("");
    try {
      const result = await submitPublicSurvey(campaign.slug, { answers, source, channel, startedAt, website });
      setCompleteMessage(result.message);
      if (!paperEntry) localStorage.setItem(`survey-completed:${campaign.slug}`, new Date().toISOString());
      if (paperEntry) setAnswers({});
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Your response could not be submitted.");
    } finally { setSubmitting(false); }
  };

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-[#eef0f3] text-sm text-stone-500">Loading survey…</div>;
  if (!campaign || (error && !campaign)) return <PublicMessage title="Survey unavailable" text={error || "This survey is not available."} />;

  if (completeMessage && !paperEntry) return <PublicMessage title="Response received" text={completeMessage} complete />;

  return (
    <div className="min-h-screen bg-[#eef0f3] pb-12">
      <header className="border-b border-stone-200 bg-white"><div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-4 sm:px-6"><span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-950 text-white"><Compass className="h-4 w-4" /></span><div><p className="text-sm font-extrabold text-emerald-950">RelianceHQ</p><p className="text-[0.65rem] font-bold uppercase tracking-wider text-stone-500">Community survey</p></div>{paperEntry && <span className="ml-auto rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">Paper entry mode</span>}</div></header>
      <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-9">
        <section className="field-card overflow-hidden"><div className="h-2 bg-amber-600" /><div className="p-5 sm:p-8"><p className="eyebrow">{campaign.audience || "Voluntary feedback"}</p><h1 className="mt-2 text-3xl font-extrabold tracking-[-0.04em] text-emerald-950 sm:text-4xl">{campaign.title}</h1>{campaign.description && <p className="mt-3 text-sm leading-7 text-stone-600 sm:text-base">{campaign.description}</p>}<div className="mt-5 flex items-start gap-3 rounded-2xl bg-stone-50 p-4"><LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-stone-500" /><p className="text-xs leading-5 text-stone-600">No account is required. The campaign’s authorized organization team receives your answers, the distribution source for this link, and the submission time. RelianceHQ does not store your IP address or create a hidden device fingerprint.</p></div></div></section>

        <div className="mt-5 flex items-center justify-between px-1 text-xs font-semibold text-stone-500"><span>{answered} of {campaign.questions.length} answered</span><span>{campaign.questions.filter(question => question.required).length} required</span></div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-200"><div className="h-full bg-amber-600 transition-all" style={{ width: `${campaign.questions.length ? answered / campaign.questions.length * 100 : 0}%` }} /></div>

        <form className="mt-5 space-y-4" onSubmit={submit}>
          {campaign.questions.map((question, index) => <QuestionField key={question.id} question={question} index={index} value={answers[question.id]} onChange={value => updateAnswer(question.id, value)} />)}
          <div className="pointer-events-none absolute -left-[9999px]" aria-hidden="true"><Label htmlFor="website">Website</Label><Input id="website" tabIndex={-1} autoComplete="off" value={website} onChange={event => setWebsite(event.target.value)} /></div>
          {error && <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">{error}</div>}
          {paperEntry && completeMessage && <div role="status" className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900">{completeMessage} Ready for the next paper response.</div>}
          <section className="field-card p-5 sm:p-6"><p className="text-xs leading-5 text-stone-500">{campaign.settings.privacyNote}</p><Button type="submit" size="lg" className="mt-5 w-full" disabled={submitting}>{submitting ? "Submitting…" : paperEntry ? "Record paper response" : <>Submit response <ChevronRight className="ml-2 h-4 w-4" /></>}</Button></section>
        </form>
      </main>
    </div>
  );
};

const QuestionField = ({ question, index, value, onChange }: { question: SurveyQuestion; index: number; value: SurveyAnswer | undefined; onChange: (value: SurveyAnswer) => void }) => {
  const selected = Array.isArray(value) ? value : [];
  const multipleOther = selected.find(isSurveyOtherAnswer);
  const singleOther = isSurveyOtherAnswer(value) ? value : undefined;
  const contact: SurveyContactAnswer = isSurveyContactAnswer(value)
    ? value
    : { name: typeof value === "string" ? value : "", email: "", phone: "" };
  const updateContact = (field: keyof SurveyContactAnswer, nextValue: string) => onChange({ ...contact, [field]: nextValue });

  return <section id={`question-${question.id}`} className="field-card scroll-mt-6 p-5 sm:p-6">
    <div className="flex gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-stone-100 text-xs font-extrabold text-stone-600">{index + 1}</span><div><Label className="text-base font-extrabold leading-6 text-emerald-950">{question.prompt}{question.required && <span className="ml-1 text-amber-700">*</span>}</Label>{question.description && <p className="mt-1 text-xs leading-5 text-stone-500">{question.description}</p>}</div></div>
    <div className="mt-5 pl-0 sm:pl-10">
      {question.type === "short_text" && <Input value={typeof value === "string" ? value : ""} onChange={event => onChange(event.target.value)} />}
      {question.type === "long_text" && <Textarea rows={5} value={typeof value === "string" ? value : ""} onChange={event => onChange(event.target.value)} />}
      {question.type === "yes_no" && <div className="grid gap-2">{["Yes", "No"].map(option => { const answerValue = option === "Yes"; const active = value === answerValue; return <button key={option} type="button" aria-pressed={active} onClick={() => onChange(answerValue)} className={`min-h-12 rounded-xl border px-4 text-left text-sm font-semibold transition ${active ? "border-amber-600 bg-amber-50 text-amber-950" : "border-stone-200 bg-white text-stone-700 hover:border-stone-300"}`}><span className={`mr-3 inline-grid h-5 w-5 place-items-center rounded-full border ${active ? "border-amber-600 bg-amber-600 text-white" : "border-stone-300"}`}>{active && <Check className="h-3 w-3" />}</span>{option}</button>; })}</div>}
      {question.type === "single_choice" && <div className="grid gap-2">{(question.options || []).map(option => { const active = value === option; return <button key={option} type="button" aria-pressed={active} onClick={() => onChange(option)} className={`min-h-12 rounded-xl border px-4 text-left text-sm font-semibold transition ${active ? "border-amber-600 bg-amber-50 text-amber-950" : "border-stone-200 bg-white text-stone-700 hover:border-stone-300"}`}><span className={`mr-3 inline-grid h-5 w-5 place-items-center rounded-full border ${active ? "border-amber-600 bg-amber-600 text-white" : "border-stone-300"}`}>{active && <Check className="h-3 w-3" />}</span>{option}</button>; })}{question.allowOther && <><button type="button" aria-pressed={Boolean(singleOther)} onClick={() => onChange(singleOther || SURVEY_OTHER_PREFIX)} className={`min-h-12 rounded-xl border px-4 text-left text-sm font-semibold transition ${singleOther ? "border-amber-600 bg-amber-50 text-amber-950" : "border-stone-200 bg-white text-stone-700 hover:border-stone-300"}`}><span className={`mr-3 inline-grid h-5 w-5 place-items-center rounded-full border ${singleOther ? "border-amber-600 bg-amber-600 text-white" : "border-stone-300"}`}>{singleOther && <Check className="h-3 w-3" />}</span>Other</button>{singleOther && <Input aria-label="Other answer" autoFocus maxLength={160} placeholder="Type your answer" value={surveyOtherText(singleOther)} onChange={event => onChange(`${SURVEY_OTHER_PREFIX}${event.target.value}`)} className="mt-1" />}</>}</div>}
      {question.type === "multiple_choice" && <div className="grid gap-2">{(question.options || []).map(option => { const checked = selected.includes(option); return <label key={option} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-4 text-sm font-semibold ${checked ? "border-amber-600 bg-amber-50 text-amber-950" : "border-stone-200 bg-white text-stone-700"}`}><Checkbox checked={checked} onCheckedChange={() => onChange(checked ? selected.filter(item => item !== option) : [...selected, option])} />{option}</label>; })}{question.allowOther && <><label className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-4 text-sm font-semibold ${multipleOther ? "border-amber-600 bg-amber-50 text-amber-950" : "border-stone-200 bg-white text-stone-700"}`}><Checkbox checked={Boolean(multipleOther)} onCheckedChange={() => onChange(multipleOther ? selected.filter(item => !isSurveyOtherAnswer(item)) : [...selected, SURVEY_OTHER_PREFIX])} />Other</label>{multipleOther && <Input aria-label="Other answer" autoFocus maxLength={160} placeholder="Type your answer" value={surveyOtherText(multipleOther)} onChange={event => onChange([...selected.filter(item => !isSurveyOtherAnswer(item)), `${SURVEY_OTHER_PREFIX}${event.target.value}`])} className="mt-1" />}</>}</div>}
      {question.type === "rating" && <div className="grid grid-cols-5 gap-2">{[1, 2, 3, 4, 5].map(rating => <button key={rating} type="button" aria-pressed={value === rating} onClick={() => onChange(rating)} className={`min-h-12 rounded-xl border text-sm font-extrabold ${value === rating ? "border-amber-600 bg-amber-600 text-white" : "border-stone-200 bg-white text-stone-700"}`}>{rating}</button>)}</div>}
      {question.type === "contact_info" && <div className="grid gap-4 sm:grid-cols-2"><div className="sm:col-span-2"><Label htmlFor={`${question.id}-name`}>Name <span className="text-amber-700">*</span></Label><Input id={`${question.id}-name`} autoComplete="name" maxLength={160} required value={contact.name} onChange={event => updateContact("name", event.target.value)} className="mt-1.5" /></div><div><Label htmlFor={`${question.id}-email`}>Email <span className="font-normal text-stone-400">(optional)</span></Label><Input id={`${question.id}-email`} type="email" inputMode="email" autoComplete="email" maxLength={254} value={contact.email} onChange={event => updateContact("email", event.target.value)} className="mt-1.5" /></div><div><Label htmlFor={`${question.id}-phone`}>Phone number <span className="font-normal text-stone-400">(optional)</span></Label><Input id={`${question.id}-phone`} type="tel" inputMode="tel" autoComplete="tel" maxLength={40} value={contact.phone} onChange={event => updateContact("phone", event.target.value)} className="mt-1.5" /></div></div>}
    </div>
  </section>;
};

const PublicMessage = ({ title, text, complete = false }: { title: string; text: string; complete?: boolean }) => <div className="flex min-h-screen items-center justify-center bg-[#eef0f3] px-4"><section className="field-card w-full max-w-lg p-8 text-center"><span className={`mx-auto grid h-14 w-14 place-items-center rounded-2xl ${complete ? "bg-sky-100 text-sky-800" : "bg-stone-100 text-stone-600"}`}>{complete ? <ClipboardCheck className="h-6 w-6" /> : <Compass className="h-6 w-6" />}</span><h1 className="mt-5 text-2xl font-extrabold text-emerald-950">{title}</h1><p className="mt-2 text-sm leading-6 text-stone-600">{text}</p></section></div>;

export default PublicSurvey;
