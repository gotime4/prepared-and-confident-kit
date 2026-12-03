import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Compass, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSurveyCampaign } from "@/utils/surveyApi";
import type { SurveyCampaign, SurveyQuestion } from "@/types/surveys";

const SurveyPrintForm = () => {
  const { id = "" } = useParams();
  const [campaign, setCampaign] = useState<SurveyCampaign | null>(null);
  const [error, setError] = useState("");

  useEffect(() => { getSurveyCampaign(id).then(data => setCampaign(data.campaign)).catch(err => setError(err instanceof Error ? err.message : "Form could not be loaded.")); }, [id]);

  if (error) return <div className="p-10 text-center text-rose-800">{error}</div>;
  if (!campaign) return <div className="p-10 text-center text-stone-500">Loading printable form…</div>;

  return (
    <div className="min-h-screen bg-[#eef0f3] px-4 py-6 print:bg-white print:p-0 sm:px-6">
      <div className="mx-auto mb-5 flex max-w-[8.5in] items-center justify-between gap-4 print:hidden"><Button asChild variant="outline"><Link to={`/surveys/${campaign.id}/edit`}><ArrowLeft className="mr-2 h-4 w-4" />Back to builder</Link></Button><Button onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" />Print or save PDF</Button></div>
      <main className="survey-print mx-auto min-h-[11in] max-w-[8.5in] bg-white p-8 shadow-xl print:min-h-0 print:max-w-none print:p-0 print:shadow-none sm:p-12">
        <header className="border-b-2 border-stone-900 pb-6"><div className="flex items-center gap-2 text-sm font-extrabold text-stone-900"><Compass className="h-4 w-4" />RelianceHQ</div><p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-stone-500">{campaign.audience || "Community survey"}</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-stone-950">{campaign.title}</h1>{campaign.description && <p className="mt-3 text-sm leading-6 text-stone-700">{campaign.description}</p>}<div className="mt-5 text-xs"><p>Date: <span className="inline-block w-28 border-b border-stone-500" /></p></div></header>
        <div className="mt-7 space-y-7">{campaign.questions.map((question, index) => <PrintableQuestion key={question.id} question={question} index={index} />)}</div>
        <footer className="mt-9 border-t border-stone-300 pt-4 text-[0.65rem] leading-4 text-stone-500"><p>{campaign.settings.privacyNote}</p><p className="mt-2">Paper responses should be returned only to the campaign organizer. Organizers can enter them through the campaign results workspace using the “Enter paper response” action.</p></footer>
      </main>
    </div>
  );
};

const PrintableQuestion = ({ question, index }: { question: SurveyQuestion; index: number }) => (
  <section className="break-inside-avoid"><h2 className="text-sm font-extrabold leading-5 text-stone-950">{index + 1}. {question.prompt}{question.required && " *"}</h2>{question.description && <p className="mt-1 text-xs leading-5 text-stone-600">{question.description}</p>}
    {(question.type === "single_choice" || question.type === "multiple_choice" || question.type === "yes_no") && <div className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">{(question.type === "yes_no" ? ["Yes", "No"] : question.options || []).map(option => <div key={option} className="flex items-start gap-2 text-sm text-stone-800"><span className={`mt-0.5 h-4 w-4 shrink-0 border border-stone-700 ${question.type === "single_choice" || question.type === "yes_no" ? "rounded-full" : "rounded-sm"}`} />{option}</div>)}{question.allowOther && question.type !== "yes_no" && <div className="col-span-full flex items-end gap-2 text-sm text-stone-800"><span className={`mb-0.5 h-4 w-4 shrink-0 border border-stone-700 ${question.type === "single_choice" ? "rounded-full" : "rounded-sm"}`} />Other: <span className="mb-0.5 inline-block min-w-52 flex-1 border-b border-stone-500" /></div>}</div>}
    {question.type === "rating" && <div className="mt-3 flex items-center gap-4">{[1, 2, 3, 4, 5].map(value => <div key={value} className="flex items-center gap-1.5 text-sm"><span className="h-4 w-4 rounded-full border border-stone-700" />{value}</div>)}</div>}
    {question.type === "short_text" && <div className="mt-5 border-b border-stone-600" />}
    {question.type === "long_text" && <div className="mt-3 space-y-5">{[1, 2, 3, 4].map(line => <div key={line} className="border-b border-stone-400" />)}</div>}
    {question.type === "contact_info" && <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-5 text-xs text-stone-800"><p className="col-span-2">Name *: <span className="inline-block w-3/4 border-b border-stone-500" /></p><p>Email: <span className="inline-block w-2/3 border-b border-stone-500" /></p><p>Phone number: <span className="inline-block w-1/2 border-b border-stone-500" /></p></div>}
  </section>
);

export default SurveyPrintForm;
