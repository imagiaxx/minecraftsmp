/* Server-only forum store on Supabase. Each browser sends a random token (x-forum-token);
   we keep only its hash as "owner" so people can edit and delete their own posts. */
import 'server-only';
import crypto from 'node:crypto';
import {sb,getSiteConfig} from './backend';
import {okName} from './util';

export const ownerOf=req=>{const t=req.headers.get('x-forum-token')||'';return /^[a-f0-9]{32,64}$/.test(t)?crypto.createHash('sha256').update('gck-forum:'+t).digest('hex'):null};
export const validId=id=>/^[A-Za-z0-9_-]{1,40}$/.test(String(id||''));
const newId=()=>crypto.randomUUID().replace(/-/g,'').slice(0,14);
export class Bad extends Error{constructor(m,s=400){super(m);this.status=s}}

const T=(r,o,admin)=>({id:r.id,cat:r.cat,title:r.title,body:r.body,mc:r.mc,staff:r.staff,at:+r.at,last:+r.last,lastBy:r.last_by,replies:r.replies,pinned:r.pinned,locked:r.locked,edited:r.edited?+r.edited:null,mine:Boolean(admin||(o&&r.owner===o))});
const P=(r,o,admin)=>({id:r.id,body:r.body,mc:r.mc,staff:r.staff,at:+r.at,edited:r.edited?+r.edited:null,mine:Boolean(admin||(o&&r.owner===o))});
const text=(v,max,label)=>{const s=String(v??'').trim();if(!s)throw new Bad(label+' is required');if(s.length>max)throw new Bad(`${label} is too long (max ${max})`);return s};
const name=v=>{const s=String(v??'').trim();if(!okName(s))throw new Bad('Name must be 3-16 letters, numbers, spaces or _');return s};

async function rawThread(id){if(!validId(id))throw new Bad('Not found',404);const r=await sb(`forum_threads?id=eq.${id}&select=*`);if(!r||!r[0])throw new Bad('Not found',404);return r[0]}
async function recount(id){const ps=await sb(`forum_posts?thread_id=eq.${id}&select=mc,at&order=at.desc&limit=1000`)||[];return ps}

export async function listThreads(o,admin){const r=await sb('forum_threads?select=*&order=last.desc&limit=500')||[];return r.map(x=>T(x,o,admin))}
export async function getThread(id,o,admin){const t=await rawThread(id);const ps=await sb(`forum_posts?thread_id=eq.${id}&select=*&order=at.asc&limit=1000`)||[];return{thread:T(t,o,admin),posts:ps.map(p=>P(p,o,admin))}}

export async function createThread(b,o,admin){
  if(!o&&!admin)throw new Bad('Missing forum token',401);
  const C=await getSiteConfig();const cat=C.forums.find(f=>f.id===b.cat);if(!cat)throw new Bad('Unknown category');
  if(cat.staff&&!admin)throw new Bad('Only staff can post in '+cat.n,403);
  const now=Date.now(),mc=name(b.mc);
  const row={id:newId(),cat:cat.id,title:text(b.title,90,'Title'),body:text(b.body,5000,'Post'),mc,staff:!!admin,owner:o,at:now,last:now,last_by:mc,replies:0,pinned:false,locked:false};
  await sb('forum_threads',{method:'POST',body:row,prefer:'return=minimal'});return row.id;
}
export async function createPost(id,b,o,admin){
  if(!o&&!admin)throw new Bad('Missing forum token',401);
  const t=await rawThread(id);if(t.locked&&!admin)throw new Bad('This thread is locked',403);
  const now=Date.now(),mc=name(b.mc);
  await sb('forum_posts',{method:'POST',body:{id:newId(),thread_id:id,body:text(b.body,5000,'Reply'),mc,staff:!!admin,owner:o,at:now},prefer:'return=minimal'});
  const ps=await recount(id);await sb(`forum_threads?id=eq.${id}`,{method:'PATCH',body:{last:now,last_by:mc,replies:ps.length},prefer:'return=minimal'});
}
export async function patchThread(id,b,o,admin){
  const t=await rawThread(id);const patch={};
  if('body' in b){if(!admin&&!(o&&t.owner===o))throw new Bad('Not your post',403);patch.body=text(b.body,5000,'Post');patch.edited=Date.now()}
  if('pinned' in b||'locked' in b||'cat' in b){if(!admin)throw new Bad('Moderators only',403);
    if('pinned' in b)patch.pinned=!!b.pinned;if('locked' in b)patch.locked=!!b.locked;
    if('cat' in b){const C=await getSiteConfig();if(!C.forums.some(f=>f.id===b.cat))throw new Bad('Unknown category');patch.cat=b.cat}}
  if(!Object.keys(patch).length)throw new Bad('Nothing to change');
  await sb(`forum_threads?id=eq.${id}`,{method:'PATCH',body:patch,prefer:'return=minimal'});
}
export async function deleteThread(id,o,admin){await rawThread(id);if(!admin)throw new Bad('Moderators only',403);await sb(`forum_threads?id=eq.${id}`,{method:'DELETE',prefer:'return=minimal'})}
async function rawPost(id,pid){if(!validId(pid))throw new Bad('Not found',404);const r=await sb(`forum_posts?id=eq.${pid}&thread_id=eq.${id}&select=*`);if(!r||!r[0])throw new Bad('Not found',404);return r[0]}
export async function patchPost(id,pid,b,o,admin){const p=await rawPost(id,pid);if(!admin&&!(o&&p.owner===o))throw new Bad('Not your post',403);
  await sb(`forum_posts?id=eq.${pid}`,{method:'PATCH',body:{body:text(b.body,5000,'Reply'),edited:Date.now()},prefer:'return=minimal'})}
export async function deletePost(id,pid,o,admin){const p=await rawPost(id,pid);if(!admin&&!(o&&p.owner===o))throw new Bad('Not your post',403);
  await sb(`forum_posts?id=eq.${pid}`,{method:'DELETE',prefer:'return=minimal'});
  const ps=await recount(id);const t=await rawThread(id);
  await sb(`forum_threads?id=eq.${id}`,{method:'PATCH',body:{replies:ps.length,last:ps[0]?+ps[0].at:+t.at,last_by:ps[0]?ps[0].mc:t.mc},prefer:'return=minimal'})}
