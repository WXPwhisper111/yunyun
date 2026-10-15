-- Run once on an existing Supabase project before deploying the revision-aware client.
alter table app_state add column if not exists revision bigint not null default 1;
