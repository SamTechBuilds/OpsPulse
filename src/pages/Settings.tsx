import {useState,useRef} from 'react';
import {Save,Download,Upload,RotateCcw,Trash2} from 'lucide-react';
import {useApp} from '../lib/store';
import {PRIORITIES,DEFAULT_SETTINGS} from '../lib/analytics';
import {download} from '../lib/importer';
import {Head,Panel,Field,Err,Confirm} from '../components/ui';
import {Priority} from '../types';

export default function SettingsPage(){const {settings,saveSettings,records,backup,restore,restoreSample,clearAll}=useApp();
 const [s,setS]=useState(settings);const [e,setE]=useState<string|null>(null);const [re,setRe]=useState<string|null>(null);const [conf,setConf]=useState<'clear'|'restore'|null>(null);const inp=useRef<HTMLInputElement>(null);
 const save=()=>{if(!s.org.trim())return setE('Enter an organisation name.');if(!(s.onTimeTarget>0&&s.onTimeTarget<=100))return setE('The on-time goal must be between 1 and 100%.');
  if(PRIORITIES.some(p=>!(s.sla[p]>0)))return setE('Every SLA target must be more than 0 hours.');setE(null);saveSettings({...s,org:s.org.trim()})};
 const pick=async(f?:File)=>{if(!f)return;setRe(restore(await f.text()));if(inp.current)inp.current.value=''};
 return <div className="max-w-3xl">
  <Head title="Settings" sub="Targets used across dashboards and reports, and data stored in this browser"/>
  <Panel title="Organisation and targets" className="mb-3">
   <div className="grid sm:grid-cols-2 gap-3"><Field label="Organisation name" hint="Shown in the header and on MIS reports."><input className="input" value={s.org} onChange={e=>setS({...s,org:e.target.value})}/></Field>
    <Field label="On-time SLA goal (%)" hint="Draws the target line and colours results below goal."><input type="number" min={1} max={100} className="input num" value={s.onTimeTarget} onChange={e=>setS({...s,onTimeTarget:Number(e.target.value)})}/></Field></div>
   <h3 className="eyebrow mt-5 mb-2">SLA targets by priority (hours)</h3>
   <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">{PRIORITIES.map(p=><Field key={p} label={p}><input type="number" min={1} className="input num" value={s.sla[p]} onChange={e=>setS({...s,sla:{...s.sla,[p]:Number(e.target.value)} as Record<Priority,number>})}/></Field>)}</div>
   <p className="text-[11.5px] text-ink-400 mt-2">These are reference targets for reports. Each record keeps the SLA target it was imported with.</p>
   <Err e={e}/><div className="flex gap-2 mt-4"><button className="btn btn-p" onClick={save}><Save size={15}/>Save settings</button><button className="btn" onClick={()=>setS(DEFAULT_SETTINGS)}>Reset to defaults</button></div></Panel>
  <Panel title="Backup and restore" sub={`${records.length} records stored in this browser`} className="mb-3">
   <p className="text-[13px] text-ink-300 mb-3">Data never leaves this browser. Download a backup to keep a copy or move it to another device.</p>
   <div className="flex flex-wrap gap-2"><button className="btn" onClick={()=>download(`opspulse-backup-${new Date().toISOString().slice(0,10)}.json`,backup(),'application/json')}><Download size={15}/>Download backup</button>
    <input ref={inp} id="restore" type="file" accept=".json,application/json" className="sr-only" onChange={e=>pick(e.target.files?.[0])}/><label htmlFor="restore" className="btn cursor-pointer"><Upload size={15}/>Restore from backup</label></div><Err e={re}/></Panel>
  <Panel title="Demo data">
   <div className="flex flex-wrap gap-2"><button className="btn" onClick={()=>setConf('restore')}><RotateCcw size={15}/>Restore sample dataset</button><button className="btn btn-d" onClick={()=>setConf('clear')}><Trash2 size={15}/>Clear all data</button></div></Panel>
  {conf&&<Confirm msg={conf==='clear'?'Delete ALL records stored in this browser?':'Replace all current data with the sample dataset?'} label={conf==='clear'?'Clear data':'Restore'} onNo={()=>setConf(null)} onYes={()=>{conf==='clear'?clearAll():restoreSample();setConf(null)}}/>}
 </div>}
