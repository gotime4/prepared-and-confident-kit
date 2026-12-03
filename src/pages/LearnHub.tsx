import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, ExternalLink, Search, ShieldCheck, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CURATED_RESOURCES, LEARNING_GUIDES, type ResourceCategory } from "@/data/resourceLibrary";

const categories: Array<"All" | ResourceCategory> = ["All", "Preparedness", "Finances", "Employment", "Education", "Well-being", "Community"];

const LearnHub = () => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const resources = useMemo(() => CURATED_RESOURCES.filter(resource => {
    const matchesCategory = category === "All" || resource.category === category;
    const haystack = `${resource.title} ${resource.organization} ${resource.summary} ${resource.tags.join(" ")}`.toLowerCase();
    return matchesCategory && haystack.includes(query.toLowerCase());
  }), [category, query]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="bg-[#eef0f3] pb-24 pt-16 lg:pb-16">
        <section className="border-b border-stone-200 bg-white">
          <div className="page-wrap grid gap-5 py-5 sm:grid-cols-[1fr_20rem] sm:items-center sm:py-6">
            <div><p className="eyebrow">Learn & prepare</p><h1 className="mt-1 text-2xl font-extrabold tracking-[-0.04em] text-emerald-950 sm:text-3xl">Learning library</h1><p className="mt-1 max-w-2xl text-sm text-stone-500">Trusted guidance that ends with one clear action.</p></div>
            <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4"><div className="flex items-center gap-3"><ShieldCheck className="h-5 w-5 text-amber-700" /><p className="text-sm font-bold text-emerald-950">Source transparent</p></div><Button asChild variant="link" className="mt-2 h-auto p-0 text-xs text-amber-700"><Link to="/methodology">Read the methodology <ArrowRight className="ml-2 h-3.5 w-3.5" /></Link></Button></div>
          </div>
        </section>

        <section className="page-wrap py-8">
          <div className="field-card mb-7 p-5 sm:p-6"><p className="eyebrow">Practical, sourced, calm</p><h2 className="mt-2 max-w-3xl text-2xl font-extrabold leading-tight text-emerald-950 sm:text-3xl">Practical guidance without the panic.</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-stone-600">Start with a household question, use the original source, and leave with one useful action.</p></div>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow">Guided starting points</p><h2 className="mt-2 font-display text-4xl font-semibold text-emerald-950">Choose the question you have today.</h2></div></div>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {LEARNING_GUIDES.map((guide, index) => <Link key={guide.id} to={guide.route} className="field-card group flex min-h-64 flex-col p-6 transition hover:-translate-y-1"><div className="flex items-center justify-between"><span className="rounded-full bg-stone-100 px-3 py-1 text-[0.68rem] font-bold uppercase tracking-wider text-stone-600">{guide.eyebrow}</span><span className="text-xs text-stone-500">{guide.time}</span></div><h3 className="mt-8 font-display text-2xl font-semibold leading-tight text-emerald-950">{guide.title}</h3><p className="mt-3 text-sm leading-6 text-emerald-950/58">{guide.summary}</p><div className="mt-auto flex items-center gap-2 pt-6 text-sm font-bold text-emerald-800">Open guide <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></div></Link>)}
          </div>
        </section>

        <section className="border-y border-stone-200 bg-[#f3eee4] py-14 sm:py-20">
          <div className="page-wrap">
            <div className="max-w-3xl"><p className="eyebrow">Trusted resource library</p><h2 className="mt-2 font-display text-4xl font-semibold text-emerald-950">Find the original source.</h2><p className="mt-3 text-emerald-950/60">Search carefully selected official, university, Church, and community resources across the full self-reliance calling.</p></div>
            <div className="mt-8 grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
              <div className="relative"><Search className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-stone-400" /><Input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search water, jobs, English, budgeting…" aria-label="Search trusted resources" className="bg-white pl-12" /></div>
              <div className="flex gap-2 overflow-x-auto pb-1">{categories.map(item => <button key={item} type="button" onClick={() => setCategory(item)} className={`min-h-11 whitespace-nowrap rounded-full border px-4 text-sm font-semibold ${category === item ? "border-emerald-950 bg-emerald-950 text-white" : "border-stone-300 bg-white text-emerald-950"}`}>{item}</button>)}</div>
            </div>
            <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {resources.map(resource => { const Icon = resource.icon; return <article key={resource.id} className="rounded-2xl border border-stone-200 bg-[#fffdf8] p-5"><div className="flex items-start justify-between gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-100 text-emerald-900"><Icon className="h-5 w-5" /></span>{resource.official && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-emerald-800">Official source</span>}</div><p className="mt-5 text-xs font-bold uppercase tracking-wider text-stone-500">{resource.organization}</p><h3 className="mt-1 text-lg font-bold text-emerald-950">{resource.title}</h3><p className="mt-3 text-sm leading-6 text-emerald-950/58">{resource.summary}</p><details className="mt-4 rounded-xl bg-stone-100/70 p-3 text-xs leading-5 text-stone-600"><summary className="cursor-pointer font-bold text-emerald-900">Why this is useful</summary><p className="mt-2">{resource.whyItMatters}</p></details><Button asChild variant="outline" className="mt-4 w-full"><a href={resource.url} target="_blank" rel="noreferrer">Open original resource <ExternalLink className="ml-2 h-4 w-4" /></a></Button></article>; })}
            </div>
            {resources.length === 0 && <div className="mt-8 rounded-2xl border border-dashed border-stone-300 bg-white/60 p-10 text-center"><BookOpen className="mx-auto h-7 w-7 text-stone-400" /><p className="mt-3 font-bold text-emerald-950">No resources match that search.</p><button onClick={() => { setQuery(""); setCategory("All"); }} className="mt-2 text-sm font-bold text-emerald-800 underline">Clear filters</button></div>}
          </div>
        </section>

        <section className="page-wrap py-14 sm:py-20"><div className="rounded-[2rem] bg-emerald-950 p-7 text-[#f8f1e3] sm:p-10"><div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center"><div><Sparkles className="h-6 w-6 text-amber-300" /><h2 className="mt-4 font-display text-4xl font-semibold">Put one idea into practice at home.</h2><p className="mt-3 max-w-2xl text-emerald-100/65">Practice your communication plan, check your supplies, or choose one small skill to build together.</p></div><Button asChild variant="secondary" size="lg"><Link to="/family-emergency-plan">Practice my plan <ArrowRight className="ml-2 h-4 w-4" /></Link></Button></div></div></section>
      </main>
      <Footer />
    </div>
  );
};

export default LearnHub;
