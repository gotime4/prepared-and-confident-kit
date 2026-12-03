import {
  CalendarDays,
  CheckCircle2,
  EyeOff,
  FileCheck2,
  LockKeyhole,
  Printer,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const metrics = [
  { label: "Voluntary pilot households", value: "18", detail: "Fictional demonstration data" },
  { label: "Interested in a group", value: "11", detail: "Across four course pathways" },
  { label: "Emergency plans started", value: "61%", detail: "Anonymous completion signal" },
  { label: "Active facilitators needed", value: "2", detail: "Finance and emotional resilience" },
];

const courseDemand = [
  { course: "Personal Finances", count: 7, percentage: 64 },
  { course: "Emotional Resilience", count: 6, percentage: 55 },
  { course: "Find a Better Job", count: 4, percentage: 36 },
  { course: "Education for Better Work", count: 3, percentage: 27 },
];

const WardPilot = () => (
  <div className="min-h-screen bg-slate-50">
    <Navbar />
    <main className="container mx-auto px-4 pb-24 pt-28 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="rounded-xl border border-violet-200 bg-violet-50 p-4 print:hidden">
          <p className="flex items-center gap-2 text-sm font-semibold text-violet-950">
            <EyeOff className="h-4 w-4" />
            Demonstration workspace—every household count and trend on this page is fictional
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-sky-700">
              Bishopric presentation
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-950 sm:text-4xl">
              Ward self-reliance pilot
            </h1>
            <p className="mt-3 max-w-3xl text-slate-600">
              A privacy-first way to help households take small actions, discover official
              courses, and help a specialist coordinate resources without exposing private
              welfare, financial, health, or inventory information.
            </p>
          </div>
          <Button variant="outline" onClick={() => window.print()} className="print:hidden">
            <Printer className="mr-2 h-4 w-4" />
            Print bishopric brief
          </Button>
        </div>

        <section className="mt-8">
          <h2 className="text-xl font-bold text-slate-950">Example leadership overview</h2>
          <p className="mt-1 text-sm text-slate-600">
            These cards demonstrate the limited, anonymous operational information a future
            authorized pilot could provide.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map(metric => (
              <Card key={metric.label}>
                <CardContent className="p-5">
                  <p className="text-sm text-slate-600">{metric.label}</p>
                  <p className="mt-2 text-3xl font-bold text-slate-950">{metric.value}</p>
                  <p className="mt-2 text-xs text-slate-500">{metric.detail}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Example anonymous course demand</CardTitle>
              <p className="text-sm text-slate-600">
                Counts are displayed only when enough households have opted in.
              </p>
            </CardHeader>
            <CardContent className="space-y-5">
              {courseDemand.map(item => (
                <div key={item.course}>
                  <div className="flex items-center justify-between gap-4 text-sm">
                    <span className="font-medium text-slate-800">{item.course}</span>
                    <span className="text-slate-600">{item.count} households</span>
                  </div>
                  <Progress value={item.percentage} className="mt-2 h-2" />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Example specialist next actions</CardTitle>
              <p className="text-sm text-slate-600">Operational work, not private case management.</p>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                "Ask the stake specialist about upcoming facilitator training.",
                "Verify three local employment and childcare resources.",
                "Propose a preparedness fifth-Sunday activity to the ward council.",
                "Identify two willing course facilitators for bishopric consideration.",
                "Prepare an anonymous pilot update for the next council meeting.",
              ].map(action => (
                <div key={action} className="flex items-start gap-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  {action}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <section className="mt-8 rounded-xl border bg-white p-6">
          <div className="flex items-start gap-3">
            <CalendarDays className="mt-0.5 h-6 w-6 shrink-0 text-sky-700" />
            <div>
              <h2 className="text-xl font-bold text-slate-950">Proposed 90-day voluntary pilot</h2>
              <div className="mt-5 grid gap-5 md:grid-cols-3">
                <div className="rounded-lg border p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-sky-700">Days 1–30</p>
                  <h3 className="mt-2 font-semibold">Set boundaries and invite</h3>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600">
                    <li>Bishopric approves scope and privacy rules.</li>
                    <li>Invite 10–20 volunteer households.</li>
                    <li>Run pathway check-ins and a preparedness activity.</li>
                  </ul>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-sky-700">Days 31–60</p>
                  <h3 className="mt-2 font-semibold">Organize support</h3>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600">
                    <li>Review anonymous course interest.</li>
                    <li>Verify local and Church resources.</li>
                    <li>Train facilitators through official materials.</li>
                  </ul>
                </div>
                <div className="rounded-lg border p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-sky-700">Days 61–90</p>
                  <h3 className="mt-2 font-semibold">Learn and report</h3>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600">
                    <li>Collect voluntary participant feedback.</li>
                    <li>Report outcomes without naming households.</li>
                    <li>Decide whether to stop, revise, or expand.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-xl font-bold text-slate-950">Non-negotiable privacy boundary</h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <Card className="border-emerald-200">
              <CardHeader><CardTitle className="flex items-center gap-2 text-emerald-950"><Users className="h-5 w-5" />A leader-facing pilot may show</CardTitle></CardHeader>
              <CardContent>
                <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
                  <li>Voluntary participation totals.</li>
                  <li>Anonymous course demand above a minimum cohort size.</li>
                  <li>Group schedules, facilitator needs, and event attendance.</li>
                  <li>Verified resource-directory maintenance status.</li>
                  <li>Anonymous feedback shared with permission.</li>
                </ul>
              </CardContent>
            </Card>
            <Card className="border-rose-200">
              <CardHeader><CardTitle className="flex items-center gap-2 text-rose-950"><LockKeyhole className="h-5 w-5" />It must never expose</CardTitle></CardHeader>
              <CardContent>
                <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
                  <li>Income, expenses, debt, or welfare assistance.</li>
                  <li>Food, water, medication, or equipment inventories.</li>
                  <li>Health, emotional-health, disability, or family notes.</li>
                  <li>Individual confidence assessments or private goals.</li>
                  <li>Membership-directory data without an approved Church integration.</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-amber-950">
            <FileCheck2 className="h-5 w-5" />
            Honest implementation status
          </h2>
          <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
            {[
              ["Ready", "Private pathway assessments, goals, course interest, consent choices, household preparedness, export and deletion."],
              ["Ready", "Fictional bishopric demonstration and printable 90-day pilot brief."],
              ["Not enabled", "Real ward/stake roles, leader rosters, household invitations, shared administration, or live aggregated reporting."],
              ["Requires approval and security work", "Directory integration, production role-based access, audit logs, tenant isolation, accessibility certification, and formal penetration testing."],
            ].map(([status, detail]) => (
              <div key={detail} className="rounded-lg bg-white/70 p-4">
                <p className="font-semibold text-amber-950">{status}</p>
                <p className="mt-1 text-amber-900">{detail}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-8 rounded-xl bg-slate-950 p-6 text-white">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-sky-300" />
            <div>
              <h2 className="text-xl font-bold">Suggested bishopric request</h2>
              <p className="mt-3 max-w-4xl text-sm leading-relaxed text-slate-200">
                “May we run a 90-day voluntary pilot with no ward-directory import, no welfare
                records, no leader access to household information, and only fictional leadership
                reporting until a formal privacy and security review is complete?”
              </p>
              <div className="mt-5 flex flex-col gap-3 print:hidden sm:flex-row">
                <Button asChild variant="secondary">
                  <Link to="/pathways">Try the household pathways</Link>
                </Button>
                <Button asChild variant="outline" className="border-slate-600 bg-transparent text-white hover:bg-slate-800 hover:text-white">
                  <Link to="/local-resources">Build the local directory</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
    <Footer />
  </div>
);

export default WardPilot;
