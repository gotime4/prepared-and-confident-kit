import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  Check,
  CircleDollarSign,
  ClipboardList,
  Compass,
  Droplets,
  PackageCheck,
  Plus,
  Printer,
  ShoppingCart,
  Sparkles,
  Trash2,
  TriangleAlert,
  Utensils,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HouseholdProfileCard from "@/components/HouseholdProfileCard";
import { useAuth } from "@/contexts/AuthContext";
import { useSupply, type MaintenanceTask } from "@/contexts/SupplyContext";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const formatDate = (date: string) => new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(`${date}T12:00:00`));

const Dashboard = () => {
  const { isAuthenticated, user } = useAuth();
  const {
    foodItems, kitItems, getOverallScore, getPriorities, preparednessData,
    toggleMaintenanceTask, addMaintenanceTask, deleteMaintenanceTask, setMonthlyBudget,
  } = useSupply();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [category, setCategory] = useState<MaintenanceTask["category"]>("Supplies");

  const allItems = useMemo(() => [...foodItems, ...kitItems], [foodItems, kitItems]);
  const score = getOverallScore();
  const priorities = getPriorities().slice(0, 5);
  const activeTasks = preparednessData.maintenanceTasks.filter(task => !task.completed).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const activeGoals = preparednessData.selfRelianceGoals.filter(goal => !goal.completed);
  const reviewedPathways = Object.values(preparednessData.pathwayAssessments).filter(item => item.confidence > 0).length;
  const profile = preparednessData.householdProfile;
  const people = Math.max(1, profile.adults + profile.children + profile.infants);
  const expiring = allItems.filter(item => {
    const date = preparednessData.inventoryMetadata[item.id]?.expirationDate;
    if (!date) return false;
    const limit = new Date(); limit.setDate(limit.getDate() + 90);
    return new Date(`${date}T12:00:00`) <= limit;
  });

  const addTask = () => {
    if (!title.trim() || !dueDate) return;
    addMaintenanceTask({ title: title.trim(), dueDate, category });
    setTitle(""); setDueDate(""); setCategory("Supplies"); setDialogOpen(false);
  };

  const firstName = user?.name?.split(" ")[0];

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="bg-[#eef0f3] pb-24 pt-16 lg:pb-16">
        <section className="border-b border-stone-200 bg-white">
          <div className="page-wrap py-5 sm:py-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="eyebrow">My household</p>
                <h1 className="mt-1 text-2xl font-extrabold tracking-[-0.04em] text-emerald-950 sm:text-3xl">{firstName ? `Welcome back, ${firstName}` : "Household overview"}</h1>
                <p className="mt-1 max-w-2xl text-sm text-stone-500">What to finish, rotate, buy, or practice next.</p>
              </div>
              <div className="flex flex-wrap gap-3 print:hidden">
                <Button asChild><Link to="/readiness"><Compass className="mr-2 h-4 w-4" />Open readiness system</Link></Button>
                <Button variant="secondary" onClick={() => setDialogOpen(true)}><Plus className="mr-2 h-4 w-4" />Add an action</Button>
                <Button variant="outline" onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" />Print plan</Button>
              </div>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Metric value={`${score}%`} label="Household readiness" detail="Weighted, not a guarantee" icon={Compass} />
              <Metric value={`${activeTasks.length}`} label="Open actions" detail="Keep this list small" icon={Check} />
              <Metric value={`${priorities.length}`} label="Shopping priorities" detail="Safety-ranked gaps" icon={ShoppingCart} />
              <Metric value={`${expiring.length}`} label="Rotation reminders" detail="Due within 90 days" icon={CalendarDays} />
            </div>
          </div>
        </section>

        <div className="page-wrap py-6 sm:py-8">
          {!isAuthenticated && (
            <div className="mb-7 flex flex-col gap-4 rounded-2xl border border-amber-200 bg-[#fff3d5] p-5 sm:flex-row sm:items-center sm:justify-between">
              <div><p className="font-bold text-amber-950">Saved on this device</p><p className="mt-1 text-sm text-amber-900/75">Sign in when you want encrypted transport, cloud backup, and access on another device.</p></div>
              <Button asChild><Link to="/login">Sign in to sync</Link></Button>
            </div>
          )}

          <Link to="/readiness" className="group mb-7 grid gap-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:grid-cols-[1fr_auto] sm:items-center">
            <div><p className="eyebrow">New readiness system</p><h2 className="mt-2 font-display text-3xl font-semibold text-emerald-950">Turn risks and household needs into the next three actions.</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-emerald-900/65">Set a 72-hour, two-week, 30-day, or 90-day horizon; measure eleven capabilities; calculate usable days; and schedule drills.</p></div>
            <span className="inline-flex min-h-11 items-center font-bold text-emerald-900">Open my plan <ArrowRight className="ml-2 h-4 w-4 transition group-hover:translate-x-1" /></span>
          </Link>

          <div className="grid min-w-0 gap-7 xl:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="min-w-0 space-y-7">
              <section className="field-card overflow-hidden">
                <div className="flex flex-col gap-4 border-b border-stone-200 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                  <div><p className="eyebrow">Do next</p><h2 className="mt-2 font-display text-3xl font-semibold text-emerald-950">This month’s actions</h2></div>
                  <Button variant="outline" onClick={() => setDialogOpen(true)} className="print:hidden"><Plus className="mr-2 h-4 w-4" />Add action</Button>
                </div>
                <div className="p-4 sm:p-6">
                  {activeTasks.length === 0 ? (
                    <div className="rounded-xl bg-emerald-50 p-6 text-center"><p className="font-bold text-emerald-950">Everything planned is complete.</p><p className="mt-1 text-sm text-emerald-800/70">Choose one useful next step when you are ready.</p></div>
                  ) : (
                    <div className="space-y-2">
                      {activeTasks.slice(0, 6).map((task, index) => {
                        const overdue = task.dueDate < new Date().toISOString().slice(0, 10);
                        return (
                          <div key={task.id} className="group flex items-start gap-3 rounded-xl border border-stone-200 bg-white/60 p-4">
                            <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-stone-100 text-xs font-bold text-stone-500">{index + 1}</span>
                            <Checkbox checked={task.completed} onCheckedChange={() => toggleMaintenanceTask(task.id)} aria-label={`Complete ${task.title}`} className="mt-1" />
                            <div className="min-w-0 flex-1"><p className="font-semibold text-emerald-950">{task.title}</p><p className={`mt-1 text-xs ${overdue ? "font-semibold text-rose-700" : "text-stone-500"}`}>{task.category} · {overdue ? "Overdue" : "Due"} {formatDate(task.dueDate)}</p></div>
                            <Button size="icon" variant="ghost" onClick={() => deleteMaintenanceTask(task.id)} aria-label={`Delete ${task.title}`} className="text-stone-400 hover:text-rose-700 print:hidden"><Trash2 className="h-4 w-4" /></Button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>

              <section className="grid gap-5 md:grid-cols-3">
                <JourneyCard icon={Droplets} title="Water" value={`${profile.homeWaterDays} day goal`} text={`${people} ${people === 1 ? "person" : "people"} plus household allowances`} to="/water" tone="sky" />
                <JourneyCard icon={Utensils} title="Food" value={`${profile.pantryWeeks} week pantry`} text={`${profile.longTermMonths} month long-term target`} to="/food" tone="amber" />
                <JourneyCard icon={PackageCheck} title="Emergency kits" value={`${kitItems.length} items tracked`} text="Home, grab-and-go, and vehicle readiness" to="/kit" tone="emerald" />
              </section>

              <section className="field-card p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div><p className="eyebrow">Strengthen the whole household</p><h2 className="mt-2 font-display text-3xl font-semibold text-emerald-950">Self-reliance pathways</h2><p className="mt-2 text-sm text-emerald-950/60">{reviewedPathways} of 8 reviewed · {activeGoals.length} active private goals</p></div>
                  <Button asChild variant="outline"><Link to="/pathways">Review pathways <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
                </div>
                <Progress value={(reviewedPathways / 8) * 100} className="mt-6 h-2" />
                {activeGoals.length > 0 && <div className="mt-5 grid gap-3 sm:grid-cols-2">{activeGoals.slice(0, 4).map(goal => <div key={goal.id} className="rounded-xl bg-stone-100/70 p-4"><p className="font-semibold text-emerald-950">{goal.title}</p><p className="mt-1 text-xs leading-5 text-stone-500">Next: {goal.nextAction}</p></div>)}</div>}
              </section>
            </div>

            <aside className="min-w-0 space-y-5">
              <HouseholdProfileCard />
              <div className="field-card p-5">
                <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-100 text-amber-900"><ShoppingCart className="h-5 w-5" /></span><div><h2 className="font-bold text-emerald-950">Next shopping trip</h2><p className="text-xs text-stone-500">Highest-priority gaps</p></div></div>
                <div className="mt-4 divide-y divide-stone-200">{priorities.length ? priorities.map(item => <div key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm"><span className="font-medium text-emerald-950">{item.name}</span><span className="whitespace-nowrap text-xs font-bold text-stone-500">+{Math.max(0, item.recommendedAmount - item.currentAmount)} {item.unit}</span></div>) : <p className="py-4 text-sm text-stone-500">Complete an inventory to build this list.</p>}</div>
                <Button asChild variant="outline" className="mt-3 w-full"><Link to="/shopping">Open shopping list</Link></Button>
              </div>
              <div className="field-card p-5">
                <div className="flex items-center gap-3"><CircleDollarSign className="h-5 w-5 text-emerald-800" /><h2 className="font-bold text-emerald-950">Monthly preparedness budget</h2></div>
                <div className="mt-4 flex items-center gap-2"><span className="text-stone-500">$</span><Input type="number" min={0} value={preparednessData.monthlyBudget} onChange={event => setMonthlyBudget(Number(event.target.value))} aria-label="Monthly preparedness budget" /></div>
                <p className="mt-2 text-xs leading-5 text-stone-500">A small repeatable amount is usually more sustainable than a rush purchase.</p>
              </div>
              <div className="rounded-2xl bg-[#e9d7b9] p-5"><Sparkles className="h-5 w-5 text-amber-900" /><h2 className="mt-4 font-display text-2xl font-semibold text-emerald-950">Need a fresh idea?</h2><p className="mt-2 text-sm leading-6 text-emerald-950/65">Browse practical guides and one-session activities.</p><Button asChild variant="outline" className="mt-4 border-emerald-950/15 bg-white/40"><Link to="/learn">Open learning hub</Link></Button></div>
            </aside>
          </div>
        </div>
      </main>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add one useful action</DialogTitle><DialogDescription>Keep it specific enough to finish this week or month.</DialogDescription></DialogHeader>
          <div className="space-y-4 py-2"><div className="space-y-2"><Label htmlFor="action-title">Action</Label><Input id="action-title" value={title} onChange={event => setTitle(event.target.value)} placeholder="Practice our family communication plan" /></div><div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label>Category</Label><Select value={category} onValueChange={value => setCategory(value as MaintenanceTask["category"])}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{["Supplies", "Plan", "Safety", "Skills"].map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select></div><div className="space-y-2"><Label htmlFor="action-date">Due date</Label><Input id="action-date" type="date" value={dueDate} onChange={event => setDueDate(event.target.value)} /></div></div></div>
          <DialogFooter><Button onClick={addTask} disabled={!title.trim() || !dueDate}>Add action</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <Footer />
    </div>
  );
};

const Metric = ({ value, label, detail, icon: Icon }: { value: string; label: string; detail: string; icon: typeof Compass }) => <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4"><div className="flex items-center justify-between"><span className="grid h-8 w-8 place-items-center rounded-lg bg-white text-amber-700 shadow-sm"><Icon className="h-4 w-4" /></span><span className="text-2xl font-extrabold text-emerald-950">{value}</span></div><p className="mt-3 text-sm font-bold text-emerald-950">{label}</p><p className="mt-1 text-xs text-stone-500">{detail}</p></div>;

const JourneyCard = ({ icon: Icon, title, value, text, to, tone }: { icon: typeof Droplets; title: string; value: string; text: string; to: string; tone: "sky" | "amber" | "emerald" }) => {
  const tones = { sky: "bg-sky-100 text-sky-900", amber: "bg-amber-100 text-amber-900", emerald: "bg-emerald-100 text-emerald-900" };
  return <Link to={to} className="field-card group p-5 transition hover:-translate-y-1"><span className={`grid h-10 w-10 place-items-center rounded-xl ${tones[tone]}`}><Icon className="h-5 w-5" /></span><p className="mt-5 text-xs font-bold uppercase tracking-wider text-stone-500">{title}</p><h3 className="mt-1 text-lg font-bold text-emerald-950">{value}</h3><p className="mt-2 text-sm leading-6 text-stone-500">{text}</p><ArrowRight className="mt-4 h-4 w-4 text-emerald-800 transition group-hover:translate-x-1" /></Link>;
};

export default Dashboard;
