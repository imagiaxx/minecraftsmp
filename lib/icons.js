/* Pixel-art icons and generic player heads as SVG data URLs.
   Pure string work, so they render on the server and the client alike. */
import {rng,pk} from './util';
export const PC={k:'#141418',w:'#ffffff',g:'#d7dbe0',G:'#9aa0a8',d:'#5c626b',b:'#a0703f',B:'#6b4624',l:'#c99a5e',c:'#b4fcff',C:'#3fd3dc',D:'#1a8f99',e:'#a6ffcb',E:'#2bd46f',f:'#0e8a3e',y:'#fff3a0',Y:'#f5c518',o:'#b9790f',r:'#ff7676',R:'#d9333b',P:'#a35bff',p:'#e0bcff',q:'#5f22a8',u:'#9aa2ff',U:'#5865f2',T:'#ff7b00',t:'#ffb347',v:'#c7ff8a'};
const ING={iron:{1:'#ffffff',2:'#d8d8d8',3:'#9a9a9a'},gold:{1:'#fff7a8',2:'#f5c518',3:'#b9790f'},netherite:{1:'#8a7c84',2:'#4f444a',3:'#2c2428'}};
const IC={
diamond:['...kkkkkk...','..kcccCCCk..','.kcwccCCCDk.','kccccCCCCDDk','kkcccCCCCDkk','.kkcCCCCDkk.','..kkcCCDkk..','...kkCDkk...','....kkkk....'],
emerald:['....kkkk....','...keeEEk...','..kewEEEfk..','..keeEEEfk..','..keEEEEfk..','..keEEEffk..','..kEEEfffk..','...kEEffk...','....kkkk....'],
ingot:['...kkkkkkkk.','..k1111111k.','.k111111122k','k2222222223k','k2222222233k','kkkkkkkkkkk.'],
chest:['.kkkkkkkkkk.','kllllllllllk','klbbbbbbbblk','kbbbbbbbbbbk','kBBBBBBBBBBk','kkkkkggkkkkk','kbbbbgGbbbbk','kbbbbbbbbbbk','kbbbbbbbbbbk','kBBBBBBBBBBk','.kkkkkkkkkk.'],
key:['...kkkk...','..kyYYok..','.kYk..kok.','.kYk..kok.','..kYYook..','...kYok...','...kYok...','...kYokk..','...kYoYok.','...kYokk..','...kYoYok.','....kkkk..'],
coin:['...kkkkkk...','..kyyYYYok..','.kyYYYYYYok.','kyYYkkkkYYok','kyYkYYYYoYok','kyYkYYYYYYok','kyYkYYYYoYok','kyYYkkkkYYok','.kYYYYYYYok.','..kooooook..','...kkkkkk...'],
xp:['....kkkk....','....kBBk....','.....kk.....','....kwek....','...kevEEk...','..keEvEEfk..','..kEEEvEfk..','..kEvEEEfk..','..kfEEEffk..','...kffffk...','....kkkk....'],
gapple:['......kk....','.....kBk....','...kkkBkkk..','..kyyYkYYYk.','.kywYYYYYYok','.kyYYYYYYYok','.kYYYYYYYYok','.kYYYYYYYook','..kYYYYYook.','...kkkkkkk..'],
ebook:['.kkkkkkkkk..','kPPPPPPPPPk.','kPpPPPPPPPkk','kPPPPPPPPPkw','kPPyyyyyPPkw','kPPPPPPPPPkw','kPPPPPPPPPkw','kPPPPPPPPPkw','kqqqqqqqqqkw','.kkkkkkkkkkk'],
booknews:['.kkkkkkkkk..','kRRRRRRRRRk.','kRrRRRRRRRkk','kRRRRRRRRRkw','kRRwwwwwRRkw','kRRRRRRRRRkw','kRRwwwRRRRkw','kRRRRRRRRRkw','kBBBBBBBBBkw','.kkkkkkkkkkk'],
book:['.kkkkkkkkk..','kEEEEEEEEEk.','kEeEEEEEEEkk','kEEEEEEEEEkw','kEEwwwwwEEkw','kEEEEEEEEEkw','kEEEEEEEEEkw','kfffffffffkw','.kkkkkkkkkkk'],
sword:['.........kkk','........kcck','.......kcCDk','......kcCDk.','.....kcCDk..','.k..kcCDk...','.kkkcCDk....','..kBkDk.....','..kkBk......','.kBkkkk.....','kBk.........','kk..........'],
pick:['...kkkkkk...','.kkcccccCkk.','kcCkkkkkkCCk','kCk.kBk..kCk','kk..kBk...kk','....kBk.....','....kBk.....','....kBk.....','....kBk.....','....kBk.....','....kkk.....'],
bell:['.....kk.....','....kYYk....','...kyYYok...','..kyYYYYok..','..kyYYYYok..','..kYYYYYok..','.kyYYYYYYok.','.kYYYYYYYok.','kkkkkkkkkkkk','.....kok....','......k.....'],
rocket:['.....kk.....','....kRRk....','...kRrRRk...','...kwwwwk...','...kRRRRk...','...kRrRRk...','...kwwwwk...','...kRRRRk...','....kBk.....','....kBk.....','....kBk.....','.....k......'],
chat:['.kkkkkkkkkk.','kuuuuuuuuuuk','kuwwwwwwwwuk','kuuuuuuuuuuk','kuwwwwwwuuuk','kuuuuuuuuuuk','.kkkuukkkkk.','...kuk......','...kk.......'],
dc:['..kkkkkkkk..','.kUUUUUUUUk.','kUUUUUUUUUUk','kUUwwUUwwUUk','kUUwwUUwwUUk','kUUUUUUUUUUk','kUUwUUUUwUUk','.kUUwwwwUUk.','..kkUUUUkk..','...k.kk.k...'],
yt:['.kkkkkkkkkk.','kRRRRRRRRRRk','kRRRwRRRRRRk','kRRRwwRRRRRk','kRRRwwwRRRRk','kRRRwwwwRRRk','kRRRwwwRRRRk','kRRRwwRRRRRk','kRRRwRRRRRRk','kRRRRRRRRRRk','.kkkkkkkkkk.'],
tt:['......www...','......wCCw..','......wCwCw.','......wCw.w.','......wCw...','..wwwwwCw...','.wRwwwwCw...','.wwwwwwCw...','.wwwwwRw....','..wwwww.....'],
x:['ww......ww','.ww....ww.','..ww..ww..','...wwww...','....ww....','...wwww...','..ww..ww..','.ww....ww.','ww......ww'],
ig:['.kkkkkkkkkk.','kPPPPPPPPwPk','kPPkkkkkkPPk','kPkk....kkPk','kPk.kkkk.kRk','kPk.k..k.kRk','kRk.k..k.kRk','kRk.kkkk.kTk','kRkk....kkTk','kRRkkkkkkTTk','kTTTTTTTTTTk','.kkkkkkkkkk.'],
tw:['.kkkkkkkkkk.','kPPPPPPPPPPk','kPPPwPPwPPPk','kPPPwPPwPPPk','kPPPwPPwPPPk','kPPPPPPPPPPk','kPPPPPPPPPkk','kkkkPPkkkk..','...kPk......','...kk.......'],
lock:['...kkkkkk...','..kggggggk..','..kgk..kgk..','..kgk..kgk..','.kkkkkkkkkk.','kYYYYYYYYYok','kYYYYkkYYYok','kYYYYkkYYYok','kYYYYYkYYYok','kooooooooook','.kkkkkkkkkk.'],
copy:['kkkkkkk.....','kwwwwwk.....','kwkkkkkkkk..','kwkwwwwwwk..','kwkwwwwwwk..','kwkwwwwwwk..','kkkwwwwwwk..','..kwwwwwwk..','..kkkkkkkk..'],
torch:['....kk....','...kTtk...','...ktyk...','....kk....','...kbBk...','...kbBk...','...kbBk...','...kbBk...','...kbBk...','...kkkk...']
};
function svg(rows,pal){const h=rows.length,w=Math.max(...rows.map(r=>r.length)),s=Math.max(w,h),oy=(s-h)>>1,ox=(s-w)>>1;let r='';
  rows.forEach((row,j)=>{let i=0;while(i<row.length){const ch=row[i],col=(pal&&pal[ch])||PC[ch];if(!col){i++;continue}let n=1;while(row[i+n]===ch)n++;r+=`<rect x="${ox+i}" y="${oy+j}" width="${n}" height="1" fill="${col}"/>`;i+=n}});
  return'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" shape-rendering="crispEdges">${r}</svg>`)}
const CACHE={};
export function iconURL(n){if(CACHE[n])return CACHE[n];if(ING[n])return CACHE[n]=svg(IC.ingot,ING[n]);return CACHE[n]=svg(IC[n]||IC.chest)}
/* generic 8x8 face from a name hash (not a real skin) */
const HC={};
export function headURL(name){const key=String(name||'?');if(HC[key])return HC[key];const r=rng([...key].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7));
  const skin=pk(['#f1c27d','#e0ac69','#c68642','#8d5524','#ffdbac','#d9a066'],r),hair=pk(['#2b1d0e','#4a2f17','#6b4423','#c9a227','#1a1a1a','#8c2f1b','#d9d9d9','#3b5b8c'],r),eye=pk(['#3b6ea8','#2e7d32','#5d4037','#455a64'],r);
  const R=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
  let s=R(0,0,8,8,skin)+R(0,0,8,2+(r()<.5),hair)+R(0,0,1,4,hair)+R(7,0,1,4,hair)+R(1,4,2,1,'#fff')+R(5,4,2,1,'#fff')+R(2,4,1,1,eye)+R(5,4,1,1,eye)+R(3,6,2,1,'rgba(0,0,0,.25)');
  if(r()<.35)s+=R(2,7,4,1,hair);
  return HC[key]='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges">${s}</svg>`)}
