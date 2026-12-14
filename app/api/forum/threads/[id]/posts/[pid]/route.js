import {handler} from '@/lib/api';
import {patchPost,deletePost} from '@/lib/forum';
export const PATCH=handler(async({params,body,admin,owner})=>{await patchPost(params.id,params.pid,body,owner,admin)});
export const DELETE=handler(async({params,admin,owner})=>{await deletePost(params.id,params.pid,owner,admin)});
