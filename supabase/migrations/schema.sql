create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  avatar_url text,
  theme text not null default 'system' check (theme in ('light', 'dark', 'system')),
  notifications_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  name text not null,
  color text not null default '#22c55e',
  description text,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  title text not null,
  description text,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed')),
  due_date timestamptz,
  estimated_time integer not null default 60,
  is_pinned boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  title text not null,
  date date not null,
  time time,
  location text,
  content text,
  importance integer not null default 3 check (importance between 1 and 5),
  status text not null default 'scheduled' check (status in ('scheduled', 'completed', 'missed')),
  created_at timestamptz not null default now()
);

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  type text not null check (type in ('study_hours', 'tasks_completed', 'subject_progress', 'exams_completed')),
  target_value numeric(10, 2) not null check (target_value > 0),
  current_value numeric(10, 2) not null default 0,
  subject_id uuid references public.subjects(id) on delete set null,
  deadline date,
  created_at timestamptz not null default now()
);

create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  subject_id uuid references public.subjects(id) on delete set null,
  hours_studied numeric(6, 2) not null check (hours_studied >= 0),
  date date not null default current_date
);

create index if not exists idx_subjects_user_id on public.subjects(user_id);
create index if not exists idx_tasks_user_id on public.tasks(user_id);
create index if not exists idx_tasks_subject_id on public.tasks(subject_id);
create index if not exists idx_tasks_due_date on public.tasks(due_date);
create index if not exists idx_exams_user_id on public.exams(user_id);
create index if not exists idx_exams_date on public.exams(date);
create index if not exists idx_goals_user_id on public.goals(user_id);
create index if not exists idx_study_sessions_user_id on public.study_sessions(user_id);

alter table public.users enable row level security;
alter table public.subjects enable row level security;
alter table public.tasks enable row level security;
alter table public.exams enable row level security;
alter table public.goals enable row level security;
alter table public.study_sessions enable row level security;

drop policy if exists "Users can read own profile" on public.users;
create policy "Users can read own profile"
on public.users for select
using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.users;
create policy "Users can insert own profile"
on public.users for insert
with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.users;
create policy "Users can update own profile"
on public.users for update
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "Users can delete own profile" on public.users;
create policy "Users can delete own profile"
on public.users for delete
using (auth.uid() = id);

drop policy if exists "Subjects are private per user" on public.subjects;
create policy "Subjects are private per user"
on public.subjects for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Tasks are private per user" on public.tasks;
create policy "Tasks are private per user"
on public.tasks for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Exams are private per user" on public.exams;
create policy "Exams are private per user"
on public.exams for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Goals are private per user" on public.goals;
create policy "Goals are private per user"
on public.goals for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Study sessions are private per user" on public.study_sessions;
create policy "Study sessions are private per user"
on public.study_sessions for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop trigger if exists users_set_updated_at on public.users;
create trigger users_set_updated_at
before update on public.users
for each row
execute procedure public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, ''), '@', 1))
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(public.users.full_name, excluded.full_name);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row
execute procedure public.handle_new_user();

create or replace function public.seed_initial_data()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_math uuid;
  v_history uuid;
  v_programming uuid;
begin
  if v_user is null then
    raise exception 'Usuário não autenticado';
  end if;

  insert into public.users (id, email, full_name)
  select
    au.id,
    coalesce(au.email, ''),
    coalesce(au.raw_user_meta_data ->> 'full_name', split_part(coalesce(au.email, ''), '@', 1))
  from auth.users au
  where au.id = v_user
  on conflict (id) do update
    set email = excluded.email;

  select id into v_math from public.subjects where user_id = v_user and name = 'Matemática';
  if v_math is null then
    insert into public.subjects (user_id, name, color, description)
    values (v_user, 'Matemática', '#2563eb', 'Álgebra, geometria e resolução de exercícios.')
    returning id into v_math;
  end if;

  select id into v_history from public.subjects where user_id = v_user and name = 'História';
  if v_history is null then
    insert into public.subjects (user_id, name, color, description)
    values (v_user, 'História', '#f97316', 'Revisões e leitura dos principais períodos históricos.')
    returning id into v_history;
  end if;

  select id into v_programming from public.subjects where user_id = v_user and name = 'Programação';
  if v_programming is null then
    insert into public.subjects (user_id, name, color, description)
    values (v_user, 'Programação', '#8b5cf6', 'Prática de algoritmos, React e banco de dados.')
    returning id into v_programming;
  end if;

  insert into public.tasks (user_id, subject_id, title, description, priority, status, due_date, estimated_time, is_pinned)
  select v_user, v_math, 'Lista de exercícios 01', 'Resolver 20 questões de função do 2º grau.', 'high', 'pending', now() + interval '2 day', 120, true
  where not exists (
    select 1 from public.tasks where user_id = v_user and title = 'Lista de exercícios 01'
  );

  insert into public.tasks (user_id, subject_id, title, description, priority, status, due_date, estimated_time, is_pinned)
  select v_user, v_history, 'Mapa mental: Brasil República', 'Consolidar os principais eventos da República Velha.', 'medium', 'in_progress', now() + interval '4 day', 90, false
  where not exists (
    select 1 from public.tasks where user_id = v_user and title = 'Mapa mental: Brasil República'
  );

  insert into public.tasks (user_id, subject_id, title, description, priority, status, due_date, estimated_time, is_pinned)
  select v_user, v_programming, 'Refatorar projeto React', 'Separar componentes, hooks e melhorar tipagem.', 'high', 'completed', now() - interval '1 day', 150, false
  where not exists (
    select 1 from public.tasks where user_id = v_user and title = 'Refatorar projeto React'
  );

  insert into public.exams (user_id, subject_id, title, date, time, location, content, importance, status)
  select v_user, v_math, 'Simulado de Matemática', current_date + 10, '14:00', 'Sala 03', 'Funções, trigonometria e geometria analítica', 5, 'scheduled'
  where not exists (
    select 1 from public.exams where user_id = v_user and title = 'Simulado de Matemática'
  );

  insert into public.goals (user_id, type, target_value, current_value, subject_id, deadline)
  select v_user, 'study_hours', 20, 6.5, null, current_date + 30
  where not exists (
    select 1 from public.goals where user_id = v_user and type = 'study_hours' and subject_id is null
  );

  insert into public.goals (user_id, type, target_value, current_value, subject_id, deadline)
  select v_user, 'tasks_completed', 8, 1, null, current_date + 14
  where not exists (
    select 1 from public.goals where user_id = v_user and type = 'tasks_completed' and subject_id is null
  );

  insert into public.study_sessions (user_id, subject_id, hours_studied, date)
  select v_user, v_math, 2.5, current_date - 2
  where not exists (
    select 1 from public.study_sessions where user_id = v_user and subject_id = v_math and date = current_date - 2
  );

  insert into public.study_sessions (user_id, subject_id, hours_studied, date)
  select v_user, v_history, 1.5, current_date - 1
  where not exists (
    select 1 from public.study_sessions where user_id = v_user and subject_id = v_history and date = current_date - 1
  );

  insert into public.study_sessions (user_id, subject_id, hours_studied, date)
  select v_user, v_programming, 2.5, current_date
  where not exists (
    select 1 from public.study_sessions where user_id = v_user and subject_id = v_programming and date = current_date
  );

  return jsonb_build_object(
    'seeded', true,
    'subjects', 3,
    'tasks', 3,
    'exams', 1,
    'goals', 2,
    'study_sessions', 3
  );
end;
$$;

grant execute on function public.seed_initial_data() to authenticated;
