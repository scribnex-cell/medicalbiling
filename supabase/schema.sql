-- Table for the website's service plan requests.
-- Run once in Supabase: SQL Editor > New query > paste this > Run.

create table if not exists public.service_plan_requests (
  id            bigint generated always as identity primary key,
  created_at    timestamptz not null default now(),
  reference     text not null unique,
  token         text not null unique,   -- one per form fill, so a double submit isn't saved twice
  name          text not null,
  email         text not null,
  phone         text not null default '',
  organization  text not null,
  practices     text[] not null default '{}',
  services      text[] not null default '{}',
  collections   text not null default '',
  providers     text not null default '',
  situation     text not null default '',
  payment       text not null default '',
  message       text not null default '',
  site          text not null default ''  -- which domain the request came from
);

-- Lock the table. Only the website's server function, which uses the
-- service_role / secret key, can read or write it. The public keys can't.
alter table public.service_plan_requests enable row level security;
revoke all on public.service_plan_requests from anon, authenticated;

-- The server function's role. Supabase usually grants this already; projects
-- set not to expose new tables automatically need it.
grant select, insert on public.service_plan_requests to service_role;
