/* Server-only. Detects whether a database is configured and talks to it.
   No env vars  -> "demo" mode: the site shows CONFIG defaults and the forum/admin keep data in each visitor's browser.
   SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY -> "live" mode: forum and site settings are stored in Supabase. */
import 'server-only';
import DEFAULTS from './config';
import {applyOverrides} from './util';

const URL_=(process.env.SUPABASE_URL||process.env.NEXT_PUBLIC_SUPABASE_URL||'').replace(/\/+$/,'');
const KEY=process.env.SUPABASE_SERVICE_ROLE_KEY||'';
export const isLive=()=>Boolean(URL_&&KEY);
export const backendMode=()=>isLive()?'live':'demo';

export class DbError extends Error{constructor(msg,status){super(msg);this.status=status}}

export async function sb(path,{method='GET',body,prefer}={}){
  if(!isLive())throw new DbError('Database not configured',503);
  const r=await fetch(`${URL_}/rest/v1/${path}`,{method,cache:'no-store',
    headers:{apikey:KEY,Authorization:`Bearer ${KEY}`,'Content-Type':'application/json',...(prefer?{Prefer:prefer}:{})},
    body:body===undefined?undefined:JSON.stringify(body)});
  if(!r.ok){const t=await r.text().catch(()=>'');console.error('[supabase]',method,path,r.status,t.slice(0,300));throw new DbError('Database request failed',502)}
  if(r.status===204)return null;const txt=await r.text();return txt?JSON.parse(txt):null;
}

/* ---- site settings: one row (id=1) holding admin overrides as JSON ---- */
export async function getOverrides({strict=false}={}){
  if(!isLive())return {};
  try{const rows=await sb('site_config?id=eq.1&select=data');return (rows&&rows[0]&&rows[0].data)||{}}
  catch(e){if(strict)throw e;return {}} // the public site falls back to defaults if the database is down
}
export async function saveOverrides(data){
  await sb('site_config?on_conflict=id',{method:'POST',body:[{id:1,data,updated_at:new Date().toISOString()}],prefer:'resolution=merge-duplicates,return=minimal'});
}
export async function getSiteConfig(){return applyOverrides(DEFAULTS,await getOverrides())}
