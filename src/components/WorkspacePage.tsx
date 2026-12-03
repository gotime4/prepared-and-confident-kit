import { type ReactNode } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
export default function WorkspacePage({ title, description, children, eyebrow = "My household", actions }: { title: string; description?: string; children: ReactNode; eyebrow?: string; actions?: ReactNode }) {
  return <div className="min-h-screen"><Navbar /><main id="main-content" className="pb-24 pt-20"><div className="page-wrap py-7 sm:py-10"><header className="mb-7 flex flex-wrap items-start justify-between gap-4"><div className="max-w-2xl"><p className="eyebrow">{eyebrow}</p><h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{title}</h1>{description && <p className="mt-3 leading-7 text-stone-600">{description}</p>}</div>{actions}</header>{children}</div></main><Footer /></div>;
}
