/* Server-only admin session: an HMAC-signed, httpOnly cookie. */
import 'server-only';
import crypto from 'node:crypto';
import {cookies} from 'next/headers';
import {isLive} from './backend';

export const COOKIE='gck_admin';
const DAYS=7;
/* Demo login: only offered while no database AND no admin env vars are set. */
export const DEMO_CREDS={user:'admin',pass:'graycastle-demo'};

export function adminCreds(){
  const u=process.env.ADMIN_USERNAME,p=process.env.ADMIN_PASSWORD;
  if(u&&p)return{user:u,pass:p,demo:false};
  if(!isLive())return{...DEMO_CREDS,demo:true};
  return null; // live database but no admin login configured: admin is locked
}
function secret(){const c=adminCreds();return process.env.AUTH_SECRET||crypto.createHash('sha256').update('gck:'+(c?c.user+':'+c.pass:'none')).digest('hex')}
const sign=v=>crypto.createHmac('sha256',secret()).update(v).digest('base64url');
const same=(a,b)=>{const x=Buffer.from(String(a)),y=Buffer.from(String(b));return x.length===y.length&&crypto.timingSafeEqual(x,y)};

export function checkCreds(user,pass){const c=adminCreds();if(!c)return false;return same(user,c.user)&same(pass,c.pass)?true:false}
export function makeToken(){const exp=String(Date.now()+DAYS*864e5);return exp+'.'+sign(exp)}
export function validToken(t){if(!t||!adminCreds())return false;const [exp,sig]=String(t).split('.');return Boolean(exp&&sig&&+exp>Date.now()&&same(sig,sign(exp)))}
export async function isAdmin(){const jar=await cookies();return validToken(jar.get(COOKIE)?.value)}
export const cookieOpts={httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',path:'/',maxAge:DAYS*86400};
