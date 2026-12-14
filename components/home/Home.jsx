'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import {useSite,Ico,Logo,Iso,Nav,Footer,Motd,fmt} from '@/components/site';
import {rng,money,ld,TAGC} from '@/lib/util';

const SEC=[['home','Spawn','grass'],['play','Info hall','pick'],['vote','Voting grove','key'],['store','Market','diamond'],['community','Town square','bell'],['news','Notice board','booknews']];
const heroA=()=>innerWidth<600?14:20;
const RM=()=>typeof matchMedia!='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const fireflies=(()=>{const r=rng(9);return Array.from({length:12},()=>({left:(r()*100).toFixed(1)+'%',top:(20+r()*70).toFixed(1)+'%',animationDelay:(-r()*6).toFixed(1)+'s',animationDuration:(4+r()*5).toFixed(1)+'s'}))})();

export default function Home(){
  const {C}=useSite();
  const [act,setAct]=useState(0);
  const xpTop=useRef(null),xpb=useRef(null),hlab=useRef(null),hud=useRef(null);
  const hero=useRef(null),sky=useRef(null),moon=useRef(null),clouds=useRef(null),far=useRef(null),near=useRef(null);
  const actRef=useRef(0);actRef.current=act;

  /* scroll spy, xp bar, HUD, parallax, number-key shortcuts */
  useEffect(()=>{
    const rm=RM();const go=id=>document.getElementById(id)?.scrollIntoView({behavior:rm?'auto':'smooth'});
    const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const i=SEC.findIndex(s=>s[0]==e.target.id);if(i>=0)setAct(i)}}),{rootMargin:'-45% 0px -50% 0px'});
    SEC.forEach(s=>{const el=document.getElementById(s[0]);if(el)spy.observe(el)});
    const byId=id=>({get current(){return document.getElementById(id)}});
    const par=[[sky,.45],[moon,.6],[clouds,.5],[byId('fi1'),.38],[byId('fi2'),.3],[far,.22]];
    let mx=0,my=0,tick=false;
    function frame(){tick=false;const y=scrollY,H=document.documentElement.scrollHeight-innerHeight,p=H>0?Math.min(1,y/H):0;
      if(xpb.current)xpb.current.style.width=(p*100)+'%';if(xpTop.current)xpTop.current.style.width=(p*100)+'%';
      if(hlab.current)hlab.current.textContent=`${SEC[actRef.current][1]} · Y ${Math.round(64-p*128)}`;
      const hh=hero.current?hero.current.offsetHeight:800;
      hud.current?.classList.toggle('show',y>hh*.55);
      if(!rm&&y<hh+100){for(const [r,f] of par)if(r.current)r.current.style.transform=`translate3d(${(mx*f*-18).toFixed(1)}px,${(y*f).toFixed(1)}px,0)`}}
    const req=()=>{if(!tick){tick=true;requestAnimationFrame(frame)}};
    const pm=e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;req()};
    const kd=e=>{if(e.target.closest('input,textarea,dialog,select')||e.metaKey||e.ctrlKey||e.altKey)return;const n=+e.key;if(n>=1&&n<=SEC.length)go(SEC[n-1][0])};
    addEventListener('scroll',req,{passive:true});addEventListener('keydown',kd);const h=hero.current;if(!rm&&h)h.addEventListener('pointermove',pm);frame();
    return()=>{spy.disconnect();removeEventListener('scroll',req);removeEventListener('keydown',kd);if(h)h.removeEventListener('pointermove',pm)}
  },[]);
  useEffect(()=>{if(hlab.current)hlab.current.textContent=hlab.current.textContent.replace(/^[^·]*/,SEC[act][1]+' ')},[act]);

  /* hero scene */
  const [cl,setCl]=useState([]);
  useEffect(()=>{let off=false,lastW=innerWidth,t;
    import('@/lib/voxel').then(v=>{if(off)return;v.drawSkyScene(sky.current,moon.current);v.drawGround(far.current,near.current,innerWidth<900);setCl(v.cloudCanvases())});
    const rs=()=>{clearTimeout(t);t=setTimeout(()=>{if(innerWidth!==lastW){lastW=innerWidth;import('@/lib/voxel').then(v=>{v.drawSkyScene(sky.current,moon.current);v.drawGround(far.current,near.current,innerWidth<900)})}},200)};
    addEventListener('resize',rs);return()=>{off=true;removeEventListener('resize',rs)}},[]);

  const go=id=>document.getElementById(id)?.scrollIntoView({behavior:RM()?'auto':'smooth'});
  return <>
    <Nav active={SEC[act][0]} onNav={<div className="xpt"><i ref={xpTop}/></div>}/>
    <main>
      <section className="hero" id="home" data-name="Spawn" ref={hero}>
        <canvas id="sky" ref={sky}/>
        <canvas id="moon" ref={moon} width="20" height="20"/>
        <div className="lay clouds" id="clouds" ref={clouds}>{cl.map((c,i)=><img key={i} className="cl" src={c.src} alt="" style={{width:c.w,top:c.top+'%',animationDuration:c.dur+'s',animationDelay:c.delay+'s'}}/>)}</div>
        <Iso className="fi" id="fi1" kind="cherry" seed={91} n={8} a={9} tint="rgba(18,44,62,.55)"/>
        <Iso className="fi" id="fi2" kind="snow" seed={92} n={8} a={8} tint="rgba(18,48,64,.55)"/>
        <canvas id="far" ref={far}/>
        <canvas id="near" ref={near}/>
        <Hero/>
      </section>
      <Info/>
      <div className="strata s1" aria-hidden="true"/>
      <Vote/>
      <div className="strata s2" aria-hidden="true"/>
      <Store/>
      <div className="strata s3" aria-hidden="true"/>
      <Community/>
      <div className="strata s4" aria-hidden="true"/>
      <News/>
    </main>
    <Footer/>
    <div className="hud" id="hud" ref={hud}><span className="hlab" ref={hlab}>Spawn · Y 64</span><div className="hxp"><div className="xb"><i ref={xpb}/></div><b>{act}</b></div>
      <nav className="hotbar" aria-label="Jump to section">{Array.from({length:9},(_,i)=>{const s=SEC[i];return s?<button key={i} type="button" className={i==act?'on':undefined} title={`${s[1]} (${i+1})`} aria-label={s[1]} onClick={()=>go(s[0])}>{s[2]=='grass'?<Logo className="hb"/>:<Ico n={s[2]}/>}</button>:<button key={i} type="button" disabled aria-hidden="true" tabIndex={-1}/>})}</nav></div>
  </>;
}

function Hero(){
  const {C,players,copy}=useSite();
  return <div className="hin">
    <div className="htxt">
      <div className="logo"><Logo/><span>{C.name}</span></div>
      <span className="season"><i className="dot"/><span>{C.season}</span></span>
      <h1>{C.headline}</h1>
      <p className="sub">{C.sub}</p>
      <div className="ctas">
        <button className="btn pri lg" type="button" onClick={()=>{copy(C.javaIp,'Server IP');document.getElementById('play')?.scrollIntoView({behavior:RM()?'auto':'smooth'})}}>Play now</button>
        <button className="ip" type="button" onClick={()=>copy(C.javaIp,'Server IP')}><Ico n="copy"/><span><b>{C.javaIp}</b><small>Click to copy the server IP</small></span></button>
      </div>
      <div className="compat">
        <span className="tag j"><i/>Java {C.version.java}</span>
        <span className="tag b"><i/>Bedrock · port {C.bedrockPort}</span>
        <span className="tag live"><i className="dot"/><span><b>{fmt(players.n)}</b> players online</span></span>
      </div>
    </div>
    <HeroIsle/>
  </div>;
}
function HeroIsle(){
  const par=useRef(null);
  /* island parallax */
  useEffect(()=>{const el=par.current;if(!el)return;const rm=RM();if(rm)return;let mx=0,my=0,tick=false;const hero=document.getElementById('home');
    const f=()=>{tick=false;const y=scrollY;if(y<(hero?.offsetHeight||800)+100)el.style.transform=`translate3d(${(mx*-14).toFixed(1)}px,${(y*-.1+my*-8).toFixed(1)}px,0)`};
    const req=()=>{if(!tick){tick=true;requestAnimationFrame(f)}};const pm=e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;req()};
    addEventListener('scroll',req,{passive:true});hero?.addEventListener('pointermove',pm);return()=>{removeEventListener('scroll',req);hero?.removeEventListener('pointermove',pm)}},[]);
  return <div className="isle"><div className="par" ref={par}><div className="bob"><Iso id="isle" kind="castle" a={heroA} tint="rgba(20,45,90,.16)" label="Voxel floating island with a gray stone castle, oak trees and a waterfall"/></div></div>
    <div className="ff">{fireflies.map((s,i)=><i key={i} style={s}/>)}</div></div>;
}

function Sh({icon,lab,title,children}){return <div className="sh rv"><span className="lab"><Ico n={icon}/>{lab}</span><h2>{title}</h2><p>{children}</p></div>}

function Info(){
  const {C,players,copy}=useSite();const [ed,setEd]=useState('java');
  const CopyBtn=({v,l})=><button className="btn sm out cp" type="button" onClick={()=>copy(v,l)}><Ico n="copy"/>Copy</button>;
  const STEPS={java:[<>Open Minecraft: Java Edition ({C.version.java}) and click <b>Multiplayer</b>.</>,<>Click <b>Add Server</b> and paste <code>{C.javaIp}</code> into Server Address.</>,<>Press <b>Done</b>, then double-click <b>{C.name}</b> to join.</>],
    bed:[<>Open Minecraft (Bedrock) and go to <b>Play</b>, then the <b>Servers</b> tab.</>,<>Scroll to the bottom and tap <b>Add Server</b>.</>,<>Enter <code>{C.bedrockIp}</code> with port <code>{C.bedrockPort}</code>, save, and join.</>]};
  const TIPS={java:'Crossplay is on: Java and Bedrock players share the same world, chat and economy.',bed:'On console, servers outside the featured list need a DNS workaround such as BedrockConnect.'};
  return <section className="band" id="play" data-name="Info hall"><div className="wrap">
    <Sh icon="pick" lab="Server info" title="Everything you need to jump in">One address for Java, one for Bedrock, same world. Add it once and you're a double-click away from your base.</Sh>
    <div className="ig">
      <div>
        <div className="card entry rv"><Logo className=""/><div><div className="nm">{C.name}</div><div className="motd">{C.motd.map((l,i)=><span key={i}><Motd text={l}/></span>)}</div></div>
          <div className="ping"><span><b>{fmt(players.n)}</b>/{fmt(players.m)}</span><span className="bars" aria-label="Good connection">{[4,7,10,13,16].map(h=><i key={h} style={{height:h}}/>)}</span></div></div>
        <div className="stats">
          <div className="card stat rv"><span className="k"><Ico n="pick"/>Version</span><span className="v">{C.version.label}</span><span className="s">Java {C.version.java} · Bedrock {C.version.bedrock}</span></div>
          <div className="card stat rv"><span className="k"><Ico n="dc"/>Players online</span><span className="v">{fmt(players.n)} / {fmt(players.m)}</span><div className="meter"><i style={{width:Math.min(100,players.n/players.m*100)+'%'}}/></div><span className="s">{C.region}{C.liveStatus?'':' · sample count'}</span></div>
          <div className="card stat rv"><span className="k"><Ico n="diamond"/>Java address</span><span className="v">{C.javaIp}</span><CopyBtn v={C.javaIp} l="Java IP"/></div>
          <div className="card stat rv"><span className="k"><Ico n="emerald"/>Bedrock address</span><span className="v">{C.bedrockIp}</span><span className="s">Port {C.bedrockPort}</span><CopyBtn v={C.bedrockIp} l="Bedrock IP"/></div>
        </div>
      </div>
      <div className="card join rv">
        <h3>How to join</h3>
        <div className="tabs" role="tablist" aria-label="Edition">
          <button className="tab" role="tab" aria-selected={ed=='java'} aria-controls="steps" onClick={()=>setEd('java')}>Java Edition</button>
          <button className="tab" role="tab" aria-selected={ed=='bed'} aria-controls="steps" onClick={()=>setEd('bed')}>Bedrock Edition</button>
        </div>
        <ol className="steps" id="steps" role="tabpanel">{STEPS[ed].map((s,i)=><li key={ed+i}><span>{s}</span></li>)}</ol>
        <p className="tip">{TIPS[ed]}</p>
      </div>
    </div>
    <div className="subh rv"><h3>Game modes</h3><p>Switch any time with <span className="cmd">/server</span> or the compass at spawn.</p></div>
    <div className="modes">{C.modes.map((m,i)=><article className="card mode rv" key={m.name+i}><div className="mimg"><Iso kind={m.biome||'plains'} seed={m.seed||i*13+5} n={11} a={11} tint="rgba(20,45,90,.1)" label={m.name+' island'}/></div><div className="mbody"><h3>{m.name}</h3><p>{m.desc}</p><span className="cmd">{m.cmd}</span></div></article>)}</div>
  </div></section>;
}

const VK='smp-votes-v1';
function Vote(){
  const {C}=useSite();const [votes,setVotes]=useState({});const [now,setNow]=useState(0);
  useEffect(()=>{try{setVotes(JSON.parse(localStorage.getItem(VK)||'{}')||{})}catch(e){}setNow(Date.now())},[]);
  const mark=name=>{const v={...votes,[name]:Date.now()};try{localStorage.setItem(VK,JSON.stringify(v))}catch(e){}setTimeout(()=>{setVotes(v);setNow(Date.now())},60)};
  const done=s=>{const t=votes[s.name];return now&&t&&now-t<864e5};
  const n=C.voteSites.filter(done).length;
  const pos=[1,3,5,7,11,13,15,19,21,23],map={};C.rewards.forEach((r,i)=>{if(i<pos.length)map[pos[i]]=r});
  const mx=Math.max(...C.topVoters.map(v=>v.v));
  return <section className="band alt" id="vote" data-name="Voting grove"><div className="wrap">
    <Sh icon="key" lab="Vote for us" title={`${C.voteSites.length==5?'Five':C.voteSites.length} votes a day, a chest of rewards`}>Every vote helps new players find the server. Each one drops a vote key and coins straight into your inventory, even if you're offline.</Sh>
    <div className="vg">
      <div className="card rv">
        <div className="vh"><h3>Vote sites</h3><span>{n} / {C.voteSites.length} today</span></div>
        <div className="xbar" aria-hidden="true"><i style={{width:(C.voteSites.length?n/C.voteSites.length*100:0)+'%'}}/></div>
        <ul className="vlist">{C.voteSites.map((s,i)=>{const d=done(s),left=d?Math.ceil((864e5-(now-votes[s.name]))/36e5):0;
          return <li key={s.name+i} className={'vrow'+(d?' done':'')}><span className="vn">{d?'✓':i+1}</span><div className="vi"><b>{s.name}</b><span>{s.reward}</span></div><a className={'btn sm '+(d?'':'out')} href={s.url} target="_blank" rel="noopener" onClick={()=>mark(s.name)}>{d?`Again in ${left}h`:'Vote'}</a></li>})}</ul>
        <p className="note">Ticks are saved in this browser only, so you can see which sites you've done today.</p>
      </div>
      <div className="vr">
        <div className="chest rv"><h3>Vote rewards</h3><div className="slots">{Array.from({length:27},(_,i)=>{const r=map[i];if(!r)return <div className="slot" key={i}/>;
          return <button className="slot" type="button" key={i} aria-label={`${r.n} ×${r.ct}`}><span className={r.g?'glint':''} style={{display:'grid',placeItems:'center',width:'100%',height:'100%'}}><Ico n={r.i}/></span>{r.ct>1&&<span className="ct">{r.ct}</span>}<span className="tt" role="tooltip"><b style={{color:r.c}}>{r.n}</b>{r.lore.map((l,k)=><span key={k} style={{display:'block',color:'#a8a8a8'}}>{l}</span>)}</span></button>})}</div></div>
        <div className="card rv"><h3>Streak bonuses</h3><ol className="ms">{C.streaks.map(s=><li key={s.d}><span className="n">{s.d}</span><b>{s.d} days</b><span>{s.r}</span></li>)}</ol></div>
        <div className="card rv"><h3>Top voters this month</h3><div className="lb">{C.topVoters.map((v,i)=><div className="lbr" key={v.n}><span className="r">{i+1}</span><div><div className="nm"><span>{v.n}</span>{C.topPrizes[i]&&<em>{C.topPrizes[i]}</em>}</div><div className="lbb"><i style={{width:v.v/mx*100+'%'}}/></div></div><span className="v">{v.v}</span></div>)}</div><p className="note">Sample leaderboard. Top three win store credit at month end.</p></div>
      </div>
    </div>
  </div></section>;
}

function Store(){
  const {C}=useSite();const [plan,setPlan]=useState('monthly');
  const dlg=useRef(null),inp=useRef(null);const [cur,setCur]=useState(null);const [ed,setEd]=useState('java');const [user,setUser]=useState('');
  const u=user.trim(),ok=ed=='java'?/^[A-Za-z0-9_]{3,16}$/.test(u):/^[A-Za-z0-9 _]{3,16}$/.test(u);
  const err=u&&!ok?(ed=='java'?'Java names are 3–16 letters, numbers or underscores.':'Gamertags are 3–16 characters.'):'';
  const href=ok&&cur?`${C.storeUrl}?rank=${encodeURIComponent(cur.name)}&plan=${plan}&edition=${ed}&username=${encodeURIComponent(u)}`:'#';
  const open=r=>{setCur(r);try{dlg.current.showModal()}catch(e){dlg.current.setAttribute('open','')}setTimeout(()=>inp.current?.focus(),50)};
  const g=C.goal,pc=Math.min(100,g.raised/g.target*100);
  return <section className="band" id="store" data-name="Market"><div className="wrap">
    <Sh icon="diamond" lab="Store" title="Ranks that keep the lights on">Cosmetics and quality-of-life perks only. Every purchase pays for hosting, events and the next season's build team.</Sh>
    <div className="subh" style={{marginTop:0}}><div className="stoggle" role="group" aria-label="Billing"><button aria-pressed={plan=='monthly'} onClick={()=>setPlan('monthly')}>Monthly</button><button aria-pressed={plan=='lifetime'} onClick={()=>setPlan('lifetime')}>Lifetime</button></div><p className="note">Prices are placeholders.</p></div>
    <div className="ranks">{C.ranks.map((r,i)=><article key={r.name+i} className={'card rank rv'+(r.featured?' feat':'')} style={{'--rc':r.color}}>{r.featured&&<span className="ftag">{r.featured}</span>}
      <div className="rtop"><span className={'ricon '+(r.featured?'glint':'')}><Ico n={r.icon}/></span><div><h3>{r.name}</h3><span className="chat"><b>[{r.name}]</b> You: gg everyone</span></div></div>
      <div className="price"><b>{money(C,r[plan])}</b><span>{plan=='monthly'?'per month':'one-time, forever'}</span></div>
      <ul className="perks">{r.inherit&&<li className="inh">Everything in {r.inherit}</li>}{r.perks.map(p=><li key={p}>{p}</li>)}</ul>
      <button className={'btn '+(r.featured?'pri':'out')} type="button" onClick={()=>open(r)}>Get {r.name}</button></article>)}</div>
    <div className="sx"><div className="card goal"><span className="k" style={{color:'var(--mute)',fontSize:14}}>{g.label}</span><span className="gv">{money(C,g.raised).replace('.00','')} <span>of {money(C,g.target).replace('.00','')}</span></span><div className="xbar" style={{margin:'4px 0'}}><i style={{width:pc+'%'}}/></div><span className="note">Sample figures · resets on the 1st</span></div>
      {C.storeExtras.map(x=><a key={x.n} className="card xi" href={x.url} target="_blank" rel="noopener"><Ico n={x.i}/><b>{x.n}</b><span>{x.d}</span></a>)}</div>
    <p className="eula"><Ico n="book"/>Ranks are cosmetic and convenience-only, in line with the Minecraft Usage Guidelines. Checkout is handled by our store partner.</p>
  </div>
  <dialog ref={dlg} aria-labelledby="buyT"><form className="dl" method="dialog" onSubmit={e=>{if(e.nativeEvent.submitter?.value!='close')e.preventDefault()}}>
    <button className="x" value="close" aria-label="Close" formNoValidate>✕</button>
    <h3 id="buyT">Get {cur?.name||'a rank'}</h3>
    {cur&&<div className="dsum"><span className="ricon"><Ico n={cur.icon}/></span><div><b style={{color:cur.color}}>{cur.name}</b><div style={{color:'var(--mute)'}}>{money(C,cur[plan])} {plan=='monthly'?'per month':'one-time'}</div></div></div>}
    <label htmlFor="buyUser">Your in-game username<input id="buyUser" ref={inp} autoComplete="off" spellCheck="false" placeholder="e.g. BlockSmith" value={user} onChange={e=>setUser(e.target.value)}/></label>
    <div className="tabs" role="radiogroup" aria-label="Edition"><button type="button" className="tab" role="radio" aria-checked={ed=='java'} aria-selected={ed=='java'} onClick={()=>setEd('java')}>Java</button><button type="button" className="tab" role="radio" aria-checked={ed=='bed'} aria-selected={ed=='bed'} onClick={()=>setEd('bed')}>Bedrock</button></div>
    <p className="err">{err}</p>
    <a className="btn pri" href={href} target="_blank" rel="noopener" aria-disabled={!ok} onClick={e=>{if(!ok)e.preventDefault();else setTimeout(()=>dlg.current.close(),100)}}>Continue to checkout</a>
    <p className="note">You'll finish payment on the store page. The rank is applied to that username within a few minutes.</p>
  </form></dialog></section>;
}

function Community(){
  const {C}=useSite();const D=C.discord;
  return <section className="band alt" id="community" data-name="Town square"><div className="wrap">
    <Sh icon="bell" lab="Community" title="Where the server lives between sessions">Trade, plan builds, report bugs and catch event announcements first.</Sh>
    <div className="cg">
      <div className="card dc rv"><div className="dch"><Ico n="dc"/><div><h3>Join the Discord</h3><span style={{color:'#aab2e0'}}>Announcements, trading, support and voice chat</span></div></div>
        <div className="dnum"><div><b>{D.members}</b><span>members</span></div><div className="g"><b>{D.online}</b><span>online now</span></div></div>
        <ul className="chs">{D.channels.map(c=><li key={c}><span>#</span>{c}</li>)}</ul>
        <div style={{display:'flex',gap:12,flexWrap:'wrap',alignItems:'center'}}><a className="btn pri" href={D.url} target="_blank" rel="noopener">Join the server</a><span className="note">Sample member counts</span></div></div>
      <div className="soc">{C.socials.map(s=><a key={s.n} className="card sr rv" href={s.url} target="_blank" rel="noopener"><span className="ic"><Ico n={s.i}/></span><span><b>{s.n}</b><span>{s.h}</span></span><span className="go">›</span></a>)}</div>
    </div>
    <div className="subh rv"><h3>Upcoming events</h3><p className="note">Sample schedule</p></div>
    <div className="evs">{C.events.map(e=>{const d=ld(e.date);return <div className="card ev rv" key={e.title}><div className="evd"><b>{d.getDate()}</b><span>{d.toLocaleDateString('en',{month:'short'})}</span></div><div><span className="wd">{d.toLocaleDateString('en',{weekday:'long'})} · {e.time}</span><h4>{e.title}</h4><p>{e.desc}</p></div></div>})}</div>
  </div></section>;
}

const TXN=['grass','stone','snow','plank','deep'];
function News(){
  const {C}=useSite();const [nf,setNf]=useState('All');
  const tags=useMemo(()=>['All',...new Set(C.news.map(n=>n.tag))],[C.news]);
  const list=C.news.filter(n=>nf=='All'||n.tag==nf);
  return <section className="band" id="news" data-name="Notice board"><div className="wrap">
    <Sh icon="booknews" lab="Announcements" title="News from the notice board">Patch notes, events and maintenance windows. Sample posts shown.</Sh>
    <div className="chips" style={{marginBottom:20}}>{tags.map(t=><button key={t} className="chip" type="button" aria-pressed={t==nf} onClick={()=>setNf(t)}>{t}</button>)}</div>
    <div className="news">{list.map((n,i)=>{const big=i==0&&nf=='All',d=ld(n.date).toLocaleDateString('en',{month:'short',day:'numeric',year:'numeric'});
      return <a key={n.title+i} className={'card post rv'+(big?' big':'')} href={n.url||'#news'}><div className="thumb" style={{'--t':`var(--tx-${TXN.includes(n.t)?n.t:'stone'})`}}>{big?<Iso kind="plains" seed={123} n={12} a={12} tint="rgba(20,45,90,.12)" label="Season island"/>:<Ico n={n.i||'booknews'}/>}</div>
        <div className="pb"><div className="pm"><span className="pt" style={{'--tc':TAGC[n.tag]||'#ccc'}}>{n.tag}</span><span>{d}</span></div><h3>{n.title}</h3><p>{n.text}</p><span className="more">Read more ›</span></div></a>})}</div>
    <div className="card forum rv" id="forums">
      <div className="fh"><h3><Ico n="chat"/>Community forums</h3><Link className="btn sm pri" href="/forums">Open the forums</Link></div>
      <div className="fl">{C.forums.map(f=><Link key={f.id} className="fr" href={`/forums/c/${f.id}`} style={{textDecoration:'none'}}><span className="ic"><Ico n={f.i}/></span><div><b>{f.n}</b><p>{f.d}</p></div><span className="st">Browse ›</span></Link>)}</div>
    </div>
  </div></section>;
}
