/* Browser forum store. Same interface for both modes:
   - demo: threads live in this browser's localStorage, seeded with sample threads
   - live: the /api/forum routes (Supabase), refreshed every 20 s and after every change */

const H=36e5;
function seed(){const now=Date.now();return[
  {id:'s1',cat:'announcements',title:'Welcome to the GrayCastle Kingdom forums',body:'The forums are open! Please read the rules in the sidebar before posting.\n\nAnnouncements are staff-only; everything else is open to every player. Link your in-game name when you post so we know who you are.',mc:'Castellan',staff:true,pinned:true,at:now-72*H,posts:[{mc:'Ashwyn',body:'Finally! Been waiting for a place to post build progress.',at:now-70*H},{mc:'pebblebrain',body:'Does the forum name have to match my Java username?',at:now-69*H},{mc:'Castellan',staff:true,body:'It should, so staff can match appeals and store support to your account.',at:now-68*H}]},
  {id:'s2',cat:'builds',title:'Harbour district progress, week 3',body:'Finished the lighthouse and two warehouses. Next up is the fish market. Anyone want a stall?',mc:'Ashwyn',at:now-20*H,posts:[{mc:'mossy_lane',body:'That lighthouse is gorgeous. I would take a stall for my potion shop.',at:now-18*H}]},
  {id:'s3',cat:'suggestions',title:'Add a public end portal hub at spawn',body:'Most players never find a stronghold early in the season. A shared hub would help new players get to the End.',mc:'Noctra_',at:now-9*H,posts:[]},
  {id:'s4',cat:'trading',title:'Selling: 3 stacks of oak logs, buying diamonds',body:'DM me in game or reply here. Shop is at /warp kilnworks.',mc:'KilnWorks',at:now-4*H,posts:[{mc:'pebblebrain',body:'Will trade 4 diamonds for all three stacks.',at:now-3*H}]},
  {id:'s5',cat:'support',title:'Lost items after the proxy restart',body:'I was in the nether when the server restarted and lost my inventory. Coordinates around -120 / 64 / 340.',mc:'pebblebrain',at:now-2*H,posts:[]}
]}
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

export const LOCAL_KEY='gck-forum-local';
function localStore(){
  const me={admin:true,write:true,mode:'demo'};let st=null;const tSubs=new Set(),pSubs=new Map();
  const strip=t=>{const o={...t};delete o.posts;return o};
  function state(){if(st)return st;try{st=JSON.parse(localStorage.getItem(LOCAL_KEY)||'null')}catch(e){}
    if(!st||!st.threads){st={threads:{}};seed().forEach(s=>{const ps={};s.posts.forEach((p,i)=>ps['p'+i]=p);const l=s.posts[s.posts.length-1];st.threads[s.id]={...s,id:undefined,last:l?l.at:s.at,lastBy:l?l.mc:s.mc,replies:s.posts.length,posts:ps}})}
    return st}
  const threads=()=>Object.entries(state().threads).map(([id,t])=>({...strip(t),id,mine:true})).sort((a,b)=>b.last-a.last);
  const posts=id=>{const t=state().threads[id];return t?Object.entries(t.posts||{}).map(([pid,p])=>({...p,id:pid,mine:true})).sort((a,b)=>a.at-b.at):[]};
  function save(){try{localStorage.setItem(LOCAL_KEY,JSON.stringify(st))}catch(e){const er=new Error('storage');er.code='quota';throw er}
    const th=threads();tSubs.forEach(f=>f(th));pSubs.forEach((set,id)=>{const ps=posts(id),t=th.find(x=>x.id==id);set.forEach(f=>f(ps,t))})}
  const fix=t=>{const ps=Object.values(t.posts||{}).sort((a,b)=>a.at-b.at),l=ps[ps.length-1];Object.assign(t,{replies:ps.length,last:l?l.at:t.at,lastBy:l?l.mc:t.mc})};
  return{me,
    threads(cb){tSubs.add(cb);cb(threads());return()=>tSubs.delete(cb)},
    posts(id,cb){if(!pSubs.has(id))pSubs.set(id,new Set());pSubs.get(id).add(cb);cb(posts(id),threads().find(x=>x.id==id));return()=>pSubs.get(id).delete(cb)},
    async addThread(t){const id=nid(),now=Date.now();state().threads[id]={...t,staff:false,at:now,last:now,lastBy:t.mc,replies:0,pinned:false,locked:false,posts:{}};save();return id},
    async addPost(id,p){const t=state().threads[id];if(!t)throw new Error('gone');t.posts[nid()]={...p,at:Date.now()};fix(t);save()},
    async updThread(id,patch){const t=state().threads[id];if(t){Object.assign(t,patch);if('body' in patch)t.edited=Date.now()}save()},
    async updPost(id,pid,patch){const t=state().threads[id];if(t&&t.posts[pid])Object.assign(t.posts[pid],patch,{edited:Date.now()});save()},
    async delPost(id,pid){const t=state().threads[id];if(t){delete t.posts[pid];fix(t)}save()},
    async delThread(id){delete state().threads[id];save()}
  };
}

const TOKEN_KEY='gck-forum-token';
function token(){let t='';try{t=localStorage.getItem(TOKEN_KEY)||''}catch(e){}
  if(!/^[a-f0-9]{32}$/.test(t)){const a=new Uint8Array(16);crypto.getRandomValues(a);t=[...a].map(b=>b.toString(16).padStart(2,'0')).join('');try{localStorage.setItem(TOKEN_KEY,t)}catch(e){}}
  return t}
function apiStore(){
  const me={admin:false,write:true,mode:'live'};const tSubs=new Set(),pSubs=new Map();const tok=token();
  async function req(path,{method='GET',body}={}){
    const r=await fetch('/api/forum'+path,{method,cache:'no-store',headers:{'content-type':'application/json','x-forum-token':tok},body:body?JSON.stringify(body):undefined});
    const d=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(d.error||'Request failed');e.status=r.status;throw e}return d}
  async function refT(){const d=await req('/threads');me.admin=!!d.admin;tSubs.forEach(f=>f(d.threads||[]))}
  async function refP(id){const set=pSubs.get(id);if(!set||!set.size)return;try{const d=await req('/threads/'+encodeURIComponent(id));set.forEach(f=>f(d.posts,d.thread))}catch(e){if(e.status==404)set.forEach(f=>f([],null));else throw e}}
  const after=async id=>{await refT().catch(()=>{});if(id)await refP(id).catch(()=>{})};
  return{me,
    threads(cb,err){tSubs.add(cb);refT().catch(err);const iv=setInterval(()=>refT().catch(()=>{}),20000);return()=>{tSubs.delete(cb);clearInterval(iv)}},
    posts(id,cb,err){if(!pSubs.has(id))pSubs.set(id,new Set());pSubs.get(id).add(cb);refP(id).catch(err);const iv=setInterval(()=>refP(id).catch(()=>{}),20000);return()=>{pSubs.get(id).delete(cb);clearInterval(iv)}},
    async addThread(t){const d=await req('/threads',{method:'POST',body:t});await after();return d.id},
    async addPost(id,p){await req(`/threads/${encodeURIComponent(id)}/posts`,{method:'POST',body:p});await after(id)},
    async updThread(id,patch){await req('/threads/'+encodeURIComponent(id),{method:'PATCH',body:patch});await after(id)},
    async updPost(id,pid,patch){await req(`/threads/${encodeURIComponent(id)}/posts/${encodeURIComponent(pid)}`,{method:'PATCH',body:patch});await after(id)},
    async delPost(id,pid){await req(`/threads/${encodeURIComponent(id)}/posts/${encodeURIComponent(pid)}`,{method:'DELETE'});await after(id)},
    async delThread(id){await req('/threads/'+encodeURIComponent(id),{method:'DELETE'});await after()}
  };
}

let shared=null;
export function forumStore(mode){if(!shared||shared.me.mode!==mode)shared=mode==='live'?apiStore():localStore();return shared}
