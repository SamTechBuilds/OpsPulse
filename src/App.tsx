import {BrowserRouter,Routes,Route,NavLink,Navigate,useLocation} from 'react-router-dom';
import {LayoutDashboard,ShieldCheck,Users,Table2,Upload,FileBarChart2,Settings as Cog} from 'lucide-react';
import {useEffect} from 'react';
import {Provider,useApp} from './lib/store';
import Overview from './pages/Overview';import Sla from './pages/Sla';import Teams from './pages/Teams';import Records from './pages/Records';
import ImportPage from './pages/Import';import Reports from './pages/Reports';import SettingsPage from './pages/Settings';
const NAV=[['/','Overview',LayoutDashboard],['/sla','SLA & Aging',ShieldCheck],['/teams','Teams',Users],['/records','Records',Table2],['/import','Import',Upload],['/reports','MIS Reports',FileBarChart2],['/settings','Settings',Cog]] as const;
const TITLES:Record<string,string>=Object.fromEntries(NAV.map(([p,l])=>[p,l]));
function Shell(){const {toasts,settings}=useApp();const loc=useLocation();
 useEffect(()=>{document.title=`${TITLES[loc.pathname]||'OpsPulse'} · OpsPulse MIS`;window.scrollTo(0,0)},[loc.pathname]);
 return <div className="min-h-screen flex flex-col">
  <header className="no-print sticky top-0 z-40 bg-ink-950/95 backdrop-blur border-b border-ink-700">
   <div className="max-w-[1320px] mx-auto px-4 flex items-center gap-4 h-14">
    <NavLink to="/" className="flex items-center gap-2.5 shrink-0" aria-label="OpsPulse MIS home">
     <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#122139"/><path d="M5 18h5l3-8 5 14 3-6h6" fill="none" stroke="#22d3ee" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
     <span className="leading-tight"><span className="block text-[14px] font-semibold text-ink-100 tracking-tight">OpsPulse <span className="text-signal">MIS</span></span><span className="block text-[10.5px] text-ink-400">{settings.org}</span></span></NavLink>
    <span className="hidden md:inline-flex chip bg-warn/10 text-warn border border-warn/20 ml-auto">Demo · data stays in this browser</span>
   </div>
   <nav aria-label="Main" className="max-w-[1320px] mx-auto px-2 md:px-4 flex overflow-x-auto [scrollbar-width:none] border-t border-ink-800">
    {NAV.map(([to,l,I])=><NavLink key={to} to={to} end={to==='/'} className={({isActive})=>`tab ${isActive?'tab-on':''}`}><I size={15} aria-hidden="true"/>{l}</NavLink>)}</nav>
  </header>
  <main className="flex-1 w-full max-w-[1320px] mx-auto px-3 md:px-4 py-5 md:py-7">
   <Routes><Route path="/" element={<Overview/>}/><Route path="/sla" element={<Sla/>}/><Route path="/teams" element={<Teams/>}/><Route path="/records" element={<Records/>}/>
    <Route path="/import" element={<ImportPage/>}/><Route path="/reports" element={<Reports/>}/><Route path="/settings" element={<SettingsPage/>}/><Route path="*" element={<Navigate to="/"/>}/></Routes></main>
  <footer className="no-print border-t border-ink-800 text-[11.5px] text-ink-400"><div className="max-w-[1320px] mx-auto px-4 py-4 flex flex-wrap gap-x-4 gap-y-1 justify-between">
   <span>OpsPulse MIS · a live demo built by <a className="text-ink-200 hover:text-signal underline-offset-2 hover:underline" href="https://www.samtechbuilds.com/services/business-dashboard-development/" target="_blank" rel="noopener">Sam Tech Builds</a></span>
   <span>All sample data is fictional. Nothing leaves your browser.</span></div></footer>
  <div className="fixed bottom-4 right-4 z-[60] space-y-2 no-print" aria-live="polite">{toasts.map(t=><div key={t.id} className={`px-3.5 py-2 rounded-md border text-[13px] shadow-panel ${t.k==='err'?'bg-ink-850 border-bad/50 text-bad':t.k==='warn'?'bg-ink-850 border-warn/50 text-warn':'bg-ink-850 border-signal/40 text-ink-100'}`}>{t.m}</div>)}</div></div>}
export default function App(){return <Provider><BrowserRouter><Shell/></BrowserRouter></Provider>}
