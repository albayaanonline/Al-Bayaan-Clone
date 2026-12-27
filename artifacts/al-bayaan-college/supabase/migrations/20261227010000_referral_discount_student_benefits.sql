-- Referral-code registration, student discount and affiliate attribution.
-- This migration is idempotent and preserves existing users, payment records and referral codes.

alter table public.profiles
  add column if not exists referral_code_used text,
  add column if not exists referred_by_affiliate_id uuid references public.affiliate_accounts(user_id),
  add column if not exists referral_discount_percent numeric(5,2) not null default 0;
alter table public.affiliate_settings
  add column if not exists referral_discount_percent numeric(5,2) not null default 10;
alter table public.payment_requests
  add column if not exists original_amount numeric(10,2),
  add column if not exists discount_percent numeric(5,2) not null default 0,
  add column if not exists discount_amount numeric(10,2) not null default 0,
  add column if not exists referral_code text;
alter table public.sifalo_orders
  add column if not exists original_amount numeric(10,2),
  add column if not exists discount_percent numeric(5,2) not null default 0,
  add column if not exists discount_amount numeric(10,2) not null default 0,
  add column if not exists referral_code text;

create or replace function public.validate_affiliate_referral_code(p_code text)
returns jsonb language plpgsql stable security definer
set search_path = pg_catalog, public
as $$
declare aff public.affiliate_accounts%rowtype; discount numeric(5,2);
begin
  select * into aff from public.affiliate_accounts
   where referral_code=upper(trim(coalesce(p_code,''))) and status='active';
  if not found then return jsonb_build_object('valid',false,'message','Referral code is not valid or active.'); end if;
  select referral_discount_percent into discount from public.affiliate_settings where id=true;
  return jsonb_build_object('valid',true,'discount_percent',least(50,greatest(0,coalesce(discount,10))));
end $$;
revoke all on function public.validate_affiliate_referral_code(text) from public;
grant execute on function public.validate_affiliate_referral_code(text) to anon, authenticated;

create or replace function public.apply_affiliate_referral_code(p_code text)
returns jsonb language plpgsql security definer
set search_path = pg_catalog, public, auth
as $$
declare uid uuid := auth.uid(); aff public.affiliate_accounts%rowtype; prof public.profiles%rowtype; discount numeric(5,2);
begin
 if uid is null then raise exception 'Sign in before applying a referral code.'; end if;
 select * into prof from public.profiles where id=uid for update;
 if not found or prof.role<>'student' or prof.account_status<>'approved' then
   raise exception 'Only approved student accounts can apply a referral code.';
 end if;
 select * into aff from public.affiliate_accounts
  where referral_code=upper(trim(coalesce(p_code,''))) and status='active';
 if not found then raise exception 'Referral code is not valid or active.'; end if;
 if aff.user_id=uid then raise exception 'You cannot use your own referral code.'; end if;
 if prof.referred_by_affiliate_id is not null and prof.referred_by_affiliate_id<>aff.user_id then
   raise exception 'A different referral code has already been applied to this account.';
 end if;
 select least(50,greatest(0,coalesce(referral_discount_percent,10))) into discount
   from public.affiliate_settings where id=true;
 discount:=coalesce(discount,10);
 update public.profiles set referred_by_affiliate_id=aff.user_id,
   referral_code_used=aff.referral_code, referral_discount_percent=discount,
   updated_at=now() where id=uid;
 insert into public.affiliate_referrals(affiliate_user_id,referred_user_id,referral_code)
 values(aff.user_id,uid,aff.referral_code) on conflict (referred_user_id) do nothing;
 return jsonb_build_object('valid',true,'applied',true,'referral_code',aff.referral_code,'discount_percent',discount);
end $$;
revoke all on function public.apply_affiliate_referral_code(text) from public;
grant execute on function public.apply_affiliate_referral_code(text) to authenticated;

create or replace function public.capture_profile_referral_on_approval()
returns trigger language plpgsql security definer
set search_path = pg_catalog, public, auth
as $$
declare code text; aff public.affiliate_accounts%rowtype; discount numeric(5,2);
begin
 if new.role<>'student' or new.account_status<>'approved' then return new; end if;
 if new.referred_by_affiliate_id is not null then return new; end if;
 select upper(trim(coalesce(raw_user_meta_data->>'referral_code','')))
   into code from auth.users where id=new.id;
 if coalesce(code,'')='' then return new; end if;
 select * into aff from public.affiliate_accounts where referral_code=code and status='active';
 if not found or aff.user_id=new.id then return new; end if;
 select least(50,greatest(0,coalesce(referral_discount_percent,10)))
   into discount from public.affiliate_settings where id=true;
 discount:=coalesce(discount,10);
 update public.profiles set referred_by_affiliate_id=aff.user_id,
   referral_code_used=aff.referral_code, referral_discount_percent=discount,
   updated_at=now() where id=new.id and referred_by_affiliate_id is null;
 insert into public.affiliate_referrals(affiliate_user_id,referred_user_id,referral_code)
 values(aff.user_id,new.id,aff.referral_code) on conflict (referred_user_id) do nothing;
 return new;
end $$;
drop trigger if exists capture_profile_referral_on_approval on public.profiles;
create trigger capture_profile_referral_on_approval
after insert or update of role, account_status on public.profiles
for each row execute function public.capture_profile_referral_on_approval();

create or replace function private.submit_payment_request(
 p_course_id uuid, p_package_id uuid, p_payment_method_id uuid,
 p_transaction_reference text, p_proof_file_path text
) returns uuid language plpgsql security definer
set search_path = public, private, auth, storage, pg_catalog
as $$
declare
 uid uuid:=auth.uid(); price_value numeric(10,2); original_value numeric(10,2);
 discount_value numeric(5,2):=0; code_value text; affiliate_id uuid; req uuid; ids uuid[];
begin
 if uid is null then raise exception 'Authentication required'; end if;
 if (p_course_id is null)=(p_package_id is null) then raise exception 'Choose exactly one course or package'; end if;
 if length(trim(coalesce(p_transaction_reference,'')))<4 then raise exception 'Enter a valid transaction reference'; end if;
 if p_proof_file_path is null or split_part(p_proof_file_path,'/',1)<>uid::text then raise exception 'Invalid payment proof path'; end if;
 if not exists(select 1 from storage.objects where bucket_id='payment-proofs' and name=p_proof_file_path) then raise exception 'Payment screenshot is missing'; end if;
 if not exists(select 1 from public.payment_methods where id=p_payment_method_id and is_enabled) then raise exception 'Selected payment method is unavailable'; end if;
 if p_course_id is not null then
  select price into original_value from public.courses where id=p_course_id and is_published;
  ids:=array[p_course_id];
 else
  select price into original_value from public.packages where id=p_package_id and is_active;
  select array_agg(course_id) into ids from public.package_courses where package_id=p_package_id;
  if coalesce(cardinality(ids),0)=0 then raise exception 'Package has no courses'; end if;
 end if;
 if original_value is null then raise exception 'Selected offering is unavailable'; end if;
 select p.referral_code_used,p.referred_by_affiliate_id into code_value,affiliate_id
 from public.profiles p where p.id=uid and p.role='student' and p.account_status='approved';
 if affiliate_id is not null and code_value is not null and exists(
  select 1 from public.affiliate_accounts a where a.user_id=affiliate_id and a.referral_code=code_value and a.status='active'
 ) then
  select least(50,greatest(0,coalesce(referral_discount_percent,10)))
  into discount_value from public.affiliate_settings where id=true;
 end if;
 discount_value:=coalesce(discount_value,0);
 price_value:=round(original_value*(1-discount_value/100),2);
 if exists(select 1 from public.payment_requests pr where pr.student_id=uid and pr.status='pending' and (pr.course_id=any(ids) or pr.package_id=p_package_id)) then raise exception 'You already have a pending payment request for this course'; end if;
 insert into public.payment_requests(student_id,course_id,package_id,payment_method_id,amount,original_amount,discount_percent,discount_amount,referral_code,transaction_reference,proof_file_path)
 values(uid,p_course_id,p_package_id,p_payment_method_id,price_value,original_value,discount_value,round(original_value-price_value,2),code_value,trim(p_transaction_reference),p_proof_file_path)
 returning id into req;
 if p_package_id is not null then insert into public.payment_request_courses(payment_request_id,course_id) select req,course_id from public.package_courses where package_id=p_package_id; end if;
 return req;
end $$;
create or replace function public.submit_payment_request(
 p_course_id uuid,p_package_id uuid,p_payment_method_id uuid,
 p_transaction_reference text,p_proof_file_path text
) returns uuid language sql set search_path = pg_catalog, public, private
as $$ select private.submit_payment_request($1,$2,$3,$4,$5) $$;

alter table public.affiliate_commissions alter column payment_request_id drop not null;
alter table public.affiliate_commissions add column if not exists sifalo_order_id uuid references public.sifalo_orders(id) on delete cascade;
create unique index if not exists affiliate_commissions_sifalo_order_id_key
 on public.affiliate_commissions(sifalo_order_id) where sifalo_order_id is not null;

create or replace function public.process_sifalo_affiliate_commission()
returns trigger language plpgsql security definer
set search_path = pg_catalog, public
as $$
declare r public.affiliate_referrals%rowtype; rate numeric(5,2);
begin
 if new.status='paid' and old.status is distinct from new.status then
  select * into r from public.affiliate_referrals where referred_user_id=new.student_id;
  if found then
   select commission_rate into rate from public.affiliate_settings where id=true;
   insert into public.affiliate_commissions(
    affiliate_user_id,referred_user_id,payment_request_id,sifalo_order_id,
    sale_amount,commission_rate,commission_amount,currency,status
   ) values(
    r.affiliate_user_id,new.student_id,null,new.id,new.amount,coalesce(rate,10),
    round(new.amount*coalesce(rate,10)/100,2),coalesce(new.currency,'USD'),'pending'
   ) on conflict do nothing;
   update public.affiliate_referrals set status='converted',converted_at=coalesce(converted_at,now()) where id=r.id;
  end if;
 end if;
 return new;
end $$;
drop trigger if exists process_sifalo_affiliate_commission on public.sifalo_orders;
create trigger process_sifalo_affiliate_commission
after update of status on public.sifalo_orders
for each row execute function public.process_sifalo_affiliate_commission();


-- Keep the attribution and discount locked on the student profile when a referral URL is used.
create or replace function public.attribute_affiliate_referral(p_code text)
returns jsonb language plpgsql security definer
set search_path to 'public','auth'
as $function$
declare uid uuid:=auth.uid(); aff public.affiliate_accounts%rowtype; prof public.profiles%rowtype; discount numeric(5,2);
begin
 if uid is null then raise exception 'Sign in first.'; end if;
 select * into prof from public.profiles where id=uid for update;
 if not found or prof.role<>'student' or prof.account_status<>'approved' then return jsonb_build_object('attributed',false); end if;
 select * into aff from public.affiliate_accounts where referral_code=upper(trim(p_code)) and status='active';
 if not found or aff.user_id=uid then return jsonb_build_object('attributed',false); end if;
 if prof.referred_by_affiliate_id is not null and prof.referred_by_affiliate_id<>aff.user_id then return jsonb_build_object('attributed',false); end if;
 select least(50,greatest(0,coalesce(referral_discount_percent,10))) into discount from public.affiliate_settings where id=true;
 discount:=coalesce(discount,10);
 update public.profiles set referred_by_affiliate_id=aff.user_id,referral_code_used=aff.referral_code,referral_discount_percent=discount,updated_at=now() where id=uid;
 insert into public.affiliate_referrals(affiliate_user_id,referred_user_id,referral_code) values(aff.user_id,uid,aff.referral_code) on conflict (referred_user_id) do nothing;
 return jsonb_build_object('attributed',exists(select 1 from public.affiliate_referrals r where r.referred_user_id=uid and r.affiliate_user_id=aff.user_id),'discount_percent',discount);
end $function$;

-- Use the discount locked on the student's profile for manual payment requests too.
create or replace function private.submit_payment_request(
 p_course_id uuid,p_package_id uuid,p_payment_method_id uuid,p_transaction_reference text,p_proof_file_path text
) returns uuid language plpgsql security definer
set search_path = public,private,auth,storage,pg_catalog
as $$
declare uid uuid:=auth.uid(); price_value numeric(10,2); original_value numeric(10,2); discount_value numeric(5,2):=0; code_value text; affiliate_id uuid; req uuid; ids uuid[];
begin
 if uid is null then raise exception 'Authentication required'; end if;
 if (p_course_id is null)=(p_package_id is null) then raise exception 'Choose exactly one course or package'; end if;
 if length(trim(coalesce(p_transaction_reference,'')))<4 then raise exception 'Enter a valid transaction reference'; end if;
 if p_proof_file_path is null or split_part(p_proof_file_path,'/',1)<>uid::text then raise exception 'Invalid payment proof path'; end if;
 if not exists(select 1 from storage.objects where bucket_id='payment-proofs' and name=p_proof_file_path) then raise exception 'Payment screenshot is missing'; end if;
 if not exists(select 1 from public.payment_methods where id=p_payment_method_id and is_enabled) then raise exception 'Selected payment method is unavailable'; end if;
 if p_course_id is not null then select price into original_value from public.courses where id=p_course_id and is_published; ids:=array[p_course_id];
 else select price into original_value from public.packages where id=p_package_id and is_active; select array_agg(course_id) into ids from public.package_courses where package_id=p_package_id; if coalesce(cardinality(ids),0)=0 then raise exception 'Package has no courses'; end if; end if;
 if original_value is null then raise exception 'Selected offering is unavailable'; end if;
 select p.referral_code_used,p.referred_by_affiliate_id,p.referral_discount_percent into code_value,affiliate_id,discount_value from public.profiles p where p.id=uid and p.role='student' and p.account_status='approved';
 if affiliate_id is null or code_value is null or not exists(select 1 from public.affiliate_accounts a where a.user_id=affiliate_id and a.referral_code=code_value and a.status='active') then discount_value:=0; end if;
 discount_value:=least(50,greatest(0,coalesce(discount_value,0))); price_value:=round(original_value*(1-discount_value/100),2);
 if exists(select 1 from public.payment_requests pr where pr.student_id=uid and pr.status='pending' and (pr.course_id=any(ids) or pr.package_id=p_package_id)) then raise exception 'You already have a pending payment request for this course'; end if;
 insert into public.payment_requests(student_id,course_id,package_id,payment_method_id,amount,original_amount,discount_percent,discount_amount,referral_code,transaction_reference,proof_file_path)
 values(uid,p_course_id,p_package_id,p_payment_method_id,price_value,original_value,discount_value,round(original_value-price_value,2),code_value,trim(p_transaction_reference),p_proof_file_path) returning id into req;
 if p_package_id is not null then insert into public.payment_request_courses(payment_request_id,course_id) select req,course_id from public.package_courses where package_id=p_package_id; end if;
 return req;
end $$;
