import {cookies} from 'next/headers';
import {adminCreds,checkCreds,makeToken,COOKIE,cookieOpts} from '@/lib/auth';
export async function POST(req){
  if(!adminCreds())return Response.json({error:'Admin login is not set up. Add ADMIN_USERNAME and ADMIN_PASSWORD in your Vercel environment variables.'},{status:503});
  const b=await req.json().catch(()=>({}));
  if(!checkCreds(String(b.username||''),String(b.password||''))){await new Promise(r=>setTimeout(r,400));return Response.json({error:'Wrong username or password.'},{status:401})}
  (await cookies()).set(COOKIE,makeToken(),cookieOpts);
  return Response.json({ok:true});
}
