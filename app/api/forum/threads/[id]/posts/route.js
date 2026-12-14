import {handler} from '@/lib/api';
import {createPost} from '@/lib/forum';
export const POST=handler(async({params,body,admin,owner})=>{await createPost(params.id,body,owner,admin)});
