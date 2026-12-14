'use client';
/* Shared client chrome: config context, toast, copy, icons, logo, nav and footer. */
import {createContext,useCallback,useContext,useEffect,useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {iconURL,headURL} from '@/lib/icons';
import {applyOverrides,motdSegs} from '@/lib/util';

const Ctx=createContext(null);
export const useSite=()=>useContext(Ctx);
export const DEMO_KEY='gck-admin';
export function readDemoState(){try{return JSON.parse(localStorage.getItem(DEMO_KEY)||'{}')||{}}catch(e){return {}}}

export function SiteProvider({initialConfig,mode,children}){
  const [C,setC]=useState(initialConfig);
  const [players,setPlayers]=useState({n:initialConfig.players,m:initialConfig.maxPlayers});
  const [t,setT]=useState(null);const tt=useRef();
  /* demo mode: admin edits live in this browser, so merge them in after mount */
  useEffect(()=>{if(mode!=='demo')return;const s=readDemoState();if(s.config&&Object.keys(s.config).length)setC(c=>applyOverrides(c,s.config))},[mode]);
  useEffect(()=>{setPlayers({n:C.players,m:C.maxPlayers})},[C.players,C.maxPlayers]);
  /* block textures as CSS variables (strata, footer, forum header) */
  useEffect(()=>{let off=false;import('@/lib/voxel').then(v=>{if(off)return;const s=document.documentElement.style;for(const [k,val] of Object.entries(v.textureURLs()))s.setProperty(k,val)});return()=>{off=true}},[]);
  useEffect(()=>{if(!C.liveStatus)return;fetch('/api/status').then(r=>r.json()).then(d=>{if(d&&d.online)setPlayers({n:d.players,m:d.max})}).catch(()=>{})},[C.liveStatus]);
  const toast=useCallback((title,sub,icon)=>{setT({title,sub:sub||'',icon:icon||'emerald',k:Date.now()});clearTimeout(tt.current);tt.current=setTimeout(()=>setT(x=>x&&{...x,hide:true}),3000)},[]);
  const copy=useCallback(async(v,l)=>{let ok=false;try{await navigator.clipboard.writeText(v);ok=true}catch(e){try{const x=document.createElement('textarea');x.value=v;x.style.cssText='position:fixed;opacity:0';document.body.appendChild(x);x.select();ok=document.execCommand('copy');document.body.removeChild(x)}catch(e2){}}
    ok?toast('Copied!',`${l}: ${v}`,'emerald'):toast('Copy was blocked',`Type it in: ${v}`,'lock')},[toast]);
  const value=useMemo(()=>({C,setC,mode,players,toast,copy}),[C,mode,players,toast,copy]);
  return <Ctx.Provider value={value}>{children}
    <div className={'toast'+(t&&!t.hide?' show':'')} role="status" aria-live="polite">{t&&<><Ico n={t.icon}/><div><b>{t.title}</b><span>{t.sub}</span></div></>}</div>
  </Ctx.Provider>;
}

export const Ico=({n,className=''})=><img className={('pi '+className).trim()} src={iconURL(n)} alt=""/>;
export const Head=({name,className='hd'})=><img className={className} src={headURL(name)} alt=""/>;
export const Motd=({text})=>motdSegs(text).map((s,i)=><span key={i} style={{color:s.col,fontWeight:s.bold?700:undefined}}>{s.t}</span>);
export const fmt=n=>Number(n).toLocaleString('en');

/* voxel canvases (drawn after mount) */
export function Logo({className='lg'}){
  const {C}=useSite();const ref=useRef(null);
  useEffect(()=>{if(C.logo||!ref.current)return;let off=false;import('@/lib/voxel').then(v=>{if(!off&&ref.current)v.drawLogo(ref.current)});return()=>{off=true}},[C.logo]);
  return C.logo?<img className={className} src={C.logo} alt=""/>:<canvas ref={ref} className={className} width="1" height="1"/>;
}
export function Iso({kind,seed,n,a,tint,className,id,label}){
  const ref=useRef(null);
  useEffect(()=>{let off=false;import('@/lib/voxel').then(v=>{if(!off&&ref.current)v.drawIsland(ref.current,kind,{seed,n,a:typeof a=='function'?a():a,tint})});return()=>{off=true}},[kind,seed,n,a,tint]);
  return <canvas ref={ref} id={id} className={className} role={label?'img':undefined} aria-label={label}/>;
}

/* nav: on the home page links are #anchors, elsewhere they point back to / */
export function useLk(){const p=usePathname();return u=>p!=='/'&&String(u)[0]=='#'?'/'+u:u}
export function Nav({active,onNav}){
  const {players}=useSite();const lk=useLk();const [open,setOpen]=useState(false);
  const L=[['#home','Home'],['#play','Play'],['#vote','Vote'],['#store','Store'],['#community','Community'],['#news','News']];
  const close=()=>setOpen(false);
  return <header className={'nav'+(open?' open':'')} id="nav">
    <a className="brand" href={lk('#home')} aria-label="Home"><Logo/><span><SiteName/></span></a>
    <nav className="links" id="links" aria-label="Main" onClick={e=>{if(e.target.closest('a'))close()}}>
      {L.map(([h,t])=><a key={h} href={lk(h)} className={active==h.slice(1)?'on':undefined}>{t}</a>)}
      <Link href="/forums" className={active=='forums'?'on':undefined}>Forums</Link>
    </nav>
    <div className="navr">
      <span className="online"><i className="dot"/><b>{fmt(players.n)}</b> online</span>
      <a className="btn sm pri" href={lk('#play')}>Play now</a>
      <button className="menu" aria-label="Open menu" aria-expanded={open} aria-controls="links" onClick={()=>setOpen(o=>!o)}><i/><i/><i/></button>
    </div>
    {onNav}
  </header>;
}
export const SiteName=()=>useSite().C.name;

export function Footer(){
  const {C,players,copy}=useSite();const lk=useLk();
  const ext=u=>/^https?:/.test(u)?{target:'_blank',rel:'noopener'}:{};
  return <footer id="foot">
    <div className="fg">
      <div className="fb"><a className="brand" href={lk('#home')}><Logo className=""/><span>{C.name}</span></a>
        <p>A community-run survival kingdom for Java and Bedrock. Built by players, moderated by people who play.</p>
        <button className="ip" type="button" onClick={()=>copy(C.javaIp,'Server IP')}><Ico n="copy"/><span><b>{C.javaIp}</b><small>Click to copy</small></span></button>
        <span className="online"><i className="dot"/><b>{fmt(players.n)}</b> playing now</span></div>
      {C.footer.map(c=><div className="fc" key={c.h}><h4>{c.h}</h4><ul>{c.l.map(([t,u])=><li key={t}><a href={lk(u)} {...ext(u)}>{t}</a></li>)}</ul></div>)}
    </div>
    <div className="fbot"><span>© {new Date().getFullYear()} {C.name}. All rights reserved.</span><span>Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.</span></div>
    <div className="bedrock" aria-hidden="true"/>
  </footer>;
}

/* <dialog> confirm helper */
export function useConfirm(){
  const ref=useRef(null);const [q,setQ]=useState({t:'',p:'',cb:null,yes:'Delete'});
  const ask=useCallback((t,p,cb,yes='Delete')=>{setQ({t,p,cb,yes});setTimeout(()=>{try{ref.current.showModal()}catch(e){ref.current?.setAttribute('open','')}},0)},[]);
  const el=<dialog ref={ref} aria-labelledby="askT" onClose={()=>{if(ref.current.returnValue=='yes'&&q.cb)q.cb()}}>
    <form className="dl" method="dialog"><h3 id="askT">{q.t}</h3><p style={{color:'var(--mute)'}}>{q.p}</p>
      <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}><button className="btn" value="no">Cancel</button><button className="btn pri" value="yes">{q.yes}</button></div></form></dialog>;
  return [ask,el];
}
