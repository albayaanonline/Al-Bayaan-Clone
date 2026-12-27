-- Automatically provision an affiliate referral code as soon as an application is approved.
-- Safe to re-run; existing affiliate accounts and referral codes are preserved.

create or replace function public.sync_affiliate_account_on_approval()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  generated_code text;
begin
  if new.role = 'affiliate' and new.account_status = 'approved' then
    if not exists (
      select 1 from public.affiliate_accounts a where a.user_id = new.id
    ) then
      loop
        generated_code := upper(substr(encode(gen_random_bytes(8), 'hex'), 1, 10));
        exit when not exists (
          select 1 from public.affiliate_accounts a where a.referral_code = generated_code
        );
      end loop;
      insert into public.affiliate_accounts(user_id, referral_code, status)
      values (new.id, generated_code, 'active')
      on conflict (user_id) do update set status = 'active';
    else
      update public.affiliate_accounts set status = 'active' where user_id = new.id;
    end if;
  elsif new.role = 'affiliate' then
    update public.affiliate_accounts set status = 'paused' where user_id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists sync_affiliate_account_after_profile_review on public.profiles;
create trigger sync_affiliate_account_after_profile_review
after insert or update of role, account_status on public.profiles
for each row execute function public.sync_affiliate_account_on_approval();

-- Backfill approved affiliates who were approved before this trigger existed.
insert into public.affiliate_accounts(user_id, referral_code, status)
select p.id, upper(substr(encode(gen_random_bytes(8), 'hex'), 1, 10)), 'active'
from public.profiles p
left join public.affiliate_accounts a on a.user_id = p.id
where p.role = 'affiliate' and p.account_status = 'approved' and a.user_id is null
on conflict (user_id) do nothing;
