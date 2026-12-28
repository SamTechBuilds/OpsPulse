import {useState} from 'react';
import {ResponsiveContainer,BarChart,Bar,XAxis,YAxis,CartesianGrid,Tooltip,LineChart,Line,ReferenceLine} from 'recharts';
import {useApp} from '../lib/store';
import {today} from '../lib/data';
import {slaByPriority,slaMatrix,breaches,atRisk,aging,weekly,hrs,PRIORITIES} from '../lib/analytics';
import {Head,ScopeBar,Panel,Empty,Badge,fdate,pctS,Meter} from '../components/ui';
import {AX,GRID,TIP,C} from '../components/charts';

const heat=(v:number|null,target:number)=>v==null?'bg-ink-800 text-ink-400':v>=target?'bg-signal/20 text-signal-soft':v>=target-15?'bg-warn/15 text-warn':'bg-bad/15 text-bad';
export default function Sla(){const {scoped,records,settings,win}=useApp();const t=today();const [show,setShow]=useState(10);
 if(!records.length)return <><Head title="SLA & Aging"/><Empty title="No records yet" hint="Import data or restore the sample dataset first."/></>;
 const pr=slaByPriority(scoped),mx=slaMatrix(scoped),br=breaches(scoped),risk=atRisk(scoped,t,2),age=aging(scoped,t),trend=weekly(scoped,win.from,win.to).filter(w=>w.sla!=null);
 return <div>
  <Head title="SLA & Aging" sub="Is work closed within its target time, and where is open work getting old?"/>
  <ScopeBar/>
  {!scoped.length?<Empty title="No records in this view" hint="Choose a longer period or clear the filters."/>:<>
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-3">{pr.map(p=><div key={p.priority} className="panel p-3.5">
   <div className="flex items-center justify-between"><Badge v={p.priority}/><span className="text-[11px] text-ink-400 num">target {hrs(settings.sla[p.priority])}</span></div>
   <div className={`num text-[26px] font-medium mt-2 ${p.pct!=null&&p.pct<settings.onTimeTarget?'text-warn':'text-ink-100'}`}>{pctS(p.pct)}</div>
   <div className="mt-2"><Meter v={p.pct} target={settings.onTimeTarget}/></div>
   <div className="flex justify-between text-[11.5px] text-ink-400 mt-2"><span className="num">{p.met}/{p.n} within SLA</span><span>avg <span className="num text-ink-200">{hrs(p.avgRes)}</span></span></div></div>)}</div>

  <div className="grid lg:grid-cols-5 gap-3 mb-3">
   <Panel className="lg:col-span-3" title="SLA heatmap" sub="SLA met % by department and priority · n = eligible completed records">
    <div className="overflow-x-auto -mx-4"><table className="w-full"><thead><tr><th className="th pl-4">Department</th>{PRIORITIES.map(p=><th key={p} className="th text-center">{p}</th>)}<th className="th text-center pr-4">Overall</th></tr></thead>
     <tbody>{mx.map(r=><tr key={r.dept}><td className="td pl-4 text-ink-100">{r.dept}</td>{r.cells.map((c,i)=><td key={i} className="td text-center"><span className={`num inline-block min-w-[64px] rounded px-2 py-1 text-[12px] ${heat(c.pct,settings.onTimeTarget)}`}>{c.n?`${c.pct!.toFixed(0)}%`:'—'}<span className="block text-[10px] opacity-70">n={c.n}</span></span></td>)}
      <td className="td text-center pr-4"><span className={`num inline-block min-w-[64px] rounded px-2 py-1 text-[12px] font-semibold ${heat(r.all.pct,settings.onTimeTarget)}`}>{pctS(r.all.pct,0)}</span></td></tr>)}</tbody></table></div>
    <p className="text-[11px] text-ink-400 mt-3">Cyan: at or above the {settings.onTimeTarget}% goal · amber: within 15 points · red: further below.</p></Panel>
   <Panel className="lg:col-span-2" title="SLA trend" sub="Weekly share of completed records within target">
    <div className="h-56">{trend.length>1?<ResponsiveContainer><LineChart data={trend} margin={{top:8,right:8,left:-18,bottom:0}}><CartesianGrid {...GRID}/><XAxis dataKey="wk" {...AX} minTickGap={18}/><YAxis domain={[0,100]} {...AX} unit="%"/><Tooltip {...TIP} formatter={(v:number)=>[`${v}%`,'SLA met']}/>
     <ReferenceLine y={settings.onTimeTarget} stroke="#e6edf6" strokeOpacity={0.5} strokeDasharray="3 3"/><Line type="monotone" dataKey="sla" stroke={C.cyan} strokeWidth={2.2} dot={{r:2.5,fill:C.cyan}}/></LineChart></ResponsiveContainer>:<p className="text-sm text-ink-400 pt-6">Not enough completed records in this view to draw a trend.</p>}</div></Panel></div>

  <div className="grid lg:grid-cols-2 gap-3 mb-3">
   <Panel title={`At risk · ${risk.length}`} sub="Open records that are overdue or due within 2 days">
    {risk.length?<div className="overflow-x-auto -mx-4 max-h-80"><table className="w-full"><thead className="sticky top-0"><tr><th className="th pl-4">Record</th><th className="th">Owner</th><th className="th">Priority</th><th className="th text-right pr-4">Due</th></tr></thead>
     <tbody>{risk.slice(0,40).map(r=><tr key={r.id} className="tr-h"><td className="td pl-4"><span className="num text-[12px] text-ink-400 mr-2">{r.id}</span><span className="text-ink-100">{r.title}</span></td><td className="td text-ink-300">{r.employee}</td><td className="td"><Badge v={r.priority}/></td>
      <td className={`td text-right pr-4 num text-[12px] ${r.daysLeft<0?'text-bad':'text-warn'}`}>{r.daysLeft<0?`${-r.daysLeft} d overdue`:r.daysLeft===0?'due today':`in ${r.daysLeft} d`}</td></tr>)}</tbody></table></div>:<p className="text-sm text-ink-400">Nothing overdue or due in the next 2 days.</p>}</Panel>
   <Panel title={`SLA breaches · ${br.length}`} sub="Completed later than target, worst first">
    {br.length?<><div className="overflow-x-auto -mx-4"><table className="w-full"><thead><tr><th className="th pl-4">Record</th><th className="th">Dept</th><th className="th text-right">Target</th><th className="th text-right">Took</th><th className="th text-right pr-4">Over by</th></tr></thead>
     <tbody>{br.slice(0,show).map(r=><tr key={r.id} className="tr-h"><td className="td pl-4"><span className="num text-[12px] text-ink-400 mr-2">{r.id}</span><span className="text-ink-100">{r.title}</span><span className="block text-[11px] text-ink-400">closed {fdate(r.completed)}</span></td><td className="td text-ink-300">{r.department}</td>
      <td className="td num text-right">{hrs(r.sla)}</td><td className="td num text-right">{hrs(r.resolution)}</td><td className="td num text-right pr-4 text-bad">+{hrs(r.over)}</td></tr>)}</tbody></table></div>
     {br.length>show&&<button className="btn btn-q mt-2 text-signal" onClick={()=>setShow(show+15)}>Show more ({br.length-show})</button>}</>:<p className="text-sm text-ink-400">No SLA breaches in this view.</p>}</Panel></div>

  <Panel title="Aging of open work" sub="How long open records have been waiting, split by whether they are past due">
   <div className="h-52"><ResponsiveContainer><BarChart data={age} layout="vertical" margin={{top:4,right:16,left:8,bottom:0}}><CartesianGrid {...GRID} horizontal={false} vertical/><XAxis type="number" {...AX} allowDecimals={false}/><YAxis type="category" dataKey="bucket" {...AX} width={64}/><Tooltip {...TIP}/>
    <Bar dataKey="onTrack" name="Not yet due" stackId="a" fill={C.slate} barSize={16}/><Bar dataKey="overdue" name="Overdue" stackId="a" fill={C.bad} radius={[0,3,3,0]}/></BarChart></ResponsiveContainer></div></Panel></>}
 </div>}
