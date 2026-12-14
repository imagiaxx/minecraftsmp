import './globals.css';
import {SiteProvider} from '@/components/site';
import {getSiteConfig,backendMode} from '@/lib/backend';

export const dynamic='force-dynamic';

export async function generateMetadata(){
  const C=await getSiteConfig();
  return{title:{default:C.name,template:`%s · ${C.name}`},description:C.sub};
}

export default async function RootLayout({children}){
  const C=await getSiteConfig();
  return <html lang="en">
    <head>
      <link rel="preconnect" href="https://fonts.googleapis.com"/>
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin=""/>
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Pixelify+Sans:wght@400;500;600;700&display=swap" rel="stylesheet"/>
    </head>
    <body><SiteProvider initialConfig={C} mode={backendMode()}>{children}</SiteProvider></body>
  </html>;
}
