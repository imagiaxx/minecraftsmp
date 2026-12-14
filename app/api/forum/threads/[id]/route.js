import {handler} from '@/lib/api';
import {getThread,patchThread,deleteThread} from '@/lib/forum';
export const GET=handler(async({params,admin,owner})=>({admin,...await getThread(params.id,owner,admin)}));
export const PATCH=handler(async({params,body,admin,owner})=>{await patchThread(params.id,body,owner,admin)});
export const DELETE=handler(async({params,admin,owner})=>{await deleteThread(params.id,owner,admin)});
