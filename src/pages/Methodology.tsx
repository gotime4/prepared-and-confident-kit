import { ExternalLink, Scale, ShieldCheck, SlidersHorizontal } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const sources = [
  {
    organization: "FEMA",
    title: "Emergency Supply Kit Checklist",
    url: "https://www.fema.gov/sites/default/files/documents/fema_hm-emergency-supply-kit-checklist_english.pdf",
    use: "Three-day kit categories, water baseline, communication, sanitation, and household documents.",
  },
  {
    organization: "CDC",
    title: "Create and Store an Emergency Water Supply",
    url: "https://www.cdc.gov/water-emergency/about/how-to-create-and-store-an-emergency-water-supply.html",
    use: "Water quantity, storage, container, replacement, and disinfection guidance.",
  },
  {
    organization: "CDC",
    title: "Build an Emergency Kit for People with Disabilities",
    url: "https://www.cdc.gov/disability-emergency-preparedness/people-with-disabilities/build-a-kit.html",
    use: "Medication reserves, medical-device needs, and accessible planning.",
  },
  {
    organization: "The Church of Jesus Christ of Latter-day Saints",
    title: "Longer-Term Food Supply",
    url: "https://www.churchofjesuschrist.org/topics/food-storage/longer-term-food-supply?lang=eng",
    use: "Broad durable-staple categories and long-term storage framing.",
  },
  {
    organization: "Utah State University Extension",
    title: "Storing White Rice",
    url: "https://extension.usu.edu/preserve-the-harvest/research/storing-white-rice",
    use: "Food quality, packaging, and storage-life context.",
  },
];

const Methodology = () => (
  <div className="min-h-screen bg-slate-50">
    <Navbar />
    <main className="container mx-auto px-4 pb-20 pt-28 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-sky-700">
          Transparent by design
        </p>
        <h1 className="mt-2 text-3xl font-bold text-slate-950 sm:text-4xl">
          How recommendations and readiness scores work
        </h1>
        <p className="mt-4 max-w-3xl text-lg text-slate-600">
          RelianceHQ turns public preparedness guidance into adjustable household planning
          targets. It does not predict survival, replace professional advice, or certify that a
          household is safe.
        </p>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <Card><CardHeader><SlidersHorizontal className="h-6 w-6 text-sky-700" /><CardTitle className="text-lg">Household inputs</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">People, infants, pets, vehicles, and chosen time horizons determine which items appear and how quantities scale.</CardContent></Card>
          <Card><CardHeader><Scale className="h-6 w-6 text-sky-700" /><CardTitle className="text-lg">Normalized scoring</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Each item becomes a 0–100% completion ratio before weighting. Pounds, cans, gallons, and equipment are never added as if they were the same unit.</CardContent></Card>
          <Card><CardHeader><ShieldCheck className="h-6 w-6 text-sky-700" /><CardTitle className="text-lg">Safety priority</CardTitle></CardHeader><CardContent className="text-sm text-slate-600">Water, ready-to-eat food, medication, first aid, and household-specific life-safety needs rank above lower-impact convenience items.</CardContent></Card>
        </div>

        <section className="mt-10 rounded-xl border bg-white p-6">
          <h2 className="text-xl font-bold text-slate-950">The formulas</h2>
          <div className="mt-5 space-y-5 text-sm text-slate-700">
            <div><h3 className="font-semibold text-slate-950">Emergency water</h3><p className="mt-1">People × selected days × 1 gallon, plus the household’s entered daily pet amount, then the optional extra-reserve percentage. The result rounds up.</p></div>
            <div><h3 className="font-semibold text-slate-950">Emergency kit</h3><p className="mt-1">Each item has a household, person, infant, pet, or vehicle basis. Items with a zero applicable count are hidden. Custom items are never overwritten.</p></div>
            <div><h3 className="font-semibold text-slate-950">Food</h3><p className="mt-1">Durable staples scale from an annual per-person framework to the selected number of months. Rotating pantry foods scale to the selected number of weeks. Custom foods use the household’s real weekly consumption.</p></div>
            <div><h3 className="font-semibold text-slate-950">Readiness</h3><p className="mt-1">Supply readiness is the criticality-weighted average of item completion ratios. The dashboard score is 85% supplies and 15% completion of the family emergency plan. A critical-gap alert remains visible regardless of the combined score.</p></div>
            <div><h3 className="font-semibold text-slate-950">Buy-next priorities (not AI)</h3><p className="mt-1">Importance × shortage fraction, plus 2 for matching household needs, 1 for matching disruptions, and 0.25 for regularly used food. Matching uses item names and categories, so review the reasons. Legacy supplies without an importance value use category/name defaults. Your entered package prices and sizes determine whole-package suggestions within the available planning budget. Unknown costs are excluded, not treated as free. These are planning suggestions, not a guarantee of safety or a live-price shopping service.</p></div>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-bold text-slate-950">Primary guidance sources</h2>
          <p className="mt-2 text-sm text-slate-600">Last methodology review: July 2026. Source agencies can revise guidance; follow current local instructions during an emergency.</p>
          <div className="mt-5 space-y-3">
            {sources.map(source => (
              <a key={source.url} href={source.url} target="_blank" rel="noreferrer" className="block rounded-xl border bg-white p-5 transition hover:border-sky-300 hover:shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div><p className="text-xs font-semibold uppercase tracking-wide text-sky-700">{source.organization}</p><h3 className="mt-1 font-semibold text-slate-950">{source.title}</h3><p className="mt-2 text-sm text-slate-600">{source.use}</p></div>
                  <ExternalLink className="h-4 w-4 shrink-0 text-slate-500" />
                </div>
              </a>
            ))}
          </div>
        </section>

        <div className="mt-10 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
          RelianceHQ is independent and is not an official application of or endorsed by The
          Church of Jesus Christ of Latter-day Saints, FEMA, CDC, or Utah State University.
          Source links identify guidance used; they do not imply sponsorship.
        </div>
      </div>
    </main>
    <Footer />
  </div>
);

export default Methodology;
