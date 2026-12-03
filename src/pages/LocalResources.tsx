import { useMemo, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Phone,
  Plus,
  Printer,
  Search,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  useSupply,
  type LocalResourceCategory,
} from "@/contexts/SupplyContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const categories: LocalResourceCategory[] = [
  "Employment",
  "Education",
  "Food",
  "Housing",
  "Childcare",
  "Transportation",
  "Health",
  "Emergency",
  "Other",
];

const LocalResources = () => {
  const {
    preparednessData,
    addLocalResource,
    deleteLocalResource,
    markLocalResourceVerified,
  } = useSupply();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [name, setName] = useState("");
  const [category, setCategory] = useState<LocalResourceCategory>("Employment");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [url, setUrl] = useState("");
  const [eligibility, setEligibility] = useState("");
  const resources = preparednessData.localResources;

  const visibleResources = useMemo(
    () =>
      resources
        .filter(resource => categoryFilter === "All" || resource.category === categoryFilter)
        .filter(resource =>
          `${resource.name} ${resource.description} ${resource.category}`
            .toLowerCase()
            .includes(query.toLowerCase()),
        )
        .sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name)),
    [categoryFilter, query, resources],
  );

  const saveResource = () => {
    if (!name.trim() || !description.trim()) return;
    addLocalResource({
      name,
      category,
      description,
      phone: phone || undefined,
      url: url || undefined,
      eligibilityNotes: eligibility || undefined,
    });
    setName("");
    setDescription("");
    setPhone("");
    setUrl("");
    setEligibility("");
    setDialogOpen(false);
  };

  const verificationState = (value?: string) => {
    if (!value) return { label: "Not verified", stale: true };
    const age = Date.now() - new Date(value).getTime();
    const stale = age > 90 * 24 * 60 * 60 * 1000;
    return {
      label: stale
        ? `Last checked ${new Date(value).toLocaleDateString()}`
        : `Verified ${new Date(value).toLocaleDateString()}`,
      stale,
    };
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="container mx-auto px-4 pb-24 pt-28 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-sky-700">Specialist resource workspace</p>
              <h1 className="mt-2 text-3xl font-bold text-slate-950 sm:text-4xl">Local resource directory</h1>
              <p className="mt-3 max-w-3xl text-slate-600">Maintain current public resources for employment, education, food, housing, childcare, transport, health, and emergencies. Do not record who uses a resource or private case details.</p>
            </div>
            <div className="flex gap-2 print:hidden">
              <Button variant="outline" onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" />Print</Button>
              <Button onClick={() => setDialogOpen(true)}><Plus className="mr-2 h-4 w-4" />Add resource</Button>
            </div>
          </div>

          <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
            <strong>Directory rule:</strong> verify eligibility, contact details, service area, and availability directly with the provider. A listing is informational and does not promise assistance or endorsement.
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_220px] print:hidden">
            <div className="relative"><Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" /><Input aria-label="Search local resources" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search resources" className="pl-9" /></div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}><SelectTrigger aria-label="Filter resource category"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="All">All categories</SelectItem>{categories.map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select>
          </div>

          {resources.length === 0 ? (
            <div className="mt-8 rounded-xl border border-dashed bg-white p-10 text-center">
              <Search className="mx-auto h-9 w-9 text-slate-400" />
              <h2 className="mt-3 font-semibold">Build a verified local directory</h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">Begin with a small number of high-value public resources and verify every listing before sharing it.</p>
              <Button className="mt-5" onClick={() => setDialogOpen(true)}>Add first resource</Button>
            </div>
          ) : (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {visibleResources.map(resource => {
                const verification = verificationState(resource.lastVerifiedAt);
                return (
                  <Card key={resource.id} className="min-w-0">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-sky-700">{resource.category}</p>
                          <h2 className="mt-1 text-lg font-semibold text-slate-950">{resource.name}</h2>
                        </div>
                        <Button variant="ghost" size="icon" aria-label={`Delete ${resource.name}`} onClick={() => deleteLocalResource(resource.id)} className="print:hidden"><Trash2 className="h-4 w-4" /></Button>
                      </div>
                      <p className="mt-3 text-sm text-slate-600">{resource.description}</p>
                      {resource.eligibilityNotes && <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600"><strong>Eligibility or service area:</strong> {resource.eligibilityNotes}</p>}
                      <div className="mt-4 flex flex-wrap gap-2">
                        {resource.phone && <Button asChild variant="outline"><a href={`tel:${resource.phone}`}><Phone className="mr-2 h-4 w-4" />{resource.phone}</a></Button>}
                        {resource.url && <Button asChild variant="outline"><a href={resource.url} target="_blank" rel="noreferrer">Website<ExternalLink className="ml-2 h-4 w-4" /></a></Button>}
                      </div>
                      <div className={`mt-4 flex items-center justify-between gap-3 rounded-lg p-3 text-xs ${verification.stale ? "bg-amber-50 text-amber-900" : "bg-emerald-50 text-emerald-900"}`}>
                        <span className="flex items-center gap-2">{verification.stale ? <TriangleAlert className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}{verification.label}</span>
                        <button type="button" className="min-h-11 rounded-md px-3 font-semibold underline-offset-4 hover:underline print:hidden" onClick={() => markLocalResourceVerified(resource.id)}>Mark checked</button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Add a public resource</DialogTitle><DialogDescription>Record provider information—not a member’s situation, referral, or outcome.</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label htmlFor="resource-name">Organization or program</Label><Input id="resource-name" value={name} onChange={event => setName(event.target.value)} maxLength={160} /></div>
            <div className="space-y-2"><Label>Category</Label><Select value={category} onValueChange={value => setCategory(value as LocalResourceCategory)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{categories.map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-2"><Label htmlFor="resource-description">What it provides</Label><Textarea id="resource-description" value={description} onChange={event => setDescription(event.target.value)} maxLength={500} rows={3} /></div>
            <div className="grid gap-4 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="resource-phone">Public phone</Label><Input id="resource-phone" type="tel" value={phone} onChange={event => setPhone(event.target.value)} /></div><div className="space-y-2"><Label htmlFor="resource-url">Public website</Label><Input id="resource-url" type="url" value={url} onChange={event => setUrl(event.target.value)} placeholder="https://" /></div></div>
            <div className="space-y-2"><Label htmlFor="resource-eligibility">Eligibility or service area</Label><Textarea id="resource-eligibility" value={eligibility} onChange={event => setEligibility(event.target.value)} maxLength={500} rows={2} /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button onClick={saveResource} disabled={!name.trim() || !description.trim()}>Save resource</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <Footer />
    </div>
  );
};

export default LocalResources;
