create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  username text unique,
  avatar_url text,
  default_content_platform text not null default 'instagram'
    check (default_content_platform in ('instagram', 'linkedin', 'youtube_shorts', 'tiktok')),
  default_project_status text not null default 'idea'
    check (default_project_status in ('idea', 'planning', 'building', 'testing', 'published', 'archived')),
  theme_preference text not null default 'dark'
    check (theme_preference in ('dark', 'light', 'system')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  slug text,
  description text,
  problem text,
  solution text,
  category text,
  status text not null default 'idea'
    check (status in ('idea', 'planning', 'building', 'testing', 'published', 'archived')),
  priority text not null default 'medium'
    check (priority in ('low', 'medium', 'high')),
  github_url text,
  live_demo_url text,
  tech_stack text[] default '{}',
  start_date date,
  publish_date date,
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, slug)
);

create table if not exists public.todos (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text,
  completed boolean not null default false,
  priority text not null default 'medium'
    check (priority in ('low', 'medium', 'high')),
  due_date date,
  created_at timestamptz not null default now()
);

create table if not exists public.readme_checklist_items (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.content_plans (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  platform text not null default 'instagram'
    check (platform in ('instagram', 'linkedin', 'youtube_shorts', 'tiktok')),
  content_type text not null default 'reel'
    check (content_type in ('reel', 'carousel', 'post', 'story')),
  hook text,
  caption text,
  hashtags text,
  script text,
  status text not null default 'idea'
    check (status in ('idea', 'drafted', 'recorded', 'edited', 'published')),
  publish_date date,
  created_at timestamptz not null default now()
);

create table if not exists public.library_notes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  what_is_it text,
  what_does_it_do text,
  why_used text,
  advantages text,
  project_role text,
  result text,
  created_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null,
  created_at timestamptz not null default now()
);

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists set_projects_updated_at on public.projects;
create trigger set_projects_updated_at
before update on public.projects
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create index if not exists profiles_username_idx on public.profiles(username);
create index if not exists projects_user_id_idx on public.projects(user_id);
create index if not exists projects_status_idx on public.projects(status);
create index if not exists projects_category_idx on public.projects(category);
create index if not exists projects_priority_idx on public.projects(priority);
create index if not exists projects_publish_date_idx on public.projects(publish_date);
create index if not exists todos_project_id_idx on public.todos(project_id);
create index if not exists todos_user_id_idx on public.todos(user_id);
create index if not exists readme_project_id_idx on public.readme_checklist_items(project_id);
create index if not exists content_project_id_idx on public.content_plans(project_id);
create index if not exists content_publish_date_idx on public.content_plans(publish_date);
create index if not exists library_project_id_idx on public.library_notes(project_id);
create index if not exists activity_project_id_idx on public.activity_logs(project_id);
create index if not exists activity_created_at_idx on public.activity_logs(created_at desc);

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.todos enable row level security;
alter table public.readme_checklist_items enable row level security;
alter table public.content_plans enable row level security;
alter table public.library_notes enable row level security;
alter table public.activity_logs enable row level security;

create policy "Profiles are readable by owner"
on public.profiles for select
using (auth.uid() = id);

create policy "Profiles are insertable by owner"
on public.profiles for insert
with check (auth.uid() = id);

create policy "Profiles are updatable by owner"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "Projects are readable by owner"
on public.projects for select
using (auth.uid() = user_id);

create policy "Projects are insertable by owner"
on public.projects for insert
with check (auth.uid() = user_id);

create policy "Projects are updatable by owner"
on public.projects for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Projects are deletable by owner"
on public.projects for delete
using (auth.uid() = user_id);

create policy "Todos are readable by owner"
on public.todos for select
using (auth.uid() = user_id);

create policy "Todos are insertable by project owner"
on public.todos for insert
with check (
  auth.uid() = user_id and
  exists (
    select 1 from public.projects
    where projects.id = todos.project_id
      and projects.user_id = auth.uid()
  )
);

create policy "Todos are updatable by project owner"
on public.todos for update
using (auth.uid() = user_id)
with check (
  auth.uid() = user_id and
  exists (
    select 1 from public.projects
    where projects.id = todos.project_id
      and projects.user_id = auth.uid()
  )
);

create policy "Todos are deletable by owner"
on public.todos for delete
using (auth.uid() = user_id);

create policy "README items are readable by owner"
on public.readme_checklist_items for select
using (auth.uid() = user_id);

create policy "README items are insertable by project owner"
on public.readme_checklist_items for insert
with check (
  auth.uid() = user_id and
  exists (
    select 1 from public.projects
    where projects.id = readme_checklist_items.project_id
      and projects.user_id = auth.uid()
  )
);

create policy "README items are updatable by project owner"
on public.readme_checklist_items for update
using (auth.uid() = user_id)
with check (
  auth.uid() = user_id and
  exists (
    select 1 from public.projects
    where projects.id = readme_checklist_items.project_id
      and projects.user_id = auth.uid()
  )
);

create policy "README items are deletable by owner"
on public.readme_checklist_items for delete
using (auth.uid() = user_id);

create policy "Content plans are readable by owner"
on public.content_plans for select
using (auth.uid() = user_id);

create policy "Content plans are insertable by project owner"
on public.content_plans for insert
with check (
  auth.uid() = user_id and
  exists (
    select 1 from public.projects
    where projects.id = content_plans.project_id
      and projects.user_id = auth.uid()
  )
);

create policy "Content plans are updatable by project owner"
on public.content_plans for update
using (auth.uid() = user_id)
with check (
  auth.uid() = user_id and
  exists (
    select 1 from public.projects
    where projects.id = content_plans.project_id
      and projects.user_id = auth.uid()
  )
);

create policy "Content plans are deletable by owner"
on public.content_plans for delete
using (auth.uid() = user_id);

create policy "Library notes are readable by owner"
on public.library_notes for select
using (auth.uid() = user_id);

create policy "Library notes are insertable by project owner"
on public.library_notes for insert
with check (
  auth.uid() = user_id and
  exists (
    select 1 from public.projects
    where projects.id = library_notes.project_id
      and projects.user_id = auth.uid()
  )
);

create policy "Library notes are updatable by project owner"
on public.library_notes for update
using (auth.uid() = user_id)
with check (
  auth.uid() = user_id and
  exists (
    select 1 from public.projects
    where projects.id = library_notes.project_id
      and projects.user_id = auth.uid()
  )
);

create policy "Library notes are deletable by owner"
on public.library_notes for delete
using (auth.uid() = user_id);

create policy "Activity is readable by owner"
on public.activity_logs for select
using (auth.uid() = user_id);

create policy "Activity is insertable by project owner"
on public.activity_logs for insert
with check (
  auth.uid() = user_id and
  exists (
    select 1 from public.projects
    where projects.id = activity_logs.project_id
      and projects.user_id = auth.uid()
  )
);

create policy "Activity is deletable by owner"
on public.activity_logs for delete
using (auth.uid() = user_id);
