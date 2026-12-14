'use client';
import {useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {Logo,Ico,useSite} from '@/components/site';
export default function LoginForm({demo,locked,live}){
  const {C}=useSite();const router=useRouter();const [u,setU]=useState('');const [p,setP]=useState('');const [err,setErr]=useState('');const [busy,setBusy]=useState(false);
  const submit=async e=>{e.preventDefault();setBusy(true);setErr('');
    try{const r=await fetch('/api/admin/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({username:u,password:p})});const d=await r.json().catch(()=>({}));
      if(!r.ok){setErr(d.error||'Sign-in failed');setBusy(false);return}router.push('/admin');router.refresh()}catch(e2){setErr('Network error');setBusy(false)}};
  return <main className="login">
    <form className="card dl" onSubmit={submit}>
      <Link className="brand" href="/"><Logo/><span>{C.name}</span></Link>
      <h1 style={{fontSize:28}}>Staff sign-in</h1>
      {locked?<p className="err" style={{minHeight:0}}>Admin login is not set up. Add <code>ADMIN_USERNAME</code> and <code>ADMIN_PASSWORD</code> in your Vercel project's environment variables, then redeploy.</p>:<>
      <label htmlFor="u">Username<input id="u" autoComplete="username" value={u} onChange={e=>setU(e.target.value)} required/></label>
      <label htmlFor="p">Password<input id="p" type="password" autoComplete="current-password" value={p} onChange={e=>setP(e.target.value)} required/></label>
      <p className="err" role="alert">{err}</p>
      <button className="btn pri" type="submit" disabled={busy}>{busy?'Signing in…':'Sign in'}</button></>}
      {demo&&<div className="democreds"><Ico n="key"/><div><b>Demo login</b><span>Username <code>{demo.user}</code> · Password <code>{demo.pass}</code></span>
        <button type="button" className="btn sm out" onClick={()=>{setU(demo.user);setP(demo.pass)}}>Fill in</button>
        <small>Shown because no database and no ADMIN_USERNAME / ADMIN_PASSWORD are set. It disappears once you add them.</small></div></div>}
      <p className="note">{live?'Live mode: changes you make are saved to the database.':'Demo mode: no database is connected, so panel changes stay in your browser.'}</p>
    </form>
  </main>;
}
