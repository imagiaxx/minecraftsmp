import {ForumPage} from '@/components/forum/Forum';
export const metadata={title:'New thread'};
export default async function Page({searchParams}){const sp=await searchParams;return <ForumPage view="new" cat={typeof sp.cat=='string'?sp.cat:''}/>}
