'use client';
import {createContext,useContext,useEffect,useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {useSite,Ico,Head,Nav,Footer,useConfirm} from '@/components/site';
import {forumStore} from '@/lib/forumClient';
import {ago,okName} from '@/lib/util';

const F=createContext(null);
const NK='gck-forum-name';

export function ForumProvider({children}){
  const {mode,toast}=useSite();
  const [store,setStore]=useState(null);const [threads,setThreads]=useState([]);const [loaded,setLoaded]=useState(false);const [failed,setFailed]=useState(false);
  const [name,setNameS]=useState('');const [q,setQ]=useState('');const [,bump]=useState(0);
  useEffect(()=>{try{setNameS(localStorage.getItem(NK)||'')}catch(e){}
    const s=forumStore(mode);setStore(s);
    return s.threads(ts=>{setThreads(ts);setLoaded(true);bump(x=>x+1)},()=>{setLoaded(true);setFailed(true)})},[mode]);
  const setName=v=>{setNameS(v);try{localStorage.setItem(NK,v)}catch(e){}};
  const run=async(fn,ok)=>{try{await fn();if(ok)toast(ok[0],ok[1],'emerald');return true}catch(e){toast(e.code=='quota'?'Browser storage is full':"That didn't save",e.status?e.message:'Please try again.','lock');return false}};
  return <F.Provider value={{store,threads,loaded,failed,name,setName,q,setQ,run,me:store?store.me:{admin:false,write:false,mode:'loading'}}}>{children}</F.Provider>;
}
const useForum=()=>useContext(F);

const Empty=({msg,children})=><div className="card empty"><Ico n="lock"/><p>{msg}</p>{children}</div>;
const Tags=({t})=><>{t.pinned&&<span className="pin">Pinned</span>}{t.locked&&<span className="lockt">Locked</span>}</>;
const Ago=({t})=>{const [s,setS]=useState('');useEffect(()=>setS(ago(Number(t))),[t]);return s};

function Row({t,showCat}){const {C}=useSite();const c=C.forums.find(f=>f.id==t.cat);
  return <Link className="card th" href={`/forums/t/${t.id}`}><span className="ic"><Head name={t.mc||'Someone'}/></span>
    <div><div className="t"><Tags t={t}/>{t.title}</div><div className="m"><span>{t.mc}</span><span>·</span><span><Ago t={t.at}/></span>{c&&showCat&&<span className="ctag">{c.n}</span>}</div></div>
    <div className="r">{Number(t.replies)||0}<span>replies</span></div>
    <div className="lt"><span>Last reply</span><strong>{t.lastBy||t.mc}</strong><span><Ago t={t.last}/></span></div></Link>}

export function ForumPage({view,id,cat}){
  const {C,toast}=useSite();const f=useForum();const {threads,loaded,me,q,setQ,name,setName}=f;
  const [ask,askEl]=useConfirm();
  useEffect(()=>{setQ('')},[view,id,setQ]);
  const CAT=Object.fromEntries(C.forums.map(x=>[x.id,x]));
  let crumb=[],title='Community forums',body;
  const searching=q.trim().length>0;
  if(searching){crumb=[['Search']];title='Search results'}
  else if(view=='cat'){const c=CAT[id];crumb=[[c?c.n:'Not found']];title=c?c.n:'Category not found'}
  else if(view=='new'){crumb=[['New thread']];title='Start a thread'}
  else if(view=='thread'){const t=threads.find(x=>x.id===id),c=t&&CAT[t.cat];crumb=[[c?c.n:'Forum',c?`/forums/c/${c.id}`:'/forums'],[t?t.title:'Thread']];title=t?t.title:'Thread'}
  if(!loaded&&view!='new')body=<Empty msg="Opening the forums…"/>;
  else if(searching)body=<Search/>;
  else if(view=='cat')body=<Cat id={id}/>;
  else if(view=='new')body=<NewThread cat={cat}/>;
  else if(view=='thread')body=<Thread id={id} ask={ask}/>;
  else body=<HomeV/>;
  const posts=threads.reduce((a,t)=>a+1+(Number(t.replies)||0),0),ppl=new Set(threads.map(t=>t.mc)).size;
  const [nm,setNm]=useState('');useEffect(()=>setNm(name),[name]);
  return <>
    <Nav active="forums"/>
    <div className="fhead"><div className="wrap">
      <nav className="crumb" aria-label="Breadcrumb"><Link href="/forums">Forums</Link>{crumb.map(([t,h],i)=><span key={i} style={{display:'contents'}}><span>›</span>{h?<Link href={h}>{t}</Link>:<span>{t}</span>}</span>)}</nav>
      <h1>{title}</h1>
      <div className="fbar">
        <label className="search"><Ico n="booknews"/><input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search thread titles and opening posts" aria-label="Search the forums"/></label>
        <Link className="btn pri" href={view=='cat'&&id?`/forums/new?cat=${id}`:'/forums/new'}>New thread</Link>
      </div>
      <span className="fmode">{me.mode=='loading'?'Opening the forums…':f.failed?'The forum database is unavailable right now.':me.mode=='live'?<><i className="dot"/>Live forum · {me.admin?'you are signed in as a moderator':'posts are visible to everyone'}</>:<><i className="dot" style={{background:'var(--gold)'}}/>Demo mode · posts are saved in this browser only</>}</span>
    </div></div>
    <main className="band" style={{paddingTop:'clamp(28px,4vw,44px)'}}><div className="wrap fmain">
      <div aria-live="polite">{body}</div>
      <aside className="side">
        <div className="card"><h3>Your forum name</h3>
          <div className="who">{name?<><Head name={name}/><div><b style={{font:'600 18px var(--px)'}}>{name}</b><div className="hint">Posting as this name</div></div></>:<span className="hint">Set a name to start posting.</span>}</div>
          <form className="nmf" onSubmit={e=>{e.preventDefault();const v=nm.trim();if(!okName(v)){toast("That name won't work",'3–16 letters, numbers, spaces or _','lock');return}setName(v);toast('Name saved',`Posting as ${v}`,'emerald')}}>
            <label htmlFor="mcName" className="hint">Use your in-game name so staff can find you for appeals and store help.</label>
            <input id="mcName" maxLength={16} autoComplete="off" spellCheck="false" placeholder="e.g. BlockSmith" value={nm} onChange={e=>setNm(e.target.value)}/>
            <button className="btn sm out" type="submit">Save name</button></form></div>
        <div className="card"><h3>Forum stats</h3><div className="stx">{[[threads.length,'threads'],[posts,'posts'],[ppl,'thread starters'],[C.forums.length,'categories']].map(([v,l])=><div key={l}><b>{v}</b><span>{l}</span></div>)}</div></div>
        <div className="card"><h3>Forum rules</h3><ol><li>Be kind. Disagree with ideas, not people.</li><li>No advertising other servers.</li><li>Keep appeals to the Support category.</li><li>No real-money trading of in-game items.</li><li>Staff decisions can be appealed once.</li></ol></div>
        <a className="card sr" href={C.discord.url} target="_blank" rel="noopener" style={{textDecoration:'none'}}><span className="ic"><Ico n="dc"/></span><span><b>Prefer chatting live?</b><span>Join the Discord</span></span><span className="go">›</span></a>
      </aside>
    </div></main>
    <Footer/>{askEl}
  </>;
}

function HomeV(){const {C}=useSite();const {threads}=useForum();const latest=threads.slice(0,8);
  return <><div className="cats">{C.forums.map(f=>{const ts=threads.filter(t=>t.cat==f.id),l=ts[0];return <Link key={f.id} className="card cat" href={`/forums/c/${f.id}`}><span className="ic"><Ico n={f.i}/></span><div><b>{f.n}</b><p>{f.d}</p></div><div className="n">{ts.length}<span>threads</span></div>
    <div className="lt">{l?<><span>Latest</span><strong>{l.title}</strong><span>{l.lastBy||l.mc} · <Ago t={l.last}/></span></>:<span>No threads yet</span>}</div></Link>})}</div>
  <div className="h2r"><h2>Latest activity</h2></div><div className="tl">{latest.length?latest.map(t=><Row key={t.id} t={t} showCat/>):<Empty msg="No threads yet. Start the first one."><Link className="btn pri" href="/forums/new">New thread</Link></Empty>}</div></>}

function Cat({id}){const {C}=useSite();const {threads,me}=useForum();const f=C.forums.find(x=>x.id==id);
  if(!f)return <Empty msg="That category doesn't exist."><Link className="btn out" href="/forums">Back to forums</Link></Empty>;
  const ts=threads.filter(t=>t.cat==id).sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0)||b.last-a.last);const can=!f.staff||me.admin;
  return <><div className="h2r" style={{marginTop:0}}><p style={{color:'var(--mute)'}}>{f.d}</p>{can?<Link className="btn sm out" href={`/forums/new?cat=${id}`}>Post in {f.n}</Link>:<span className="hint">Staff post here</span>}</div>
    <div className="tl">{ts.length?ts.map(t=><Row key={t.id} t={t}/>):<Empty msg="Nothing here yet.">{can&&<Link className="btn pri" href={`/forums/new?cat=${id}`}>Start a thread</Link>}</Empty>}</div></>}

function Search(){const {threads,q}=useForum();const s=q.trim().toLowerCase();const ts=threads.filter(t=>String(t.title).toLowerCase().includes(s)||String(t.body).toLowerCase().includes(s));
  return <><div className="h2r" style={{marginTop:0}}><p style={{color:'var(--mute)'}}>{ts.length} thread{ts.length==1?'':'s'} matching “{q.trim()}”</p></div><div className="tl">{ts.length?ts.map(t=><Row key={t.id} t={t} showCat/>):<Empty msg="No threads match that search."/>}</div></>}

function NewThread({cat}){
  const {C,toast}=useSite();const {store,me,name,run}=useForum();const router=useRouter();
  const opts=C.forums.filter(f=>!f.staff||me.admin);const [c,setC]=useState(opts.some(o=>o.id==cat)?cat:(opts[0]||{}).id);const [title,setTitle]=useState('');const [body,setBody]=useState('');const [busy,setBusy]=useState(false);
  useEffect(()=>{if(opts.some(o=>o.id==cat))setC(cat)},[me.admin]);// eslint-disable-line
  if(!store)return <Empty msg="Connecting to the forums…"/>;
  return <form className="card formcard" onSubmit={async e=>{e.preventDefault();if(!okName(name)){toast('Set your name first','Use the box in the sidebar','lock');document.getElementById('mcName')?.focus();return}
    if(!title.trim()||!body.trim())return;setBusy(true);let id=null;const ok=await run(async()=>{id=await store.addThread({cat:c,title:title.trim(),body:body.trim(),mc:name})},['Thread posted',title.trim()]);setBusy(false);if(ok&&id)router.push('/forums/t/'+id)}}>
    <div className="fld"><label htmlFor="nfCat">Category</label><select id="nfCat" value={c} onChange={e=>setC(e.target.value)}>{opts.map(f=><option key={f.id} value={f.id}>{f.n}</option>)}</select></div>
    <div className="fld"><label htmlFor="nfTitle">Title</label><input id="nfTitle" maxLength={90} required placeholder="What's it about?" value={title} onChange={e=>setTitle(e.target.value)}/></div>
    <div className="fld"><label htmlFor="nfBody">Post</label><textarea id="nfBody" rows={8} maxLength={5000} required placeholder="Write your post. Plain text, line breaks are kept." value={body} onChange={e=>setBody(e.target.value)}/></div>
    <div className="row"><span className="hint">{name?<>Posting as <b>{name}</b></>:'Set your forum name in the sidebar first.'}</span><div style={{display:'flex',gap:10}}><Link className="btn" href="/forums">Cancel</Link><button className="btn pri" type="submit" disabled={busy}>Post thread</button></div></div></form>;
}

function Thread({id,ask}){
  const {C,toast}=useSite();const {store,threads,me,name,run}=useForum();const router=useRouter();
  const [posts,setPosts]=useState(null);const [live,setLive]=useState(null);
  const [editing,setEditing]=useState(null);const [draft,setDraft]=useState('');const [reply,setReply]=useState('');const [busy,setBusy]=useState(false);const rRef=useRef(null);
  useEffect(()=>{if(!store)return;setPosts(null);return store.posts(id,(ps,t)=>{setPosts(ps);setLive(t||null)},()=>toast('Replies could not load','Try again in a moment','lock'))},[store,id,toast]);
  const t=threads.find(x=>x.id===id)||live;
  if(!t)return <Empty msg={posts===null?'Loading thread…':'That thread was removed or never existed.'}><Link className="btn out" href="/forums">Back to forums</Link></Empty>;
  const ps=posts||[];const canPost=me.write&&me.mode!='loading';const mine=o=>me.admin||o.mine;
  const startEdit=(pid,body)=>{setEditing(pid);setDraft(body)};
  const save=async(pid,first)=>{const b=draft.trim();if(!b)return;if(await run(()=>first?store.updThread(t.id,{body:b}):store.updPost(t.id,pid,{body:b}),['Post updated','']))setEditing(null)};
  const Post=({p,first})=>{const pid=first?'_op':p.id,ed=editing==pid;
    return <article className="card fpost"><div className="au"><Head name={p.mc||'Someone'} className="hd lg"/><b>{p.mc}</b>{p.staff&&<span className="stf">Staff</span>}{first&&<span className="hint">Thread starter</span>}</div>
      <div className="pbody">{ed?<div className="ed"><textarea rows={6} maxLength={5000} value={draft} onChange={e=>setDraft(e.target.value)} autoFocus/><div className="acts"><button className="lnk" onClick={()=>save(pid,first)}>Save</button><button className="lnk" onClick={()=>setEditing(null)}>Cancel</button></div></div>:<div className="txt">{p.body}</div>}
        <div className="pf"><span><Ago t={p.at}/>{p.edited?<> · edited <Ago t={p.edited}/></>:null}</span><div className="acts">
          {canPost&&!t.locked&&!ed&&<button className="lnk" onClick={()=>{setReply(r=>`> ${p.mc} wrote:\n> ${String(p.body).split('\n').slice(0,4).join('\n> ')}\n\n`+r);rRef.current?.focus()}}>Quote</button>}
          {mine(p)&&!ed&&<><button className="lnk" onClick={()=>startEdit(pid,p.body)}>Edit</button>{!first&&<button className="lnk d" onClick={()=>ask('Delete this reply?','It will be removed for everyone.',()=>run(()=>store.delPost(t.id,pid),['Reply deleted','']))}>Delete</button>}</>}
        </div></div></div></article>};
  const n=Number(t.replies)||0;
  return <div style={{display:'grid',gap:14}}>
    <div className="row" style={{justifyContent:'flex-start'}}><Tags t={t}/><span className="hint">{n} repl{n==1?'y':'ies'} · started <Ago t={t.at}/></span></div>
    {me.admin&&<div className="modbar"><Ico n="pick"/>Moderation
      <button className="lnk" onClick={()=>run(()=>store.updThread(t.id,{pinned:!t.pinned}),[t.pinned?'Unpinned':'Pinned',t.title])}>{t.pinned?'Unpin':'Pin'}</button>
      <button className="lnk" onClick={()=>run(()=>store.updThread(t.id,{locked:!t.locked}),[t.locked?'Unlocked':'Locked',t.title])}>{t.locked?'Unlock':'Lock'}</button>
      <button className="lnk d" onClick={()=>ask('Delete this thread?',`“${t.title}” and its ${ps.length} replies will be removed for everyone.`,async()=>{if(await run(()=>store.delThread(t.id),['Thread deleted',t.title]))router.push(t.cat?`/forums/c/${t.cat}`:'/forums')})}>Delete thread</button>
      <label style={{display:'flex',gap:6,alignItems:'center'}}>Move to <select className="lnk" value={t.cat} onChange={e=>{const c=e.target.value;run(()=>store.updThread(t.id,{cat:c}),['Thread moved',C.forums.find(x=>x.id==c)?.n||c])}}>{C.forums.map(x=><option key={x.id} value={x.id}>{x.n}</option>)}</select></label></div>}
    <div className="posts">{Post({p:t,first:true})}{ps.map(p=><div key={p.id} style={{display:'contents'}}>{Post({p,first:false})}</div>)}</div>
    {t.locked?<Empty msg="This thread is locked."/>:!canPost?<Empty msg="Posting is turned off right now."/>:
      <form className="card rbox" onSubmit={async e=>{e.preventDefault();if(!okName(name)){toast('Set your name first','Use the box in the sidebar','lock');document.getElementById('mcName')?.focus();return}const b=reply.trim();if(!b)return;setBusy(true);
        const ok=await run(()=>store.addPost(t.id,{body:b,mc:name}),['Reply posted','']);setBusy(false);if(ok)setReply('')}}>
        <label htmlFor="rText" style={{font:'600 20px var(--px)'}}>Reply</label>
        <textarea id="rText" ref={rRef} rows={5} maxLength={5000} placeholder={name?'Write a reply…':'Set your forum name in the sidebar first.'} value={reply} onChange={e=>setReply(e.target.value)}/>
        <div className="row"><span className="hint">{name&&<>Replying as <b>{name}</b></>}</span><button className="btn pri" type="submit" disabled={busy}>Post reply</button></div></form>}
  </div>;
}
