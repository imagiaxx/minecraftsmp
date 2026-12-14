import {redirect} from 'next/navigation';
import {isAdmin,adminCreds} from '@/lib/auth';
import {isLive} from '@/lib/backend';
import LoginForm from '@/components/admin/LoginForm';
export const metadata={title:'Staff sign-in',robots:{index:false}};
export default async function Page(){
  if(await isAdmin())redirect('/admin');
  const c=adminCreds();
  return <LoginForm demo={c&&c.demo?{user:c.user,pass:c.pass}:null} locked={!c} live={isLive()}/>;
}
