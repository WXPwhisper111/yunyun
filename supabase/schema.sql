-- 云云减脂 RPG · 单用户云端同步（无登录）
-- 在 Supabase SQL Editor 中执行此文件

create table if not exists app_state (
  id text primary key default 'yunyun',
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  revision bigint not null default 1
);

alter table app_state add column if not exists revision bigint not null default 1;

alter table app_state enable row level security;

create policy "yunyun read"
  on app_state for select
  using (id = 'yunyun');

create policy "yunyun write"
  on app_state for insert
  with check (id = 'yunyun');

create policy "yunyun update"
  on app_state for update
  using (id = 'yunyun');

-- 初始化空记录（可选）
insert into app_state (id, payload)
values ('yunyun', '{}'::jsonb)
on conflict (id) do nothing;
