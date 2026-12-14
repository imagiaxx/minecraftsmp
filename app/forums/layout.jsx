import {ForumProvider} from '@/components/forum/Forum';
export const metadata={title:'Forums'};
export default function ForumLayout({children}){return <div className="frm"><ForumProvider>{children}</ForumProvider></div>}
