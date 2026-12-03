import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ExternalLink, Filter, Newspaper, Search, ShieldCheck, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CURATED_RESOURCES, type ResourceCategory } from "@/data/resourceLibrary";
import { useSupply, type LocalResourceCategory } from "@/contexts/SupplyContext";
import { toast } from "sonner";

const filters: Array<"All" | ResourceCategory> = ["All", "Preparedness", "Finances", "Employment", "Education", "Well-being", "Community"];

const ResourceScout = () => {
  const { preparednessData, addLocalResource } = useSupply();
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [query, setQuery] = useState("");
  const resources = useMemo(() => CURATED_RESOURCES.filter(item => (filter === "All" || item.category === filter) && `${item.title} ${item.organization} ${item.summary} ${item.tags.join(" ")}`.toLowerCase().includes(query.toLowerCase())), [filter, query]);
  const saveResource = (resource: (typeof CURATED_RESOURCES)[number]) => {
    if (preparednessData.localResources.some(item => item.url === resource.url)) {
      toast.info("Already in your local directory");
      return;
    }
    const categoryMap: Record<ResourceCategory, LocalResourceCategory> = {
      Preparedness: "Emergency",
      Finances: "Other",
      Employment: "Employment",
      Education: "Education",
      "Well-being": "Health",
      Community: "Other",
    };
    addLocalResource({
      name: resource.title,
      category: categoryMap[resource.category],
      description: `${resource.organization}: ${resource.summary}`,
      url: resource.url,
      eligibilityNotes: "Verify current availability, service area, eligibility, and contact details before sharing.",
    });
    toast.success("Saved to the local directory");
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="pb-24 pt-[4.75rem] lg:pb-16">
        <section className="border-b border-stone-200"><div className="page-wrap py-12 sm:py-16"><Link to="/specialist" className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-emerald-800"><ArrowLeft className="h-4 w-4" />Community toolkit</Link><p className="eyebrow">Resource scout</p><h1 className="mt-3 max-w-4xl font-display text-5xl font-semibold text-emerald-950 sm:text-6xl">Find the useful things people miss.</h1><p className="mt-5 max-w-2xl text-lg leading-8 text-emerald-950/60">Start with original sources, understand why each one matters, then verify anything local before sharing it.</p></div></section>
        <div className="page-wrap py-10">
          <div className="grid gap-4 lg:grid-cols-[1fr_auto]"><div className="relative"><Search className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-stone-400" /><Input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search CERT, jobs, food preservation, English…" aria-label="Search resource scout" className="bg-white pl-12" /></div><div className="flex gap-2 overflow-x-auto pb-1"><Filter className="mt-3 h-4 w-4 shrink-0 text-stone-500" />{filters.map(item => <button key={item} onClick={() => setFilter(item)} className={`min-h-11 whitespace-nowrap rounded-full border px-4 text-sm font-semibold ${filter === item ? "border-emerald-950 bg-emerald-950 text-white" : "border-stone-300 bg-white text-emerald-950"}`}>{item}</button>)}</div></div>
          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">{resources.map(resource => { const Icon = resource.icon; const saved = preparednessData.localResources.some(item => item.url === resource.url); return <article key={resource.id} className="field-card flex min-h-[25rem] flex-col p-6"><div className="flex items-start justify-between gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-100 text-emerald-900"><Icon className="h-5 w-5" /></span><span className="rounded-full bg-stone-100 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-stone-600">{resource.category}</span></div><p className="mt-6 text-xs font-bold uppercase tracking-wider text-amber-800">{resource.organization}</p><h2 className="mt-2 font-display text-3xl font-semibold leading-tight text-emerald-950">{resource.title}</h2><p className="mt-3 text-sm leading-6 text-emerald-950/58">{resource.summary}</p><div className="mt-5 rounded-xl bg-[#f3eee4] p-4"><p className="text-xs font-bold uppercase tracking-wider text-stone-500">Why it may be overlooked</p><p className="mt-2 text-sm leading-6 text-stone-700">{resource.whyItMatters}</p></div><div className="mt-auto grid gap-2 pt-5 sm:grid-cols-2"><Button asChild variant="outline"><a href={resource.url} target="_blank" rel="noreferrer">Original <ExternalLink className="ml-2 h-4 w-4" /></a></Button><Button asChild><Link to={`/newsletter?resource=${resource.id}`}>Use in issue <Newspaper className="ml-2 h-4 w-4" /></Link></Button><Button variant="secondary" className="sm:col-span-2" onClick={() => saveResource(resource)}>{saved ? "Saved in local directory" : "Save to local directory"}</Button></div></article>; })}</div>
          <section className="mt-12 grid gap-5 lg:grid-cols-2"><div className="rounded-2xl bg-emerald-950 p-7 text-white"><ShieldCheck className="h-5 w-5 text-amber-300" /><h2 className="mt-4 font-display text-3xl font-semibold">Before you share a local resource</h2><ul className="mt-5 space-y-3 text-sm leading-6 text-emerald-100/70"><li>• Call or use the provider’s official site.</li><li>• Confirm service area, eligibility, cost, hours, and language access.</li><li>• Record the date you checked it.</li><li>• Never promise assistance or imply Church endorsement.</li></ul><Button asChild variant="secondary" className="mt-6"><Link to="/local-resources">Open local directory <ArrowRight className="ml-2 h-4 w-4" /></Link></Button></div><div className="rounded-2xl bg-[#e9d7b9] p-7"><Sparkles className="h-5 w-5 text-amber-900" /><h2 className="mt-4 font-display text-3xl font-semibold text-emerald-950">A future live scout</h2><p className="mt-4 text-sm leading-6 text-emerald-950/65">The next production phase can add scheduled discovery of local emergency classes, extension workshops, job fairs, English groups, and public programs. It should always show the original source, last-check date, and require human approval before newsletter use.</p></div></section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ResourceScout;
