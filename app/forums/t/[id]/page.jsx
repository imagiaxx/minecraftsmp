import {ForumPage} from '@/components/forum/Forum';
export default async function Page({params}){const {id}=await params;return <ForumPage view="thread" id={id}/>}
