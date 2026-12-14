-- GrayCastle Kingdom: run this once in the Supabase SQL editor (Project > SQL Editor > New query).
-- The website talks to these tables from the server with the service-role key, so RLS is on with no
-- policies: the public anon key can't read or write anything directly.

create table if not exists forum_threads (
  id        text primary key,
  cat       text not null,
  title     text not null,
  body      text not null,
  mc        text not null,
  staff     boolean not null default false,
  owner     text,
  at        bigint not null,
  last      bigint not null,
  last_by   text,
  replies   integer not null default 0,
  pinned    boolean not null default false,
  locked    boolean not null default false,
  edited    bigint
);
create index if not exists forum_threads_last_idx on forum_threads (last desc);

create table if not exists forum_posts (
  id        text primary key,
  thread_id text not null references forum_threads(id) on delete cascade,
  body      text not null,
  mc        text not null,
  staff     boolean not null default false,
  owner     text,
  at        bigint not null,
  edited    bigint
);
create index if not exists forum_posts_thread_idx on forum_posts (thread_id, at);

create table if not exists site_config (
  id         integer primary key,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into site_config (id, data) values (1, '{}'::jsonb) on conflict (id) do nothing;

alter table forum_threads enable row level security;
alter table forum_posts   enable row level security;
alter table site_config   enable row level security;

-- Optional welcome thread
insert into forum_threads (id, cat, title, body, mc, staff, owner, at, last, last_by, replies, pinned)
values ('welcome', 'announcements', 'Welcome to the forums',
        'The forums are open! Please read the rules in the sidebar before posting.',
        'Staff', true, null,
        (extract(epoch from now())*1000)::bigint, (extract(epoch from now())*1000)::bigint, 'Staff', 0, true)
on conflict (id) do nothing;
