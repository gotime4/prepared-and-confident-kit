import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Copy, Download, ExternalLink, Newspaper, Printer, Save, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CURATED_RESOURCES } from "@/data/resourceLibrary";

type NewsletterState = {
  title: string;
  audience: "ward" | "community";
  topic: string;
  resourceId: string;
  eventTitle: string;
  eventDate: string;
  localNote: string;
  closing: string;
};

const defaultState: NewsletterState = {
  title: `${new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" }).format(new Date())} Self-Reliance Notes`,
  audience: "ward",
  topic: "family-plan",
  resourceId: "ready-plan",
  eventTitle: "Family emergency plan workshop",
  eventDate: "",
  localNote: "",
  closing: "Choose one small action and finish it before the next issue.",
};

const topicCopy: Record<string, { title: string; intro: string; steps: string[]; challenge: string }> = {
  "family-plan": { title: "A plan your household can actually use", intro: "An emergency plan does not need to be complicated. It needs to answer where you will go, how you will reconnect, and who needs additional help when normal communication is unavailable.", steps: ["Choose one meeting place near home and one outside the neighborhood.", "Name an out-of-area contact everyone can reach.", "Plan for medication, mobility, infants, pets, and transportation.", "Practice once and update what did not work."], challenge: "Take 15 minutes this week to confirm your two meeting places." },
  water: { title: "Make water storage practical", intro: "Water goals become useful when the containers are safe, movable, stored in realistic locations, and part of a rotation plan.", steps: ["Begin with a manageable household target.", "Use food-grade containers intended for water.", "Account for pets, sanitation, climate, and special needs.", "Label, inspect, and rotate according to current official guidance."], challenge: "Inspect every stored-water container and write the date where you can see it." },
  pantry: { title: "Store what your household eats", intro: "A smaller rotating pantry of familiar meals is often more useful than a large collection of food no one knows how to prepare.", steps: ["Choose three shelf-stable meals your household already enjoys.", "Include the water, fuel, and equipment required to cook them.", "Add a few items during normal shopping instead of panic buying.", "Cook from storage regularly and replace what you use."], challenge: "Cook one complete meal from stored ingredients this month." },
  resilience: { title: "Strength grows through small practices", intro: "Self-reliance includes emotional and spiritual capacity—the ability to respond thoughtfully, seek support, maintain healthy patterns, and keep moving through difficulty.", steps: ["Notice one source of recurring stress.", "Choose a healthy coping practice you can repeat.", "Strengthen one supportive relationship.", "Know when qualified professional support is appropriate."], challenge: "Schedule one restorative practice and keep the appointment." },
  employment: { title: "Strengthen one part of your work pathway", intro: "Employment progress often comes from focused, repeated actions: clearer skills, stronger connections, better applications, and accountable follow-through.", steps: ["Write a one-sentence description of the value you provide.", "Contact one person in your professional network.", "Improve one résumé accomplishment statement.", "Practice one interview answer out loud."], challenge: "Complete one measurable employment action before the end of the week." },
};

const NewsletterStudio = () => {
  const [searchParams] = useSearchParams();
  const [state, setState] = useState<NewsletterState>(() => {
    try { return { ...defaultState, ...JSON.parse(localStorage.getItem("reliancehq-newsletter-draft") || "{}") }; } catch { return defaultState; }
  });

  useEffect(() => {
    const resource = searchParams.get("resource");
    if (resource && CURATED_RESOURCES.some(item => item.id === resource)) setState(current => ({ ...current, resourceId: resource }));
  }, [searchParams]);
  useEffect(() => { localStorage.setItem("reliancehq-newsletter-draft", JSON.stringify(state)); }, [state]);

  const topic = topicCopy[state.topic] || topicCopy["family-plan"];
  const resource = CURATED_RESOURCES.find(item => item.id === state.resourceId) || CURATED_RESOURCES[0];
  const newsletterText = useMemo(() => [
    state.title, "", topic.title, topic.intro, "", "TRY THIS:", ...topic.steps.map(step => `• ${step}`), "", `HOUSEHOLD CHALLENGE: ${topic.challenge}`, "", `RESOURCE TO KNOW: ${resource.title} — ${resource.organization}`, resource.summary, resource.url,
    state.eventTitle ? "" : null, state.eventTitle ? `UPCOMING: ${state.eventTitle}${state.eventDate ? ` — ${state.eventDate}` : ""}` : null,
    state.localNote ? "" : null, state.localNote || null, "", state.closing,
    state.audience === "ward" ? "" : null, state.audience === "ward" ? "RelianceHQ is an independent tool and is not an official Church application. Please use current official Church and public guidance." : null,
  ].filter(value => value !== null).join("\n"), [resource, state, topic]);

  const update = <K extends keyof NewsletterState>(key: K, value: NewsletterState[K]) => setState(current => ({ ...current, [key]: value }));
  const copy = async () => { await navigator.clipboard.writeText(newsletterText); toast.success("Newsletter copied"); };
  const download = () => { const blob = new Blob([newsletterText], { type: "text/plain" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = `${state.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.txt`; a.click(); URL.revokeObjectURL(url); toast.success("Newsletter downloaded"); };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pb-24 pt-[4.75rem] lg:pb-16">
        <div className="page-wrap py-8 sm:py-12">
          <div className="flex flex-col gap-5 border-b border-stone-200 pb-8 lg:flex-row lg:items-end lg:justify-between">
            <div><Link to="/specialist" className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-emerald-800 print:hidden"><ArrowLeft className="h-4 w-4" />Community toolkit</Link><p className="eyebrow">Newsletter studio</p><h1 className="mt-3 font-display text-5xl font-semibold text-emerald-950">Create something worth reading.</h1><p className="mt-3 max-w-2xl text-emerald-950/60">Build a short, sourced issue for email, print, or a ward bulletin. Nothing is published automatically.</p></div>
            <div className="flex flex-wrap gap-2 print:hidden"><Button variant="outline" onClick={copy}><Copy className="mr-2 h-4 w-4" />Copy</Button><Button variant="outline" onClick={download}><Download className="mr-2 h-4 w-4" />Download</Button><Button onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" />Print</Button></div>
          </div>

          <div className="mt-8 grid gap-8 xl:grid-cols-[22rem_1fr]">
            <aside className="space-y-5 print:hidden">
              <div className="field-card space-y-4 p-5">
                <div className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-amber-800" /><h2 className="font-bold text-emerald-950">Issue setup</h2></div>
                <Field label="Issue title"><Input aria-label="Issue title" value={state.title} onChange={event => update("title", event.target.value)} /></Field>
                <Field label="Audience"><Select value={state.audience} onValueChange={value => update("audience", value as NewsletterState["audience"])}><SelectTrigger aria-label="Audience"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="ward">Ward or stake audience</SelectItem><SelectItem value="community">General community</SelectItem></SelectContent></Select></Field>
                <Field label="Main topic"><Select value={state.topic} onValueChange={value => update("topic", value)}><SelectTrigger aria-label="Main topic"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="family-plan">Family emergency plan</SelectItem><SelectItem value="water">Water storage</SelectItem><SelectItem value="pantry">Rotating pantry</SelectItem><SelectItem value="resilience">Emotional resilience</SelectItem><SelectItem value="employment">Employment</SelectItem></SelectContent></Select></Field>
                <Field label="Featured resource"><Select value={state.resourceId} onValueChange={value => update("resourceId", value)}><SelectTrigger aria-label="Featured resource"><SelectValue /></SelectTrigger><SelectContent>{CURATED_RESOURCES.map(item => <SelectItem key={item.id} value={item.id}>{item.title}</SelectItem>)}</SelectContent></Select></Field>
              </div>
              <div className="field-card space-y-4 p-5"><h2 className="font-bold text-emerald-950">Local details</h2><Field label="Event, optional"><Input aria-label="Event, optional" value={state.eventTitle} onChange={event => update("eventTitle", event.target.value)} /></Field><Field label="Event date, optional"><Input aria-label="Event date, optional" type="date" value={state.eventDate} onChange={event => update("eventDate", event.target.value)} /></Field><Field label="Local note, optional"><Textarea aria-label="Local note, optional" value={state.localNote} onChange={event => update("localNote", event.target.value)} placeholder="Add verified local information or contact instructions." rows={4} /></Field><Field label="Closing action"><Textarea aria-label="Closing action" value={state.closing} onChange={event => update("closing", event.target.value)} rows={3} /></Field></div>
              <div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-4 text-xs leading-5 text-emerald-900"><Save className="mt-0.5 h-4 w-4 shrink-0" />Draft changes save on this device. Publishing, emailing, and Church approval remain your responsibility.</div>
            </aside>

            <article className="mx-auto w-full max-w-[52rem] rounded-sm border border-stone-300 bg-white px-6 py-10 shadow-[0_20px_60px_rgba(23,44,35,0.1)] sm:px-12 sm:py-14 print:max-w-none print:border-0 print:p-0 print:shadow-none">
              <header className="border-b-4 border-emerald-950 pb-7"><div className="flex items-start justify-between gap-5"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-800">RelianceHQ field notes</p><h1 className="mt-3 font-display text-4xl font-semibold leading-tight text-emerald-950 sm:text-5xl">{state.title}</h1></div><Newspaper className="h-8 w-8 shrink-0 text-emerald-900" /></div><p className="mt-5 text-sm text-stone-500">A short monthly idea for stronger households and communities.</p></header>
              <section className="py-8"><p className="eyebrow">This month</p><h2 className="mt-3 font-display text-3xl font-semibold text-emerald-950">{topic.title}</h2><p className="mt-4 leading-7 text-stone-700">{topic.intro}</p><div className="mt-6 rounded-2xl bg-[#f3eee4] p-5"><h3 className="font-bold text-emerald-950">Try this</h3><ul className="mt-3 space-y-3">{topic.steps.map(step => <li key={step} className="flex gap-3 text-sm leading-6 text-stone-700"><span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-950 text-white">✓</span>{step}</li>)}</ul></div></section>
              <section className="border-y border-stone-200 py-7"><p className="eyebrow">Household challenge</p><p className="mt-3 font-display text-2xl font-semibold text-emerald-950">{topic.challenge}</p></section>
              <section className="py-8"><p className="eyebrow">Resource to know</p><h2 className="mt-3 text-xl font-bold text-emerald-950">{resource.title}</h2><p className="mt-1 text-sm font-semibold text-stone-500">{resource.organization}</p><p className="mt-3 text-sm leading-6 text-stone-700">{resource.summary}</p><a href={resource.url} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-emerald-800 underline">Open original source <ExternalLink className="h-4 w-4" /></a></section>
              {(state.eventTitle || state.localNote) && <section className="rounded-2xl bg-emerald-950 p-6 text-white"><p className="text-xs font-bold uppercase tracking-wider text-amber-300">Local notes</p>{state.eventTitle && <><h2 className="mt-3 font-display text-2xl font-semibold">{state.eventTitle}</h2>{state.eventDate && <p className="mt-1 text-sm text-emerald-100/70">{state.eventDate}</p>}</>}{state.localNote && <p className="mt-4 whitespace-pre-line text-sm leading-6 text-emerald-50/75">{state.localNote}</p>}</section>}
              <p className="mt-8 font-display text-2xl font-semibold text-emerald-950">{state.closing}</p>
              <footer className="mt-10 border-t border-stone-200 pt-5 text-xs leading-5 text-stone-500"><div className="flex items-start gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" /><p>{state.audience === "ward" ? "RelianceHQ is independently produced and is not an official Church application. Confirm current official and local guidance before distribution." : "Confirm current official and local guidance before distribution. RelianceHQ provides educational planning tools, not professional advice."}</p></div></footer>
            </article>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => <div className="space-y-2"><Label>{label}</Label>{children}</div>;

export default NewsletterStudio;
