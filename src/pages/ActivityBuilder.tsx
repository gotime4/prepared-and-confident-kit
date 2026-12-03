import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Clock3, Copy, PackageCheck, Printer, ShieldCheck, Sparkles, Users } from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ACTIVITY_TEMPLATES } from "@/data/resourceLibrary";

const ActivityBuilder = () => {
  const [templateId, setTemplateId] = useState(ACTIVITY_TEMPLATES[0].id);
  const [duration, setDuration] = useState("50");
  const [audience, setAudience] = useState("households");
  const template = ACTIVITY_TEMPLATES.find(item => item.id === templateId) || ACTIVITY_TEMPLATES[0];
  const baseMinutes = template.agenda.reduce((sum, item) => sum + item.minutes, 0);
  const adjustedAgenda = useMemo(() => template.agenda.map(item => ({ ...item, minutes: Math.max(3, Math.round(item.minutes * Number(duration) / baseMinutes)) })), [baseMinutes, duration, template]);
  const planText = useMemo(() => [template.title, template.description, `Audience: ${audience}`, `Duration: ${duration} minutes`, "", "SUPPLIES", ...template.supplies.map(item => `• ${item}`), "", "AGENDA", ...adjustedAgenda.map(item => `${item.minutes} min — ${item.title}: ${item.detail}`), "", `TAKE-HOME ACTION: ${template.takeHome}`, "", "PRIVACY NOTE: Participation should be optional. Do not collect household plans, needs, inventories, finances, health details, or individual assessments."].join("\n"), [adjustedAgenda, audience, duration, template]);
  const copy = async () => { await navigator.clipboard.writeText(planText); toast.success("Activity plan copied"); };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pb-24 pt-[4.75rem] lg:pb-16">
        <div className="page-wrap py-8 sm:py-12">
          <div className="flex flex-col gap-5 border-b border-stone-200 pb-8 lg:flex-row lg:items-end lg:justify-between"><div><Link to="/specialist" className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-emerald-800 print:hidden"><ArrowLeft className="h-4 w-4" />Community toolkit</Link><p className="eyebrow">Activity builder</p><h1 className="mt-3 font-display text-5xl font-semibold text-emerald-950">Run something people can use.</h1><p className="mt-3 max-w-2xl text-emerald-950/60">Choose a proven activity structure, adjust the time, and leave with a facilitator-ready plan.</p></div><div className="flex gap-2 print:hidden"><Button variant="outline" onClick={copy}><Copy className="mr-2 h-4 w-4" />Copy plan</Button><Button onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" />Print</Button></div></div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[20rem_1fr]">
            <aside className="field-card h-fit space-y-5 p-5 print:hidden"><div className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-amber-800" /><h2 className="font-bold text-emerald-950">Activity setup</h2></div><div className="space-y-2"><Label>Activity</Label><Select value={templateId} onValueChange={setTemplateId}><SelectTrigger aria-label="Activity"><SelectValue /></SelectTrigger><SelectContent>{ACTIVITY_TEMPLATES.map(item => <SelectItem key={item.id} value={item.id}>{item.title}</SelectItem>)}</SelectContent></Select></div><div className="space-y-2"><Label>Available time</Label><Select value={duration} onValueChange={setDuration}><SelectTrigger aria-label="Available time"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="30">30 minutes</SelectItem><SelectItem value="45">45 minutes</SelectItem><SelectItem value="50">50 minutes</SelectItem><SelectItem value="60">60 minutes</SelectItem><SelectItem value="75">75 minutes</SelectItem></SelectContent></Select></div><div className="space-y-2"><Label>Audience</Label><Select value={audience} onValueChange={setAudience}><SelectTrigger aria-label="Audience"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="households">Adults and households</SelectItem><SelectItem value="youth">Youth</SelectItem><SelectItem value="mixed community">Mixed community group</SelectItem><SelectItem value="leaders and specialists">Leaders and specialists</SelectItem></SelectContent></Select></div><div className="rounded-xl bg-amber-50 p-4 text-xs leading-5 text-amber-900">Adapt examples, hazards, accessibility, language, and public resources to your local area. Verify official instructions before teaching.</div></aside>

            <article className="field-card overflow-hidden print:border-0 print:shadow-none">
              <header className="bg-emerald-950 p-7 text-white sm:p-9"><p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">{template.theme} · facilitator plan</p><h1 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">{template.title}</h1><p className="mt-4 max-w-3xl leading-7 text-emerald-100/65">{template.description}</p><div className="mt-6 flex flex-wrap gap-3 text-xs font-bold"><span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-2"><Clock3 className="h-4 w-4" />{duration} minutes</span><span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-2"><Users className="h-4 w-4" />{audience}</span></div></header>
              <div className="grid gap-8 p-6 sm:p-9 xl:grid-cols-[1fr_18rem]">
                <div><p className="eyebrow">Run of show</p><div className="mt-5 space-y-3">{adjustedAgenda.map((item, index) => <div key={item.title} className="grid gap-3 rounded-xl border border-stone-200 p-4 sm:grid-cols-[5rem_1fr]"><div><span className="text-xs font-bold uppercase tracking-wider text-stone-500">Step {index + 1}</span><p className="mt-1 font-display text-2xl font-semibold text-emerald-950">{item.minutes} min</p></div><div><h2 className="font-bold text-emerald-950">{item.title}</h2><p className="mt-1 text-sm leading-6 text-stone-600">{item.detail}</p></div></div>)}</div></div>
                <aside className="space-y-6"><div><p className="eyebrow">Bring</p><ul className="mt-4 space-y-3">{template.supplies.map(item => <li key={item} className="flex gap-3 text-sm leading-6 text-stone-600"><PackageCheck className="mt-1 h-4 w-4 shrink-0 text-emerald-800" />{item}</li>)}</ul></div><div className="rounded-xl bg-[#fff3d5] p-4"><p className="text-xs font-bold uppercase tracking-wider text-amber-900">Take-home action</p><p className="mt-2 font-semibold leading-6 text-amber-950">{template.takeHome}</p></div><div className="rounded-xl bg-rose-50 p-4"><ShieldCheck className="h-4 w-4 text-rose-800" /><p className="mt-2 text-xs leading-5 text-rose-900">Participation is optional. Do not collect household plans, needs, inventories, finances, health details, or individual assessments.</p></div></aside>
              </div>
            </article>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ActivityBuilder;
