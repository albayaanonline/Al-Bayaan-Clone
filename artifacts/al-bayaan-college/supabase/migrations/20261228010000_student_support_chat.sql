create table if not exists public.support_conversations (
 id uuid primary key default gen_random_uuid(),
 student_id uuid not null references public.profiles(id) on delete cascade,
 subject text not null default 'Student support' check (char_length(trim(subject)) between 2 and 160),
 status text not null default 'open' check (status in ('open','closed')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 last_message_at timestamptz not null default now()
);
create index if not exists support_conversations_student_updated_idx on public.support_conversations(student_id, updated_at desc);
create index if not exists support_conversations_last_message_idx on public.support_conversations(last_message_at desc);
create table if not exists public.support_messages (
 id uuid primary key default gen_random_uuid(),
 conversation_id uuid not null references public.support_conversations(id) on delete cascade,
 sender_id uuid references auth.users(id) on delete set null,
 sender_role text not null check (sender_role in ('student','admin','assistant')),
 content text not null check (char_length(trim(content)) between 1 and 4000),
 created_at timestamptz not null default now()
);
create index if not exists support_messages_conversation_created_idx on public.support_messages(conversation_id, created_at asc);
alter table public.support_conversations enable row level security;
alter table public.support_messages enable row level security;
drop policy if exists "Students create their own support conversations" on public.support_conversations;
create policy "Students create their own support conversations" on public.support_conversations for insert to authenticated with check (student_id = (select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='student' and p.account_status='approved'));
drop policy if exists "Students and admins read support conversations" on public.support_conversations;
create policy "Students and admins read support conversations" on public.support_conversations for select to authenticated using (student_id=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='admin'));
drop policy if exists "Students and admins update support conversations" on public.support_conversations;
create policy "Students and admins update support conversations" on public.support_conversations for update to authenticated using (student_id=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='admin')) with check (student_id=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='admin'));
drop policy if exists "Participants read support messages" on public.support_messages;
create policy "Participants read support messages" on public.support_messages for select to authenticated using (exists(select 1 from public.support_conversations c where c.id=conversation_id and (c.student_id=(select auth.uid()) or exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='admin'))));
drop policy if exists "Students and admins send support messages" on public.support_messages;
create policy "Students and admins send support messages" on public.support_messages for insert to authenticated with check (
 sender_id=(select auth.uid()) and
 exists(select 1 from public.support_conversations c where c.id=conversation_id and c.status='open' and (
  (c.student_id=(select auth.uid()) and sender_role='student' and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='student' and p.account_status='approved'))
  or (sender_role='admin' and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='admin'))
 ))
);
grant select, insert, update on public.support_conversations to authenticated;
grant select, insert on public.support_messages to authenticated;