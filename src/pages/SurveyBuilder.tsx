import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { addDays, endOfDay, format, startOfDay } from "date-fns";
import { ArrowDown, ArrowLeft, ArrowUp, CalendarDays, Check, ChevronDown, Copy, ExternalLink, FileText, GripVertical, Plus, Save, Sparkles, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { createSurveyCampaign, draftSurveyFromBrief, getSurveyCampaign, updateSurveyCampaign } from "@/utils/surveyApi";
import { DEFAULT_SURVEY_SETTINGS, newSurveyQuestion, type SurveyCampaign, type SurveyDraftInput, type SurveyQuestion, type SurveyQuestionType } from "@/types/surveys";

const questionTypeLabels: Record<SurveyQuestionType, string> = {
  short_text: "Short answer",
  long_text: "Long answer",
  single_choice: "Choose one",
  multiple_choice: "Choose several",
  rating: "1–5 rating",
  yes_no: "Yes or no",
  contact_info: "Contact information",
};

const emptyDraft: SurveyDraftInput = {
  title: "",
  description: "",
  audience: "",
  status: "draft",
  questions: [],
  settings: DEFAULT_SURVEY_SETTINGS,
  opensAt: null,
  closesAt: null,
};

const normalizeDateTime = (value?: string | null) => value ? new Date(value).toISOString() : null;

const SurveyBuilder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState<SurveyCampaign | null>(null);
  const [draft, setDraft] = useState<SurveyDraftInput>(emptyDraft);
  const [brief, setBrief] = useState("");
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [drafting, setDrafting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    getSurveyCampaign(id)
      .then(({ campaign: loaded }) => {
        setCampaign(loaded);
        setDraft({
          title: loaded.title,
          description: loaded.description,
          audience: loaded.audience,
          status: loaded.status,
          questions: loaded.questions,
          settings: loaded.settings,
          opensAt: normalizeDateTime(loaded.opensAt),
          closesAt: normalizeDateTime(loaded.closesAt),
        });
      })
      .catch(err => setError(err instanceof Error ? err.message : "Campaign could not be loaded."))
      .finally(() => setLoading(false));
  }, [id]);

  const publicUrl = useMemo(() => campaign ? `${window.location.origin}/s/${campaign.slug}` : "", [campaign]);
  const update = <K extends keyof SurveyDraftInput>(key: K, value: SurveyDraftInput[K]) => setDraft(current => ({ ...current, [key]: value }));
  const updateQuestion = (questionId: string, changes: Partial<SurveyQuestion>) => update("questions", draft.questions.map(question => question.id === questionId ? { ...question, ...changes } : question));

  const changeQuestionType = (questionId: string, type: SurveyQuestionType) => {
    const supportsOptions = type === "single_choice" || type === "multiple_choice";
    updateQuestion(questionId, {
      type,
      options: supportsOptions ? ["Option 1", "Option 2"] : undefined,
      allowOther: supportsOptions ? false : undefined,
      ...(type === "contact_info" ? { required: true } : {}),
    });
  };

  const addQuestion = (type: SurveyQuestionType = "single_choice") => update("questions", [...draft.questions, newSurveyQuestion(type)]);
  const removeQuestion = (questionId: string) => update("questions", draft.questions.filter(question => question.id !== questionId));
  const moveQuestion = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= draft.questions.length) return;
    const questions = [...draft.questions];
    [questions[index], questions[nextIndex]] = [questions[nextIndex], questions[index]];
    update("questions", questions);
  };

  const buildFromBrief = async () => {
    setDrafting(true); setError("");
    try {
      const { draft: generated } = await draftSurveyFromBrief(brief);
      setDraft(generated);
      toast.success("A survey draft is ready to edit");
    } catch (err) {
      setError(err instanceof Error ? err.message : "The brief could not be turned into a draft.");
    } finally { setDrafting(false); }
  };

  const save = async (status: SurveyDraftInput["status"]) => {
    setSaving(true); setError("");
    try {
      const input = { ...draft, status };
      const result = campaign
        ? await updateSurveyCampaign(campaign.id, input)
        : await createSurveyCampaign(input);
      setCampaign(result.campaign);
      setDraft(current => ({ ...current, status: result.campaign.status }));
      toast.success(status === "active" ? "Campaign is accepting responses" : status === "closed" ? "Campaign closed" : "Draft saved");
      if (!campaign) navigate(`/surveys/${result.campaign.id}/edit`, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "The campaign could not be saved.");
    } finally { setSaving(false); }
  };

  const copyLink = async () => { await navigator.clipboard.writeText(publicUrl); toast.success("Public survey link copied"); };

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-[#eef0f3] text-sm text-stone-500">Loading campaign…</div>;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="bg-[#eef0f3] pb-28 pt-16 lg:pb-16">
        <section className="border-b border-stone-200 bg-white">
          <div className="page-wrap flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:py-6">
            <div><Link to="/surveys" className="mb-2 inline-flex items-center text-xs font-bold text-stone-500 hover:text-amber-700"><ArrowLeft className="mr-1.5 h-3.5 w-3.5" />Survey campaigns</Link><h1 className="text-2xl font-extrabold tracking-[-0.04em] text-emerald-950 sm:text-3xl">{campaign ? "Edit campaign" : "Create a campaign"}</h1></div>
            <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => save("draft")} disabled={saving}><Save className="mr-2 h-4 w-4" />Save draft</Button><Button onClick={() => save("active")} disabled={saving || draft.questions.length === 0}>{campaign?.status === "active" ? "Save & keep open" : "Open campaign"}</Button></div>
          </div>
        </section>

        <div className="page-wrap py-6 sm:py-8">
          {error && <div role="alert" className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">{error}</div>}

          {!campaign && draft.questions.length === 0 && (
            <section className="field-card mb-6 grid gap-5 p-5 sm:p-6 lg:grid-cols-[1fr_auto] lg:items-end">
              <div><div className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-amber-700" /><p className="font-extrabold text-emerald-950">Start from a plain-language brief</p></div><p className="mt-2 text-sm leading-6 text-stone-600">Describe the audience, what you need to learn, and what decision the answers should support. You will review every question before anything is published.</p><Textarea value={brief} onChange={event => setBrief(event.target.value)} className="mt-4 bg-white" rows={4} placeholder="Example: The elders' quorum wants to learn which preparedness topics families need most and what evening would work for a hands-on activity." /></div>
              <Button onClick={buildFromBrief} disabled={drafting || brief.trim().length < 12} size="lg">{drafting ? "Building draft…" : "Build survey draft"}</Button>
            </section>
          )}

          {campaign && (
            <section className="field-card mb-6 grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-center">
              <div><p className="eyebrow">Public response link</p><p className="mt-2 break-all text-sm font-semibold text-emerald-950">{publicUrl}</p><p className="mt-1 text-xs text-stone-500">Add <code>?source=ward-email</code> or another label to compare distribution channels.</p></div>
              <div className="flex flex-wrap gap-2"><Button variant="outline" onClick={copyLink} disabled={campaign.status === "draft"}><Copy className="mr-2 h-4 w-4" />Copy link</Button><Button asChild variant="outline"><Link to={`/surveys/${campaign.id}/print`}><FileText className="mr-2 h-4 w-4" />Print blank form</Link></Button><Button asChild variant="outline"><Link to={`/surveys/${campaign.id}/results`}><ExternalLink className="mr-2 h-4 w-4" />Results</Link></Button></div>
            </section>
          )}

          <div className="grid gap-6 xl:grid-cols-[22rem_minmax(0,1fr)]">
            <aside className="space-y-5">
              <section className="field-card space-y-4 p-5">
                <Field label="Campaign title"><Input value={draft.title} onChange={event => update("title", event.target.value)} placeholder="Preparedness activity priorities" /></Field>
                <Field label="Who is this for?"><Input value={draft.audience} onChange={event => update("audience", event.target.value)} placeholder="Ward adults, elders' quorum, youth parents…" /></Field>
                <Field label="Introduction"><Textarea value={draft.description} onChange={event => update("description", event.target.value)} rows={5} placeholder="Explain why you are asking and how answers will be used." /></Field>
                <Field label="Optional close date">
                  <SurveyCloseDatePicker value={draft.closesAt} onChange={value => update("closesAt", value)} />
                </Field>
              </section>
              <section className="field-card space-y-4 p-5">
                <h2 className="font-extrabold text-emerald-950">Response settings</h2>
                <label className="flex items-center justify-between gap-4 text-sm font-semibold text-stone-700"><span>Allow another response from the same browser</span><Switch checked={draft.settings.allowMultipleResponses} onCheckedChange={checked => update("settings", { ...draft.settings, allowMultipleResponses: checked })} /></label>
                <Field label="Thank-you message"><Textarea value={draft.settings.confirmationMessage} onChange={event => update("settings", { ...draft.settings, confirmationMessage: event.target.value })} rows={3} /></Field>
                <Field label="Privacy note"><Textarea value={draft.settings.privacyNote} onChange={event => update("settings", { ...draft.settings, privacyNote: event.target.value })} rows={5} /></Field>
              </section>
            </aside>

            <section className="min-w-0 space-y-4">
              <div className="field-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="eyebrow">Survey questions</p><h2 className="mt-1 text-2xl font-extrabold text-emerald-950">Keep it short enough to finish.</h2><p className="mt-1 text-sm text-stone-500">Five to eight focused questions usually produce better completion.</p></div><Button onClick={() => addQuestion()}><Plus className="mr-2 h-4 w-4" />Add question</Button></div>

              {draft.questions.map((question, index) => (
                <QuestionEditor key={question.id} question={question} index={index} total={draft.questions.length} onChange={changes => updateQuestion(question.id, changes)} onTypeChange={type => changeQuestionType(question.id, type)} onRemove={() => removeQuestion(question.id)} onMove={direction => moveQuestion(index, direction)} />
              ))}

              {draft.questions.length === 0 && <div className="field-card border-dashed px-6 py-14 text-center"><GripVertical className="mx-auto h-7 w-7 text-stone-400" /><p className="mt-3 font-extrabold text-emerald-950">No questions yet</p><p className="mt-1 text-sm text-stone-500">Add a question or use the brief assistant above.</p><Button className="mt-5" onClick={() => addQuestion()}>Add the first question</Button></div>}
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => <div className="space-y-2"><Label>{label}</Label>{children}</div>;

const SurveyCloseDatePicker = ({ value, onChange }: { value?: string | null; onChange: (value: string | null) => void }) => {
  const [open, setOpen] = useState(false);
  const selectedDate = value ? new Date(value) : undefined;
  const today = startOfDay(new Date());

  const chooseDate = (date?: Date) => {
    onChange(date ? endOfDay(date).toISOString() : null);
    setOpen(false);
  };

  const presets = [
    { label: "7 days", date: addDays(today, 7) },
    { label: "14 days", date: addDays(today, 14) },
    { label: "30 days", date: addDays(today, 30) },
  ];

  return (
    <div className="space-y-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            aria-label={selectedDate ? `Close survey on ${format(selectedDate, "MMMM d, yyyy")}` : "Choose a survey close date"}
            className="min-h-14 w-full justify-start rounded-2xl border-stone-300 bg-white px-4 text-left font-normal shadow-none hover:border-amber-400 hover:bg-amber-50/50"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700">
              <CalendarDays className="h-4 w-4" />
            </span>
            <span className="ml-3 min-w-0 flex-1">
              <span className="block truncate text-sm font-bold text-emerald-950">
                {selectedDate ? format(selectedDate, "MMM d, yyyy") : "No close date"}
              </span>
              <span className="block truncate text-xs text-stone-500">
                {selectedDate ? "Closes at 11:59 PM" : "Keep accepting responses"}
              </span>
            </span>
            <ChevronDown className="ml-2 h-4 w-4 shrink-0 text-stone-400" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" sideOffset={8} className="w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border-stone-200 p-0 shadow-xl">
          <div className="border-b border-stone-200 bg-stone-50 px-4 py-3">
            <p className="text-sm font-extrabold text-emerald-950">When should responses close?</p>
            <p className="mt-0.5 text-xs text-stone-500">The campaign stays open through the selected day.</p>
          </div>
          <div className="grid grid-cols-3 gap-2 p-3 pb-1">
            {presets.map(preset => (
              <Button
                key={preset.label}
                type="button"
                size="sm"
                variant="outline"
                onClick={() => chooseDate(preset.date)}
                className="min-h-10 rounded-xl px-2 text-xs"
              >
                {preset.label}
              </Button>
            ))}
          </div>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={chooseDate}
            disabled={{ before: today }}
            initialFocus
            className="mx-auto p-3"
            classNames={{
              head_cell: "w-10 rounded-md text-[0.72rem] font-semibold text-stone-400",
              cell: "relative h-10 w-10 p-0 text-center text-sm focus-within:relative focus-within:z-20",
              day: "h-10 w-10 rounded-xl p-0 font-medium aria-selected:opacity-100",
              day_selected: "bg-emerald-900 text-white hover:bg-emerald-900 hover:text-white focus:bg-emerald-900 focus:text-white",
              day_today: "bg-amber-50 font-extrabold text-amber-800",
            }}
          />
          <div className="flex items-center justify-between border-t border-stone-200 px-3 py-3">
            <button
              type="button"
              onClick={() => chooseDate(undefined)}
              className="inline-flex min-h-10 items-center rounded-xl px-3 text-xs font-bold text-stone-500 hover:bg-stone-100 hover:text-stone-800"
            >
              <X className="mr-1.5 h-3.5 w-3.5" />No close date
            </button>
            {selectedDate && <span className="inline-flex items-center text-xs font-bold text-emerald-800"><Check className="mr-1 h-3.5 w-3.5" />{format(selectedDate, "MMM d")}</span>}
          </div>
        </PopoverContent>
      </Popover>
      <p className="px-1 text-xs leading-5 text-stone-500">Leave this blank if you want to close the campaign manually.</p>
    </div>
  );
};

const QuestionEditor = ({ question, index, total, onChange, onTypeChange, onRemove, onMove }: { question: SurveyQuestion; index: number; total: number; onChange: (changes: Partial<SurveyQuestion>) => void; onTypeChange: (type: SurveyQuestionType) => void; onRemove: () => void; onMove: (direction: -1 | 1) => void }) => {
  const options = question.options || [];
  return (
    <article className="field-card overflow-hidden">
      <div className="flex items-center gap-2 border-b border-stone-200 bg-stone-50 px-4 py-3"><span className="grid h-8 w-8 place-items-center rounded-lg bg-white text-xs font-extrabold text-stone-600 shadow-sm">{index + 1}</span><Select value={question.type} onValueChange={value => onTypeChange(value as SurveyQuestionType)}><SelectTrigger className="w-44 bg-white"><SelectValue /></SelectTrigger><SelectContent>{Object.entries(questionTypeLabels).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent></Select><div className="ml-auto flex"><Button size="icon" variant="ghost" onClick={() => onMove(-1)} disabled={index === 0} aria-label="Move question up"><ArrowUp className="h-4 w-4" /></Button><Button size="icon" variant="ghost" onClick={() => onMove(1)} disabled={index === total - 1} aria-label="Move question down"><ArrowDown className="h-4 w-4" /></Button><Button size="icon" variant="ghost" onClick={onRemove} aria-label="Delete question" className="text-rose-700"><Trash2 className="h-4 w-4" /></Button></div></div>
      <div className="space-y-4 p-5"><Field label="Question"><Input value={question.prompt} onChange={event => onChange({ prompt: event.target.value })} placeholder="What do you want to learn?" /></Field><Field label="Optional guidance"><Input value={question.description || ""} onChange={event => onChange({ description: event.target.value })} placeholder="Add context without leading the respondent." /></Field>
        {question.type === "contact_info" && <div className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs leading-5 text-sky-900">This displays separate name, email, and phone fields. Name is always required; email and phone are optional.</div>}
        {(question.type === "single_choice" || question.type === "multiple_choice") && <div className="space-y-2"><Label>Choices</Label>{options.map((option, optionIndex) => <div key={optionIndex} className="flex gap-2"><Input value={option} onChange={event => onChange({ options: options.map((item, index) => index === optionIndex ? event.target.value : item) })} /><Button type="button" size="icon" variant="ghost" onClick={() => onChange({ options: options.filter((_, index) => index !== optionIndex) })} disabled={options.length <= 2} aria-label="Remove choice"><Trash2 className="h-4 w-4" /></Button></div>)}<Button type="button" variant="outline" size="sm" onClick={() => onChange({ options: [...options, `Option ${options.length + 1}`] })}><Plus className="mr-1.5 h-3.5 w-3.5" />Add choice</Button></div>}
        {(question.type === "single_choice" || question.type === "multiple_choice") && <label className="flex items-center justify-between gap-4 rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm font-semibold text-stone-700"><span><span className="block">Allow a write-in answer</span><span className="mt-0.5 block text-xs font-normal text-stone-500">Adds an “Other” choice with a text field.</span></span><Switch checked={Boolean(question.allowOther)} onCheckedChange={allowOther => onChange({ allowOther })} /></label>}
        <label className="flex items-center justify-between rounded-xl bg-stone-50 px-4 py-3 text-sm font-semibold text-stone-700"><span>{question.type === "contact_info" ? "Name required" : "Required question"}</span><Switch checked={question.type === "contact_info" || question.required} disabled={question.type === "contact_info"} onCheckedChange={required => onChange({ required })} /></label>
      </div>
    </article>
  );
};

export default SurveyBuilder;
