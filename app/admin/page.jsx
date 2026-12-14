import {redirect} from 'next/navigation';
import {isAdmin,adminCreds} from '@/lib/auth';
import AdminApp from '@/components/admin/AdminApp';
export const metadata={title:'Staff panel',robots:{index:false}};
export default async function Page(){
  if(!(await isAdmin()))redirect('/admin/login');
  return <AdminApp user={adminCreds()?.user||'admin'}/>;
}
