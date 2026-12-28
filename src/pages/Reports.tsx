import {useState} from 'react';
import {Printer,FileSpreadsheet,Download,ArrowUpRight,ArrowDownRight} from 'lucide-react';
import {useApp} from '../lib/store';
import {today,isOverdue} from '../lib/data';
import {months,misPack,monthLabel,hrs,scorecards} from '../lib/analytics';
import {downloadXlsx,toCsv,download} from '../lib/importer';
import {Head,Empty,Badge,fdate,pctS} from '../components/ui';

const Cmp=({a,b,unit='',good='up',d=1}:{a:number|null;b:number|null;unit?:string;good?:'up'|'down';d?:number})=>{if(a==null||b==null)return <span className="text-ink-400">—</span>;const x=a-b;if(Math.abs(x)<0.05)return <span className="text-ink-400 num">no change</span>;
 const ok=(x>0)===(good==='up');const I=x>0?ArrowUpRight:ArrowDownRight;return <span className={`num inline-flex items-center gap-0.5 ${ok?'text-good':'text-bad'}`}><I size={12}/>{x>0?'+':''}{x.toFixed(d)}{unit}</span>};

export default function Reports(){const {records,settings}=useApp();const t=today();const ms=months(records);const [m,setM]=useState(ms[0]||'');
 if(!records.length)return <><Head title="MIS reports"/><Empty title="No records yet" hint="Import data or restore the sample dataset first."/></>;
 const p=misPack(records,m||ms[0],t);
 const rows=(l:typeof records)=>l.map(r=>({'Record ID':r.id,Title:r.title,Department:r.department,Employee:r.employee,Created:r.created,Due:r.due,Completed:r.completed,Status:r.status,Priority:r.priority,'SLA target (h)':r.sla??'','Resolution (h)':r.resolution??'',Overdue:isOverdue(r,t)?'Yes':'No'}));
 const xlsx=()=>downloadXlsx(`OpsPulse-MIS-${p.month}.xlsx`,{
  Summary:[{Metric:'Records created',[p.month]:p.k.total,[p.prevM]:p.pk.total},{Metric:'Completed',[p.month]:p.k.completed,[p.prevM]:p.pk.completed},{Metric:'Completion %',[p.month]:+p.k.completionPct.toFixed(1),[p.prevM]:+p.pk.completionPct.toFixed(1)},
   {Metric:'SLA met %',[p.month]:p.sla.pct==null?'n/a':+p.sla.pct.toFixed(1),[p.prevM]:p.psla.pct==null?'n/a':+p.psla.pct.toFixed(1)},{Metric:'Avg resolution (h)',[p.month]:+p.k.avgResolution.toFixed(1),[p.prevM]:+p.pk.avgResolution.toFixed(1)},{Metric:'Open',[p.month]:p.k.pending+p.k.inProgress,[p.prevM]:p.pk.pending+p.pk.inProgress},{Metric:'Overdue',[p.month]:p.k.overdue,[p.prevM]:p.pk.overdue}],
  Departments:p.depts.map(d=>({Department:d.name,Records:d.total,Completed:d.completed,Open:d.open,Overdue:d.overdue,'Completion %':+d.completion.toFixed(1),'SLA met %':d.sla==null?'n/a':+d.sla.toFixed(1),'Avg resolution (h)':+d.avgRes.toFixed(1)})),
  Employees:scorecards(p.cur,'employee',t).map(d=>({Employee:d.name,Department:d.dept,Records:d.total,Completed:d.completed,Open:d.open,Overdue:d.overdue,'Completion %':+d.completion.toFixed(1),'SLA met %':d.sla==null?'n/a':+d.sla.toFixed(1)})),
  'SLA by priority':p.prio.map(x=>({Priority:x.priority,'Target (h)':settings.sla[x.priority],Eligible:x.n,'Within SLA':x.met,'SLA met %':x.pct==null?'n/a':+x.pct.toFixed(1)})),
  Records:rows(p.cur)});
 const K=[['Records created',String(p.k.total),<Cmp a={p.k.total} b={p.pk.total} d={0}/>],['Completion',pctS(p.k.completionPct),<Cmp a={p.k.completionPct} b={p.pk.completionPct} unit=" pts"/>],
  ['SLA met',pctS(p.sla.pct),<Cmp a={p.sla.pct} b={p.psla.pct} unit=" pts"/>],['Avg resolution',hrs(p.k.avgResolution||null),<Cmp a={p.k.avgResolution||null} b={p.pk.avgResolution||null} unit=" h" good="down"/>],
  ['Still open',String(p.k.pending+p.k.inProgress),<Cmp a={p.k.pending+p.k.inProgress} b={p.pk.pending+p.pk.inProgress} good="down" d={0}/>],['Overdue now',String(p.k.overdue),<Cmp a={p.k.overdue} b={p.pk.overdue} good="down" d={0}/>]] as const;
 return <div>
  <Head title="MIS reports" sub="A monthly management pack: print it, save it as PDF or export it to Excel">
   <select aria-label="Report month" className="input w-auto" value={p.month} onChange={e=>setM(e.target.value)}>{ms.map(x=><option key={x} value={x}>{monthLabel(x)}</option>)}</select>
   <button className="btn" onClick={()=>window.print()}><Printer size={15}/>Print / PDF</button>
   <button className="btn" onClick={xlsx}><FileSpreadsheet size={15}/>Excel pack</button>
   <button className="btn" onClick={()=>download(`OpsPulse-records-${p.month}.csv`,toCsv(rows(p.cur)))}><Download size={15}/>CSV</button></Head>

  <article className="print-sheet panel p-0 overflow-hidden max-w-[900px] mx-auto">
   <div className="print-bar h-1.5 bg-signal"/>
   <div className="p-5 md:p-8">
    <header className="flex flex-wrap justify-between gap-3 border-b border-ink-700 pb-4 mb-5">
     <div><p className="eyebrow">Monthly MIS report</p><h2 className="text-[22px] font-semibold text-ink-100 tracking-tight mt-1">{monthLabel(p.month)}</h2><p className="text-[12.5px] text-ink-400 mt-1">{settings.org} · records created in the month, compared with {monthLabel(p.prevM)}</p></div>
     <div className="text-right text-[11.5px] text-ink-400"><div>Prepared {fdate(t)}</div><div>OpsPulse MIS</div></div></header>

    <section className="mb-6"><h3 className="eyebrow mb-2.5">Executive summary</h3>
     <div className="grid grid-cols-2 md:grid-cols-3 gap-px bg-ink-700 border border-ink-700 rounded-md overflow-hidden">{K.map(([l,v,c])=><div key={l} className="bg-ink-850 p-3"><div className="text-[11.5px] text-ink-400">{l}</div><div className="num text-[20px] text-ink-100 mt-0.5">{v}</div><div className="text-[11.5px] mt-0.5">{c}</div></div>)}</div>
     <p className="text-[12px] text-ink-400 mt-2">{p.closedIn.length} records were closed during {monthLabel(p.month)} (any creation date); {pctS(p.closedSla.pct)} of eligible closures met their SLA. On-time goal: {settings.onTimeTarget}%.</p></section>

    <section className="mb-6"><h3 className="eyebrow mb-2.5">Key observations</h3>
     <ul className="space-y-1.5 text-[13px] leading-relaxed list-disc pl-5 marker:text-signal">{p.notes.map((n,i)=><li key={i}>{n.text}</li>)}</ul></section>

    <section className="mb-6"><h3 className="eyebrow mb-2.5">Department performance</h3>
     <div className="overflow-x-auto"><table className="w-full"><thead><tr><th className="th">Department</th><th className="th text-right">Records</th><th className="th text-right">Completed</th><th className="th text-right">Open</th><th className="th text-right">Overdue</th><th className="th text-right">Completion</th><th className="th text-right">SLA met</th></tr></thead>
      <tbody>{p.depts.map(d=><tr key={d.name}><td className="td">{d.name}</td><td className="td num text-right">{d.total}</td><td className="td num text-right">{d.completed}</td><td className="td num text-right">{d.open}</td><td className="td num text-right">{d.overdue}</td><td className="td num text-right">{pctS(d.completion)}</td><td className="td num text-right">{pctS(d.sla)}</td></tr>)}</tbody></table></div></section>

    <section className="mb-6"><h3 className="eyebrow mb-2.5">SLA by priority</h3>
     <div className="overflow-x-auto"><table className="w-full"><thead><tr><th className="th">Priority</th><th className="th text-right">Target</th><th className="th text-right">Eligible</th><th className="th text-right">Within SLA</th><th className="th text-right">SLA met</th><th className="th text-right">Avg resolution</th></tr></thead>
      <tbody>{p.prio.map(x=><tr key={x.priority}><td className="td"><Badge v={x.priority}/></td><td className="td num text-right">{hrs(settings.sla[x.priority])}</td><td className="td num text-right">{x.n}</td><td className="td num text-right">{x.met}</td><td className="td num text-right">{pctS(x.pct)}</td><td className="td num text-right">{hrs(x.avgRes)}</td></tr>)}</tbody></table></div></section>

    <section><h3 className="eyebrow mb-2.5">Overdue items from this month</h3>
     {p.top.length?<div className="overflow-x-auto"><table className="w-full"><thead><tr><th className="th">Record</th><th className="th">Department</th><th className="th">Owner</th><th className="th">Priority</th><th className="th text-right">Due</th></tr></thead>
      <tbody>{p.top.map(r=><tr key={r.id}><td className="td"><span className="num text-[12px] text-ink-400 mr-2">{r.id}</span>{r.title}</td><td className="td">{r.department}</td><td className="td">{r.employee}</td><td className="td"><Badge v={r.priority}/></td><td className="td num text-right">{fdate(r.due)}</td></tr>)}</tbody></table></div>
      :<p className="text-[13px] text-ink-400">No overdue items from records created this month.</p>}</section>
   </div></article>
 </div>}
