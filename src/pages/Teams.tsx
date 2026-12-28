import {useState} from 'react';
import {useApp} from '../lib/store';
import {today} from '../lib/data';
import {scorecards,hrs} from '../lib/analytics';
import {Head,ScopeBar,Panel,Empty,pctS,Meter} from '../components/ui';

type Row=ReturnType<typeof scorecards>[number];type K='name'|'open'|'overdue'|'completed'|'completion'|'sla'|'avgRes';
const COLS:[K,string,boolean][]=[['name','Employee',false],['open','Open',true],['overdue','Overdue',true],['completed','Completed',true],['completion','Completion',true],['sla','SLA met',true],['avgRes','Avg resolution',true]];
export default function Teams(){const {scoped,records,settings}=useApp();const t=today();const [sk,setSk]=useState<K>('open');const [dir,setDir]=useState(-1);
 if(!records.length)return <><Head title="Teams"/><Empty title="No records yet" hint="Import data or restore the sample dataset first."/></>;
 const depts=scorecards(scoped,'department',t),emps=scorecards(scoped,'employee',t);
 const maxOpen=Math.max(1,...emps.map(e=>e.open));
 const val=(r:Row,k:K)=>k==='name'?r.name:(r[k] as number|null)??-1;
 const sorted=[...emps].sort((a,b)=>{const x=val(a,sk),y=val(b,sk);return dir*(typeof x==='string'?x.localeCompare(String(y)):(x as number)-(y as number))});
 return <div>
  <Head title="Teams" sub="Department scorecards and individual workload"/>
  <ScopeBar/>
  {!scoped.length?<Empty title="No records in this view" hint="Choose a longer period or clear the filters."/>:<>
  <div className="grid sm:grid-cols-2 xl:grid-cols-5 gap-3 mb-3">{depts.map(d=><div key={d.name} className="panel p-3.5">
   <div className="text-[13px] font-semibold text-ink-100 truncate" title={d.name}>{d.name}</div>
   <div className="grid grid-cols-3 gap-2 mt-2.5 text-center">
    <div><div className="num text-[18px] text-ink-100">{d.total}</div><div className="eyebrow">Records</div></div>
    <div><div className="num text-[18px] text-ink-100">{d.open}</div><div className="eyebrow">Open</div></div>
    <div><div className={`num text-[18px] ${d.overdue?'text-bad':'text-ink-100'}`}>{d.overdue}</div><div className="eyebrow">Overdue</div></div></div>
   <div className="mt-3 space-y-2 text-[11.5px]">
    <div><div className="flex justify-between mb-1 text-ink-400"><span>Completion</span><span className="num text-ink-200">{pctS(d.completion)}</span></div><Meter v={d.completion}/></div>
    <div><div className="flex justify-between mb-1 text-ink-400"><span>SLA met</span><span className="num text-ink-200">{pctS(d.sla)}</span></div><Meter v={d.sla} target={settings.onTimeTarget}/></div></div>
   {d.critical>0&&<p className="text-[11px] text-bad mt-2.5">{d.critical} open Critical</p>}</div>)}</div>

  <Panel title="Individual workload" sub="Click a column to sort · bar shows open items relative to the busiest person">
   <div className="overflow-x-auto -mx-4"><table className="w-full"><thead><tr>{COLS.map(([k,l,n])=><th key={k} className={`th cursor-pointer select-none ${n?'text-right':''} ${k==='name'?'pl-4':''}`} aria-sort={k===sk?(dir>0?'ascending':'descending'):'none'} onClick={()=>{k===sk?setDir(-dir):(setSk(k),setDir(k==='name'?1:-1))}}>{l}{k===sk?(dir>0?' ▲':' ▼'):''}</th>)}<th className="th pr-4 w-40">Workload</th></tr></thead>
    <tbody>{sorted.map(e=><tr key={e.name} className="tr-h"><td className="td pl-4"><span className="text-ink-100">{e.name}</span><span className="block text-[11px] text-ink-400">{e.dept}</span></td>
     <td className="td num text-right">{e.open}</td><td className={`td num text-right ${e.overdue?'text-bad':''}`}>{e.overdue}</td><td className="td num text-right">{e.completed}</td>
     <td className="td num text-right">{pctS(e.completion)}</td><td className={`td num text-right ${e.sla!=null&&e.sla<settings.onTimeTarget?'text-warn':''}`}>{pctS(e.sla)}</td><td className="td num text-right">{hrs(e.avgRes||null)}</td>
     <td className="td pr-4"><Meter v={e.open/maxOpen*100} tone={e.open/maxOpen>0.8?'bg-warn':'bg-ink-400'}/></td></tr>)}</tbody></table></div></Panel></>}
 </div>}
