import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  CalendarCheck,
  Compass,
  FileCheck2,
  LockKeyhole,
  Newspaper,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useSupply } from "@/contexts/SupplyContext";

const SpecialistWorkspace = () => {
  const { preparednessData } = useSupply();
  const resources = preparednessData.localResources;
  const staleResources = resources.filter(resource => !resource.lastVerifiedAt || Date.now() - new Date(resource.lastVerifiedAt).getTime() > 90 * 86400000).length;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="bg-[#eef0f3] pb-24 pt-16 lg:pb-16">
        <section className="border-b border-stone-200 bg-white">
          <div className="page-wrap grid gap-5 py-5 sm:grid-cols-[1fr_22rem] sm:items-center sm:py-6">
            <div><p className="eyebrow">Ward tools</p><h1 className="mt-1 text-2xl font-extrabold tracking-[-0.04em] text-emerald-950 sm:text-3xl">Specialist workspace</h1><p className="mt-1 max-w-2xl text-sm text-stone-500">Plan one useful communication, activity, or resource connection each month.</p></div>
            <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4"><div className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-amber-700" /><p className="text-sm font-bold text-emerald-950">Independent pilot workspace</p></div><p className="mt-2 text-xs leading-5 text-stone-500">For content and operations—not LCR, welfare records, or private case information.</p></div>
          </div>
        </section>

        <div className="page-wrap py-6 sm:py-8">
          <section className="field-card mb-6 p-5 sm:p-6"><p className="eyebrow">Community operating rhythm</p><h2 className="mt-2 max-w-3xl text-2xl font-extrabold leading-tight text-emerald-950 sm:text-3xl">Make the calling useful every month.</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-stone-600">Share trusted resources, run worthwhile activities, and help people discover official self-reliance support without collecting sensitive household details.</p></section>
          <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            <ToolCard icon={BarChart3} title="Survey campaigns" text="Create a public no-login survey, distribute source-tagged links, enter paper responses, and turn results into a presentation-ready report." to="/surveys" action="Create a campaign" />
            <ToolCard icon={Newspaper} title="Newsletter studio" text="Assemble a polished monthly email or handout from sourced topics, a local resource, an activity, and a household challenge." to="/newsletter" action="Create this month’s issue" />
            <ToolCard icon={Sparkles} title="Activity builder" text="Choose a topic and generate a facilitator-ready agenda, supply list, timing, privacy note, and take-home action." to="/activity-builder" action="Plan an activity" />
            <ToolCard icon={SearchCheck} title="Resource scout" text="Browse uncommon but useful official, university, Church, and community resources; then verify local availability." to="/resource-scout" action="Scout resources" />
          </section>

          <section className="mt-10 grid gap-7 lg:grid-cols-[1fr_21rem]">
            <div className="field-card overflow-hidden">
              <div className="border-b border-stone-200 p-6"><p className="eyebrow">A sustainable rhythm</p><h2 className="mt-2 font-display text-3xl font-semibold text-emerald-950">One useful cycle every month</h2></div>
              <div className="grid md:grid-cols-2">
                {[
                  ["01", "Discover", "Review one current official source and one verified local resource.", Compass],
                  ["02", "Communicate", "Publish a short newsletter with one idea, one action, and source links.", Newspaper],
                  ["03", "Gather", "Run one optional activity or share one official course opportunity.", Users],
                  ["04", "Learn", "Ask what helped, refresh stale information, and keep no private case notes.", CalendarCheck],
                ].map(([number, title, text, Icon], index) => {
                  const Component = Icon as typeof Compass;
                  return <div key={title as string} className={`p-6 ${index % 2 === 0 ? "md:border-r" : ""} ${index < 2 ? "border-b" : ""} border-stone-200`}><div className="flex items-center justify-between"><span className="text-xs font-bold text-amber-800">{number as string}</span><Component className="h-5 w-5 text-emerald-800" /></div><h3 className="mt-6 text-xl font-bold text-emerald-950">{title as string}</h3><p className="mt-2 text-sm leading-6 text-emerald-950/58">{text as string}</p></div>;
                })}
              </div>
            </div>

            <aside className="space-y-5">
              <div className="field-card p-5"><p className="eyebrow">Resource directory</p><div className="mt-4 flex items-end justify-between"><div><p className="font-display text-4xl font-semibold text-emerald-950">{resources.length}</p><p className="text-sm text-stone-500">saved local resources</p></div><SearchCheck className="h-6 w-6 text-emerald-800" /></div>{staleResources > 0 && <div className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900"><strong>{staleResources}</strong> need verification.</div>}<Button asChild variant="outline" className="mt-5 w-full"><Link to="/local-resources">Manage directory</Link></Button></div>
              <div className="rounded-2xl bg-[#e9d7b9] p-5"><FileCheck2 className="h-5 w-5 text-amber-900" /><h2 className="mt-4 font-display text-2xl font-semibold text-emerald-950">Preparing for bishopric discussion?</h2><p className="mt-2 text-sm leading-6 text-emerald-950/65">Use the printable pilot brief to explain scope, privacy boundaries, and a 90-day proposal.</p><Button asChild variant="outline" className="mt-4 border-emerald-950/15 bg-white/40"><Link to="/ward-pilot">Open pilot brief</Link></Button></div>
            </aside>
          </section>

          <section className="mt-10 rounded-[2rem] border border-rose-200 bg-rose-50 p-6 sm:p-8">
            <div className="grid gap-7 lg:grid-cols-[auto_1fr_1fr]"><span className="grid h-12 w-12 place-items-center rounded-xl bg-white text-rose-800"><LockKeyhole className="h-5 w-5" /></span><div><h2 className="font-display text-2xl font-semibold text-rose-950">Keep out of this workspace</h2><ul className="mt-3 space-y-2 text-sm leading-6 text-rose-900/75"><li>• Welfare assistance and bishops’ order information</li><li>• Income, debt, health, disability, or emotional-health details</li><li>• Household inventories, emergency contacts, and private goals</li></ul></div><div><h2 className="font-display text-2xl font-semibold text-emerald-950">Appropriate here</h2><ul className="mt-3 space-y-2 text-sm leading-6 text-emerald-950/70"><li>• Public resources and verification dates</li><li>• Newsletter drafts and activity plans</li><li>• Group schedules, public events, and voluntary anonymous feedback</li></ul></div></div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

const ToolCard = ({ icon: Icon, title, text, to, action }: { icon: typeof Newspaper; title: string; text: string; to: string; action: string }) => <Link to={to} className="field-card group flex min-h-64 flex-col p-6 transition hover:-translate-y-1"><span className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-100 text-emerald-900"><Icon className="h-5 w-5" /></span><h2 className="mt-6 text-2xl font-extrabold text-emerald-950">{title}</h2><p className="mt-3 text-sm leading-6 text-emerald-950/58">{text}</p><p className="mt-auto flex items-center gap-2 pt-6 text-sm font-bold text-amber-700">{action}<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></p></Link>;

export default SpecialistWorkspace;
