/* Site-setting overrides (live mode). In demo mode the admin panel keeps them in the browser instead. */
import {isAdmin} from '@/lib/auth';
import {isLive,getOverrides,saveOverrides} from '@/lib/backend';
import DEFAULTS from '@/lib/config';
const guard=async()=>{if(!(await isAdmin()))return Response.json({error:'Not signed in'},{status:401});if(!isLive())return Response.json({mode:'demo',error:'No database configured: settings are saved in your browser only.'},{status:503});return null};
const ALLOWED=new Set(Object.keys(DEFAULTS));
export async function GET(){const g=await guard();if(g)return g;try{return Response.json({overrides:await getOverrides({strict:true})})}catch(e){return Response.json({error:'Database unavailable'},{status:502})}}
export async function PUT(req){const g=await guard();if(g)return g;
  const b=await req.json().catch(()=>null);if(!b||typeof b!='object'||Array.isArray(b))return Response.json({error:'Expected an object of settings'},{status:400});
  const bad=Object.keys(b).filter(k=>!ALLOWED.has(k));if(bad.length)return Response.json({error:'Unknown settings: '+bad.join(', ')},{status:400});
  if(JSON.stringify(b).length>200000)return Response.json({error:'Too large'},{status:413});
  try{const cur=await getOverrides({strict:true});const next={...cur,...b};await saveOverrides(next);return Response.json({overrides:next})}
  catch(e){return Response.json({error:'Could not save to the database'},{status:502})}}
export async function DELETE(){const g=await guard();if(g)return g;try{await saveOverrides({});return Response.json({overrides:{}})}catch(e){return Response.json({error:'Could not reset'},{status:502})}}
