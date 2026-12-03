import { ExternalLink, Info, Printer, ShieldCheck, Users } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useSupply, type CourseInterest } from "@/contexts/SupplyContext";
import { SELF_RELIANCE_COURSES } from "@/data/selfRelianceData";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const SelfRelianceGroups = () => {
  const {
    preparednessData,
    updateCourseInterest,
    updatePilotPreferences,
  } = useSupply();
  const interests = preparednessData.courseInterests;
  const preferences = preparednessData.pilotPreferences;
  const selectedCount = Object.values(interests).filter(
    interest => interest.status !== "not-selected",
  ).length;

  const statusFor = (id: string): CourseInterest =>
    interests[id] || {
      status: "not-selected",
      formatPreference: "no-preference",
    };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="container mx-auto px-4 pb-24 pt-28 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-sky-700">
                Official learning pathways
              </p>
              <h1 className="mt-2 text-3xl font-bold text-slate-950 sm:text-4xl">
                Self-reliance courses and groups
              </h1>
              <p className="mt-3 max-w-3xl text-slate-600">
                Explore official Church materials and privately record what may help. RelianceHQ
                links to the curriculum; it does not reproduce or replace it.
              </p>
            </div>
            <Button variant="outline" onClick={() => window.print()} className="print:hidden">
              <Printer className="mr-2 h-4 w-4" />
              Print my interests
            </Button>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <Card className="md:col-span-2">
              <CardContent className="flex items-start gap-3 p-5">
                <Users className="mt-0.5 h-5 w-5 shrink-0 text-sky-700" />
                <div>
                  <h2 className="font-semibold text-slate-950">What a group is like</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Groups are supportive, action-oriented councils. Participants learn together,
                    make commitments, report progress, and encourage one another. Facilitators
                    follow official materials rather than acting as therapists, financial
                    advisers, or lecturers.
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card className="border-emerald-200 bg-emerald-50">
              <CardContent className="p-5">
                <p className="text-sm text-emerald-900">Courses selected</p>
                <p className="mt-2 text-3xl font-bold text-emerald-950">{selectedCount}</p>
                <p className="mt-2 text-xs text-emerald-800">Selection is not enrollment.</p>
              </CardContent>
            </Card>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            {SELF_RELIANCE_COURSES.map(course => {
              const interest = statusFor(course.id);
              return (
                <Card key={course.id} className="min-w-0">
                  <CardHeader>
                    <CardTitle className="text-lg">{course.title}</CardTitle>
                    <p className="text-sm text-slate-600">{course.summary}</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      {course.duration}
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label>My status</Label>
                        <Select
                          value={interest.status}
                          onValueChange={value =>
                            updateCourseInterest(course.id, {
                              status: value as CourseInterest["status"],
                            })
                          }
                        >
                          <SelectTrigger aria-label={`${course.title} status`}><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="not-selected">Not selected</SelectItem>
                            <SelectItem value="interested">Interested</SelectItem>
                            <SelectItem value="enrolled">Currently participating</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Format preference</Label>
                        <Select
                          value={interest.formatPreference}
                          onValueChange={value =>
                            updateCourseInterest(course.id, {
                              formatPreference: value as CourseInterest["formatPreference"],
                            })
                          }
                        >
                          <SelectTrigger aria-label={`${course.title} format`}><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="no-preference">No preference</SelectItem>
                            <SelectItem value="in-person">In person</SelectItem>
                            <SelectItem value="online">Online</SelectItem>
                            <SelectItem value="hybrid">Hybrid</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <Button asChild variant="outline" className="w-full sm:w-auto">
                      <a href={course.officialUrl} target="_blank" rel="noreferrer">
                        Open official course
                        <ExternalLink className="ml-2 h-4 w-4" />
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <section className="mt-10 rounded-xl border bg-white p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              <div className="flex-1">
                <h2 className="font-semibold text-slate-950">Permission and privacy</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Course interest is part of your private account. It is not automatically sent
                  to a ward, stake, facilitator, or Church system. These preferences prepare for a
                  future authorized pilot and can be printed for you to share voluntarily.
                </p>
                <div className="mt-5 space-y-3">
                  <div className="space-y-2 rounded-lg bg-slate-50 p-3">
                    <Label htmlFor="preferred-group-language">Preferred group language</Label>
                    <Select
                      value={preferences.preferredLanguage}
                      onValueChange={preferredLanguage =>
                        updatePilotPreferences({ preferredLanguage })
                      }
                    >
                      <SelectTrigger id="preferred-group-language">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="English">English</SelectItem>
                        <SelectItem value="Spanish">Español</SelectItem>
                        <SelectItem value="French">Français</SelectItem>
                        <SelectItem value="Portuguese">Português</SelectItem>
                        <SelectItem value="Other">Another language</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-slate-500">
                      This records a group preference; it does not translate the app yet.
                    </p>
                  </div>
                  <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg bg-slate-50 p-3 text-sm">
                    <Checkbox
                      checked={preferences.allowGroupContact}
                      onCheckedChange={checked =>
                        updatePilotPreferences({ allowGroupContact: checked === true })
                      }
                    />
                    <span>
                      <strong className="block text-slate-950">Allow group contact if I join an authorized ward pilot</strong>
                      <span className="text-slate-600">This does not send anything today and can be withdrawn.</span>
                    </span>
                  </label>
                  <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg bg-slate-50 p-3 text-sm">
                    <Checkbox
                      checked={preferences.allowAnonymousAggregation}
                      onCheckedChange={checked =>
                        updatePilotPreferences({
                          allowAnonymousAggregation: checked === true,
                        })
                      }
                    />
                    <span>
                      <strong className="block text-slate-950">Allow anonymous course-demand counting in an authorized pilot</strong>
                      <span className="text-slate-600">No goals, confidence scores, inventories, finances, health details, or notes would be included.</span>
                    </span>
                  </label>
                  <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg bg-slate-50 p-3 text-sm">
                    <Checkbox
                      checked={preferences.allowSuccessStoryContact}
                      onCheckedChange={checked =>
                        updatePilotPreferences({
                          allowSuccessStoryContact: checked === true,
                        })
                      }
                    />
                    <span>
                      <strong className="block text-slate-950">Allow a request for optional pilot feedback</strong>
                      <span className="text-slate-600">Permission to ask is not permission to publish. Any quotation or story would require a separate review and approval.</span>
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </section>

          <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
            <Info className="mt-0.5 h-5 w-5 shrink-0" />
            <p>
              Recording interest here does not create a group. Contact local leaders or use the
              official course finder for current availability. Emotional-health courses support
              learning and resilience but do not replace licensed care or emergency services.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default SelfRelianceGroups;
