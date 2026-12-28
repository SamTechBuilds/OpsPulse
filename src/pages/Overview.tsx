import {Link} from 'react-router-dom';
import {ResponsiveContainer,ComposedChart,Area,Line,XAxis,YAxis,CartesianGrid,Tooltip,BarChart,Bar,ReferenceLine,Cell,Legend} from 'recharts';
import {AlertTriangle,Info,ArrowRight,FileBarChart2} from 'lucide-react';
import {useApp} from '../lib/store';
import {kpis,insights,today} from '../lib/data';
import {weekly,backlog,aging,scorecards,slaOf,delta,hrs} from '../lib/analytics';
import {Head,ScopeBar,Kpi,Panel,Empty,fmt,pctS,Meter} from '../components/ui';
import {AX,GRID,TIP,C} from '../components/charts';

export default function Overview(){const {records,scoped,prevScoped,win,settings,scope}=useApp();
 if(!records.length)return <><Head title="Operations overview"/><Empty title="No records yet" hint="Import a CSV or Excel file, or restore the sample dataset."><Link className="btn btn-p" to="/import">Go to Import</Link></Empty></>;
 const t=today(),k=kpis(scoped,t),pk=kpis(prevScoped,t),s=slaOf(scoped),ps=slaOf(prevScoped),has=scope.period!=='all'&&prevScoped.length>0;
 const wk=backlog(scoped.length?records.filter(r=>(!scope.dept||r.department===scope.dept)&&(!scope.priority||r.priority===scope.priority)):[],win.from,win.to);
 const sp=(f:(w:typeof wk[number])=>number|null)=>wk.map(f).map(v=>v??0);
 const depts=scorecards(scoped,'department',t).sort((a,b)=>(a.sla??-1)-(b.sla??-1));
 const age=aging(scoped,t),notes=insights(scoped,t);
 const dd=(a:number,b:number)=>has?delta(a,b):null;
 return <div>
  <Head title="Operations overview" sub={`${settings.org} · as of ${new Date(t).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}`}>
   <Link className="btn" to="/reports"><FileBarChart2 size={15}/>Monthly MIS report</Link></Head>
  <ScopeBar/>
  {!scoped.length?<Empty title="No records in this view" hint="Try a longer period or clear the department and priority filters."/>:<>
  <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-4">
   <Kpi label="Records" value={fmt(k.total,0)} d={dd(k.total,pk.total)} spark={sp(w=>w.created)}/>
   <Kpi label="Completion" value={k.completionPct.toFixed(1)} unit="%" d={dd(k.completionPct,pk.completionPct)} dUnit=" pts"/>
   <Kpi label={`SLA met · goal ${settings.onTimeTarget}%`} value={s.pct==null?'n/a':s.pct.toFixed(1)} unit={s.pct==null?'':'%'} d={has&&s.pct!=null&&ps.pct!=null?s.pct-ps.pct:null} dUnit=" pts" tone={s.pct!=null&&s.pct<settings.onTimeTarget?'bad':'good'} spark={sp(w=>w.sla)}/>
   <Kpi label="Avg resolution" value={hrs(k.avgResolution||null)} d={has&&pk.avgResolution?k.avgResolution-pk.avgResolution:null} dUnit=" h" good="down"/>
   <Kpi label="Open backlog" value={fmt(k.pending+k.inProgress,0)} d={dd(k.pending+k.inProgress,pk.pending+pk.inProgress)} good="down" spark={sp(w=>w.open)}/>
   <Kpi label="Overdue" value={fmt(k.overdue,0)} d={dd(k.overdue,pk.overdue)} good="down" tone={k.overdue?'bad':undefined}/></div>

  <div className="grid lg:grid-cols-3 gap-3 mb-3">
   <Panel className="lg:col-span-2" title="Throughput and backlog" sub="Records created vs completed per week, with open backlog at week end">
    <div className="h-64"><ResponsiveContainer><ComposedChart data={wk} margin={{top:8,right:4,left:-18,bottom:0}}>
     <CartesianGrid {...GRID}/><XAxis dataKey="wk" {...AX} minTickGap={18}/><YAxis {...AX} allowDecimals={false}/><Tooltip {...TIP}/>
     <Legend wrapperStyle={{fontSize:11,color:'#9fb2ca'}} iconType="plainline"/>
     <Area type="monotone" dataKey="open" name="Open backlog" stroke={C.slateHi} fill={C.slate} fillOpacity={0.25} strokeWidth={1.2}/>
     <Line type="monotone" dataKey="created" name="Created" stroke={C.slateHi} strokeDasharray="4 3" dot={false} strokeWidth={1.6}/>
     <Line type="monotone" dataKey="completed" name="Completed" stroke={C.cyan} dot={false} strokeWidth={2.2}/></ComposedChart></ResponsiveContainer></div></Panel>
   <Panel title="Open work by age" sub="Days since created · overdue highlighted">
    <div className="h-64"><ResponsiveContainer><BarChart data={age} margin={{top:8,right:4,left:-18,bottom:0}}>
     <CartesianGrid {...GRID}/><XAxis dataKey="bucket" {...AX}/><YAxis {...AX} allowDecimals={false}/><Tooltip {...TIP}/>
     <Bar dataKey="onTrack" name="On track" stackId="a" fill={C.slate}/><Bar dataKey="overdue" name="Overdue" stackId="a" fill={C.bad} radius={[3,3,0,0]}/></BarChart></ResponsiveContainer></div></Panel></div>

  <div className="grid lg:grid-cols-3 gap-3">
   <Panel className="lg:col-span-2" title="SLA compliance by department" sub={`Completed records within SLA target · line marks the ${settings.onTimeTarget}% goal`} action={<Link to="/sla" className="text-[12px] text-signal hover:underline inline-flex items-center gap-1">SLA detail<ArrowRight size={13}/></Link>}>
    <div className="h-60"><ResponsiveContainer><BarChart data={depts.map(d=>({...d,v:d.sla==null?0:+d.sla.toFixed(1)}))} layout="vertical" margin={{top:4,right:30,left:8,bottom:0}}>
     <CartesianGrid {...GRID} horizontal={false} vertical/><XAxis type="number" domain={[0,100]} {...AX} unit="%"/><YAxis type="category" dataKey="name" {...AX} width={118} tick={{...AX.tick,fontFamily:'Inter'}}/>
     <Tooltip {...TIP} formatter={(v:number)=>[`${v}%`,'SLA met']}/><ReferenceLine x={settings.onTimeTarget} stroke="#e6edf6" strokeDasharray="3 3" strokeOpacity={0.6}/>
     <Bar dataKey="v" radius={[0,3,3,0]} barSize={16}>{depts.map(d=><Cell key={d.name} fill={d.sla!=null&&d.sla<settings.onTimeTarget?C.warn:C.cyan}/>)}</Bar></BarChart></ResponsiveContainer></div></Panel>
   <Panel title="Signals" sub="Rule-based checks on this view (thresholds stated)">
    <ul className="space-y-2.5">{notes.map((n,i)=><li key={i} className="flex gap-2 text-[12.5px] leading-relaxed">{n.level==='warn'?<AlertTriangle size={15} className="text-warn shrink-0 mt-0.5" aria-label="Warning"/>:<Info size={15} className="text-ink-400 shrink-0 mt-0.5" aria-label="Info"/>}<span>{n.text}</span></li>)}</ul></Panel></div>

  <Panel className="mt-3" title="Department scorecard" action={<Link to="/teams" className="text-[12px] text-signal hover:underline inline-flex items-center gap-1">Teams<ArrowRight size={13}/></Link>}>
   <div className="overflow-x-auto -mx-4"><table className="w-full"><thead><tr><th className="th pl-4">Department</th><th className="th text-right">Records</th><th className="th text-right">Open</th><th className="th text-right">Overdue</th><th className="th w-40">Completion</th><th className="th w-40">SLA met</th><th className="th text-right pr-4">Avg resolution</th></tr></thead>
    <tbody>{scorecards(scoped,'department',t).map(d=><tr key={d.name} className="tr-h"><td className="td pl-4 text-ink-100">{d.name}</td><td className="td num text-right">{d.total}</td><td className="td num text-right">{d.open}</td><td className={`td num text-right ${d.overdue?'text-bad':''}`}>{d.overdue}</td>
     <td className="td"><div className="flex items-center gap-2"><div className="flex-1"><Meter v={d.completion}/></div><span className="num text-[12px] w-12 text-right">{pctS(d.completion)}</span></div></td>
     <td className="td"><div className="flex items-center gap-2"><div className="flex-1"><Meter v={d.sla} target={settings.onTimeTarget}/></div><span className="num text-[12px] w-12 text-right">{pctS(d.sla)}</span></div></td>
     <td className="td num text-right pr-4">{hrs(d.avgRes||null)}</td></tr>)}</tbody></table></div></Panel></>}
 </div>}
