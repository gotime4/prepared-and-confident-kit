import { Link } from "react-router-dom";
import { ArrowLeft, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return <main id="main-content" className="grid min-h-screen place-items-center bg-[#eef0f3] px-5 py-12">
    <div className="w-full max-w-lg rounded-3xl border border-stone-200 bg-white p-7 sm:p-10">
      <Link to="/" className="inline-flex min-h-11 items-center gap-2 font-bold"><Compass className="h-6 w-6 text-primary" />RelianceHQ</Link>
      <p className="mt-8 text-sm font-bold uppercase tracking-widest text-primary">404 · Page not found</p>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight">Let’s get you back on track.</h1>
      <p className="mt-4 leading-7 text-stone-600">This link may be outdated or incomplete. Your saved supplies and plans haven’t been changed.</p>
      <div className="mt-7 flex flex-wrap gap-3"><Button asChild><Link to="/"><ArrowLeft className="mr-2 h-4 w-4" />Go home</Link></Button><Button asChild variant="outline"><Link to="/inventory">My supplies</Link></Button></div>
      <p className="mt-6 text-sm text-stone-600">Looking for a survey? Ask the organizer for the complete survey link.</p>
    </div>
  </main>;
}
