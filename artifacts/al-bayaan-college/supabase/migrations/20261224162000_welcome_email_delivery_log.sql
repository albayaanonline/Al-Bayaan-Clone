create table if not exists public.welcome_email_delivery_log (
  user_id uuid primary key references auth.users(id) on delete cascade,
  status text not null default 'sending' check (status in ('sending', 'sent')),
  sent_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.welcome_email_delivery_log enable row level security;
revoke all on public.welcome_email_delivery_log from anon, authenticated;
