import {ReactNode,useState,useEffect} from 'react';
import {X,Filter,ArrowUpRight,ArrowDownRight,Minus} from 'lucide-react';
import {useApp} from '../lib/store';
import {NOFILTER} from '../types';
import {PERIODS,PRIORITIES} from '../lib/analytics';

export const Modal=({title,onClose,children,wide}:{title:string;onClose:()=>void;children:ReactNode;wide?:boolean})=>{
 useEffect(()=>{const k=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose()};addEventListener('keydown',k);return ()=>removeEventListener('keydown',k)},[onClose]);
 return <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 bg-ink-950/80 backdrop-blur-sm flex items-start justify-center p-3 overflow-y-auto" onClick={e=>{if(e.target===e.currentTarget)onClose()}}>
  <div className={`panel w-full ${wide?'max-w-3xl':'max-w-lg'} my-8`}><div className="flex items-center justify-between border-b border-ink-700 px-4 py-3"><h3 className="font-semibold text-ink-100 text-sm">{title}</h3><button className="btn btn-q px-2" onClick={onClose} aria-label="Close"><X size={16}/></button></div><div className="p-4">{children}</div></div></div>};
export const Confirm=({msg,onYes,onNo,label='Confirm'}:{msg:string;onYes:()=>void;onNo:()=>void;label?:string})=>(<Modal title="Please confirm" onClose={onNo}><p className="text-sm mb-4">{msg}</p><div className="flex justify-end gap-2"><button className="btn" onClick={onNo}>Cancel</button><button className="btn btn-d" onClick={onYes}>{label}</button></div></Modal>);
export const Field=({label,children,hint}:{label:string;children:ReactNode;hint?:string})=>(<label className="block"><span className="eyebrow block mb-1">{label}</span>{children}{hint&&<span className="block text-[11px] text-ink-400 mt-1">{hint}</span>}</label>);
export const Err=({e}:{e:string|null})=>e?<p role="alert" className="text-[13px] text-bad bg-bad/10 border border-bad/30 rounded-md p-2 mt-2">{e}</p>:null;

const col:Record<string,string>={Completed:'bg-good/10 text-good','In Progress':'bg-signal/10 text-signal-soft',Pending:'bg-warn/10 text-warn',Critical:'bg-bad/15 text-bad',High:'bg-warn/10 text-warn',Medium:'bg-ink-700 text-ink-200',Low:'bg-ink-800 text-ink-300'};
export const Badge=({v}:{v:string})=><span className={`chip ${col[v]||'bg-ink-700 text-ink-200'}`}>{v}</span>;

export const Head=({title,sub,children}:{title:string;sub?:ReactNode;children?:ReactNode})=>(<div className="flex flex-wrap items-end justify-between gap-3 mb-5 no-print">
 <div><h1 className="text-[22px] font-semibold text-ink-100 tracking-tight">{title}</h1>{sub&&<p className="text-[13px] text-ink-400 mt-0.5">{sub}</p>}</div><div className="flex flex-wrap gap-2">{children}</div></div>);
export const Empty=({title,hint,children}:{title:string;hint:string;children?:ReactNode})=>(<div className="panel text-center py-12 px-4"><div className="font-semibold text-ink-100">{title}</div><p className="text-sm text-ink-400 mt-1 mb-4">{hint}</p>{children}</div>);
export const Panel=({title,sub,action,children,className=''}:{title?:string;sub?:string;action?:ReactNode;children:ReactNode;className?:string})=>(<section className={`panel ${className}`}>
 {title&&<div className="panel-h"><div><h2 className="panel-t">{title}</h2>{sub&&<p className="text-[11.5px] text-ink-400 mt-0.5">{sub}</p>}</div>{action}</div>}<div className={title?'px-4 pb-4':'p-4'}>{children}</div></section>);

export const fmt=(n:number,d=1)=>n.toLocaleString('en-IN',{maximumFractionDigits:d});
export const pctS=(n:number|null,d=1)=>n==null?'n/a':`${n.toFixed(d)}%`;
export const fdate=(s:string)=>s?new Date(s.slice(0,10)+'T00:00:00').toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}):'—';

/** Tiny inline sparkline (decorative; the numbers are in the tile). */
export function Spark({data,color='#22d3ee'}:{data:number[];color?:string}){
 if(data.length<2)return <div className="h-7"/>;const max=Math.max(...data,1),min=Math.min(...data,0),w=100,h=28;
 const pts=data.map((v,i)=>`${(i/(data.length-1)*w).toFixed(1)},${(h-2-(v-min)/(max-min||1)*(h-4)).toFixed(1)}`).join(' ');
 return <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="w-full h-7" aria-hidden="true"><polyline points={pts} fill="none" stroke={color} strokeWidth="1.6" vectorEffect="non-scaling-stroke" strokeLinejoin="round"/></svg>}

/** KPI tile with comparison against the previous period. `good` says which direction is good. */
export function Kpi({label,value,unit,d,dUnit='',good='up',spark,note,tone}:{label:string;value:string;unit?:string;d:number|null;dUnit?:string;good?:'up'|'down';spark?:number[];note?:string;tone?:'bad'|'good'}){
 const dir=d==null||Math.abs(d)<0.05?0:d>0?1:-1;const ok=dir===0?null:(dir>0)===(good==='up');
 const I=dir>0?ArrowUpRight:dir<0?ArrowDownRight:Minus;
 return <div className="panel p-3.5 flex flex-col gap-1 min-w-0">
  <div className="eyebrow truncate">{label}</div>
  <div className={`num text-[26px] leading-none font-medium tracking-tight ${tone==='bad'?'text-bad':tone==='good'?'text-good':'text-ink-100'}`}>{value}{unit&&<span className="text-[13px] text-ink-400 ml-1 font-sans">{unit}</span>}</div>
  <div className="flex items-center justify-between gap-2 text-[11.5px] min-h-[18px]">
   {d==null?<span className="text-ink-400">{note||'No previous period'}</span>:<span className={`num inline-flex items-center gap-0.5 ${ok==null?'text-ink-400':ok?'text-good':'text-bad'}`}><I size={13} aria-hidden="true"/>{dir>0?'+':''}{fmt(d)}{dUnit}<span className="text-ink-400 font-sans ml-1">vs prev.</span></span>}</div>
  {spark&&<Spark data={spark} color={tone==='bad'?'#f87171':'#22d3ee'}/>}</div>}

/** Scope bar for the analysis pages: period, department, priority. */
export function ScopeBar(){const {records,scope,setScope,win,scoped}=useApp();
 const depts=[...new Set(records.map(r=>r.department))].sort();
 return <div className="panel px-3 py-2.5 mb-5 flex flex-wrap items-center gap-2 no-print">
  <div role="group" aria-label="Period" className="flex rounded-md border border-ink-600 overflow-hidden">{PERIODS.map(p=><button key={p.k} type="button" aria-pressed={scope.period===p.k} onClick={()=>setScope({...scope,period:p.k})}
   className={`px-2.5 py-1.5 text-[12.5px] font-medium min-h-[34px] ${scope.period===p.k?'bg-signal text-ink-950':'text-ink-300 hover:bg-ink-800'}`}>{p.l}</button>)}</div>
  <select aria-label="Department" className="input w-auto py-1.5" value={scope.dept} onChange={e=>setScope({...scope,dept:e.target.value})}><option value="">All departments</option>{depts.map(d=><option key={d}>{d}</option>)}</select>
  <select aria-label="Priority" className="input w-auto py-1.5" value={scope.priority} onChange={e=>setScope({...scope,priority:e.target.value})}><option value="">All priorities</option>{PRIORITIES.map(p=><option key={p}>{p}</option>)}</select>
  <span className="text-[12px] text-ink-400 ml-auto num">{win.from?`${fdate(win.from)} – ${fdate(win.to)}`:'All records'} · {scoped.length} records</span></div>}

/** Full filter bar used on the Records page. */
export function FilterBar(){const {records,filters,setFilters,filtered,toast}=useApp();const [f,setF]=useState(filters);
 const u=(k:string)=>[...new Set(records.map(r=>(r as any)[k] as string))].sort();const set=(k:string,v:string)=>setF({...f,[k]:v});
 const sel=(k:string,l:string,o:string[])=><select aria-label={l} className="input" value={(f as any)[k]} onChange={e=>set(k,e.target.value)}><option value="">{l}</option>{o.map(x=><option key={x}>{x}</option>)}</select>;
 return <div className="panel p-3 mb-4 no-print"><div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2 items-end">
  <Field label="Created from"><input type="date" className="input" value={f.from} onChange={e=>set('from',e.target.value)}/></Field><Field label="Created to"><input type="date" className="input" value={f.to} onChange={e=>set('to',e.target.value)}/></Field>
  {sel('dept','All departments',u('department'))}{sel('emp','All employees',u('employee'))}{sel('status','All statuses',['Completed','In Progress','Pending'])}{sel('priority','All priorities',['Critical','High','Medium','Low'])}
  <div className="flex gap-2 col-span-2 md:col-span-1"><button className="btn btn-p flex-1" onClick={()=>{if(f.from&&f.to&&f.from>f.to){toast('"From" date is after "To" date','err');return}setFilters(f)}}><Filter size={14}/>Apply</button><button className="btn" onClick={()=>{setF(NOFILTER);setFilters(NOFILTER)}}>Clear</button></div></div>
  <p className="text-[11.5px] text-ink-400 mt-2">Showing <span className="num">{filtered.length}</span> of <span className="num">{records.length}</span> records{JSON.stringify(filters)!==JSON.stringify(NOFILTER)?' (filters active)':''}. The date filter applies to the created date.</p></div>}

/** Horizontal percentage bar with an optional target marker. */
export const Meter=({v,target,tone}:{v:number|null;target?:number;tone?:string})=>(<div className="relative h-2 rounded-full bg-ink-700 overflow-hidden" aria-hidden="true">
 {v!=null&&<div className={`absolute inset-y-0 left-0 rounded-full ${tone||(target!=null&&v<target?'bg-warn':'bg-signal')}`} style={{width:`${Math.max(0,Math.min(100,v))}%`}}/>}
 {target!=null&&<div className="absolute inset-y-[-2px] w-px bg-ink-100/70" style={{left:`${target}%`}}/>}</div>);
