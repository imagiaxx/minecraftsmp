/* Route-handler wrapper: demo-mode guard, admin flag, forum owner and uniform errors. */
import 'server-only';
import {isLive} from './backend';
import {isAdmin} from './auth';
import {ownerOf} from './forum';
export function handler(fn,{demo}={}){
  return async(req,ctx)=>{
    if(!isLive())return Response.json(demo??{mode:'demo',error:'No database configured: the forum runs in each browser (demo mode).'},{status:demo?200:503});
    try{const params=ctx&&ctx.params?await ctx.params:{};const body=['POST','PATCH','PUT'].includes(req.method)?await req.json().catch(()=>({})):{};
      const out=await fn({req,params,body,admin:await isAdmin(),owner:ownerOf(req)});return Response.json(out??{ok:true})}
    catch(e){const s=e.status||500;if(s>=500)console.error(e);return Response.json({error:s>=500?'Server error':e.message},{status:s})}
  }
}
