import {handler} from '@/lib/api';
import {listThreads,createThread} from '@/lib/forum';
export const GET=handler(async({admin,owner})=>({mode:'live',admin,threads:await listThreads(owner,admin)}),{demo:{mode:'demo'}});
export const POST=handler(async({body,admin,owner})=>({id:await createThread(body,owner,admin)}));
