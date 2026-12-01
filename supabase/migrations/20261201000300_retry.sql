begin;
create or replace function public.create_financial_account(p_id uuid,p_name text,p_type text,p_currency text) returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid:=public.ensure_profile(); begin
perform pg_advisory_xact_lock(hashtextextended(u::text,0));
if exists(select 1 from public.accounts where id=p_id and user_id=u and name=p_name and type=p_type and currency=p_currency) then return p_id; end if;
insert into public.accounts(id,user_id,name,type,currency) values(p_id,u,p_name,p_type,p_currency);
insert into public.ledger_accounts(user_id,account_id,class,currency,name) values(u,p_id,'asset',p_currency,p_name);return p_id;end $$;
create or replace function public.create_category(p_id uuid,p_name text,p_kind text) returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid:=public.ensure_profile();begin
perform pg_advisory_xact_lock(hashtextextended(u::text,0));
if exists(select 1 from public.categories where id=p_id and user_id=u and name=p_name and kind=p_kind) then return p_id;end if;
insert into public.categories(id,user_id,name,kind) values(p_id,u,p_name,p_kind);return p_id;end $$;
commit;
