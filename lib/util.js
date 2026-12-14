/* Small helpers shared by server and client code. No browser APIs here. */
export const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const pk=(p,r)=>p[Math.floor(r()*p.length)];
export const pathGet=(o,p)=>p.split('.').reduce((a,k)=>a==null?a:a[k],o);
export const money=(C,v)=>C.currency+Number(v).toFixed(2);
export const ld=s=>{const [y,m,d]=String(s).split('-').map(Number);return new Date(y,(m||1)-1,d||1)};
export function ago(t){const s=(Date.now()-t)/1e3;if(s<60)return'just now';if(s<3600)return Math.floor(s/60)+' min ago';if(s<86400)return Math.floor(s/3600)+' h ago';if(s<604800)return Math.floor(s/86400)+' d ago';return new Date(t).toLocaleDateString('en',{month:'short',day:'numeric',year:'numeric'})}
/* Admin overrides are stored as top-level CONFIG keys, so a shallow merge is enough. */
export const applyOverrides=(base,ov)=>ov&&typeof ov=='object'?{...base,...ov}:base;
export const okName=n=>/^[A-Za-z0-9_ ]{3,16}$/.test(n);
export const TAGC={Update:'#38e08f',Event:'#b98aff',Maintenance:'#56d8ec',Store:'#ffd25e'};

/* Minecraft § colour codes -> segments */
export const MCC={'0':'#000','1':'#0000aa','2':'#00aa00','3':'#00aaaa','4':'#aa0000','5':'#aa00aa','6':'#ffaa00','7':'#aaaaaa','8':'#555555','9':'#5555ff',a:'#55ff55',b:'#55ffff',c:'#ff5555',d:'#ff55ff',e:'#ffff55',f:'#ffffff'};
export function motdSegs(s){let col='#aaaaaa',bold=false;const out=[];String(s??'').split('§').forEach((seg,i)=>{let t=seg;if(i>0){const k=seg[0];t=seg.slice(1);if(MCC[k]){col=MCC[k];bold=false}else if(k=='l')bold=true;else if(k=='r'){col='#aaaaaa';bold=false}}if(t)out.push({t,col,bold})});return out}
