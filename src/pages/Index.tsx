import { Link, Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useWorkspace } from "@/contexts/WorkspaceContext";
import {
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Droplets,
  HeartHandshake,
  LockKeyhole,
  Newspaper,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useSupply } from "@/contexts/SupplyContext";
import { CAPABILITY_SCORE_LABELS, PREPAREDNESS_CAPABILITIES, planningDaysLabel } from "@/data/readinessData";

const Index = () => {
  const { isAuthenticated } = useAuth();
  const workspace = useWorkspace();
  const { preparednessData } = useSupply();
  const profile = preparednessData.householdProfile;
  const people = Math.max(1, profile.adults + profile.children + profile.infants);
  const goals = preparednessData.selfRelianceGoals.filter(goal => !goal.completed).length;
  const readiness = preparednessData.readinessProfile;
  const nextCapabilities = [...PREPAREDNESS_CAPABILITIES]
    .sort((a, b) => readiness.capabilityScores[a.id] - readiness.capabilityScores[b.id])
    .slice(0, 3);

  if (isAuthenticated) return workspace.loading ? <p className="p-8">Opening your workspace…</p> : <Navigate to={workspace.preferences.intent === "organization" && workspace.organization ? "/organization" : "/today"} replace />;
  return (
    <div className="min-h-screen overflow-hidden">
      <Navbar />
      <main id="main-content">
        <section className="relative pt-[4.75rem]">
          <div className="page-wrap grid items-center gap-10 py-7 sm:py-12 lg:min-h-[700px] lg:grid-cols-[1.08fr_.92fr] lg:py-16">
            <div className="relative z-10 animate-rise-in">
              <p className="eyebrow">Preparedness for real life</p>
              <h1 className="mt-4 max-w-3xl font-display text-[2.75rem] font-semibold leading-[1.02] text-emerald-950 sm:text-6xl lg:text-[5.25rem]">
                More ready.<br />Less overwhelmed.
              </h1>
              <p className="mt-7 max-w-2xl text-lg leading-8 text-emerald-950/68 sm:text-xl">
                Turn household risks, needs, supplies, skills, and practice into one private plan that always shows the next useful step.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="rounded-full px-6 shadow-lg shadow-emerald-950/10">
                  <Link to="/readiness">Build my readiness plan <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="rounded-full border-stone-300 bg-white/60 px-6">
                  <Link to="/learn">Explore the learning hub</Link>
                </Button>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-emerald-950/58">
                <span className="inline-flex items-center gap-2"><LockKeyhole className="h-4 w-4" />Private by default</span>
                <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4" />Sources explained</span>
                <span className="inline-flex items-center gap-2"><Sparkles className="h-4 w-4" />Useful every month</span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-xl lg:mx-0">
              <div className="absolute -inset-14 -z-10 rounded-full bg-amber-200/25 blur-3xl" />
              <div className="field-card paper-grid relative overflow-hidden p-5 sm:p-7">
                <div className="flex items-start justify-between gap-5 border-b border-stone-200 pb-5">
                  <div>
                    <p className="eyebrow">Household field notes</p>
                    <h2 className="mt-2 font-display text-3xl font-semibold text-emerald-950">Your next useful steps</h2>
                  </div>
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-emerald-950 text-white"><Compass className="h-5 w-5" /></span>
                </div>
                <div className="space-y-3 py-5">
                  {nextCapabilities.map((capability, index) => (
                    <div key={capability.id} className="flex items-center gap-3 rounded-xl border border-stone-200 bg-[#fffdf8]/90 p-3.5">
                      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${index === 0 ? "bg-amber-200 text-amber-950" : "bg-emerald-100 text-emerald-900"}`}>{index + 1}</span>
                      <div className="min-w-0 flex-1"><p className="font-semibold leading-5 text-emerald-950">{capability.firstAction}</p><p className="mt-1 text-xs text-stone-500">{capability.shortTitle}</p></div>
                      <span className="hidden text-xs font-semibold text-stone-500 sm:block">{CAPABILITY_SCORE_LABELS[readiness.capabilityScores[capability.id]]}</span>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-3 border-t border-stone-200 pt-5 text-center">
                  <Stat value={`${people}`} label={people === 1 ? "person" : "people"} />
                  <Stat value={planningDaysLabel(readiness.targetDays)} label="target" />
                  <Stat value={`${goals}`} label="active goals" />
                </div>
              </div>
              <div className="absolute -bottom-7 -left-5 hidden rotate-[-3deg] rounded-xl border border-amber-200 bg-[#fff6dd] px-5 py-3 shadow-lg sm:block">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-900">A calm plan beats a perfect plan</p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-emerald-950 py-20 text-[#f8f1e3]">
          <div className="page-wrap">
            <div className="grid gap-12 lg:grid-cols-[.78fr_1.22fr]">
              <div>
                <p className="eyebrow !text-amber-300">One system, three jobs</p>
                <h2 className="mt-4 font-display text-4xl font-semibold leading-tight sm:text-5xl">Preparedness is more than a pile of supplies.</h2>
                <p className="mt-5 max-w-lg leading-7 text-emerald-100/68">RelianceHQ separates private household work from public learning and community coordination, so each can be useful without crossing personal boundaries.</p>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <ModeCard icon={PackageCheck} number="01" title="My household" text="Assess risks, measure capacity, practice systems, and always know what comes next." to="/readiness" />
                <ModeCard icon={BookOpen} number="02" title="Learn & prepare" text="Use practical guides, official sources, courses, and calculators." to="/learn" />
                <ModeCard icon={Users} number="03" title="Community toolkit" text="Build newsletters, activities, and a verified resource directory." to="/specialist" />
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 sm:py-28">
          <div className="page-wrap">
            <div className="mx-auto max-w-3xl text-center">
              <p className="eyebrow">Built for ongoing progress</p>
              <h2 className="mt-4 font-display text-4xl font-semibold text-emerald-950 sm:text-5xl">A monthly practice, not a one-time checklist.</h2>
              <p className="mt-5 text-lg leading-8 text-emerald-950/62">Start small, see what matters next, and keep the plan current as your household changes.</p>
            </div>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <Feature icon={Droplets} title="Capability calculations" text="Water, food energy, sanitation, medication, cooking fuel, and critical backup power." />
              <Feature icon={Check} title="Plans that prove themselves" text="Schedule drills, record capacity, rotate supplies, and revise what does not work." />
              <Feature icon={HeartHandshake} title="Whole-person resilience" text="Preparedness, finances, work, education, well-being, and service." />
              <Feature icon={Newspaper} title="Specialist studio" text="Create useful communication without collecting private member details." />
            </div>
          </div>
        </section>

        <section className="pb-20 sm:pb-28">
          <div className="page-wrap">
            <div className="relative overflow-hidden rounded-[2rem] bg-[#e9d7b9] px-6 py-12 sm:px-12 lg:px-16 lg:py-16">
              <div className="absolute inset-0 paper-grid opacity-40" />
              <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
                <div>
                  <p className="eyebrow">For ward and community specialists</p>
                  <h2 className="mt-3 max-w-3xl font-display text-4xl font-semibold text-emerald-950 sm:text-5xl">Turn a calling into a sustainable monthly rhythm.</h2>
                  <p className="mt-5 max-w-2xl leading-7 text-emerald-950/68">Discover trustworthy resources, prepare a polished newsletter, run an activity, and report only privacy-safe operational information.</p>
                </div>
                <Button asChild size="lg" className="rounded-full px-6"><Link to="/specialist">Open the community toolkit <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

const Stat = ({ value, label }: { value: string; label: string }) => <div><p className="font-display text-2xl font-semibold text-emerald-950">{value}</p><p className="text-[0.7rem] font-semibold uppercase tracking-wider text-stone-500">{label}</p></div>;

const ModeCard = ({ icon: Icon, number, title, text, to }: { icon: typeof PackageCheck; number: string; title: string; text: string; to: string }) => (
  <Link to={to} className="group rounded-2xl border border-emerald-800 bg-emerald-900/55 p-5 transition hover:-translate-y-1 hover:bg-emerald-900">
    <div className="flex items-center justify-between"><Icon className="h-5 w-5 text-amber-300" /><span className="text-xs font-bold text-emerald-200/50">{number}</span></div>
    <h3 className="mt-8 text-lg font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-emerald-100/65">{text}</p><ArrowRight className="mt-5 h-4 w-4 transition group-hover:translate-x-1" />
  </Link>
);

const Feature = ({ icon: Icon, title, text }: { icon: typeof Droplets; title: string; text: string }) => (
  <div className="field-card p-6"><span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-100 text-emerald-900"><Icon className="h-5 w-5" /></span><h3 className="mt-6 text-lg font-bold text-emerald-950">{title}</h3><p className="mt-2 text-sm leading-6 text-emerald-950/60">{text}</p></div>
);

export default Index;
