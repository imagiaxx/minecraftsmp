import {notFound} from 'next/navigation';
import {getSiteConfig} from '@/lib/backend';
import {Nav,Footer} from '@/components/site';

/* Placeholder legal pages. Replace the text with your own before launch; this is not legal advice. */
const PAGES={
  terms:['Terms of Service',['By joining the server, the website, the forums or the Discord you agree to follow the server rules and staff instructions.','Accounts that break the rules can be muted, kicked or banned. Staff decisions can be appealed once through the Support forum.','The server is a community project and may change, reset or go offline at any time.']],
  privacy:['Privacy Policy',['We store your in-game username, forum posts and, if you buy something, the order details our store partner sends us.','We do not sell personal data. Forum posts are public to everyone who can open the forums.','Ask in the Support forum or Discord to have your forum posts removed.']],
  refunds:['Refund Policy',['Purchases are digital and applied to your account within a few minutes, so they are generally non-refundable.','If a purchase did not arrive, open a Support thread with your username and order number and staff will fix it.','Chargebacks lead to a ban until resolved.']],
  'store-terms':['Store Terms',['Ranks and items are cosmetic or convenience perks, in line with the Minecraft Usage Guidelines.','Monthly ranks renew until cancelled through the store page. Lifetime ranks last as long as the server runs.','Prices may change; existing purchases keep their perks.']],
  cookies:['Cookie Notice',['The site stores a few things in your browser: vote ticks, your forum name, and a random forum token that lets you edit your own posts.','Staff who log in to the admin panel get a session cookie.','No advertising or tracking cookies are used by default.']]
};
export async function generateMetadata({params}){const {slug}=await params;return{title:PAGES[slug]?.[0]||'Not found'}}
export default async function Legal({params}){
  const {slug}=await params;const p=PAGES[slug];if(!p)notFound();const C=await getSiteConfig();
  return <><Nav/><main className="band" style={{paddingTop:120}}><div className="wrap" style={{maxWidth:760}}>
    <div className="sh"><span className="lab">Legal</span><h2>{p[0]}</h2><p>Placeholder text for {C.name}. Replace it with your own before launch.</p></div>
    <div className="card" style={{padding:28,display:'grid',gap:14}}>{p[1].map((t,i)=><p key={i}>{t}</p>)}<p className="note">Last updated: set a date when you publish.</p></div>
  </div></main><Footer/></>;
}
