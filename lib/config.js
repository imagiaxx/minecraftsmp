/* ================= Site config: edit everything here =================
   Values saved in the staff panel override these (stored in the database when
   one is connected, otherwise in the browser that made the change). */
const CONFIG={
  name:'GrayCastle Kingdom',
  logo:'',                         // URL or data: URI of your logo; empty = voxel block placeholder
  season:'Season 4 is live',
  headline:'A kingdom that remembers everything you build.',
  sub:'Vanilla-plus survival for Java and Bedrock. Claim land, run a shop, raise a keep and leave your mark on a world that only resets when the community votes for it.',
  javaIp:'play.example.net',
  bedrockIp:'play.example.net',
  bedrockPort:'19132',
  version:{label:'1.21.x',java:'1.20 – 1.21.x',bedrock:'Latest release'},
  players:128, maxPlayers:500,     // shown when liveStatus is false
  liveStatus:false,                // true = read live count from api.mcsrvstat.us (works once hosted on your own site)
  region:'North America · East',
  motd:['§7§lGray§f§lCastle §a§lKingdom §8| §bSeason 4','§7Vanilla-plus survival · §eJava §7& §dBedrock'],
  modes:[
    {name:'Survival SMP',desc:'The main world. Land claims, player shops, towns and a hand-built spawn.',cmd:'/server survival',biome:'plains',seed:31},
    {name:'Resource world',desc:'Resets every month so the main world stays beautiful. Mine, chop, leave.',cmd:'/server resource',biome:'snow',seed:44},
    {name:'Creative plots',desc:'Claim a 64×64 plot and plan builds before you spend a single block.',cmd:'/server creative',biome:'cherry',seed:57},
    {name:'Events arena',desc:'Weekend minigames, build contests and seasonal boss fights.',cmd:'/server events',biome:'desert',seed:68}
  ],
  voteSites:[
    {name:'MinecraftServers.org',url:'https://minecraftservers.org/vote/YOUR-ID',reward:'Vote key + 250 coins'},
    {name:'Minecraft-MP',url:'https://minecraft-mp.com/server/YOUR-ID/vote/',reward:'Vote key + 250 coins'},
    {name:'Planet Minecraft',url:'https://www.planetminecraft.com/server/YOUR-SERVER/vote/',reward:'Vote key + 16 XP bottles'},
    {name:'TopG',url:'https://topg.org/minecraft-servers/server-YOUR-ID',reward:'Vote key + 250 coins'},
    {name:'Minecraft-Server-List',url:'https://minecraft-server-list.com/server/YOUR-ID/vote/',reward:'Vote key + 2 golden apples'}
  ],
  rewards:[
    {i:'key',n:'Vote Key',c:'#55ff55',ct:1,lore:['Open at /warp crates','Common to rare loot']},
    {i:'coin',n:'Coins',c:'#ffaa00',ct:250,lore:['Spend in player shops']},
    {i:'xp',n:"Bottle o' XP",c:'#ffff55',ct:16,lore:['Thrown for experience']},
    {i:'gapple',n:'Golden Apple',c:'#55ffff',ct:2,lore:['Regeneration II','Absorption']},
    {i:'ebook',n:'Mystery Enchanted Book',c:'#ff55ff',ct:1,lore:['Random enchantment','Up to level III'],g:1},
    {i:'diamond',n:'Diamond',c:'#55ffff',ct:2,lore:['Streak reward']},
    {i:'rocket',n:'Firework Rocket',c:'#ffffff',ct:8,lore:['Flight duration 2']},
    {i:'emerald',n:'Emerald',c:'#55ff55',ct:4,lore:['Trade with villagers']}
  ],
  streaks:[{d:3,r:'Rare key'},{d:7,r:'Epic key'},{d:14,r:'Voter chat tag'},{d:30,r:'Legendary key + $5 credit'}],
  topVoters:[{n:'Ashwyn',v:62},{n:'pebblebrain',v:58},{n:'Noctra_',v:51},{n:'KilnWorks',v:44},{n:'mossy_lane',v:39}],
  topPrizes:['$25 credit','$15 credit','$10 credit'],
  currency:'$',
  storeUrl:'https://store.example.net',
  ranks:[
    {name:'Squire',color:'#e3e7ec',icon:'iron',monthly:3.99,lifetime:14.99,perks:['[Squire] chat prefix','3 homes','/hat and /nick','Iron particle trail','Discord rank role']},
    {name:'Knight',color:'#ffd24a',icon:'gold',monthly:7.99,lifetime:29.99,inherit:'Squire',perks:['5 homes','Coloured nicknames','2 pet cosmetics','1 rare key every month']},
    {name:'Noble',color:'#43ec96',icon:'emerald',monthly:12.99,lifetime:49.99,inherit:'Knight',featured:'Popular',perks:['8 homes','Priority join queue','Custom join message','4 trails and pets','2 epic keys every month']},
    {name:'Royal',color:'#c9a6ff',icon:'netherite',monthly:19.99,lifetime:79.99,inherit:'Noble',perks:['12 homes','Animated chat prefix','Exclusive cosmetic set','Forum profile banner','Legendary key every month']}
  ],
  storeExtras:[
    {i:'chest',n:'Crate keys',d:'From $2.99 · rare to legendary',url:'https://store.example.net/keys'},
    {i:'rocket',n:'Cosmetics',d:'From $4.99 · trails, pets, hats',url:'https://store.example.net/cosmetics'},
    {i:'gapple',n:'Gift a rank',d:'Any rank, sent to a friend',url:'https://store.example.net/gift'}
  ],
  goal:{label:'Monthly server costs',raised:312,target:500},
  discord:{url:'https://discord.gg/your-invite',members:'12,400',online:'1,830',channels:['announcements','general','build-showcase','trading','support-tickets']},
  socials:[
    {i:'yt',n:'YouTube',h:'@graycastlekingdom',url:'https://youtube.com/@graycastlekingdom'},
    {i:'tt',n:'TikTok',h:'@graycastlekingdom',url:'https://tiktok.com/@graycastlekingdom'},
    {i:'x',n:'X',h:'@graycastlekingdom',url:'https://x.com/graycastlekingdom'},
    {i:'ig',n:'Instagram',h:'@graycastlekingdom',url:'https://instagram.com/graycastlekingdom'},
    {i:'tw',n:'Twitch',h:'graycastlekingdom',url:'https://twitch.tv/graycastlekingdom'}
  ],
  events:[
    {date:'2026-12-19',time:'18:00 UTC',title:'Winter build contest',desc:'Theme: frozen harbour. Judging live on stream.'},
    {date:'2026-12-26',time:'17:00 UTC',title:'Frostfall festival',desc:'Snowball arena, ice-boat races and a lantern parade.'},
    {date:'2027-01-02',time:'19:00 UTC',title:'Arena night',desc:'Bracket PvP with kits provided. Spectators welcome.'}
  ],
  news:[
    {tag:'Update',date:'2026-12-12',title:'Season 4 launches: what carries over',text:'A fresh world with the same towns. Ranks, cosmetics and balances carry over, and every Season 3 build is preserved in the museum world.',url:'/#news'},
    {tag:'Event',date:'2026-12-05',title:'Frostfall festival returns on Dec 26',text:'Three days of races, a lantern parade and a new cosmetic set for everyone who joins.',url:'/#news',i:'rocket',t:'snow'},
    {tag:'Maintenance',date:'2026-11-28',title:'Proxy upgrade on Dec 16, 06:00 UTC',text:'Expect about 30 minutes of downtime while we move to faster hardware.',url:'/#news',i:'pick',t:'stone'},
    {tag:'Update',date:'2026-11-20',title:'Bedrock players: smoother logins',text:'Linked accounts now keep inventories in sync between editions.',url:'/#news',i:'emerald',t:'grass'},
    {tag:'Store',date:'2026-11-14',title:'Gift ranks are here',text:'Send any rank to a friend from the store. They get a chat shout-out on arrival.',url:'/#store',i:'chest',t:'plank'}
  ],
  forums:[   // id is used in forum links; 'staff' categories only accept new threads from admins
    {id:'announcements',i:'bell',n:'Announcements',d:'Official news, patch notes and season changes',staff:1},
    {id:'general',i:'chat',n:'General discussion',d:'Anything kingdom-related, from builds to friendly banter'},
    {id:'builds',i:'diamond',n:'Build showcase',d:'Screenshots, timelapses and the monthly build-off'},
    {id:'suggestions',i:'booknews',n:'Suggestions',d:'Pitch features and vote on what gets built next'},
    {id:'trading',i:'coin',n:'Trading post',d:'Buy, sell and barter with other players'},
    {id:'support',i:'lock',n:'Support and appeals',d:'Ban appeals, bug reports and store help'}
  ],
  footer:[
    {h:'Server',l:[['Play now','/#play'],['Vote','/#vote'],['Store','/#store'],['Server rules','/#rules'],['Staff panel','/admin']]},
    {h:'Community',l:[['Discord','https://discord.gg/your-invite'],['Forums','/forums'],['Events','/#community'],['Ban appeals','/forums/c/support']]},
    {h:'Support',l:[['Help centre','/forums/c/support'],['Store support','/forums/c/support'],['Report a bug','/forums/c/support'],['Contact','/#community']]},
    {h:'Legal',l:[['Terms of service','/legal/terms'],['Privacy policy','/legal/privacy'],['Refund policy','/legal/refunds'],['Store terms','/legal/store-terms'],['Cookie policy','/legal/cookies']]}
  ]
};
export default CONFIG;
