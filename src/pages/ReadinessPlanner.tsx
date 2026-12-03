import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarCheck,
  Check,
  ChevronRight,
  CircleGauge,
  ExternalLink,
  Info,
  Plus,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useSupply, type HouseholdHazardId, type HouseholdNeedId, type PreparednessCapabilityId, type ReadinessHorizon } from "@/contexts/SupplyContext";
import {
  CAPABILITY_SCORE_LABELS,
  HOUSEHOLD_HAZARDS,
  HOUSEHOLD_NEEDS,
  PREPAREDNESS_CAPABILITIES,
  READINESS_DRILLS,
  READINESS_HORIZONS,
  planningDaysLabel,
} from "@/data/readinessData";

const dueInDays = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

const clampNumber = (value: string) => Math.max(0, Number(value) || 0);

const ReadinessPlanner = () => {
  const {
    preparednessData,
    updateReadinessProfile,
    updateCapabilityScore,
    addMaintenanceTask,
  } = useSupply();
  const profile = preparednessData.householdProfile;
  const readiness = preparednessData.readinessProfile;
  const [selectedCapability, setSelectedCapability] = useState<PreparednessCapabilityId>("water");

  const people = Math.max(1, profile.adults + profile.children + profile.infants);
  const dailyWater = Math.max(
    1,
    people * (1 + profile.extraWaterPercent / 100) + profile.petWaterGallonsPerDay,
  );
  const waterTarget = Math.ceil(dailyWater * readiness.targetDays);
  const waterDays = Math.floor(readiness.storedWaterGallons / dailyWater);
  const dailyCalories = Math.max(
    1200,
    profile.adults * 2000 + profile.children * 1400 + profile.infants * 800,
  );
  const calorieTarget = dailyCalories * readiness.targetDays;
  const foodDays = Math.floor(readiness.storedFoodCalories / dailyCalories);
  const powerGap = Math.max(0, readiness.criticalPowerWhPerDay - readiness.dailyRechargeWh);
  const powerDays = powerGap > 0
    ? Math.floor(readiness.backupPowerWh / powerGap)
    : readiness.criticalPowerWhPerDay > 0
      ? readiness.targetDays
      : 0;
  const reviewedCapabilities = Object.values(readiness.capabilityScores).filter(score => score > 0).length;
  const readinessScore = Math.round(
    Object.values(readiness.capabilityScores).reduce((sum, score) => sum + score, 0) /
      (PREPAREDNESS_CAPABILITIES.length * 4) * 100,
  );

  const prioritizedCapabilities = useMemo(() => PREPAREDNESS_CAPABILITIES
    .map(capability => {
      const score = readiness.capabilityScores[capability.id];
      const hazardMatches = capability.relatedHazards.filter(id => readiness.hazards.includes(id)).length;
      const needMatches = (capability.relatedNeeds || []).filter(id => readiness.needs.includes(id)).length;
      const basePriority = capability.id === "water" || capability.id === "medical" || capability.id === "home-safety" ? 8 : 0;
      return { capability, score, priority: (4 - score) * 20 + hazardMatches * 12 + needMatches * 18 + basePriority };
    })
    .sort((a, b) => b.priority - a.priority || a.capability.title.localeCompare(b.capability.title)), [readiness.capabilityScores, readiness.hazards, readiness.needs]);

  const topActions = prioritizedCapabilities.slice(0, 3);
  const currentCapability = PREPAREDNESS_CAPABILITIES.find(item => item.id === selectedCapability)!;
  const currentScore = readiness.capabilityScores[selectedCapability];
  const activeTaskTitles = new Set(preparednessData.maintenanceTasks.filter(task => !task.completed).map(task => task.title));

  const toggleHazard = (id: HouseholdHazardId) => {
    const hazards = readiness.hazards.includes(id)
      ? readiness.hazards.filter(item => item !== id)
      : [...readiness.hazards, id];
    updateReadinessProfile({ hazards, onboardingComplete: true });
  };

  const toggleNeed = (id: HouseholdNeedId) => {
    const needs = readiness.needs.includes(id)
      ? readiness.needs.filter(item => item !== id)
      : [...readiness.needs, id];
    updateReadinessProfile({ needs, onboardingComplete: true });
  };

  const addAction = (title: string, category: "Supplies" | "Plan" | "Safety" | "Skills" = "Plan") => {
    if (activeTaskTitles.has(title)) return;
    addMaintenanceTask({ title, category, dueDate: dueInDays(30) });
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="bg-[#eef0f3] pb-24 pt-16 lg:pb-16">
        <section className="border-b border-stone-200 bg-white">
          <div className="page-wrap py-5 sm:py-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="eyebrow">Private household workspace</p>
                <h1 className="mt-1 text-2xl font-extrabold tracking-[-0.04em] text-emerald-950 sm:text-3xl">My readiness plan</h1>
                <p className="mt-1 text-sm text-stone-500">Know what could fail. Build what keeps working.</p>
              </div>
              <div className="flex min-w-[15rem] items-center gap-4 rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3">
                <div className="min-w-0 flex-1"><div className="flex items-center justify-between text-xs font-bold text-stone-600"><span>{reviewedCapabilities}/11 reviewed</span><span>{readinessScore}%</span></div><Progress value={readinessScore} className="mt-2 h-2 bg-stone-200" /></div>
                <CircleGauge className="h-5 w-5 shrink-0 text-amber-700" />
              </div>
            </div>
          </div>
        </section>

        <div className="page-wrap py-6 sm:py-8">
          <section className="field-card mb-6 grid gap-5 overflow-hidden p-5 sm:p-6 lg:grid-cols-[1fr_auto] lg:items-center">
            <div><p className="eyebrow">Your operating plan</p><h2 className="mt-2 max-w-3xl text-2xl font-extrabold leading-tight text-emerald-950 sm:text-3xl">Choose a realistic horizon, measure what works now, and finish the next three actions.</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-stone-600">This is a working dashboard—not an endless preparedness shopping list. Each capability includes one practical action, one drill, and its source.</p></div>
            <div className="rounded-2xl bg-amber-50 px-5 py-4 text-sm text-amber-950"><strong className="block">Private by default</strong><span className="mt-1 block text-xs leading-5 text-amber-900/70">Nothing is shared with a ward or specialist unless you choose to export it.</span></div>
          </section>
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Metric label="Planning horizon" value={planningDaysLabel(readiness.targetDays)} note="Change below" tone="emerald" />
            <Metric label="Stored water" value={`${waterDays} days`} note={`${Math.round(readiness.storedWaterGallons)} of ${waterTarget} gal`} tone={waterDays >= readiness.targetDays ? "emerald" : "amber"} />
            <Metric label="Stored food" value={`${foodDays} days`} note={`${Math.round(readiness.storedFoodCalories / 1000)}k of ${Math.round(calorieTarget / 1000)}k kcal`} tone={foodDays >= readiness.targetDays ? "emerald" : "amber"} />
            <Metric label="Backup power" value={readiness.criticalPowerWhPerDay ? `${powerDays} days` : "Not measured"} note={readiness.criticalPowerWhPerDay ? `${Math.round(readiness.criticalPowerWhPerDay)} Wh critical daily` : "List critical loads first"} tone={powerDays >= readiness.targetDays ? "emerald" : "stone"} />
          </section>

          <div className="mt-6 grid gap-6 xl:grid-cols-[22rem_minmax(0,1fr)]">
            <aside className="space-y-4">
              <section className="field-card p-5">
                <div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-900"><CircleGauge className="h-5 w-5" /></span><div><h2 className="font-bold text-emerald-950">Set the plan</h2><p className="mt-1 text-xs leading-5 text-stone-500">These choices change priorities. They stay private unless you export them.</p></div></div>

                <details open className="mt-5 border-t border-stone-200 pt-4">
                  <summary className="cursor-pointer text-sm font-bold text-emerald-950">Planning horizon</summary>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {READINESS_HORIZONS.map(horizon => (
                      <button key={horizon.days} type="button" aria-pressed={readiness.targetDays === horizon.days} onClick={() => updateReadinessProfile({ targetDays: horizon.days, onboardingComplete: true })} className={`min-h-14 rounded-xl border p-3 text-left ${readiness.targetDays === horizon.days ? "border-emerald-950 bg-emerald-950 text-white" : "border-stone-200 bg-white text-emerald-950"}`}>
                        <span className="block text-sm font-bold">{horizon.label}</span><span className={`mt-1 block text-[0.68rem] ${readiness.targetDays === horizon.days ? "text-emerald-100/60" : "text-stone-500"}`}>{horizon.name}</span>
                      </button>
                    ))}
                  </div>
                  <p className="mt-3 text-xs leading-5 text-stone-500">Build gradually. A 90-day goal depends on renewable water, measured fuel, skills, and community—not just storage.</p>
                </details>

                <details className="mt-4 border-t border-stone-200 pt-4">
                  <summary className="cursor-pointer text-sm font-bold text-emerald-950">Household context</summary>
                  <div className="mt-3 space-y-4">
                    <ContextChoice label="Home type" value={readiness.dwelling} options={[['apartment', 'Apartment'], ['house', 'House'], ['rural', 'Rural home'], ['other', 'Other']]} onChange={value => updateReadinessProfile({ dwelling: value as typeof readiness.dwelling, onboardingComplete: true })} />
                    <ContextChoice label="Climate" value={readiness.climate} options={[['cold', 'Cold'], ['hot', 'Hot'], ['mixed', 'Four seasons'], ['mild', 'Mild']]} onChange={value => updateReadinessProfile({ climate: value as typeof readiness.climate, onboardingComplete: true })} />
                    <ContextChoice label="Storage space" value={readiness.storageSpace} options={[['limited', 'Limited'], ['moderate', 'Moderate'], ['ample', 'Ample']]} onChange={value => updateReadinessProfile({ storageSpace: value as typeof readiness.storageSpace, onboardingComplete: true })} />
                  </div>
                </details>

                <details className="mt-4 border-t border-stone-200 pt-4">
                  <summary className="cursor-pointer text-sm font-bold text-emerald-950">Likely disruptions <span className="font-normal text-stone-500">({readiness.hazards.length})</span></summary>
                  <div className="mt-3 space-y-2">
                    {HOUSEHOLD_HAZARDS.map(hazard => <ChoiceButton key={hazard.id} active={readiness.hazards.includes(hazard.id)} label={hazard.label} description={hazard.description} onClick={() => toggleHazard(hazard.id)} />)}
                  </div>
                </details>

                <details className="mt-4 border-t border-stone-200 pt-4">
                  <summary className="cursor-pointer text-sm font-bold text-emerald-950">Household dependencies <span className="font-normal text-stone-500">({readiness.needs.length})</span></summary>
                  <div className="mt-3 space-y-2">
                    {HOUSEHOLD_NEEDS.map(need => <ChoiceButton key={need.id} active={readiness.needs.includes(need.id)} label={need.label} description={need.description} onClick={() => toggleNeed(need.id)} />)}
                  </div>
                </details>
              </section>

              <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                <div className="flex items-start gap-3"><Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-800" /><div><h2 className="font-bold text-amber-950">Start with your household</h2><p className="mt-1 text-xs leading-5 text-amber-900/70">People, pets, duration, and water allowances come from the household profile.</p><Button asChild variant="link" className="mt-2 h-auto p-0 text-amber-950"><Link to="/dashboard">Review household profile <ArrowRight className="ml-2 h-4 w-4" /></Link></Button></div></div>
              </section>
            </aside>

            <div className="min-w-0 space-y-6">
              <section className="field-card p-5 sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow">Generated from your risks and gaps</p><h2 className="mt-2 font-display text-3xl font-semibold text-emerald-950">Your next three actions</h2></div><span className="inline-flex items-center gap-2 text-xs font-bold text-stone-500"><Sparkles className="h-4 w-4 text-amber-700" />Updates as your plan changes</span></div>
                <div className="mt-5 grid gap-3 lg:grid-cols-3">
                  {topActions.map(({ capability, score }, index) => {
                    const Icon = capability.icon;
                    const added = activeTaskTitles.has(capability.firstAction);
                    return <article key={capability.id} className="rounded-2xl border border-stone-200 bg-[#faf7f0] p-4"><div className="flex items-center justify-between"><span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-100 text-emerald-900"><Icon className="h-4.5 w-4.5" /></span><span className="text-xs font-bold text-stone-400">0{index + 1}</span></div><p className="mt-4 text-xs font-bold uppercase tracking-wider text-stone-500">{capability.shortTitle} · {CAPABILITY_SCORE_LABELS[score]}</p><h3 className="mt-2 text-sm font-bold leading-5 text-emerald-950">{capability.firstAction}</h3><Button type="button" variant={added ? "ghost" : "outline"} disabled={added} onClick={() => addAction(capability.firstAction)} className="mt-4 min-h-11 w-full">{added ? <><Check className="mr-2 h-4 w-4" />In my plan</> : <><Plus className="mr-2 h-4 w-4" />Add to plan</>}</Button></article>;
                  })}
                </div>
              </section>

              <section className="field-card p-5 sm:p-6">
                <div><p className="eyebrow">Operational capacity</p><h2 className="mt-2 font-display text-3xl font-semibold text-emerald-950">Measure days, not purchases.</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600">Enter what is usable now. Estimates explain their assumptions and do not count untested equipment as capacity.</p></div>
                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <CapacityField label="Potable water stored" value={readiness.storedWaterGallons} unit="gallons" helper={`${waterTarget} gal target · about ${Math.round(waterTarget * 8.34).toLocaleString()} lb`} onChange={value => updateReadinessProfile({ storedWaterGallons: value })} />
                  <CapacityField label="Food energy stored" value={readiness.storedFoodCalories} unit="calories" helper={`${calorieTarget.toLocaleString()} estimated target`} onChange={value => updateReadinessProfile({ storedFoodCalories: value })} />
                  <CapacityField label="Measured cooking fuel" value={readiness.cookingFuelDays} unit="days" helper="Based on meals you actually tested" onChange={value => updateReadinessProfile({ cookingFuelDays: value })} />
                  <CapacityField label="Sanitation supplies" value={readiness.sanitationDays} unit="person-days" helper={`${people * readiness.targetDays} person-days target`} onChange={value => updateReadinessProfile({ sanitationDays: value })} />
                  <CapacityField label="Medication continuity" value={readiness.medicationDays} unit="days" helper="Use clinician and pharmacy guidance" onChange={value => updateReadinessProfile({ medicationDays: value })} />
                  <CapacityField label="Critical daily electricity" value={readiness.criticalPowerWhPerDay} unit="Wh/day" helper="Lights, communication, medical, cooling" onChange={value => updateReadinessProfile({ criticalPowerWhPerDay: value })} />
                  <CapacityField label="Stored backup energy" value={readiness.backupPowerWh} unit="Wh" helper="Usable capacity, not product headline" onChange={value => updateReadinessProfile({ backupPowerWh: value })} />
                  <CapacityField label="Reliable daily recharge" value={readiness.dailyRechargeWh} unit="Wh/day" helper="Use a conservative tested average" onChange={value => updateReadinessProfile({ dailyRechargeWh: value })} />
                </div>
                <div className="mt-5 rounded-xl bg-stone-100 p-4 text-xs leading-5 text-stone-600"><strong className="text-emerald-950">Calculation notes:</strong> water begins at one gallon per person per day plus your selected allowance and pet water. Food uses a planning estimate of 2,000 calories per adult, 1,400 per child, and 800 per infant; dietary and infant-feeding needs must be personalized. Backup power subtracts reliable daily recharge before drawing from stored energy.</div>
              </section>
            </div>
          </div>

          <section className="mt-8">
            <div className="max-w-3xl"><p className="eyebrow">Eleven capabilities</p><h2 className="mt-2 font-display text-4xl font-semibold text-emerald-950">Check one system at a time.</h2><p className="mt-3 text-emerald-950/60">This stays compact on a phone: choose a capability, rate what works today, and leave with one action and one drill.</p></div>
            <div className="mt-6 flex gap-2 overflow-x-auto pb-3 sm:grid sm:grid-cols-4 lg:grid-cols-6">
              {PREPAREDNESS_CAPABILITIES.map(capability => {
                const Icon = capability.icon;
                const selected = capability.id === selectedCapability;
                const score = readiness.capabilityScores[capability.id];
                return <button key={capability.id} type="button" aria-pressed={selected} onClick={() => setSelectedCapability(capability.id)} className={`min-h-20 min-w-32 rounded-2xl border p-3 text-left transition sm:min-w-0 ${selected ? "border-emerald-950 bg-emerald-950 text-white" : "border-stone-200 bg-[#fffdf8] text-emerald-950"}`}><div className="flex items-center justify-between"><Icon className={`h-4 w-4 ${selected ? "text-amber-300" : "text-emerald-800"}`} /><span className={`text-[0.65rem] font-bold ${selected ? "text-emerald-100/60" : "text-stone-400"}`}>{score}/4</span></div><span className="mt-3 block text-xs font-bold">{capability.shortTitle}</span></button>;
              })}
            </div>

            <article className="field-card mt-2 overflow-hidden">
              <div className="grid lg:grid-cols-[1fr_19rem]">
                <div className="p-5 sm:p-7">
                  <div className="flex items-start gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-emerald-100 text-emerald-900"><currentCapability.icon className="h-5 w-5" /></span><div><p className="text-xs font-bold uppercase tracking-wider text-stone-500">Capability check</p><h3 className="mt-1 font-display text-3xl font-semibold text-emerald-950">{currentCapability.title}</h3><p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600">{currentCapability.description}</p></div></div>

                  <div className="mt-6"><p className="text-sm font-bold text-emerald-950">What works today?</p><div className="mt-3 grid grid-cols-5 gap-2" role="group" aria-label={`${currentCapability.title} readiness score`}>{([0, 1, 2, 3, 4] as const).map(score => <button key={score} type="button" aria-pressed={currentScore === score} onClick={() => updateCapabilityScore(currentCapability.id, score)} className={`min-h-12 rounded-xl border text-sm font-bold ${currentScore === score ? "border-emerald-950 bg-emerald-950 text-white" : "border-stone-200 bg-white text-stone-600"}`}><span className="block">{score}</span><span className="sr-only">{CAPABILITY_SCORE_LABELS[score]}</span></button>)}</div><p className="mt-2 text-xs text-stone-500">{CAPABILITY_SCORE_LABELS[currentScore]} · 0 means not reviewed; 4 means the system has been practiced successfully.</p></div>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-amber-50 p-4"><p className="text-xs font-bold uppercase tracking-wider text-amber-800">Next action</p><p className="mt-2 text-sm font-semibold leading-6 text-amber-950">{currentCapability.firstAction}</p><Button type="button" variant="outline" disabled={activeTaskTitles.has(currentCapability.firstAction)} onClick={() => addAction(currentCapability.firstAction)} className="mt-4 min-h-11 w-full border-amber-300 bg-white">{activeTaskTitles.has(currentCapability.firstAction) ? <><Check className="mr-2 h-4 w-4" />In my plan</> : <><Plus className="mr-2 h-4 w-4" />Add to plan</>}</Button></div><div className="rounded-xl bg-emerald-50 p-4"><p className="text-xs font-bold uppercase tracking-wider text-emerald-800">Practice it</p><p className="mt-2 text-sm font-semibold leading-6 text-emerald-950">{currentCapability.drill}</p><Button type="button" variant="outline" disabled={activeTaskTitles.has(currentCapability.drill)} onClick={() => addAction(currentCapability.drill, "Skills")} className="mt-4 min-h-11 w-full border-emerald-300 bg-white">{activeTaskTitles.has(currentCapability.drill) ? <><Check className="mr-2 h-4 w-4" />Scheduled</> : <><CalendarCheck className="mr-2 h-4 w-4" />Schedule drill</>}</Button></div></div>
                </div>
                <aside className="border-t border-stone-200 bg-[#f3eee4] p-5 lg:border-l lg:border-t-0 lg:p-6"><ShieldCheck className="h-5 w-5 text-emerald-800" /><h4 className="mt-3 font-bold text-emerald-950">Source transparency</h4><p className="mt-2 text-xs leading-5 text-stone-600">This capability is grounded in the linked public guidance. Recommendations may still need local emergency-management, clinician, utility, or manufacturer instructions.</p><a href={currentCapability.sourceUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex min-h-11 items-center text-sm font-bold text-emerald-900 underline">{currentCapability.sourceLabel}<ExternalLink className="ml-2 h-4 w-4" /></a><p className="mt-3 text-[0.68rem] font-semibold uppercase tracking-wider text-stone-500">Reviewed {new Date(`${currentCapability.reviewedAt}T12:00:00`).toLocaleDateString(undefined, { month: "long", year: "numeric" })}</p></aside>
              </div>
            </article>
          </section>

          <section className="mt-8 rounded-[2rem] bg-emerald-950 p-6 text-[#f8f1e3] sm:p-8">
            <div className="grid gap-7 lg:grid-cols-[.75fr_1.25fr]"><div><p className="eyebrow !text-amber-300">Practice over purchases</p><h2 className="mt-3 font-display text-4xl font-semibold">Make the plan prove itself.</h2><p className="mt-3 text-sm leading-6 text-emerald-100/65">A capability is not reliable until the household can use it safely. Add one drill, learn, and revise.</p></div><div className="grid gap-3 sm:grid-cols-2">{READINESS_DRILLS.map(drill => { const added = activeTaskTitles.has(drill.title); return <button key={drill.id} type="button" disabled={added} onClick={() => addAction(drill.title, drill.category)} className={`min-h-28 rounded-2xl border p-4 text-left ${added ? "border-emerald-700 bg-emerald-900/40 text-emerald-100/60" : "border-emerald-700 bg-emerald-900/70 text-white hover:border-amber-300"}`}><span className="flex items-center justify-between gap-3"><strong className="text-sm">{drill.title}</strong>{added ? <Check className="h-4 w-4" /> : <ChevronRight className="h-4 w-4 text-amber-300" />}</span><span className="mt-2 block text-xs leading-5 text-emerald-100/60">{drill.detail}</span></button>; })}</div></div>
          </section>

          <section className="mt-8 grid gap-4 md:grid-cols-2">
            <Link to="/family-emergency-plan" className="field-card group flex min-h-32 items-center gap-4 p-5"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-900"><TriangleAlert className="h-5 w-5" /></span><div className="min-w-0"><h2 className="font-bold text-emerald-950">Define leave-before-it-is-dangerous triggers</h2><p className="mt-1 text-sm text-stone-600">Complete contacts, meeting places, evacuation notes, and special needs.</p></div><ArrowRight className="ml-auto h-5 w-5 shrink-0 text-stone-400 transition group-hover:translate-x-1" /></Link>
            <Link to="/inventory" className="field-card group flex min-h-32 items-center gap-4 p-5"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-900"><ShieldCheck className="h-5 w-5" /></span><div className="min-w-0"><h2 className="font-bold text-emerald-950">Connect capabilities to usable supplies</h2><p className="mt-1 text-sm text-stone-600">Track amounts, storage locations, expiration dates, and what needs attention.</p></div><ArrowRight className="ml-auto h-5 w-5 shrink-0 text-stone-400 transition group-hover:translate-x-1" /></Link>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

const Metric = ({ label, value, note, tone }: { label: string; value: string; note: string; tone: "emerald" | "amber" | "stone" }) => {
  const tones = { emerald: "border-emerald-200 bg-emerald-50", amber: "border-amber-200 bg-amber-50", stone: "border-stone-200 bg-[#fffdf8]" };
  return <div className={`min-w-0 rounded-2xl border p-4 ${tones[tone]}`}><p className="text-[0.68rem] font-bold uppercase tracking-wider text-stone-500">{label}</p><p className="mt-2 truncate font-display text-2xl font-semibold text-emerald-950 sm:text-3xl">{value}</p><p className="mt-1 truncate text-xs text-stone-500">{note}</p></div>;
};

const ChoiceButton = ({ active, label, description, onClick }: { active: boolean; label: string; description: string; onClick: () => void }) => <button type="button" aria-pressed={active} onClick={onClick} className={`flex min-h-14 w-full items-start gap-3 rounded-xl border p-3 text-left ${active ? "border-emerald-800 bg-emerald-50" : "border-stone-200 bg-white"}`}><span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border ${active ? "border-emerald-800 bg-emerald-800 text-white" : "border-stone-300"}`}>{active && <Check className="h-3.5 w-3.5" />}</span><span><span className="block text-sm font-bold text-emerald-950">{label}</span><span className="mt-1 block text-xs leading-4 text-stone-500">{description}</span></span></button>;

const CapacityField = ({ label, value, unit, helper, onChange }: { label: string; value: number; unit: string; helper: string; onChange: (value: number) => void }) => <label className="rounded-xl border border-stone-200 bg-white p-4"><span className="text-sm font-bold text-emerald-950">{label}</span><span className="mt-3 grid grid-cols-[1fr_auto] items-center gap-2"><Input type="number" min="0" inputMode="decimal" value={value || ""} placeholder="0" onChange={event => onChange(clampNumber(event.target.value))} className="bg-white" /><span className="text-xs font-bold text-stone-500">{unit}</span></span><span className="mt-2 block text-xs leading-4 text-stone-500">{helper}</span></label>;

const ContextChoice = ({ label, value, options, onChange }: { label: string; value: string; options: Array<[string, string]>; onChange: (value: string) => void }) => <div><p className="text-xs font-bold text-stone-500">{label}</p><div className="mt-2 flex flex-wrap gap-2">{options.map(([optionValue, optionLabel]) => <button key={optionValue} type="button" aria-pressed={value === optionValue} onClick={() => onChange(optionValue)} className={`min-h-11 rounded-full border px-3 text-xs font-bold ${value === optionValue ? "border-emerald-950 bg-emerald-950 text-white" : "border-stone-200 bg-white text-stone-600"}`}>{optionLabel}</button>)}</div></div>;

export default ReadinessPlanner;
