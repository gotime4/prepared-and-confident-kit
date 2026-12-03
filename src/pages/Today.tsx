import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import WorkspacePage from "@/components/WorkspacePage";
import { useSupply } from "@/contexts/SupplyContext";
import { useAuth } from "@/contexts/AuthContext";
import { useWorkspace } from "@/contexts/WorkspaceContext";
import { Button } from "@/components/ui/button";
export default function Today() {
  const {user}=useAuth();const {preparednessData,foodItems,kitItems,toggleMaintenanceTask}=useSupply();
  const workspace=useWorkspace();
  const all=[...foodItems,...kitItems]; const goals=preparednessData.selfRelianceGoals.filter(g=>!g.completed);
  const tasks=preparednessData.maintenanceTasks.filter(t=>!t.completed).sort((a,b)=>a.dueDate.localeCompare(b.dueDate));
  const useSoon=all.filter(item=>item.currentAmount>0 && preparednessData.inventoryMetadata[item.id]?.expirationDate && new Date(`${preparednessData.inventoryMetadata[item.id].expirationDate}T23:59:59`).getTime()<Date.now()+90*86400000);
  const actions = [
    !preparednessData.readinessProfile.onboardingComplete ? {title:"Make a small start",body:"A few simple questions. You can skip anything you’re unsure of.",to:"/guided",label:"Set up step by step"} : {title:"Keep your plan useful",body:"Check your contacts, meeting places and household needs.",to:"/family-emergency-plan",label:"Review my plan"},
    useSoon.length ? {title:`${useSoon.length} supplies to review`,body:"Check dated items before the next shopping trip. Use and replace what’s appropriate.",to:"/inventory?view=use-soon",label:"Review supplies"} : {title:all.length?"Make the next shop count":"What’s already on your shelf?",body:all.length?"See a short list of gaps, with reasons and budget estimates.":"Start with a few familiar items—not a giant checklist.",to:all.length?"/shopping":"/inventory",label:all.length?"See buy-next list":"Add my supplies"},
    goals.length ? {title:goals[0].title,body:goals[0].nextAction,to:"/pathways",label:"Continue my goal"} : {title:"Build one useful habit",body:"Choose a practical program and take one small step this week.",to:"/pathways",label:"Choose a goal"},
  ];
  return <WorkspacePage title={user?`Welcome back, ${user.name.split(" ")[0]}.`:"A little more prepared."} description="Just your household. Three useful next steps, then get on with your day." actions={<Button variant="outline" asChild><Link to="/guided">Guide me</Link></Button>}>
    {!user && <p className="mb-6 rounded-xl border bg-white p-4 text-sm">You’re using this device privately. <Link className="font-semibold underline" to="/login">Sign in with Google</Link> to save across devices.</p>}
    {user && !workspace.loading && !workspace.onboardingComplete && <p className="mb-6 rounded-xl border bg-white p-4 text-sm">Start with your household here. Supporting an organization too? <Link className="font-semibold underline" to="/workspaces">Choose your workspace preferences</Link>.</p>}
    <div className="grid gap-5 xl:grid-cols-3">{actions.map((action,i)=><article className="field-card flex flex-col p-6 sm:p-7" key={action.title}><span className="mb-6 text-sm font-bold text-primary">0{i+1}</span><h2 className="text-2xl font-bold">{action.title}</h2><p className="mb-7 mt-3 flex-1 leading-7 text-stone-600">{action.body}</p><Button asChild variant={i===0?"default":"outline"}><Link to={action.to}>{action.label}<ArrowRight className="ml-2 h-4 w-4" /></Link></Button></article>)}</div>
    <section className="field-card mt-7 p-6"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-bold">Small maintenance, lasting readiness</h2><Link to="/dashboard" className="text-sm font-semibold underline">All tasks & household details</Link></div>{tasks.length?tasks.slice(0,3).map(task=><label className="mt-4 flex min-h-14 items-center gap-4 rounded-xl border p-4" key={task.id}><input type="checkbox" className="h-6 w-6 shrink-0" checked={task.completed} onChange={()=>toggleMaintenanceTask(task.id)} /><span>{task.title}<span className="block text-sm text-stone-500">Review by {task.dueDate}</span></span></label>):<p className="mt-4 flex items-center gap-2 text-stone-600"><CheckCircle2 className="h-5 w-5" />No open maintenance tasks. Keep practicing and reviewing your plan.</p>}</section>
    <p className="mt-6 text-sm text-stone-600">Your goals, supplies, budgets and plan are not visible to organization leaders. You choose what to share.</p>
  </WorkspacePage>;
}
