/* Live player count from a public status API, cached for a minute. Only used when CONFIG.liveStatus is true. */
import {getSiteConfig} from '@/lib/backend';
export async function GET(){
  const C=await getSiteConfig();
  if(!C.liveStatus)return Response.json({online:false,reason:'liveStatus is off'});
  try{
    const r=await fetch('https://api.mcsrvstat.us/3/'+encodeURIComponent(C.javaIp),{next:{revalidate:60}});
    const d=await r.json();
    return Response.json(d&&d.online&&d.players?{online:true,players:d.players.online,max:d.players.max}:{online:false});
  }catch(e){return Response.json({online:false})}
}
