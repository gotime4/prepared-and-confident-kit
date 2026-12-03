import { useMemo, useState } from "react";
import { ArrowRight, MapPin, Minus, PackageSearch, Plus, Search } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import WorkspacePage from "@/components/WorkspacePage";
import InventoryDetails from "@/components/InventoryDetails";
import { useSupply } from "@/contexts/SupplyContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { isCounted, needsDateReview } from "@/utils/inventoryView";

export default function InventoryPage() {
  const { foodItems, kitItems, updateFoodItem, updateKitItem, preparednessData, addCustomSupplyItem } = useSupply();
  const [params] = useSearchParams();
  const [view, setView] = useState<"mine" | "suggested">("mine");
  const [filter, setFilter] = useState(params.get("view") === "use-soon" ? "dates" : "all");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [selected, setSelected] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState("");
  const [newItem, setNewItem] = useState({ name: "", type: "food", have: "1", target: "1", unit: "items", category: "My pantry" });
  const mobile = useIsMobile();
  const items = useMemo(() => [...foodItems, ...kitItems], [foodItems, kitItems]);
  const metadata = preparednessData.inventoryMetadata;
  const mine = items.filter(item => isCounted(item, metadata[item.id]));
  const suggested = items.filter(item => !isCounted(item, metadata[item.id]) && item.recommendedAmount > 0);
  const source = view === "mine" ? mine : suggested;
  const categories = [...new Set(source.map(item => item.category))].sort();
  const visible = source.filter(item => (category === "all" || item.category === category)
    && `${item.name} ${item.category} ${metadata[item.id]?.storageLocation || ""}`.toLowerCase().includes(query.trim().toLowerCase())
    && (filter === "all" || (filter === "low" ? item.currentAmount < item.recommendedAmount : needsDateReview(item, metadata[item.id]))));
  const groups = [...new Set(visible.map(item => item.category))].sort().map(title => ({ title, items: visible.filter(item => item.category === title).sort((a,b) => a.name.localeCompare(b.name)) }));
  const editing = items.find(item => item.id === selected);
  const reset = () => { setCategory("all"); setFilter("all"); setQuery(""); };
  const update = (item: typeof items[number], amount: number) => (item.type === "food" ? updateFoodItem : updateKitItem)(item.id, amount);

  return <WorkspacePage title="My supplies" description="See what’s on hand. Count one shelf at a time." actions={<Button onClick={() => setAdding(true)}><Plus className="mr-2 h-4 w-4" />Add item</Button>}>
    <div className="flex border-b border-stone-300" aria-label="Supply view">{([["mine", "What I have", mine.length], ["suggested", "Suggested supplies", suggested.length]] as const).map(([key,label,count]) => <button key={key} aria-pressed={view === key} className={`min-h-12 flex-1 border-b-2 px-2 pb-3 text-sm font-semibold sm:flex-none sm:px-5 ${view === key ? "border-primary text-primary" : "border-transparent text-stone-600"}`} onClick={() => {setView(key);reset();}}>{label}<span className="ml-2 text-xs font-normal">{count}</span></button>)}</div>
    <p className="mt-3 text-sm leading-6 text-stone-600">{view === "mine" ? "Your counted supplies, including anything that’s run out." : "Ideas from your plan. Count an item to move it into your supplies."}</p>
    {source.length > 0 && <div className="my-5 space-y-3 print:hidden">
      <div className="relative max-w-xl"><Search aria-hidden="true" className="absolute left-3 top-3.5 h-5 w-5 text-stone-400" /><Input aria-label="Search supplies" placeholder="Find an item, category, or location" value={query} onChange={e=>setQuery(e.target.value)} className="bg-white pl-10" /></div>
      {view === "mine" && <div className="flex flex-wrap gap-2" aria-label="Supply status">{[["all","All"],["low","Running low"],["dates","Use soon / review dates"]].map(([key,label])=><button key={key} aria-pressed={filter===key} onClick={()=>setFilter(key)} className={`min-h-11 rounded-full border px-4 text-sm ${filter===key?"border-stone-800 bg-stone-800 text-white":"border-stone-300 bg-white text-stone-600"}`}>{label}</button>)}</div>}
      {categories.length > 1 && <div className="flex max-w-full gap-2 overflow-x-auto pb-2" aria-label="Supply categories">{["all",...categories].map(value=><button key={value} aria-pressed={category===value} onClick={()=>setCategory(value)} className={`min-h-11 shrink-0 rounded-lg px-3 text-sm ${category===value?"bg-white font-bold text-stone-900 shadow-sm":"text-stone-600 hover:bg-white/60"}`}>{value === "all" ? "All categories" : value}</button>)}</div>}
      <p className="text-xs text-stone-500" role="status">{visible.length} {visible.length===1?"item":"items"}{filter === "dates" ? " with stock on hand and a date within 90 days or earlier. Check the date and condition; a date alone does not determine safety." : ""}</p>
    </div>}
    <p role="status" className="sr-only">{notice}</p>
    {groups.map(group => <section key={group.title} className="mt-6" aria-label={group.title}>
      <h2 className="mb-2 text-sm font-bold text-stone-600">{group.title} <span className="ml-1 font-normal">{group.items.length}</span></h2>
      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white divide-y divide-stone-200">
        {group.items.map(item => <article key={item.id} className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-5">
          <div className="min-w-0"><button className="min-h-11 text-left font-semibold text-stone-900 hover:underline" onClick={()=>setSelected(item.id)}>{item.name}</button>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-5 text-stone-600"><span className="inline-flex items-center gap-1"><MapPin aria-hidden="true" className="h-3.5 w-3.5" />{metadata[item.id]?.storageLocation || "No location added"}</span><span>{view === "suggested" ? `Suggested target: ${item.recommendedAmount} ${item.unit}` : item.recommendedAmount > 0 ? `${item.currentAmount >= item.recommendedAmount ? "At your target" : "Below your target"} · ${item.recommendedAmount} ${item.unit}` : "No target set"}</span>{needsDateReview(item, metadata[item.id]) && <span className="font-semibold text-amber-800">Review date: {metadata[item.id].expirationDate}</span>}</div>
          </div>
          {view === "mine" ? <div className="flex flex-wrap items-center gap-2"><div className="flex items-center rounded-xl border border-stone-300"><Button variant="ghost" className="h-11 min-w-11 rounded-r-none px-2" disabled={item.currentAmount<=0} aria-label={`Use one ${item.unit} of ${item.name}`} onClick={()=>update(item,Math.max(0,item.currentAmount-1))}><Minus className="h-4 w-4" /></Button><Input className="h-11 w-[4.5rem] rounded-none border-x border-y-0 bg-white px-1 text-center shadow-none" aria-label={`${item.name} amount on hand`} type="number" min="0" step="any" inputMode="decimal" value={item.currentAmount || ""} placeholder="0" onChange={e=>update(item,Math.max(0,Number(e.target.value)||0))} /><Button variant="ghost" className="h-11 min-w-11 rounded-l-none px-2" aria-label={`Add one ${item.unit} of ${item.name}`} onClick={()=>update(item,item.currentAmount+1)}><Plus className="h-4 w-4" /></Button></div><span className="max-w-24 break-words text-xs text-stone-600">{item.unit}</span><Button variant="ghost" className="min-h-11 px-2 text-sm text-primary" onClick={()=>setSelected(item.id)}>Details</Button></div>
            : <Button variant="outline" onClick={()=>setSelected(item.id)}>Count this item</Button>}
        </article>)}
      </div>
    </section>)}
    {!groups.length && <section className="my-7 rounded-2xl border border-dashed border-stone-300 bg-white/70 p-6 sm:p-9"><PackageSearch className="h-8 w-8 text-primary" /><h2 className="mt-4 text-xl font-bold">{view === "mine" && !mine.length ? "Let’s count one shelf." : source.length ? "No supplies match these filters." : "You’re caught up with your suggestions."}</h2><p className="mt-2 max-w-lg text-sm leading-6 text-stone-600">{view === "mine" && !mine.length ? "Grab something from your pantry, enter how much you have, and you’ve started. You don’t need to inventory the whole house today." : source.length ? "Try a different category or search." : "Food and kit planners can help you choose additional household targets."}</p><div className="mt-5 flex flex-wrap gap-3">{source.length ? <Button variant="outline" onClick={reset}>Clear filters</Button> : <><Button onClick={()=>setAdding(true)}>Add an item I have</Button>{view === "mine" && suggested.length > 0 && <Button variant="outline" onClick={()=>{setView("suggested");reset();}}>Browse suggestions</Button>}</>}</div></section>}
    <div className="mt-8 border-t border-stone-200 pt-4"><Link className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary" to="/shopping">See what to buy next<ArrowRight className="h-4 w-4" /></Link><p className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm text-stone-600">Planning your targets?<Link className="underline underline-offset-4" to="/food">Food calculator</Link><Link className="underline underline-offset-4" to="/kit">Kit planner</Link><Link className="underline underline-offset-4" to="/water">Water planner</Link></p></div>
    <Sheet open={adding || !!editing} onOpenChange={open=>{if(!open){setAdding(false);setSelected(null);}}}><SheetContent side={mobile ? "bottom" : "right"} className={mobile ? "max-h-[90dvh] overflow-y-auto rounded-t-2xl px-5 pb-8" : "w-full overflow-y-auto sm:max-w-lg"}>
      <SheetTitle className="pr-10 text-xl">{adding ? "Add a supply" : editing?.name}</SheetTitle><SheetDescription className="mt-2">{adding ? "Start with something you already have. You can adjust your target later." : "Your quantities and storage details. Changes save automatically."}</SheetDescription>
      {adding ? <form className="mt-6 space-y-4" onSubmit={e=>{e.preventDefault();if(!newItem.name.trim()||!newItem.unit.trim()||!newItem.category.trim())return;addCustomSupplyItem(newItem.type as "food"|"kit",{name:newItem.name.trim(),currentAmount:Number(newItem.have),recommendedAmount:Number(newItem.target),unit:newItem.unit.trim(),category:newItem.category.trim(),criticality:2});setAdding(false);setView("mine");reset();setNotice(`${newItem.name} added.`);setNewItem({...newItem,name:"",have:"1"});}}>
        <label className="block text-sm font-semibold">Item name<Input autoFocus required maxLength={120} value={newItem.name} onChange={e=>setNewItem({...newItem,name:e.target.value})} placeholder="Peanut butter, flashlight…" /></label>
        <div className="flex gap-2">{["food","kit"].map(value=><Button type="button" key={value} variant={newItem.type===value?"default":"outline"} aria-pressed={newItem.type===value} onClick={()=>setNewItem({...newItem,type:value,category:value==="food"?"My pantry":"My kit"})}>{value==="food"?"Food":"Equipment / kit"}</Button>)}</div>
        <div className="grid grid-cols-2 gap-3"><label className="text-sm font-semibold">On hand<Input type="number" min="0" step="any" required value={newItem.have} onChange={e=>setNewItem({...newItem,have:e.target.value})} /></label><label className="text-sm font-semibold">Unit<Input required maxLength={40} value={newItem.unit} onChange={e=>setNewItem({...newItem,unit:e.target.value})} placeholder="cans, gallons…" /></label><label className="text-sm font-semibold">My target<Input type="number" min="0" step="any" required value={newItem.target} onChange={e=>setNewItem({...newItem,target:e.target.value})} /></label><label className="text-sm font-semibold">Category<Input required maxLength={80} value={newItem.category} onChange={e=>setNewItem({...newItem,category:e.target.value})} /></label></div>
        <Button className="w-full" type="submit">Add to my supplies</Button>
      </form> : editing && <div className="mt-6"><label className="block text-sm font-semibold">On hand ({editing.unit})<Input type="number" min="0" step="any" inputMode="decimal" value={editing.currentAmount || ""} placeholder="0" onChange={e=>update(editing,Math.max(0,Number(e.target.value)||0))} /></label><p className="mt-2 text-sm text-stone-600">Target: {editing.recommendedAmount} {editing.unit}</p><InventoryDetails expanded itemId={editing.id} itemName={editing.name} type={editing.type} isCustom={editing.isCustom} /><Button className="mt-6 w-full" onClick={()=>{update(editing,editing.currentAmount);setSelected(null);setNotice(`${editing.name} counted.`);}}>Done — keep in my supplies</Button></div>}
    </SheetContent></Sheet>
  </WorkspacePage>;
}
