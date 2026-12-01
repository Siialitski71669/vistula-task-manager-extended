-- Run in Supabase: SQL Editor -> New query -> Run

create table if not exists categories (
  id   bigint generated always as identity primary key,
  name text not null
);

create table if not exists tasks (
  id          bigint generated always as identity primary key,
  title       text not null,
  description text,
  completed   boolean not null default false,
  category_id bigint references categories(id) on delete set null
);
-- one category -> many tasks (one-to-many), the foreign key lives in tasks.category_id

-- Row Level Security (demo database: anonymous users may read and write)
alter table categories enable row level security;
alter table tasks      enable row level security;

create policy "demo categories all" on categories for all to anon using (true) with check (true);
create policy "demo tasks all"      on tasks      for all to anon using (true) with check (true);

insert into categories (name) values ('University'), ('Work'), ('Personal');
