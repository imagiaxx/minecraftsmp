import {ForumPage} from '@/components/forum/Forum';
export default async function Page({params}){const {cat}=await params;return <ForumPage view="cat" id={cat}/>}
