create table if not exists public.teacher_applications (
 id uuid primary key default gen_random_uuid(),
 full_name text not null check (char_length(trim(full_name)) between 2 and 120),
 email text not null check (char_length(trim(email)) between 5 and 180),
 phone text not null check (char_length(trim(phone)) between 7 and 30),
 country text not null default 'Somalia' check (char_length(trim(country)) between 2 and 80),
 city text,
 courses text[] not null check (cardinality(courses) > 0),
 levels text[] not null default '{}'::text[],
 qualification text not null check (char_length(trim(qualification)) between 2 and 160),
 experience_years integer not null default 0 check (experience_years between 0 and 60),
 teaching_mode text not null default 'online' check (teaching_mode in ('online','onsite','hybrid')),
 languages text[] not null default '{English,Somali}'::text[],
 sample_video_url text,
 portfolio_url text,
 availability text,
 expected_rate text,
 biography text not null check (char_length(trim(biography)) between 20 and 2500),
 status text not null default 'pending' check (status in ('pending','reviewing','approved','rejected')),
 admin_notes text,
 reviewed_by uuid references auth.users(id) on delete set null,
 reviewed_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists teacher_applications_status_created_idx on public.teacher_applications(status, created_at desc);
alter table public.teacher_applications enable row level security;
drop policy if exists "Public can submit teacher applications" on public.teacher_applications;
create policy "Public can submit teacher applications" on public.teacher_applications for insert to anon, authenticated with check (status='pending' and reviewed_by is null and reviewed_at is null and admin_notes is null);
drop policy if exists "Admins can read teacher applications" on public.teacher_applications;
create policy "Admins can read teacher applications" on public.teacher_applications for select to authenticated using (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));
drop policy if exists "Admins can update teacher applications" on public.teacher_applications;
create policy "Admins can update teacher applications" on public.teacher_applications for update to authenticated using (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin')) with check (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));

create table if not exists public.share_applications (
 id uuid primary key default gen_random_uuid(),
 full_name text not null check (char_length(trim(full_name)) between 2 and 120),
 email text not null check (char_length(trim(email)) between 5 and 180),
 phone text not null check (char_length(trim(phone)) between 7 and 30),
 country text not null default 'Somalia' check (char_length(trim(country)) between 2 and 80),
 city text,
 organization text,
 investor_type text not null check (investor_type in ('individual','business','institution','diaspora','other')),
 investment_range text not null check (investment_range in ('under_1000','1000_5000','5000_10000','10000_25000','25000_plus','discuss')),
 investment_interest text[] not null check (cardinality(investment_interest) > 0),
 experience text,
 timeline text not null check (timeline in ('0_3_months','3_6_months','6_12_months','exploring')),
 source_of_funds_confirmed boolean not null default false,
 message text not null check (char_length(trim(message)) between 20 and 2500),
 terms_accepted boolean not null default false check (terms_accepted = true),
 status text not null default 'pending' check (status in ('pending','reviewing','contacted','closed','rejected')),
 admin_notes text,
 reviewed_by uuid references auth.users(id) on delete set null,
 reviewed_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists share_applications_status_created_idx on public.share_applications(status, created_at desc);
alter table public.share_applications enable row level security;
drop policy if exists "Public can submit share applications" on public.share_applications;
create policy "Public can submit share applications" on public.share_applications for insert to anon, authenticated with check (status='pending' and reviewed_by is null and reviewed_at is null and admin_notes is null and terms_accepted=true);
drop policy if exists "Admins can read share applications" on public.share_applications;
create policy "Admins can read share applications" on public.share_applications for select to authenticated using (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));
drop policy if exists "Admins can update share applications" on public.share_applications;
create policy "Admins can update share applications" on public.share_applications for update to authenticated using (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin')) with check (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));
