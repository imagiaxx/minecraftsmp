'use client';
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {useSite,Ico,Head,Logo,Motd,useConfirm,readDemoState,DEMO_KEY} from '@/components/site';
import {forumStore} from '@/lib/forumClient';
import DEFAULTS from '@/lib/config';
import {rng,pk,ago,money,pathGet,MCC,TAGC} from '@/lib/util';

const V=[['overview','Overview','emerald'],['players','Players','pick'],['ranks','Ranks & store','diamond'],['posts','Announcements','booknews'],['votes','Vote sites','key'],['forum','Forum moderation','chat'],['config','Site settings','chest'],['console','Console','torch']];
const H=36e5;
const pad=n=>String(n).padStart(2,'0');

/* sample data generated once per page load */
function sample(C){const r=rng(2026),now=Date.now();
  const RANKS=['Member',...C.ranks.map(x=>x.name),'Moderator','Admin'];
  const players=['Castellan','Ashwyn','pebblebrain','Noctra_','KilnWorks','mossy_lane','BlockSmith','emberwick','Tidepool_','quartzfox','Rowan_Vale','glimmerjack','Hollow_Oak','sir_pixel','Brindle','voxelmoth'].map((n,i)=>({n,rank:i==0?'Admin':i==3?'Moderator':pk(RANKS.slice(0,5),r),ed:r()<.3?'Bedrock':'Java',hrs:Math.round(4+r()*420),seen:now-Math.round(r()*96)*H*(r()<.5?.02:1),st:r()<.55?'online':'offline'}));
  players.find(p=>p.n=='glimmerjack').st='muted';
  return{players,punish:[{n:'glimmerjack',type:'Mute',reason:'Spam in chat',dur:'1 day',by:'Castellan',at:now-5*H}]}}
function metrics(){const r=rng(7),now=Date.now();
  const hours=Array.from({length:24},(_,i)=>{const h=(new Date(now-(23-i)*H)).getHours();return{h,v:Math.round(60+70*Math.max(0,Math.sin((h-9)/24*Math.PI*2))+48*(h>=18&&h<=23?1:0)+r()*16)}});
  const weeks=Array.from({length:12},(_,i)=>({w:i,v:Math.round(520+i*38+r()*220)}));
  return{hours,weeks,peak:Math.max(...hours.map(x=>x.v))}}

export default function AdminApp({user}){
  const {C,setC,mode,toast,copy}=useSite();const router=useRouter();
  const [view,setView]=useState('overview');
  const [A,setA]=useState(null);       // demo players & punishments (browser only)
  const [M,setM]=useState(null);       // sample metrics
  const [ov,setOv]=useState({});       // config overrides
  const [ask,askEl]=useConfirm();
  const [log,setLog]=useState([]);
  const clog=useCallback((t,c='')=>{const d=new Date();setLog(l=>[...l.slice(-199),{k:Math.random(),ts:`${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`,t,c}])},[]);

  useEffect(()=>{
    const s=readDemoState();let a=s.players?{players:s.players,punish:s.punish||[]}:sample(C);setA(a);setM(metrics());
    if(mode=='demo')setOv(s.config||{});else fetch('/api/admin/config').then(r=>r.json()).then(d=>{if(d.overrides)setOv(d.overrides)}).catch(()=>{});
    ['Starting '+C.name+' server','Loading 3 worlds','Done (4.21s)! For help, type "help"'].forEach(t=>clog(t,'g'));
    const go=()=>{const h=location.hash.slice(1);setView(V.some(v=>v[0]==h)?h:'overview')};go();addEventListener('hashchange',go);return()=>removeEventListener('hashchange',go)
  },[]);// eslint-disable-line
  /* persist demo players/punishments (and, in demo mode, config overrides) */
  const persist=useCallback((a,o)=>{try{const s=readDemoState();s.players=a.players;s.punish=a.punish;if(mode=='demo')s.config=o;localStorage.setItem(DEMO_KEY,JSON.stringify(s))}catch(e){toast('Could not save','Browser storage is blocked','lock')}},[mode,toast]);
  const updA=fn=>setA(a=>{const n=fn({players:a.players.map(p=>({...p})),punish:a.punish.slice()});persist(n,ov);return n});
  /* save one or more top-level config keys */
  const saveCfg=async(patch,msg)=>{const next={...ov,...patch};
    if(mode=='live'){try{const r=await fetch('/api/admin/config',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify(patch)});const d=await r.json();if(!r.ok)throw new Error(d.error);setOv(d.overrides)}catch(e){toast("That didn't save",e.message||'Database error','lock');return false}}
    else{setOv(next);persist(A,next)}
    setC(c=>({...c,...patch}));if(msg)toast(...msg);return true};
  const resetCfg=async()=>{if(mode=='live'){const r=await fetch('/api/admin/config',{method:'DELETE'});if(!r.ok){toast("Couldn't reset",'Database error','lock');return}}else persist(A,{});setOv({});setC(DEFAULTS);toast('Settings reset','Back to lib/config.js defaults','chest')};
  useEffect(()=>{if(!A)return;const iv=setInterval(()=>{const p=pk(A.players.filter(x=>x.st!='banned'),Math.random);if(!p)return;const k=Math.random();
    if(k<.5)clog(`<${p.n}> ${pk(['anyone selling iron?','gg','where is the harbour warp','new build at /warp oakhold','who wants to raid the end later','thanks for the help!'],Math.random)}`);else if(k<.75)clog(`${p.n} joined the game`,'w');else clog(`${p.n} left the game`,'w')},6000);return()=>clearInterval(iv)},[A,clog]);

  if(!A||!M)return <div className="adm"><div className="app"><aside className="sb"/><div><main className="main"><p className="note">Loading panel…</p></main></div></div></div>;
  const bans=A.players.filter(p=>p.st=='banned').length;
  const live=mode=='live';
  const NOTE=<p className="note2">{live?<>Live mode: site settings, ranks, announcements and vote sites save to your database and update the public site for everyone. Players, sales, server health and the console are <b>sample data</b> until you connect your game server.</>:<>Demo mode (no database connected): players, sales and server numbers are sample data. Changes to site settings, ranks, announcements and vote sites are saved in <b>this browser only</b> and show on the site here. Add Supabase env vars on Vercel to make them permanent for everyone.</>}</p>;
  const props={C,A,M,updA,saveCfg,toast,clog,ask,NOTE,mode};
  return <div className="adm"><div className="app">
    <aside className="sb">
      <Link className="brand" href="/"><Logo/><span>{C.name}</span></Link>
      <div className="role"><Head name={user}/><div><b>{user}</b><span>Owner · {live?'signed in':'demo account'}</span></div></div>
      <nav className="mn" aria-label="Staff panel">{V.map(([id,t,i])=><a key={id} href={'#'+id} className={view==id?'on':undefined}><Ico n={i}/><span>{t}</span>{id=='players'&&bans>0&&<span className="ct">{bans}</span>}</a>)}</nav>
      <div className="foot"><a className="btn sm out" href="/">View site</a><a className="btn sm" href="/forums">Open forums</a><button className="btn sm" type="button" onClick={async()=>{await fetch('/api/admin/logout',{method:'POST'});router.push('/admin/login');router.refresh()}}>Sign out</button></div>
    </aside>
    <div>
      <header className="top"><h1>{V.find(x=>x[0]==view)[1]}</h1><span className="demo">{live?'Live database':'Demo panel'}</span><div className="sp"><button className="btn sm out" type="button" onClick={()=>copy(JSON.stringify(ov,null,2)||'{}','Config overrides')}>Copy config</button><a className="btn sm pri" href="/" target="_blank" rel="noopener">Preview site</a></div></header>
      <main className="main">
        {view=='overview'&&<Overview {...props}/>}
        {view=='players'&&<Players {...props}/>}
        {view=='ranks'&&<Ranks {...props}/>}
        {view=='posts'&&<Posts {...props}/>}
        {view=='votes'&&<Votes key={'v'+JSON.stringify(C.voteSites).length} {...props}/>}
        {view=='forum'&&<ForumMod {...props}/>}
        {view=='config'&&<Config key={'c'+Object.keys(ov).length} {...props} reset={()=>ask('Reset site settings?',live?'All overrides saved in the database will be cleared.':'All changes made in this panel will be cleared from this browser.',resetCfg,'Reset')}/>}
        {view=='console'&&<Console {...props} log={log} setLog={setLog}/>}
      </main>
    </div>
  </div>{askEl}</div>;
}

function Overview({C,A,M,NOTE}){
  const {hours,weeks,peak}=M;const rev=weeks.slice(-4).reduce((a,b)=>a+b.v,0),prev=weeks.slice(-8,-4).reduce((a,b)=>a+b.v,0),ch=Math.round((rev-prev)/prev*100);
  const feed=[['Ashwyn','bought Knight (lifetime)',12],['pebblebrain','voted on Minecraft-MP',25],['Castellan','muted glimmerjack (1 day)',300],['Tidepool_','joined for the first time',41],['KilnWorks','opened a Vote Key: 2 diamonds',63],['Noctra_','posted in Suggestions',95]];
  const mxw=Math.max(...weeks.map(x=>x.v));const [bt,setBt]=useState(null);const barsRef=useRef(null);
  return <>{NOTE}<div className="kpis">
    <div className="card kpi"><span className="k"><Ico n="dc"/>Online now</span><span className="v">{hours[23].v}</span><span className="d">of {C.maxPlayers} slots</span></div>
    <div className="card kpi"><span className="k"><Ico n="emerald"/>Peak today</span><span className="v">{peak}</span><span className="d">last 24 hours</span></div>
    <div className="card kpi"><span className="k"><Ico n="pick"/>New players</span><span className="v">37</span><span className="d"><b>+12%</b> vs yesterday</span></div>
    <div className="card kpi"><span className="k"><Ico n="key"/>Votes today</span><span className="v">412</span><span className="d">{C.voteSites.length} sites</span></div>
    <div className="card kpi"><span className="k"><Ico n="coin"/>Revenue, 4 weeks</span><span className="v">{money(C,rev).replace('.00','')}</span><span className="d"><b className={ch<0?'dn':''}>{ch>0?'+':''}{ch}%</b> vs prior 4 weeks</span></div></div>
  <div className="g2"><div className="card ch"><div className="chh"><h3>Players online fell overnight and peaked at {peak} this evening</h3><p>Last 24 hours · sample data</p></div><LineChart hours={hours} peak={peak}/></div>
    <div className="card pan health"><h3>Server health</h3>{[['TPS','19.8 / 20',99],['Memory','6.1 / 12 GB',51],['CPU','42%',42],['Disk','38 / 120 GB',32]].map(([l,v,p])=><div className="hrow" key={l}><div className="l"><span>{l}</span><b>{v}</b></div><div className="hb"><i style={{width:p+'%'}}/></div></div>)}<p className="hint" style={{fontSize:13,color:'#7f8893'}}>Uptime 3 d 4 h · sample data</p></div></div>
  <div className="g2"><div className="card ch"><div className="chh"><h3>Store revenue is {ch>=0?'up':'down'} {Math.abs(ch)}% on the previous four weeks</h3><p>Weekly, last 12 weeks · sample data</p></div>
    <div className="chart"><div className="wbars" ref={barsRef} onPointerLeave={()=>setBt(null)}>{weeks.map((w,i)=><div key={i} tabIndex={0} aria-label={`Week ${i+1}: ${money(C,w.v)}`} onPointerEnter={e=>setBt({i,el:e.currentTarget})} onFocus={e=>setBt({i,el:e.currentTarget})} onBlur={()=>setBt(null)}><i style={{height:w.v/mxw*100+'%'}}/></div>)}</div>
      <div className="tip" style={bt?{opacity:1,left:bt.el.offsetLeft+bt.el.offsetWidth/2,top:bt.el.offsetTop+bt.el.offsetHeight-bt.el.firstChild.offsetHeight}:undefined}>{bt&&<>{money(C,weeks[bt.i].v)}<span>Week {bt.i+1}</span></>}</div>
      <div className="bx">{weeks.map((w,i)=><span key={i}>{i%2?'':'W'+(i+1)}</span>)}</div></div></div>
    <div className="card pan"><h3 style={{marginBottom:10}}>Recent activity</h3><ul className="feed">{feed.map(([n,t,m])=><li key={n+t}><Head name={n}/><span><b style={{fontFamily:'var(--px)'}}>{n}</b> {t}</span><time>{m<60?m+' min':Math.round(m/60)+' h'} ago</time></li>)}</ul></div></div></>;
}
function LineChart({hours,peak}){
  const ref=useRef(null);const [W,setW]=useState(600);const [hi,setHi]=useState(null);
  useEffect(()=>{const ro=new ResizeObserver(()=>{if(ref.current)setW(ref.current.clientWidth||600)});ro.observe(ref.current);return()=>ro.disconnect()},[]);
  const Hh=240,pl=36,pr=8,pt=10,pb=26,mx=Math.ceil(peak/50)*50,X=i=>pl+(W-pl-pr)*i/23,Y=v=>pt+(Hh-pt-pb)*(1-v/mx);
  const pts=hours.map((d,i)=>`${X(i).toFixed(1)},${Y(d.v).toFixed(1)}`).join(' ');
  const move=e=>{const b=ref.current.getBoundingClientRect();setHi(Math.max(0,Math.min(23,Math.round((e.clientX-b.left-pl)/(W-pl-pr)*23))))};
  const d=hi!=null?hours[hi]:null;
  return <div className="chart"><svg ref={ref} viewBox={`0 0 ${W} ${Hh}`} role="img" aria-label="Players online per hour over the last 24 hours">
    {[0,mx/2,mx].map(v=><g key={v}><line x1={pl} x2={W-pr} y1={Y(v)} y2={Y(v)} stroke="#262a31" strokeWidth="1"/><text x={pl-8} y={Y(v)+4} textAnchor="end" fill="#7f8893" fontSize="12">{v}</text></g>)}
    {hours.map((h,i)=>i%4==3&&<text key={i} x={X(i)} y={Hh-6} textAnchor="middle" fill="#7f8893" fontSize="12">{pad(h.h)}:00</text>)}
    <polygon points={`${X(0)},${Y(0)} ${pts} ${X(23)},${Y(0)}`} fill="rgba(56,224,143,.12)"/><polyline points={pts} fill="none" stroke="#38e08f" strokeWidth="2" strokeLinejoin="round"/>
    {d&&<><line x1={X(hi)} x2={X(hi)} y1={pt} y2={Hh-pb} stroke="#7f8893" strokeWidth="1"/><circle cx={X(hi)} cy={Y(d.v)} r="5" fill="#38e08f" stroke="#1a1c22" strokeWidth="2"/></>}
    <rect x={pl} y="0" width={Math.max(0,W-pl-pr)} height={Hh} fill="transparent" onPointerMove={move} onPointerLeave={()=>setHi(null)}/></svg>
    <div className="tip" style={d?{opacity:1,left:X(hi),top:Y(d.v)}:undefined}>{d&&<>{d.v} players<span>{pad(d.h)}:00</span></>}</div></div>;
}

const stClass=s=>'stt '+(s=='online'?'on':s=='banned'?'ban':s=='muted'?'mute':'off');
function Players({C,A,updA,toast,clog}){
  const RANKS=['Member',...C.ranks.map(x=>x.name),'Moderator','Admin'];
  const [q,setQ]=useState('');const [f,setF]=useState('All');const dlg=useRef(null);const [pun,setPun]=useState(null);const [reason,setReason]=useState('');const [dur,setDur]=useState('7 days');
  const s=q.toLowerCase();const list=A.players.filter(p=>p.n.toLowerCase().includes(s)&&(f=='All'||(f=='Online'&&p.st=='online')||(f=='Staff'&&/Admin|Moderator/.test(p.rank))||(f=='Muted'&&p.st=='muted')||(f=='Banned'&&p.st=='banned')));
  const open=(p,type)=>{setPun({n:p.n,rank:p.rank,type});setReason('');dlg.current.showModal()};
  const setP=(n,patch)=>updA(a=>{Object.assign(a.players.find(x=>x.n==n),patch);return a});
  return <><div className="card pan"><div className="tools" style={{marginBottom:14}}><input className="inp" type="search" placeholder="Search players" aria-label="Search players" value={q} onChange={e=>setQ(e.target.value)} style={{flex:'1 1 220px'}}/>
      <div className="chips">{['All','Online','Staff','Muted','Banned'].map(x=><button key={x} className="chip" type="button" aria-pressed={x==f} onClick={()=>setF(x)}>{x}</button>)}</div></div>
    <div className="tw"><table className="tbl stack"><thead><tr><th>Player</th><th>Rank</th><th>Edition</th><th>Playtime</th><th>Last seen</th><th>Status</th><th>Actions</th></tr></thead><tbody>
      {list.length?list.map(p=><tr key={p.n}><td data-l="Player"><span className="pc"><Head name={p.n}/>{p.n}</span></td>
        <td data-l="Rank"><select aria-label={`Rank for ${p.n}`} value={p.rank} onChange={e=>{const v=e.target.value;setP(p.n,{rank:v});toast('Rank updated',`${p.n} is now ${v}`,'diamond');clog(`[Castellan] /lp user ${p.n} parent set ${v.toLowerCase()}`,'c')}}>{RANKS.map(x=><option key={x}>{x}</option>)}</select></td>
        <td data-l="Edition">{p.ed}</td><td data-l="Playtime">{p.hrs} h</td><td data-l="Last seen">{p.st=='online'?'Now':ago(p.seen)}</td><td data-l="Status"><span className={stClass(p.st)}>{p.st[0].toUpperCase()+p.st.slice(1)}</span></td>
        <td data-l="Actions"><div className="ab">{p.st=='online'&&<button className="mini" onClick={()=>open(p,'Kick')}>Kick</button>}
          {p.st=='muted'?<button className="mini" onClick={()=>{setP(p.n,{st:'offline'});toast('Player unmuted',p.n,'emerald');clog(`[Castellan] /unmute ${p.n}`,'c')}}>Unmute</button>:p.st!='banned'&&<button className="mini" onClick={()=>open(p,'Mute')}>Mute</button>}
          {p.st=='banned'?<button className="mini" onClick={()=>{setP(p.n,{st:'offline'});toast('Player unbanned',p.n,'emerald');clog(`[Castellan] /pardon ${p.n}`,'c')}}>Unban</button>:<button className="mini r" onClick={()=>open(p,'Ban')}>Ban</button>}</div></td></tr>)
      :<tr><td colSpan={7} style={{color:'var(--mute)'}}>No players match.</td></tr>}</tbody></table></div>
    <p className="note" style={{marginTop:10}}>Sample players · actions are simulated and saved in this browser</p></div>
  <div className="card pan"><h3 style={{marginBottom:12}}>Punishment log</h3><div className="lst">{A.punish.length?A.punish.slice().reverse().map((x,i)=><div className="li" key={i}><div><b>{x.type} · {x.n}</b><p>{x.reason} · {x.dur} · by {x.by} · {ago(x.at)}</p></div><Head name={x.n}/></div>):<p className="note">No punishments yet.</p>}</div></div>
  <dialog ref={dlg} aria-labelledby="punT"><form className="dl" method="dialog" onSubmit={e=>{if(e.nativeEvent.submitter?.value=='cancel')return;const r=reason.trim();if(!r||!pun){e.preventDefault();return}
      const {n,type}=pun,d=type=='Kick'?'—':dur;updA(a=>{a.punish.push({n,type,reason:r,dur:d,by:'Castellan',at:Date.now()});const p=a.players.find(x=>x.n==n);if(type=='Ban')p.st='banned';if(type=='Mute')p.st='muted';if(type=='Kick'){p.st='offline';p.seen=Date.now()}return a});
      toast(`${type} applied`,`${n}: ${r}`,type=='Ban'?'lock':'pick');clog(`[Castellan] /${type.toLowerCase()} ${n} ${r}`,'c')}}>
    <h3 id="punT">{pun?`${pun.type} ${pun.n}`:''}</h3>{pun&&<div className="pc"><Head name={pun.n}/>{pun.n} · {pun.rank}</div>}
    <label htmlFor="punR">Reason<input id="punR" maxLength={80} placeholder="e.g. Griefing at spawn" required value={reason} onChange={e=>setReason(e.target.value)}/></label>
    {pun?.type!='Kick'&&<label htmlFor="punD">Duration<select id="punD" className="inp" value={dur} onChange={e=>setDur(e.target.value)}>{['1 hour','1 day','7 days','30 days','Permanent'].map(x=><option key={x}>{x}</option>)}</select></label>}
    <div className="row" style={{display:'flex',gap:10,justifyContent:'flex-end'}}><button className="btn" value="cancel" formNoValidate>Cancel</button><button className="btn pri" value="ok">Confirm</button></div></form></dialog></>;
}

function Ranks({C,saveCfg,NOTE}){
  const now=useMemo(()=>Date.now(),[]);
  return <>{NOTE}<div className="g2e">{C.ranks.map((k,i)=><form key={i+k.name+k.monthly+k.lifetime} className="card pan rk" style={{'--rc':k.color}} onSubmit={e=>{e.preventDefault();const el=e.currentTarget.elements,v=n=>el[n].value;const rk=C.ranks.map(x=>({...x}));const old=rk[i].name;
      rk[i]={...rk[i],name:v('name').trim()||old,color:v('color'),monthly:Math.max(0,+v('monthly')||0),lifetime:Math.max(0,+v('lifetime')||0),perks:v('perks').split('\n').map(s=>s.trim()).filter(Boolean),featured:v('featured').trim()||undefined};
      if(rk[i].name!==old)rk.forEach(x=>{if(x.inherit==old)x.inherit=rk[i].name});saveCfg({ranks:rk},['Rank saved',`${rk[i].name}: ${money(C,rk[i].monthly)}/mo`,'diamond'])}}>
    <div className="hrow2"><Ico n={k.icon}/><h3 style={{color:k.color}}>{k.name}</h3></div>
    <div className="fields"><div className="f"><label htmlFor={'rn'+i}>Name</label><input id={'rn'+i} name="name" defaultValue={k.name} maxLength={20}/></div><div className="f"><label htmlFor={'rc'+i}>Colour</label><input id={'rc'+i} name="color" type="color" defaultValue={k.color} style={{padding:4,height:44}}/></div>
      <div className="f"><label htmlFor={'rm'+i}>Monthly ({C.currency})</label><input id={'rm'+i} name="monthly" type="number" min="0" step="0.01" defaultValue={k.monthly}/></div><div className="f"><label htmlFor={'rl'+i}>Lifetime ({C.currency})</label><input id={'rl'+i} name="lifetime" type="number" min="0" step="0.01" defaultValue={k.lifetime}/></div>
      <div className="f w"><label htmlFor={'rp'+i}>Perks, one per line</label><textarea id={'rp'+i} name="perks" rows={5} defaultValue={k.perks.join('\n')}/></div>
      <div className="f"><label htmlFor={'rf'+i}>Badge (optional)</label><input id={'rf'+i} name="featured" defaultValue={k.featured||''} maxLength={14} placeholder="e.g. Popular"/></div></div>
    <button className="btn sm pri" type="submit">Save {k.name}</button></form>)}</div>
  <div className="card pan"><h3 style={{marginBottom:12}}>Recent purchases</h3><div className="tw"><table className="tbl stack"><thead><tr><th>Player</th><th>Item</th><th>Amount</th><th>When</th></tr></thead><tbody>
    {[['Ashwyn',1,'lifetime',.2],['Tidepool_',0,'monthly',3],['Rowan_Vale',2,'monthly',7],['emberwick',3,'lifetime',26],['sir_pixel',0,'monthly',30]].map(([n,ri,pl,h])=>{const k=C.ranks[ri]||C.ranks[0];return <tr key={n}><td data-l="Player"><span className="pc"><Head name={n}/>{n}</span></td><td data-l="Item">{k.name} ({pl})</td><td data-l="Amount">{money(C,k[pl])}</td><td data-l="When">{ago(now-h*H)}</td></tr>})}
  </tbody></table></div><p className="note" style={{marginTop:10}}>Sample purchases</p></div></>;
}

function Posts({C,saveCfg,ask,NOTE,toast}){
  const [ed,setEd]=useState(-1);const n=ed>=0?C.news[ed]:{tag:'Update',date:new Date().toLocaleDateString('en-CA'),title:'',text:''};
  return <>{NOTE}<div className="g2"><div className="card pan"><div className="chh"><h3>Published posts</h3><p>{C.news.length} on the site · newest first is featured</p></div>
    <div className="lst">{C.news.map((x,i)=><div className="li" key={i}><div><b><span className="pt" style={{'--tc':TAGC[x.tag]||'#ccc'}}>{x.tag}</span>{x.title}</b><p>{x.date} · {String(x.text).slice(0,90)}{String(x.text).length>90?'…':''}</p></div>
      <div className="ab"><button className="mini" onClick={()=>setEd(i)}>Edit</button><button className="mini r" onClick={()=>ask('Delete this post?',`“${x.title}” will be removed from the site.`,()=>{const l=C.news.slice();l.splice(i,1);saveCfg({news:l},['Post deleted','','emerald']);setEd(-1)})}>Delete</button></div></div>)}</div></div>
  <form key={ed} className="card pan" style={{display:'grid',gap:14}} onSubmit={async e=>{e.preventDefault();const el=e.currentTarget.elements;const p={tag:el.tag.value,date:el.date.value||new Date().toLocaleDateString('en-CA'),title:el.title.value.trim(),text:el.text.value.trim()};if(!p.title||!p.text)return;
      const l=C.news.slice();if(ed>=0)l[ed]={...l[ed],...p};else l.unshift({...p,url:'/#news',i:'booknews',t:'stone'});if(await saveCfg({news:l},[ed>=0?'Post updated':'Post published',p.title,'booknews']))setEd(-1)}}>
    <h3>{ed>=0?'Edit post':'New post'}</h3>
    <div className="fields"><div className="f"><label htmlFor="nwT">Tag</label><select id="nwT" name="tag" defaultValue={n.tag}>{Object.keys(TAGC).map(t=><option key={t}>{t}</option>)}</select></div><div className="f"><label htmlFor="nwD">Date</label><input id="nwD" name="date" type="date" defaultValue={n.date}/></div>
      <div className="f w"><label htmlFor="nwH">Title</label><input id="nwH" name="title" maxLength={80} required defaultValue={n.title}/></div><div className="f w"><label htmlFor="nwX">Text</label><textarea id="nwX" name="text" rows={5} maxLength={400} required defaultValue={n.text}/></div></div>
    <div className="ab">{ed>=0&&<button className="btn sm" type="button" onClick={()=>setEd(-1)}>Cancel</button>}<button className="btn sm pri" type="submit">{ed>=0?'Save changes':'Publish'}</button></div></form></div></>;
}

function Votes({C,saveCfg,NOTE}){
  const [rows,setRows]=useState(()=>C.voteSites.map((v,i)=>({...v,k:i})));const set=(k,f,v)=>setRows(r=>r.map(x=>x.k==k?{...x,[f]:v}:x));
  return <>{NOTE}<form className="card pan" style={{display:'grid',gap:14}} onSubmit={e=>{e.preventDefault();const l=rows.map(({name,url,reward})=>({name:name.trim(),url:url.trim(),reward:reward.trim()})).filter(x=>x.name&&/^https?:\/\//.test(x.url));saveCfg({voteSites:l},['Vote sites saved',`${l.length} sites`,'key'])}}>
    <div className="chh"><h3>Vote sites</h3><p>Shown in the Vote section, in this order. Rows without a name or an http(s) link are skipped.</p></div>
    <div className="vs" style={{font:'500 14px var(--px)',color:'var(--mute)'}}><span>Name</span><span>Vote link</span><span>Reward text</span><span/></div>
    <div style={{display:'grid',gap:10}}>{rows.map(v=><div className="vs" key={v.k}><input aria-label="Site name" value={v.name} maxLength={40} onChange={e=>set(v.k,'name',e.target.value)}/><input aria-label="Vote link" type="url" value={v.url} onChange={e=>set(v.k,'url',e.target.value)}/><input aria-label="Reward" value={v.reward} maxLength={60} onChange={e=>set(v.k,'reward',e.target.value)}/><button className="mini r" type="button" aria-label="Remove" onClick={()=>setRows(r=>r.filter(x=>x.k!=v.k))}>Remove</button></div>)}</div>
    <div className="ab"><button className="btn sm" type="button" onClick={()=>setRows(r=>[...r,{name:'',url:'https://',reward:'Vote key',k:Date.now()}])}>Add site</button><button className="btn sm pri" type="submit">Save vote sites</button></div></form></>;
}

function ForumMod({C,mode,toast,ask}){
  const [ts,setTs]=useState(null);const [st,setSt]=useState(null);
  useEffect(()=>{const s=forumStore(mode);setSt(s);return s.threads(setTs,()=>setTs([]))},[mode]);
  const cat=Object.fromEntries(C.forums.map(f=>[f.id,f.n]));const fail=e=>toast("That didn't save",e?.message||'Please try again','lock');
  return <div className="card pan"><div className="chh"><h3>Threads</h3><p>{mode=='live'?'Live forum · your actions apply for everyone':'Demo forum · saved in this browser'}</p></div>
    <div className="tw"><table className="tbl stack"><thead><tr><th>Thread</th><th>Category</th><th>Author</th><th>Replies</th><th>Last activity</th><th>Actions</th></tr></thead><tbody>
      {ts===null?<tr><td colSpan={6} style={{color:'var(--mute)'}}>Loading threads…</td></tr>:ts.length?ts.map(t=><tr key={t.id}>
        <td data-l="Thread"><Link href={`/forums/t/${t.id}`} style={{color:'#fff',fontFamily:'var(--px)',textDecoration:'none'}}>{t.pinned&&<><span className="stt mute">Pinned</span> </>}{t.locked&&<><span className="stt off">Locked</span> </>}{t.title}</Link></td>
        <td data-l="Category">{cat[t.cat]||t.cat}</td><td data-l="Author"><span className="pc"><Head name={t.mc||'?'}/>{t.mc}</span></td><td data-l="Replies">{Number(t.replies)||0}</td><td data-l="Last activity">{ago(Number(t.last))}</td>
        <td data-l="Actions"><div className="ab"><button className="mini" onClick={()=>st.updThread(t.id,{pinned:!t.pinned}).then(()=>toast(t.pinned?'Unpinned':'Pinned',t.title,'emerald'),fail)}>{t.pinned?'Unpin':'Pin'}</button>
          <button className="mini" onClick={()=>st.updThread(t.id,{locked:!t.locked}).then(()=>toast(t.locked?'Unlocked':'Locked',t.title,'emerald'),fail)}>{t.locked?'Unlock':'Lock'}</button>
          <button className="mini r" onClick={()=>ask('Delete this thread?',`“${t.title}” and its replies will be removed for everyone.`,()=>st.delThread(t.id).then(()=>toast('Thread deleted',t.title,'emerald'),fail))}>Delete</button></div></td></tr>)
      :<tr><td colSpan={6} style={{color:'var(--mute)'}}>No threads yet.</td></tr>}</tbody></table></div></div>;
}

const CF=[['name','Server name'],['season','Season badge'],['headline','Headline','w'],['sub','Intro text','w','ta'],['javaIp','Java address'],['bedrockIp','Bedrock address'],['bedrockPort','Bedrock port'],['region','Region'],['version.label','Version label'],['version.java','Java versions'],['maxPlayers','Max players','','num'],['players','Player count (when live status is off)','','num'],['motd.0','MOTD line 1 (§ colour codes)','w'],['motd.1','MOTD line 2','w'],['storeUrl','Store link','w'],['discord.url','Discord invite','w']];
function Config({C,saveCfg,NOTE,reset}){
  const [v,setV]=useState(()=>Object.fromEntries(CF.map(([k])=>[k,String(pathGet(C,k)??'')])));
  const submit=e=>{e.preventDefault();const patch={};
    for(const [k,,,t] of CF){const val=t=='num'?Math.max(0,+v[k]||0):v[k];const [a,b]=k.split('.');
      if(b==null)patch[a]=val;else{const base=patch[a]||(Array.isArray(C[a])?C[a].slice():{...C[a]});base[b]=val;patch[a]=base}}
    saveCfg(patch,['Settings saved','Open the site to see them','chest'])};
  return <>{NOTE}<div className="g2"><form className="card pan" style={{display:'grid',gap:16}} onSubmit={submit}><h3>Site settings</h3>
    <div className="fields">{CF.map(([k,l,w,t],i)=><div key={k} className={'f'+(w?' w':'')}><label htmlFor={'cf'+i}>{l}</label>{t=='ta'?<textarea id={'cf'+i} rows={3} value={v[k]} onChange={e=>setV(s=>({...s,[k]:e.target.value}))}/>:<input id={'cf'+i} type={t=='num'?'number':'text'} min={t=='num'?0:undefined} value={v[k]} onChange={e=>setV(s=>({...s,[k]:e.target.value}))}/>}</div>)}</div>
    <div className="ab"><button className="btn sm pri" type="submit">Save settings</button><button className="btn sm" type="button" onClick={reset}>Reset to defaults</button></div></form>
  <div style={{display:'grid',gap:20,alignContent:'start'}}><div className="card pan"><h3 style={{marginBottom:12}}>Server list preview</h3>
      <div className="prev"><Logo className=""/><div><div className="nm">{v.name}</div><div className="motd"><span><Motd text={v['motd.0']}/></span><span><Motd text={v['motd.1']}/></span></div></div><div style={{font:'500 15px var(--px)',color:'#aaa'}}>{v.players}/{v.maxPlayers}</div></div>
      <p className="note" style={{marginTop:10}}>How the server appears in the multiplayer list</p></div>
    <div className="card pan"><h3 style={{marginBottom:8}}>Colour codes</h3><p style={{font:'500 15px/1.8 var(--px)'}}>{Object.entries(MCC).map(([k,c])=><span key={k} style={{color:c,background:'#0c0d10',padding:'1px 6px',marginRight:4,display:'inline-block'}}>§{k}</span>)}<span style={{background:'#0c0d10',padding:'1px 6px',fontWeight:700}}>§l bold</span></p></div></div></div></>;
}

function Console({C,A,updA,clog,log,setLog}){
  const [cmd,setCmd]=useState('');const con=useRef(null);const inp=useRef(null);
  useEffect(()=>{if(con.current)con.current.scrollTop=con.current.scrollHeight},[log]);useEffect(()=>{inp.current?.focus()},[]);
  const run=s=>{clog('> '+s,'c');const [c,...a]=s.trim().split(/\s+/),arg=a.join(' '),find=n=>A.players.find(p=>p.n.toLowerCase()==String(n||'').toLowerCase());
    if(c=='help')clog('Commands: list, tps, say <message>, kick <player>, ban <player>, pardon <player>, clear');
    else if(c=='list'){const on=A.players.filter(p=>p.st=='online'||p.st=='muted');clog(`There are ${on.length} of a max of ${C.maxPlayers} players online: ${on.map(p=>p.n).join(', ')}`)}
    else if(c=='tps')clog('TPS from last 1m, 5m, 15m: 19.9, 19.8, 19.8','g');
    else if(c=='say')clog(`[Server] ${arg}`,'w');
    else if(c=='clear')setLog([]);
    else if(c=='kick'||c=='ban'||c=='pardon'){const p=find(a[0]);if(!p){clog(`No player was found: ${a[0]||''}`,'e');return}
      updA(x=>{const q=x.players.find(y=>y.n==p.n);if(c=='kick'){q.st='offline';q.seen=Date.now()}if(c=='ban'){q.st='banned';x.punish.push({n:q.n,type:'Ban',reason:a.slice(1).join(' ')||'Banned by an operator',dur:'Permanent',by:'Console',at:Date.now()})}if(c=='pardon')q.st='offline';return x});
      clog(c=='kick'?`Kicked ${p.n}: Kicked by an operator`:c=='ban'?`Banned ${p.n}`:`Unbanned ${p.n}`)}
    else if(c)clog(`Unknown command "${c}". Type "help" for help.`,'e')};
  return <div className="card pan"><div className="chh"><h3>Console</h3><p>Mock console · try help, list, tps, say, kick, ban, clear</p></div>
    <div className="con" ref={con} role="log" aria-live="polite">{log.map(l=><div key={l.k}><span className="t">[{l.ts}]</span> <span className={l.c}>{l.t}</span></div>)}</div>
    <form className="cin" onSubmit={e=>{e.preventDefault();if(cmd.trim())run(cmd);setCmd('')}}><label htmlFor="cmd" className="hint" style={{alignSelf:'center',font:'600 20px ui-monospace,monospace',color:'var(--em)'}}>&gt;</label><input id="cmd" ref={inp} autoComplete="off" spellCheck="false" placeholder="Type a command" value={cmd} onChange={e=>setCmd(e.target.value)}/><button className="btn sm pri" type="submit">Run</button></form></div>;
}
