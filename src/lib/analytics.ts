// OpsPulse analytics layer: period comparison, SLA, aging, team scorecards and the monthly MIS pack.
// Built on the tested primitives in data.ts (kpis, slaMet, isOverdue, groupBy). Pure functions, no state.
import {Rec,Priority} from '../types';
import {kpis,slaMet,isOverdue,addDays,diffDays,today,insights} from './data';

export const PRIORITIES:Priority[]=['Critical','High','Medium','Low'];
export interface Settings{org:string;onTimeTarget:number;sla:Record<Priority,number>}
export const DEFAULT_SETTINGS:Settings={org:'Demo Operations Pvt Ltd',onTimeTarget:90,sla:{Critical:8,High:24,Medium:48,Low:96}};

export type PeriodKey='30'|'90'|'180'|'all';
export const PERIODS:{k:PeriodKey;l:string}[]=[{k:'30',l:'Last 30 days'},{k:'90',l:'Last 90 days'},{k:'180',l:'Last 6 months'},{k:'all',l:'All time'}];

/** Records created inside the window ending `end` (inclusive) and the window of equal length before it. */
export function windows(rs:Rec[],p:PeriodKey,end=today()){
 if(p==='all')return {cur:rs,prev:[] as Rec[],from:'',to:end,days:0};
 const days=Number(p),from=addDays(end,-days+1),pfrom=addDays(from,-days),pto=addDays(from,-1);
 return {cur:rs.filter(r=>r.created>=from&&r.created<=end),prev:rs.filter(r=>r.created>=pfrom&&r.created<=pto),from,to:end,days}}

/** Change between two values; null when there is nothing to compare. */
export const delta=(a:number|null,b:number|null)=>a==null||b==null?null:a-b;

/** Weekly buckets across the window, for sparklines and throughput charts. */
export function weekly(rs:Rec[],from:string,to:string){
 const start=from||rs.map(r=>r.created).sort()[0]||to;const weeks=Math.max(1,Math.ceil((diffDays(start,to)+1)/7));
 return Array.from({length:weeks},(_,i)=>{const a=addDays(start,i*7),b=addDays(a,6);
  const created=rs.filter(r=>r.created>=a&&r.created<=b).length,completed=rs.filter(r=>r.completed&&r.completed>=a&&r.completed<=b).length;
  const el=rs.filter(r=>r.completed>=a&&r.completed<=b).map(slaMet).filter(x=>x!==null) as boolean[];
  return {wk:a.slice(5),created,completed,sla:el.length?+(el.filter(Boolean).length/el.length*100).toFixed(1):null}})}

/** Open backlog at the end of each week (created on/before the day and not completed by then). */
export function backlog(rs:Rec[],from:string,to:string){
 return weekly(rs,from,to).map((w,i)=>{const start=from||rs.map(r=>r.created).sort()[0]||to;const d=addDays(start,i*7+6)>to?to:addDays(start,i*7+6);
  return {...w,open:rs.filter(r=>r.created<=d&&(!r.completed||r.completed>d)).length}})}

/** Age of open work, in days since created. */
export const AGE_BUCKETS=[{l:'0–2 d',min:0,max:2},{l:'3–7 d',min:3,max:7},{l:'8–14 d',min:8,max:14},{l:'15–30 d',min:15,max:30},{l:'30+ d',min:31,max:Infinity}];
export function aging(rs:Rec[],t=today()){
 const open=rs.filter(r=>r.status!=='Completed');
 return AGE_BUCKETS.map(b=>{const l=open.filter(r=>{const a=diffDays(r.created,t);return a>=b.min&&a<=b.max});
  return {bucket:b.l,onTrack:l.filter(r=>!isOverdue(r,t)).length,overdue:l.filter(r=>isOverdue(r,t)).length,total:l.length}})}

/** SLA compliance for a set of records (only Completed records with target + resolution are eligible). */
export function slaOf(rs:Rec[]){const el=rs.map(slaMet).filter(x=>x!==null) as boolean[];return {n:el.length,met:el.filter(Boolean).length,pct:el.length?el.filter(Boolean).length/el.length*100:null}}
export const slaByPriority=(rs:Rec[])=>PRIORITIES.map(p=>{const l=rs.filter(r=>r.priority===p);const s=slaOf(l);
 const res=l.filter(r=>r.status==='Completed'&&r.resolution!=null);return {priority:p,...s,avgRes:res.length?res.reduce((a,r)=>a+(r.resolution as number),0)/res.length:null}});
export function slaMatrix(rs:Rec[]){const depts=[...new Set(rs.map(r=>r.department))].sort();
 return depts.map(d=>({dept:d,all:slaOf(rs.filter(r=>r.department===d)),cells:PRIORITIES.map(p=>slaOf(rs.filter(r=>r.department===d&&r.priority===p)))}))}

/** Completed records that missed their SLA, worst first. */
export const breaches=(rs:Rec[])=>rs.filter(r=>slaMet(r)===false).map(r=>({...r,over:(r.resolution as number)-(r.sla as number)})).sort((a,b)=>b.over-a.over);
/** Open records that are overdue or due within `soon` days, most urgent first. */
export function atRisk(rs:Rec[],t=today(),soon=2){
 return rs.filter(r=>r.status!=='Completed'&&r.due&&r.due<=addDays(t,soon)).map(r=>({...r,daysLeft:diffDays(t,r.due)}))
  .sort((a,b)=>a.daysLeft-b.daysLeft||PRIORITIES.indexOf(a.priority)-PRIORITIES.indexOf(b.priority))}

/** Scorecards for departments or employees. */
export function scorecards(rs:Rec[],key:'department'|'employee',t=today()){
 const names=[...new Set(rs.map(r=>r[key]))];
 return names.map(name=>{const l=rs.filter(r=>r[key]===name),k=kpis(l,t),s=slaOf(l);
  return {name,dept:key==='employee'?l[0]?.department||'':'',total:k.total,completed:k.completed,open:k.pending+k.inProgress,overdue:k.overdue,completion:k.completionPct,sla:s.pct,slaN:s.n,avgRes:k.avgResolution,critical:l.filter(r=>r.priority==='Critical'&&r.status!=='Completed').length}})
 .sort((a,b)=>b.total-a.total)}

/** Monthly MIS pack: the month's records (by created date), with the previous month for comparison. */
export function months(rs:Rec[]){return [...new Set(rs.map(r=>r.created.slice(0,7)))].sort().reverse()}
export function misPack(rs:Rec[],month:string,t=today()){
 const [y,m]=month.split('-').map(Number);const prevM=m===1?`${y-1}-12`:`${y}-${String(m-1).padStart(2,'0')}`;
 const cur=rs.filter(r=>r.created.startsWith(month)),prev=rs.filter(r=>r.created.startsWith(prevM));
 const closedIn=rs.filter(r=>r.completed.startsWith(month));
 return {month,prevM,cur,prev,closedIn,k:kpis(cur,t),pk:kpis(prev,t),sla:slaOf(cur),psla:slaOf(prev),closedSla:slaOf(closedIn),
  depts:scorecards(cur,'department',t),prio:slaByPriority(cur),top:atRisk(rs,t,0).filter(r=>r.created.startsWith(month)).slice(0,8),notes:insights(cur,t)}}

export const monthLabel=(m:string)=>{const [y,mm]=m.split('-').map(Number);return new Date(y,mm-1,1).toLocaleDateString('en-IN',{month:'long',year:'numeric'})};
export const hrs=(h:number|null|undefined)=>h==null?'—':h>=48?`${(h/24).toFixed(1)} d`:`${h.toFixed(h<10?1:0)} h`;
