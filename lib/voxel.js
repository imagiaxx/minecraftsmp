/* Voxel + pixel engine (browser only). Ported from the HTML prototype.
   Everything here draws to <canvas>; call it from useEffect, never during server render. */
export const DPR=()=>Math.min(window.devicePixelRatio||1,2);
import {rng,pk} from "./util";
export {rng,pk};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h||w;return c};
let T=null,BL,ID,BIO,opq;
function init(){if(T)return;
/* ---------- block textures (16x16, generated) ---------- */
const PAL={grass:['#6db14a','#62a540','#78bd52','#5a9b3b','#6aab46'],dirt:['#8a5c3a','#7c5233','#6e472c','#966442','#5e3c25'],stone:['#8c8d91','#808186','#98999d','#75767b','#86878b'],
sand:['#e2d39a','#d8c78b','#ebdca8','#d1bf82'],snow:['#f3f7fa','#e5edf3','#fbfdff','#dbe5ec'],leaf:['#3f8a30','#357a28','#4a9a39','#2e6c22','#418f33'],spruce:['#2f5f43','#285239','#376b4c','#22482f'],
cherry:['#f4a9ca','#e994bb','#f8c0d8','#dc82ab'],log:['#6b4d2e','#5c4027','#775736','#4f3720'],plank:['#b38c58','#a7804e','#bd9762','#9c7647'],dplank:['#6e4b2b','#634326','#7a5532','#573a20'],
water:['#2d6bd0','#3479de','#285fbc','#3d84e6'],deep:['#3d3d43','#35353b','#46464c','#2d2d32'],bed:['#2b2b2b','#575757','#1c1c1c','#3f3f3f','#787878'],cob:['#7d7e82','#6b6c70','#909195','#5b5c60']};
let seed=11;
function mk(fn){const c=cv(16),x=c.getContext('2d'),r=rng(seed++);for(let j=0;j<16;j++)for(let i=0;i<16;i++){const v=fn(i,j,r);if(v){x.fillStyle=v;x.fillRect(i,j,1,1)}}return c}
function sideT(top,body){const r0=rng(seed*13),jag=Array.from({length:16},()=>2+(r0()<.55)+(r0()<.25));return mk((i,j,r)=>j<jag[i]?pk(top,r):j==jag[i]&&r()<.45?pk(top,r):pk(body,r))}
const stoneF=(i,j,r)=>r()<.12?'#6c6d72':pk(PAL.stone,r);
const deepF=(i,j,r)=>(j%4==0&&r()<.55)?'#28282d':pk(PAL.deep,r);
function ore(col,base){const r0=rng(seed*7),cells=new Set();for(let n=0;n<4;n++){const cx=2+Math.floor(r0()*12),cy=2+Math.floor(r0()*12);for(let m=0;m<5;m++)cells.add((cx+Math.floor(r0()*3)-1)+','+(cy+Math.floor(r0()*3)-1))}return mk((i,j,r)=>cells.has(i+','+j)?pk(col,r):base(i,j,r))}
T={};
T.grassTop=mk((i,j,r)=>pk(PAL.grass,r));
T.grassSide=sideT(PAL.grass,PAL.dirt);
T.dirt=mk((i,j,r)=>pk(PAL.dirt,r));
T.stone=mk(stoneF);
T.coal=ore(['#2b2b2b','#3a3a3a','#1f1f1f'],stoneF);
T.iron=ore(['#e2b89a','#d0a07f','#f0cdb4'],stoneF);
T.gold=ore(['#fff25a','#f2c21b','#e0a412'],stoneF);
T.dia=ore(['#7ff6ff','#3bd6e0','#22b0bd'],stoneF);
T.eme=ore(['#6dfca6','#22d36b','#139c4a'],stoneF);
T.deep=mk(deepF);
T.ddia=ore(['#7ff6ff','#3bd6e0','#22b0bd'],deepF);
T.deme=ore(['#6dfca6','#22d36b','#139c4a'],deepF);
T.bed=mk((i,j,r)=>pk(PAL.bed,r));
const logCol=Array.from({length:16},(_,i)=>PAL.log[(i*7)%4]);
T.log=mk((i,j,r)=>i%5==0?'#45301b':r()<.25?pk(PAL.log,r):logCol[i]);
T.logTop=mk((i,j,r)=>{const d=Math.max(Math.abs(i-7.5),Math.abs(j-7.5));return d>6.5?pk(PAL.log,r):(Math.floor(d)%2?'#b89060':'#a07a4c')});
T.leaf=mk((i,j,r)=>r()<.13?'#1f4a18':pk(PAL.leaf,r));
T.spruce=mk((i,j,r)=>r()<.13?'#173826':pk(PAL.spruce,r));
T.cherry=mk((i,j,r)=>r()<.12?'#b8628a':pk(PAL.cherry,r));
const seam=[3,11,6,13];
T.plank=mk((i,j,r)=>j%4==3||i==seam[j>>2]?'#7a5a34':pk(PAL.plank,r));
T.dplank=mk((i,j,r)=>j%4==3||i==seam[(j>>2)+1&3]?'#3f2a17':pk(PAL.dplank,r));
T.glass=mk((i,j,r)=>(i<2||i>13||j<2||j>13||i==7||i==8)?'#4b321c':(j<7?(r()<.2?'#fff0b0':'#ffd77a'):(r()<.2?'#ffd77a':'#ffbf52')));
T.water=mk((i,j,r)=>((j+(i>>2))%5==0&&r()<.7)?'#5a9cf0':pk(PAL.water,r));
T.sand=mk((i,j,r)=>pk(PAL.sand,r));
T.sandstone=mk((i,j,r)=>j<3?pk(PAL.sand,r):(j==3||j==12)?'#c4b277':pk(['#dccb91','#d3c084','#e3d49d'],r));
T.snowTop=mk((i,j,r)=>pk(PAL.snow,r));
T.snowSide=sideT(PAL.snow,PAL.dirt);
T.cactus=mk((i,j,r)=>i==0||i==15?'#2a5e1e':(i%4==1&&j%3==0)?'#d8e8a0':pk(['#3f8f2e','#368027','#4a9c37'],r));
T.cactusTop=mk((i,j)=>(i==0||j==0||i==15||j==15)?'#2a5e1e':((i+j)%5==0?'#5cae45':'#3f8f2e'));
T.cobble=mk((i,j,r)=>{const row=j>>2,cell=Math.floor((i+row*3)/5);return((i+row*3)%5==0||j%4==0)&&r()<.85?'#4a4b4f':PAL.cob[(cell*3+row)%4]});
// sprites (transparent)
T.fr=mk((i,j)=>{if((i==7||i==8)&&j>=8)return'#3e8a2c';if(j==11&&(i==5||i==6))return'#4fa33a';if(j==12&&(i==9||i==10))return'#4fa33a';if(i>=6&&i<=9&&j>=4&&j<=7)return(i==7||i==8)&&(j==5||j==6)?'#ffd23f':'#e8343a';if(((i==5||i==10)&&(j==5||j==6))||((j==3||j==8)&&(i==7||i==8)))return'#c9242a';return null});
T.fy=mk((i,j)=>{if((i==7||i==8)&&j>=8)return'#3e8a2c';if(j==12&&(i==5||i==6))return'#4fa33a';if(i>=6&&i<=9&&j>=4&&j<=7)return(i==7||i==8)&&(j==5||j==6)?'#ff9a1f':'#ffe14a';if(((i==5||i==10)&&(j==5||j==6))||((j==3||j==8)&&(i==7||i==8)))return'#f5c518';return null});
T.tuft=mk((i,j,r)=>j>=8+((i*5)%5)&&(i*7+3)%3!=0?pk(['#5ea53d','#4b9233','#73bd4c'],r):null);
T.torch=mk((i,j)=>i>=7&&i<=8&&j>=6&&j<=15?(i==7?'#8a6234':'#6b4a26'):i>=7&&i<=8&&j>=3&&j<=5?(j==3?'#fff6b0':'#ffb22e'):(j==4&&(i==6||i==9))?'#ff8a1f':null);

const brick=(pal,moss)=>mk((i,j,r)=>{const row=j>>2,off=row%2?4:0;if(j%4==3||(i+off)%8==7)return r()<.5?'#5a5b5f':'#4e4f53';if(moss&&r()<.18)return pk(['#4f7a3a','#5d8c44','#44683a'],r);return pk(pal,r)});
T.sbrick=brick(['#8a8b8f','#7e7f83','#94959a','#85868a']);
T.mbrick=brick(['#8a8b8f','#7e7f83','#94959a','#85868a'],1);
T.wool=mk((i,j,r)=>(i+j*3)%7==0?'#1f9e55':pk(['#38e08f','#2fd083','#45ea9a'],r));


BL=[null,{t:'grassTop',s:'grassSide'},{t:'dirt',s:'dirt'},{t:'stone',s:'stone'},{t:'coal',s:'coal'},{t:'iron',s:'iron'},{t:'gold',s:'gold'},{t:'dia',s:'dia'},{t:'eme',s:'eme'},
{t:'logTop',s:'log'},{t:'leaf',s:'leaf'},{t:'plank',s:'plank'},{t:'dplank',s:'dplank'},{t:'glass',s:'glass',glow:1},{t:'water',s:'water',see:1,a:.84},{t:'sand',s:'sand'},{t:'sand',s:'sandstone'},
{t:'snowTop',s:'snowSide'},{t:'spruce',s:'spruce'},{t:'cherry',s:'cherry'},{t:'cactusTop',s:'cactus'},{t:'cobble',s:'cobble'},{spr:'fr',see:1},{spr:'torch',see:1,glow:1},{spr:'fy',see:1},{spr:'tuft',see:1},
{t:'sbrick',s:'sbrick'},{t:'mbrick',s:'mbrick'},{t:'wool',s:'wool'}];
ID={grass:1,dirt:2,stone:3,coal:4,iron:5,gold:6,dia:7,eme:8,log:9,leaf:10,plank:11,dplank:12,glass:13,water:14,sand:15,sstone:16,snow:17,spruce:18,cherry:19,cactus:20,cobble:21,fr:22,torch:23,fy:24,tuft:25,sbrick:26,mbrick:27,wool:28};
opq=t=>t&&!BL[t].see;
BIO={
  plains:{top:ID.grass,sub:ID.dirt,deep:ID.stone,ores:[ID.coal,ID.iron],tree:'oak',deco:[ID.fr,ID.fy,ID.tuft,ID.tuft]},
  snow:{top:ID.snow,sub:ID.dirt,deep:ID.stone,ores:[ID.dia,ID.iron,ID.coal,ID.gold,ID.eme],tree:'spruce',deco:[ID.tuft]},
  cherry:{top:ID.grass,sub:ID.dirt,deep:ID.stone,ores:[ID.coal,ID.eme],tree:'cherry',deco:[ID.fr,ID.fy,ID.fy,ID.tuft]},
  desert:{top:ID.sand,sub:ID.sstone,deep:ID.sstone,ores:[ID.gold,ID.stone],tree:'cactus',deco:[]}
};
}
function world(N,Y){const w=new Uint8Array(N*Y*N),inb=(x,y,z)=>x>=0&&x<N&&z>=0&&z<N&&y>=0&&y<Y;return{N,Y,top:new Int16Array(N*N).fill(-1),get:(x,y,z)=>inb(x,y,z)?w[(y*N+z)*N+x]:0,set:(x,y,z,t)=>{if(inb(x,y,z))w[(y*N+z)*N+x]=t}}}
function island(o){
  const N=o.n,W=world(N,o.y),r=rng(o.seed),c=(N-1)/2,rad=o.rad||N/2-1.4,ph=[r()*6,r()*6,r()*6];
  for(let x=0;x<N;x++)for(let z=0;z<N;z++){
    const dx=x-c,dz=z-c,d=Math.hypot(dx,dz)/(rad+Math.sin(Math.atan2(dz,dx)*3+ph[0])*.9);if(d>1)continue;
    const h=o.base+Math.round((Math.sin(x*.55+ph[1])+Math.cos(z*.5+ph[2]))*.8*(1-d*.6)+(1-d)*1.4);
    const bot=Math.max(0,o.base-2-Math.round(Math.pow(1-d,.8)*o.depth*(.75+r()*.4)));
    for(let y=bot;y<=h;y++)W.set(x,y,z,y==h?o.top:y>h-3?o.sub:(r()<.1?pk(o.ores,r):o.deep));
    W.top[x*N+z]=h;
  }
  W.r=r;return W;
}
function tree(W,x,z,kind){
  const h=W.top[x*W.N+z];if(h<0||W.get(x,h+1,z))return;const r=W.r,th=kind=='spruce'?5:4+(r()<.5),lf=kind=='spruce'?ID.spruce:kind=='cherry'?ID.cherry:ID.leaf;
  const L=(xx,y,zz)=>{if(!W.get(xx,y,zz))W.set(xx,y,zz,lf)};
  if(kind=='cactus'){const n=2+(r()<.5);for(let k=1;k<=n;k++)W.set(x,h+k,z,ID.cactus);return}
  for(let k=1;k<=th;k++)W.set(x,h+k,z,ID.log);
  if(kind=='spruce'){[[2,2],[3,1],[4,2],[5,1],[6,0]].forEach(([dy,rd])=>{for(let a=-rd;a<=rd;a++)for(let b=-rd;b<=rd;b++)if(Math.abs(a)+Math.abs(b)<=rd+(rd>1?0:1))L(x+a,h+dy,z+b)});L(x,h+7,z);return}
  for(let y=h+th-1;y<=h+th;y++)for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){if(Math.abs(a)==2&&Math.abs(b)==2&&r()<.6)continue;L(x+a,y,z+b)}
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(!(Math.abs(a)==1&&Math.abs(b)==1&&r()<.5))L(x+a,h+th+1,z+b);
  L(x,h+th+2,z);L(x+1,h+th+2,z);L(x,h+th+2,z+1);
}
function decorate(W,p,list){const r=W.r,N=W.N;for(let x=0;x<N;x++)for(let z=0;z<N;z++){const h=W.top[x*N+z];if(h<0)continue;const t=W.get(x,h,z);if((t==ID.grass||t==ID.snow||t==ID.sand)&&!W.get(x,h+1,z)&&r()<p)W.set(x,h+1,z,pk(list,r))}}
function waterfall(W,x){const N=W.N;let ze=-1;for(let z=N-1;z>=0;z--)if(W.top[x*N+z]>=0){ze=z;break}if(ze<0||ze>=N-1)return;const h=W.top[x*N+ze];W.set(x,h,ze,ID.water);W.set(x,h,ze-1,ID.water);for(let y=h;y>=0;y--)W.set(x,y,ze+1,ID.water)}
function renderIso(target,W,a,o={}){
  const k=DPR(),A=a*k,N=W.N,Y=W.Y,c=cv(Math.ceil(2*N*A+2),Math.ceil((Y+N)*A+2)),x=c.getContext('2d');x.imageSmoothingEnabled=false;
  const OX=N*A,OY=(Y-1)*A,list=[];
  for(let y=0;y<Y;y++)for(let j=0;j<N;j++)for(let i=0;i<N;i++){const t=W.get(i,y,j);if(t)list.push([i+y+j,i,y,j,t])}
  list.sort((p,q)=>p[0]-q[0]);
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;const glows=[];
  const face=(img,ox,oy,ux,uy,vx,vy,sh)=>{x.setTransform(ux/16,uy/16,vx/16,vy/16,ox,oy);x.drawImage(img,-.25,-.25,16.5,16.5);if(sh){x.fillStyle=`rgba(6,10,22,${sh})`;x.fillRect(-.25,-.25,16.5,16.5)}};
  const hide=(t,n)=>n&&(opq(n)||n==t);
  for(const [,i,y,j,t] of list){
    const b=BL[t],X=OX+(i-j)*A,Yp=OY+(i+j)*A/2-y*A;
    if(b.spr){x.setTransform(1,0,0,1,0,0);x.drawImage(T[b.spr],X-A/2,Yp+A*.5,A,A);if(b.glow)glows.push([X,Yp+A*.8]);continue}
    const tp=!hide(t,W.get(i,y+1,j)),lf=!hide(t,W.get(i,y,j+1)),rt=!hide(t,W.get(i+1,y,j));
    if(!tp&&!lf&&!rt)continue;
    x.globalAlpha=b.a||1;
    if(tp)face(T[b.t],X,Yp,A,A/2,-A,A/2,0);
    if(lf)face(T[b.s],X-A,Yp+A/2,A,A/2,0,A,.2);
    if(rt)face(T[b.s],X,Yp+A,A,-A/2,0,A,.4);
    x.globalAlpha=1;
    if(b.glow)glows.push([X,Yp+A]);
    x0=Math.min(x0,X-A);x1=Math.max(x1,X+A);y0=Math.min(y0,Yp);y1=Math.max(y1,Yp+2*A);
  }
  x.setTransform(1,0,0,1,0,0);
  if(o.tint){x.globalCompositeOperation='source-atop';x.fillStyle=o.tint;x.fillRect(0,0,c.width,c.height)}
  x.globalCompositeOperation='lighter';
  for(const [gx,gy] of glows){const g=x.createRadialGradient(gx,gy,0,gx,gy,A*1.8);g.addColorStop(0,'rgba(255,184,90,.3)');g.addColorStop(1,'rgba(255,180,80,0)');x.fillStyle=g;x.fillRect(gx-A*2.4,gy-A*2.4,A*4.8,A*4.8)}
  x.globalCompositeOperation='source-over';
  const pad=2*k,w=Math.ceil(x1-x0+pad*2),h=Math.ceil(y1-y0+pad*2);
  target.width=w;target.height=h;const tx=target.getContext('2d');tx.drawImage(c,x0-pad,y0-pad,w,h,0,0,w,h);
  target.style.maxWidth=(w/k)+'px';
  return target;
}
function biomeIsle(b,s,n){const B=BIO[b],W=island({n:n||11,y:20,seed:s,base:8,depth:6,top:B.top,sub:B.sub,deep:B.deep,ores:B.ores}),r=W.r,N=W.N;
  for(let t=0;t<(b=='desert'?4:3);t++)tree(W,2+Math.floor(r()*(N-4)),2+Math.floor(r()*(N-4)),B.tree);
  if(b=='desert'){const c=N>>1;for(let a=-2;a<=2;a++)for(let q=-2;q<=2;q++)if(Math.abs(a)==2||Math.abs(q)==2){const h=W.top[(c+a)*N+c+q];if(h>=0&&!W.get(c+a,h+1,c+q))W.set(c+a,h+1,c+q,ID.cobble)}W.set(c-2,W.top[(c-2)*N+c-2]+2,c-2,ID.torch);W.set(c+2,W.top[(c+2)*N+c+2]+2,c+2,ID.torch)}
  decorate(W,.18,B.deco.length?B.deco:[ID.tuft]);return W}


function castle(W,x0,z0){
  const N=W.N,S=9,L=Math.max(W.top[(x0+4)*N+z0+4],9),r=W.r,B=()=>r()<.22?ID.mbrick:ID.sbrick;
  for(let x=x0-1;x<=x0+S;x++)for(let z=z0-1;z<=z0+S;z++){if(x<0||z<0||x>=N||z>=N)continue;for(let y=L+1;y<W.Y;y++)W.set(x,y,z,0);for(let y=L-4;y<L;y++)if(!W.get(x,y,z))W.set(x,y,z,y<L-2?ID.stone:ID.dirt);W.set(x,L,z,ID.grass);W.top[x*N+z]=L}
  for(let x=x0;x<x0+S;x++)for(let z=z0;z<z0+S;z++){const e=x==x0||x==x0+S-1||z==z0||z==z0+S-1;if(!e)continue;for(let y=L+1;y<=L+3;y++)W.set(x,y,z,B());if((x+z)%2==0)W.set(x,L+4,z,B())}
  [[x0-1,z0-1],[x0+S-2,z0-1],[x0-1,z0+S-2],[x0+S-2,z0+S-2]].forEach(([tx,tz])=>{for(let a=0;a<3;a++)for(let b=0;b<3;b++){for(let y=L+1;y<=L+6;y++)W.set(tx+a,y,tz+b,B());if((a!=1||b!=1)&&(a+b)%2==0)W.set(tx+a,L+7,tz+b,B())}W.set(tx+1,L+4,tz+2,ID.glass);W.set(tx+2,L+4,tz+1,ID.glass)});
  const g=x0+4,gz=z0+S-1;W.set(g,L+1,gz,0);W.set(g,L+2,gz,0);
  for(let a=3;a<=5;a++)for(let b=3;b<=5;b++){for(let y=L+1;y<=L+7;y++)W.set(x0+a,y,z0+b,B());if((a+b)%2==0)W.set(x0+a,L+8,z0+b,B())}
  [L+3,L+6].forEach(y=>{W.set(x0+5,y,z0+4,ID.glass);W.set(x0+4,y,z0+5,ID.glass)});
  for(let y=L+8;y<=L+11;y++)W.set(x0+4,y,z0+4,ID.log);
  for(let y=L+10;y<=L+11;y++)for(let z=z0+5;z<=z0+6;z++)W.set(x0+4,y,z,ID.wool);
  for(let z=z0+6;z<=z0+S;z++)W.set(g,L,z,ID.cobble);
  W.set(g-1,L+1,z0+S,ID.torch);W.set(g+1,L+1,z0+S,ID.torch);
}function heroIsle(){
  const W=island({n:18,y:28,seed:7,base:9,depth:9,top:ID.grass,sub:ID.dirt,deep:ID.stone,ores:[ID.coal,ID.iron,ID.dia,ID.eme,ID.gold,ID.coal]});
  castle(W,4,4);
  [[15,5],[5,15],[2,10],[10,2],[15,10]].forEach(([x,z])=>tree(W,x,z,'oak'));
  waterfall(W,14);
  decorate(W,.22,[ID.fr,ID.fy,ID.tuft,ID.tuft,ID.tuft]);
  return W;
}
function drawSky(s){
  const w=s.clientWidth,h=s.clientHeight;if(!w)return;s.width=Math.round(w*DPR());s.height=Math.round(h*DPR());const x=s.getContext('2d'),W=s.width,H=s.height,r=rng(5);
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#060912');g.addColorStop(.45,'#0c1828');g.addColorStop(.75,'#14384a');g.addColorStop(1,'#1f6170');x.fillStyle=g;x.fillRect(0,0,W,H);
  const n=Math.round(w*h/2400),p=2*DPR();
  for(let i=0;i<n;i++){const sx=Math.round(r()*W/p)*p,sy=Math.round(H*.72*Math.pow(r(),1.5)/p)*p,big=r()<.12;x.globalAlpha=.35+r()*.65;x.fillStyle=pk(['#ffffff','#d6f2ff','#c9ffe6'],r);x.fillRect(sx,sy,big?p*1.5:p,big?p*1.5:p)}
  x.globalAlpha=1;x.globalCompositeOperation='lighter';const st=6*DPR();
  [{c:'56,224,143',y:.16,a:.055,f:.0045,ph:1,al:.2},{c:'86,216,236',y:.26,a:.045,f:.007,ph:3.2,al:.16},{c:'120,240,170',y:.12,a:.03,f:.011,ph:5,al:.1}].forEach(b=>{
    for(let px=0;px<W;px+=st){const yc=Math.round(H*(b.y+Math.sin(px/DPR()*b.f+b.ph)*b.a+Math.sin(px/DPR()*b.f*2.3)*b.a*.4)/st)*st,len=H*(.09+.07*(.5+.5*Math.sin(px/DPR()*.013+b.ph)));
      const gr=x.createLinearGradient(0,yc-len,0,yc+st);gr.addColorStop(0,`rgba(${b.c},0)`);gr.addColorStop(.85,`rgba(${b.c},${b.al})`);gr.addColorStop(1,`rgba(${b.c},0)`);x.fillStyle=gr;x.fillRect(px,yc-len,st,len+st)}});
  x.globalCompositeOperation='source-over';
}
function drawMoon(m){const x=m.getContext('2d');x.clearRect(0,0,20,20);x.fillStyle='rgba(220,240,255,.07)';x.fillRect(0,0,20,20);x.fillStyle='rgba(220,240,255,.1)';x.fillRect(2,2,16,16);x.fillStyle='#f1f3e6';x.fillRect(4,4,12,12);x.fillStyle='#d3d8c6';[[6,6,3,2],[11,9,2,3],[7,12,2,2],[13,5,1,1]].forEach(a=>x.fillRect(...a))}
function drawSide(c,B,o){
  const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;c.width=Math.round(w*DPR());c.height=Math.round(h*DPR());const x=c.getContext('2d');x.imageSmoothingEnabled=false;
  const b=B*DPR(),cols=Math.ceil(c.width/b)+1,rows=Math.ceil(c.height/b)+1,r=rng(o.seed),p1=r()*9,p2=r()*9,surf=[];
  for(let i=0;i<cols;i++)surf[i]=rows-(o.base+Math.round(Math.sin(i*o.f+p1)*o.amp+Math.sin(i*o.f*2.7+p2)*o.amp*.5));
  const bl=(t,i,j)=>x.drawImage(T[t],i*b,j*b,b,b),glows=[];
  for(let i=0;i<cols;i++){const s=surf[i];for(let j=s;j<rows;j++){const d=j-s;bl(d==0?'grassSide':d<3?'dirt':(r()<.08?pk(['coal','iron','gold','dia'],r):'stone'),i,j)}
    if(surf[i-1]>s){x.fillStyle='rgba(0,0,0,.18)';x.fillRect(i*b,s*b,b*.12,(surf[i-1]-s)*b)}}
  for(let i=2+Math.floor(r()*5);o.trees&&i<cols-1;i+=6+Math.floor(r()*9)){const s=surf[i],lf=o.leaf||'leaf';
    for(let k=1;k<=4;k++)bl('log',i,s-k);
    [[-7,-1,1],[-6,-2,2],[-5,-2,2],[-4,-2,-1],[-4,1,2]].forEach(([dy,a,z])=>{for(let q=a;q<=z;q++)bl(lf,i+q,s+dy)})}
  for(let i=0;i<cols;i++){if(r()<.28)bl(pk(['fr','fy','tuft','tuft','tuft'],r),i,surf[i]-1);else if(o.torch&&r()<.04){bl('torch',i,surf[i]-1);glows.push([i*b+b/2,(surf[i]-1)*b+b*.4])}}
  if(o.haze){x.globalCompositeOperation='source-atop';x.fillStyle=o.haze;x.fillRect(0,0,c.width,c.height)}
  x.globalCompositeOperation='lighter';for(const [gx,gy] of glows){const g=x.createRadialGradient(gx,gy,0,gx,gy,b*2.6);g.addColorStop(0,'rgba(255,180,80,.4)');g.addColorStop(1,'rgba(255,180,80,0)');x.fillStyle=g;x.fillRect(gx-b*3,gy-b*3,b*6,b*6)}
  x.globalCompositeOperation='source-over';
}

/* ---------- public API ---------- */
export function textureURLs(){init();const strip=list=>{const c=cv(16*list.length,16),x=c.getContext('2d');list.forEach((t,i)=>x.drawImage(T[t],i*16,0));return`url(${c.toDataURL()})`};
  return{'--t-stone':strip(['stone','stone','coal','stone','stone','iron','stone']),'--t-ore':strip(['stone','gold','stone','coal','stone','dia','stone','stone','eme']),'--t-deep':strip(['deep','deep','deep','deep']),'--t-deepore':strip(['deep','ddia','deep','deep','deme','deep']),'--t-bed':strip(['bed']),'--t-brick':strip(['sbrick','mbrick','sbrick']),
    '--tx-grass':strip(['grassSide']),'--tx-stone':strip(['stone','coal','stone']),'--tx-snow':strip(['snowSide']),'--tx-plank':strip(['plank']),'--tx-deep':strip(['deep','ddia'])}}
export function drawLogo(target){init();const W=world(3,5);for(let x=0;x<3;x++)for(let z=0;z<3;z++){W.set(x,0,z,ID.grass);for(let y=1;y<=3;y++)W.set(x,y,z,ID.sbrick);if((x+z)%2==0)W.set(x,4,z,ID.sbrick)}W.set(1,2,2,ID.glass);W.set(2,2,1,ID.glass);renderIso(target,W,10);target.style.maxWidth=''}
export function drawIsland(target,kind,{seed=5,a=12,n=11,tint='rgba(20,45,90,.12)'}={}){init();const W=kind=='castle'?heroIsle():biomeIsle(kind,seed,n);return renderIso(target,W,a,{tint})}
export function drawSkyScene(sky,moon){init();drawSky(sky);drawMoon(moon)}
export function drawGround(far,near,small){init();drawSide(far,small?11:14,{seed:4,base:small?9:11,amp:3,f:.12,leaf:'spruce',trees:1,haze:'rgba(16,42,58,.66)'});drawSide(near,small?24:30,{seed:8,base:3,amp:1,f:.18,torch:1,haze:'rgba(8,16,34,.3)'})}
export function cloudCanvases(){const r=rng(3),out=[];for(let n=0;n<6;n++){const c=cv(28,8),x=c.getContext('2d');
  for(let k=0;k<5;k++){const w=6+Math.floor(r()*10),h=2+Math.floor(r()*3),cx=Math.floor(r()*(28-w)),cy=8-h-Math.floor(r()*3);x.fillStyle='#2a3f55';x.fillRect(cx,cy,w,h);x.fillStyle='#34506a';x.fillRect(cx,cy,w,1)}
  const s=4+Math.floor(r()*4);out.push({src:c.toDataURL(),w:28*s,top:4+r()*48,dur:90+r()*90,delay:-r()*180})}return out}
