import {createContext,useContext,useEffect,useMemo,useState,useCallback,ReactNode} from 'react';
import {Rec,Filters,NOFILTER} from '../types';
import {sampleData,applyFilters,buildRecord,FIELDS,today} from './data';
import {Settings,DEFAULT_SETTINGS,PeriodKey,windows} from './analytics';
export interface ImportLog{sig:string;name:string;at:string;ok:number;rej:number;dup:number}
const KEY='opspulse-v1',SKEY='opspulse-settings-v1';
const load=():{records:Rec[];imports:ImportLog[]}=>{try{const r=localStorage.getItem(KEY);if(r)return JSON.parse(r)}catch{}return {records:sampleData(),imports:[]}};
const loadS=():Settings=>{try{const r=localStorage.getItem(SKEY);if(r)return {...DEFAULT_SETTINGS,...JSON.parse(r)}}catch{}return DEFAULT_SETTINGS};
export interface Scope{period:PeriodKey;dept:string;priority:string}
interface Ctx{records:Rec[];filtered:Rec[];imports:ImportLog[];filters:Filters;setFilters:(f:Filters)=>void;
 scope:Scope;setScope:(s:Scope)=>void;scoped:Rec[];prevScoped:Rec[];win:{from:string;to:string;days:number};
 settings:Settings;saveSettings:(s:Settings)=>void;
 toasts:{id:number;m:string;k:string}[];toast:(m:string,k?:'ok'|'err'|'warn')=>void;
 importRecords:(r:Rec[],replace:boolean,log:ImportLog)=>void;saveRecord:(r:Rec,origId?:string)=>string|null;deleteRecord:(id:string)=>void;restoreSample:()=>void;clearAll:()=>void;
 backup:()=>string;restore:(json:string)=>string|null}
const C=createContext<Ctx>(null as any);export const useApp=()=>useContext(C);
export function Provider({children}:{children:ReactNode}){
 const [d,setD]=useState(load);const [settings,setSettings]=useState(loadS);const [filters,setFilters]=useState<Filters>(NOFILTER);const [toasts,setT]=useState<Ctx['toasts']>([]);
 const [scope,setScope]=useState<Scope>({period:'90',dept:'',priority:''});
 useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(d))}catch{}},[d]);
 useEffect(()=>{try{localStorage.setItem(SKEY,JSON.stringify(settings))}catch{}},[settings]);
 const toast=useCallback((m:string,k:'ok'|'err'|'warn'='ok')=>{const id=Date.now()+Math.random();setT(t=>[...t,{id,m,k}]);setTimeout(()=>setT(t=>t.filter(x=>x.id!==id)),4500)},[]);
 const filtered=useMemo(()=>applyFilters(d.records,filters),[d.records,filters]);
 const {scoped,prevScoped,win}=useMemo(()=>{const pick=(l:Rec[])=>l.filter(r=>(!scope.dept||r.department===scope.dept)&&(!scope.priority||r.priority===scope.priority));
  const w=windows(d.records,scope.period,today());return {scoped:pick(w.cur),prevScoped:pick(w.prev),win:{from:w.from,to:w.to,days:w.days}}},[d.records,scope]);
 const importRecords=(r:Rec[],replace:boolean,log:ImportLog)=>{setD({records:replace?r:[...d.records,...r],imports:[log,...d.imports].slice(0,20)});toast(`Imported ${r.length} records`)};
 const saveRecord=(r:Rec,origId?:string):string|null=>{
  if(d.records.some(x=>x.id===r.id&&x.id!==origId))return `Record ID "${r.id}" already exists`;
  setD({...d,records:origId?d.records.map(x=>x.id===origId?r:x):[...d.records,r]});toast(origId?'Record updated':'Record added');return null};
 const deleteRecord=(id:string)=>{setD({...d,records:d.records.filter(x=>x.id!==id)});toast('Record deleted')};
 const restoreSample=()=>{setD({records:sampleData(),imports:[]});setFilters(NOFILTER);toast('Sample dataset restored')};
 const clearAll=()=>{setD({records:[],imports:[]});setFilters(NOFILTER);toast('All data cleared','warn')};
 const saveSettings=(s:Settings)=>{setSettings(s);toast('Settings saved')};
 const backup=()=>JSON.stringify({app:'OpsPulse',version:2,exported:new Date().toISOString(),records:d.records,imports:d.imports,settings},null,1);
 const restore=(json:string):string|null=>{try{const o=JSON.parse(json);if(o.app!=='OpsPulse'||!Array.isArray(o.records))return 'This is not an OpsPulse backup file.';
  const bad=o.records.filter((r:any)=>!buildRecord(k=>r[k]).rec).length;if(bad)return `${bad} records in the backup are invalid; nothing was restored.`;
  setD({records:o.records,imports:o.imports||[]});if(o.settings)setSettings({...DEFAULT_SETTINGS,...o.settings});toast(`Restored ${o.records.length} records`);return null}catch{return 'Could not read this file as JSON.'}};
 return <C.Provider value={{records:d.records,filtered,imports:d.imports,filters,setFilters,scope,setScope,scoped,prevScoped,win,settings,saveSettings,toasts,toast,importRecords,saveRecord,deleteRecord,restoreSample,clearAll,backup,restore}}>{children}</C.Provider>}
export {buildRecord,FIELDS};
