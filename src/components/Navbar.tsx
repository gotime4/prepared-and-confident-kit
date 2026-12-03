import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { BookOpen, ClipboardList, CircleGauge, Compass, Ellipsis, Home, Menu, MessageSquare, PackageSearch, Settings, ShoppingCart, X, CalendarDays } from "lucide-react";
import { UserProfile } from "./UserProfile";
import AutosaveStatus from "./AutosaveStatus";
import { isOrganizationPath, useWorkspace } from "@/contexts/WorkspaceContext";

const household = [
  { to: "/today", label: "Today", icon: Home },
  { to: "/readiness", label: "My plan", icon: CircleGauge },
  { to: "/inventory", label: "Supplies", icon: PackageSearch },
  { to: "/shopping", label: "Buy next", icon: ShoppingCart },
  { to: "/pathways", label: "Goals & support", icon: Compass },
  { to: "/learn", label: "Learn", icon: BookOpen },
];
const organization = [
  { to: "/organization", label: "Overview", icon: Home },
  { to: "/surveys", label: "Surveys & follow-up", icon: ClipboardList },
  { to: "/organization/activities", label: "Activities", icon: CalendarDays },
  { to: "/organization/communications", label: "Communications", icon: MessageSquare },
  { to: "/organization/resources", label: "Resource library", icon: BookOpen },
  { to: "/organization/reports", label: "Council reports", icon: CircleGauge },
  { to: "/organization/settings", label: "People & settings", icon: Settings },
];
const householdMore = [
  { to: "/family-emergency-plan", label: "Emergency contacts & plan" }, { to: "/food", label: "Food calculator" },
  { to: "/water", label: "Water calculator" }, { to: "/kit", label: "Kit planner" },
  { to: "/report", label: "Print household plan" }, { to: "/guided", label: "Step-by-step setup" },
];
export default function Navbar() {
  const { pathname } = useLocation(); const navigate = useNavigate();
  const { organizations, organization: active, selectOrganization } = useWorkspace();
  const orgMode = isOrganizationPath(pathname);
  const links = orgMode ? organization : household;
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const switcher = <label className="block"><span className="mb-1 block px-1 text-xs font-semibold text-stone-600">Workspace</span><select aria-label="Workspace" className="min-h-12 w-full min-w-0 rounded-xl border bg-white px-3 text-sm font-semibold" value={orgMode ? active?.id || "" : "household"} onChange={event => {
    if (event.target.value === "manage") navigate("/workspaces");
    else if (event.target.value === "household") navigate("/today");
    else { selectOrganization(event.target.value); navigate("/organization"); }
  }}><option value="household">My household</option>{organizations.map(org => <option key={org.id} value={org.id}>{org.name}</option>)}<option value="manage">Manage workspaces…</option></select></label>;
  const navigation = <><p className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-stone-500">{orgMode ? "Organization Tools" : "My household"}</p>{links.map(item => <NavLink end={item.to === "/organization"} key={item.to} to={item.to} className={({ isActive }) => `mb-1 flex min-h-12 items-center gap-3 rounded-xl px-3 font-semibold ${isActive ? "bg-white text-primary shadow-sm" : "text-stone-600 hover:bg-white/60"}`}><item.icon className="h-5 w-5 shrink-0" />{item.label}</NavLink>)}{!orgMode && <details className="mt-4 px-3"><summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">More household tools</summary>{householdMore.map(item => <Link className="block py-3 text-sm text-stone-600" key={item.to} to={item.to}>{item.label}</Link>)}</details>}</>;
  return <>
    <a className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-white focus:p-4" href="#main-content">Skip to content</a>
    <aside className="app-sidebar fixed inset-y-0 left-0 z-50 hidden w-[17rem] flex-col border-r border-stone-300 bg-[#e8e9eb] p-4 lg:flex print:hidden">
      <Link to="/today" className="mb-5 flex min-h-12 items-center gap-3 text-xl font-extrabold"><Compass className="h-10 w-10 rounded-xl bg-stone-900 p-2 text-white" />RelianceHQ</Link>
      {organizations.length > 0 && switcher}<nav aria-label="Primary" className="mt-6 min-h-0 flex-1 overflow-y-auto">{navigation}</nav>
      <div className="mt-4 border-t border-stone-300 pt-4"><UserProfile variant="sidebar" /></div>
    </aside>
    <header className="fixed inset-x-0 top-0 z-50 border-b bg-white/95 px-4 backdrop-blur lg:hidden print:hidden"><div className="flex h-16 items-center justify-between gap-2"><Link to="/today" className="flex items-center gap-2 font-extrabold"><Compass className="h-6 w-6" />RelianceHQ</Link><div className="flex items-center gap-2"><UserProfile /><button aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen(!open)} className="grid h-12 w-12 place-items-center rounded-xl border">{open ? <X /> : <Menu />}</button></div></div></header>
    {open && <div className="fixed inset-x-0 bottom-16 top-16 z-40 overflow-y-auto bg-[#eef0f3] p-5 lg:hidden print:hidden">{organizations.length > 0 && switcher}<nav className="mt-6" aria-label="Expanded mobile navigation">{navigation}</nav><Link to="/workspaces" className="mt-4 block p-3 font-semibold">Workspaces & accessibility</Link></div>}
    <nav aria-label="Primary mobile navigation" className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t bg-white px-1 pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden">{links.slice(0, 4).map(item => <Link key={item.to} to={item.to} aria-current={pathname === item.to ? "page" : undefined} className={`flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-center text-[0.63rem] font-bold ${pathname === item.to ? "text-primary" : "text-stone-600"}`}><item.icon className="h-5 w-5" />{item.label === "Surveys & follow-up" ? "Surveys" : item.label}</Link>)}<button aria-expanded={open} onClick={() => setOpen(!open)} className="flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-bold"><Ellipsis className="h-5 w-5" />More</button></nav>
    {!orgMode && <AutosaveStatus />}
  </>;
}
