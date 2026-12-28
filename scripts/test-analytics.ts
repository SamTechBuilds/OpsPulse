// Tests for the analytics layer (period windows, SLA, aging, breaches, at-risk, scorecards, MIS pack).
import {Rec} from '../src/types';
import {windows,slaOf,slaByPriority,aging,breaches,atRisk,scorecards,misPack,weekly,backlog,delta} from '../src/lib/analytics';
import {sampleData} from '../src/lib/data';
let fail=0,n=0;const t=(name:string,ok:boolean,info='')=>{n++;if(!ok)fail++;console.log(ok?'PASS':'FAIL',name,info)};
const R=(o:Partial<Rec>):Rec=>({id:'x',title:'t',category:'c',employee:'e',department:'d',created:'2026-05-01',due:'2026-05-10',completed:'',status:'Pending',priority:'Medium',sla:null,resolution:null,...o});
const T='2026-06-01';
const set=[R({id:'a',created:'2026-05-25',status:'Completed',completed:'2026-05-26',sla:24,resolution:10,priority:'High'}),
 R({id:'b',created:'2026-05-20',status:'Completed',completed:'2026-05-24',sla:24,resolution:60,priority:'High',department:'x'}),
 R({id:'c',created:'2026-04-10',status:'Pending',due:'2026-04-20'}),R({id:'d',created:'2026-05-31',status:'In Progress',due:'2026-06-02'}),
 R({id:'e',created:'2026-03-01',status:'Completed',completed:'2026-03-02',sla:48,resolution:20})];
const w=windows(set,'30',T);t('window 30d current',w.cur.map(r=>r.id).join()==='a,b,d',w.cur.map(r=>r.id).join());t('window previous',w.prev.map(r=>r.id).join()==='c',w.prev.map(r=>r.id).join());
t('window all',windows(set,'all',T).cur.length===5&&windows(set,'all',T).prev.length===0);
const s=slaOf(set);t('SLA eligible + met',s.n===3&&s.met===2&&Math.abs((s.pct as number)-66.67)<0.01,JSON.stringify(s));
t('SLA none eligible = null',slaOf([R({})]).pct===null);
const hp=slaByPriority(set).find(x=>x.priority==='High')!;t('SLA by priority High 50%',hp.pct===50&&hp.n===2&&hp.avgRes===35,JSON.stringify(hp));
const ag=aging(set,T);t('aging counts open only',ag.reduce((a,b)=>a+b.total,0)===2);t('aging overdue bucket',ag.find(b=>b.bucket==='30+ d')!.overdue===1&&ag.find(b=>b.bucket==='0–2 d')!.onTrack===1,JSON.stringify(ag));
const br=breaches(set);t('breaches only missed SLA',br.length===1&&br[0].id==='b'&&br[0].over===36);
const ar=atRisk(set,T,2);t('at risk: overdue first, then due soon',ar.map(r=>r.id).join()==='c,d'&&ar[0].daysLeft<0,ar.map(r=>r.id+':'+r.daysLeft).join());
const sc=scorecards(set,'department',T);t('scorecards per dept',sc.length===2&&sc.find(x=>x.name==='d')!.total===4);
const mp=misPack(set,'2026-05',T);t('MIS pack month + previous',mp.cur.length===3&&mp.prevM==='2026-04'&&mp.prev.length===1&&mp.closedIn.length===2,`${mp.cur.length},${mp.prev.length},${mp.closedIn.length}`);
t('MIS pack January rolls back a year',misPack(set,'2026-01',T).prevM==='2025-12');
const wk=weekly(set,'2026-05-03','2026-06-01');t('weekly buckets cover window',wk.length===5&&wk.reduce((a,b)=>a+b.created,0)===3,JSON.stringify(wk.map(x=>x.created)));
const bl=backlog(set,'2026-05-03','2026-06-01');t('backlog at final week end',bl[bl.length-1].open===2,JSON.stringify(bl.map(x=>x.open)));
t('delta null-safe',delta(null,1)===null&&delta(5,2)===3);
const big=sampleData(120,T);t('sample data analytics run',scorecards(big,'employee',T).length>5&&aging(big,T).length===5&&slaByPriority(big).every(p=>p.n>0));
console.log(`\n${n-fail}/${n} passed`);if(fail)process.exit(1);
