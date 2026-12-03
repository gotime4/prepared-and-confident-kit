import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BarChart3, ClipboardList, Copy, ExternalLink, FileText, Plus, Users } from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { listSurveyCampaigns } from "@/utils/surveyApi";
import type { SurveyCampaign } from "@/types/surveys";

const SurveyCampaigns = () => {
  const [campaigns, setCampaigns] = useState<SurveyCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    listSurveyCampaigns()
      .then(data => setCampaigns(data.campaigns))
      .catch(err => setError(err instanceof Error ? err.message : "Campaigns could not be loaded."))
      .finally(() => setLoading(false));
  }, []);

  const copyLink = async (campaign: SurveyCampaign) => {
    await navigator.clipboard.writeText(`${window.location.origin}/s/${campaign.slug}`);
    toast.success("Public survey link copied");
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="bg-[#eef0f3] pb-24 pt-16 lg:pb-16">
        <section className="border-b border-stone-200 bg-white">
          <div className="page-wrap flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:py-6">
            <div><p className="eyebrow">Organization Tools</p><h1 className="mt-1 text-2xl font-extrabold tracking-[-0.04em] text-emerald-950 sm:text-3xl">Survey campaigns</h1><p className="mt-1 text-sm text-stone-500">Create a public response link, then understand what people said.</p></div>
            <Button asChild size="lg"><Link to="/surveys/new"><Plus className="mr-2 h-4 w-4" />New campaign</Link></Button>
          </div>
        </section>

        <div className="page-wrap py-6 sm:py-8">
          <section className="field-card grid gap-6 p-5 sm:p-6 lg:grid-cols-[1fr_auto] lg:items-center">
            <div><p className="eyebrow">No-login participation, private team access</p><h2 className="mt-2 max-w-3xl text-2xl font-extrabold text-emerald-950 sm:text-3xl">Anyone with the link can respond. Only authorized organization team members can see the answers.</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-stone-600">Source tags show whether responses came from an email, QR code, quorum announcement, or paper entry. RelianceHQ does not store respondent IP addresses or create hidden device fingerprints.</p></div>
            <div className="grid grid-cols-2 gap-3 lg:w-72"><MiniStat icon={ClipboardList} value={campaigns.length} label="Campaigns" /><MiniStat icon={Users} value={campaigns.reduce((sum, item) => sum + (item.responseCount || 0), 0)} label="Responses" /></div>
          </section>

          {loading && <div className="mt-6 field-card p-10 text-center text-sm text-stone-500">Loading campaigns…</div>}
          {error && <div role="alert" className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-900">{error}</div>}

          {!loading && !error && campaigns.length === 0 && (
            <section className="field-card mt-6 px-6 py-14 text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-50 text-amber-700"><BarChart3 className="h-6 w-6" /></span><h2 className="mt-5 text-2xl font-extrabold text-emerald-950">Start with one decision.</h2><p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-stone-600">Describe what the ward, quorum, organization, or bishopric needs to learn. The builder will turn it into a short survey you can edit.</p><Button asChild className="mt-6"><Link to="/surveys/new">Create the first campaign</Link></Button></section>
          )}

          <section className="mt-6 grid gap-4 xl:grid-cols-2">
            {campaigns.map(campaign => (
              <article key={campaign.id} className="field-card overflow-hidden">
                <div className="p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-4"><StatusBadge status={campaign.status} /><span className="text-xs text-stone-500">Updated {new Date(campaign.updatedAt).toLocaleDateString()}</span></div>
                  <h2 className="mt-4 text-xl font-extrabold text-emerald-950">{campaign.title}</h2>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-stone-600">{campaign.description || "No campaign description yet."}</p>
                  <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-stone-50 p-3 text-center"><CampaignMetric value={campaign.responseCount || 0} label="responses" /><CampaignMetric value={campaign.questions.length} label="questions" /><CampaignMetric value={campaign.audience || "Open"} label="audience" compact /></div>
                </div>
                <div className="grid grid-cols-2 gap-2 border-t border-stone-200 bg-stone-50 p-3 sm:grid-cols-4">
                  <Button asChild variant="outline" size="sm"><Link to={`/surveys/${campaign.id}/edit`}><FileText className="mr-1.5 h-3.5 w-3.5" />Edit</Link></Button>
                  <Button asChild variant="outline" size="sm"><Link to={`/surveys/${campaign.id}/results`}><BarChart3 className="mr-1.5 h-3.5 w-3.5" />Results</Link></Button>
                  <Button variant="outline" size="sm" onClick={() => copyLink(campaign)} disabled={campaign.status === "draft"}><Copy className="mr-1.5 h-3.5 w-3.5" />Copy link</Button>
                  <Button asChild variant="outline" size="sm"><Link to={`/surveys/${campaign.id}/print`}><ExternalLink className="mr-1.5 h-3.5 w-3.5" />Print</Link></Button>
                </div>
              </article>
            ))}
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

const MiniStat = ({ icon: Icon, value, label }: { icon: typeof Users; value: number; label: string }) => <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 text-left"><Icon className="h-4 w-4 text-amber-700" /><p className="mt-3 text-2xl font-extrabold text-emerald-950">{value}</p><p className="text-xs text-stone-500">{label}</p></div>;
const CampaignMetric = ({ value, label, compact = false }: { value: string | number; label: string; compact?: boolean }) => <div className="min-w-0"><p className={`${compact ? "truncate text-sm" : "text-lg"} font-extrabold text-emerald-950`}>{value}</p><p className="text-[0.65rem] uppercase tracking-wide text-stone-500">{label}</p></div>;
const StatusBadge = ({ status }: { status: SurveyCampaign["status"] }) => <span className={`rounded-full px-3 py-1 text-[0.65rem] font-extrabold uppercase tracking-wider ${status === "active" ? "bg-sky-100 text-sky-800" : status === "closed" ? "bg-stone-200 text-stone-700" : "bg-amber-100 text-amber-800"}`}>{status}</span>;

export default SurveyCampaigns;
