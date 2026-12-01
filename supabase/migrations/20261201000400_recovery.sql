begin;
create or replace function public.create_financial_account(p_id uuid,p_name text,p_type text,p_currency text) returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid:=public.ensure_profile(); a public.accounts%rowtype; begin
 perform pg_advisory_xact_lock(pg_catalog.hashtextextended(u::text,0));
 if p_name is null or length(trim(p_name)) not between 1 and 120 then raise exception 'invalid name'; end if;
 select * into a from public.accounts where id=p_id and user_id=u;
 if found then if (a.name,a.type,a.currency) is distinct from (p_name,p_type,p_currency) then raise exception 'command conflict'; end if; return p_id; end if;
 insert into public.accounts(id,user_id,name,type,currency) values(p_id,u,p_name,p_type,p_currency);
 insert into public.ledger_accounts(user_id,account_id,class,currency,name) values(u,p_id,'asset',p_currency,p_name); return p_id;
end $$;
create or replace function public.create_category(p_id uuid,p_name text,p_kind text) returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid:=public.ensure_profile(); c public.categories%rowtype; begin
 perform pg_advisory_xact_lock(pg_catalog.hashtextextended(u::text,0));
 if p_name is null or length(trim(p_name)) not between 1 and 120 then raise exception 'invalid name'; end if;
 select * into c from public.categories where id=p_id and user_id=u;
 if found then if (c.name,c.kind) is distinct from (p_name,p_kind) then raise exception 'command conflict'; end if; return p_id; end if;
 insert into public.categories(id,user_id,name,kind) values(p_id,u,p_name,p_kind); return p_id;
end $$;
create function public.finance_snapshot() returns jsonb language sql stable security invoker set search_path='' as $$
select jsonb_build_object('accounts',coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name,'currency',currency,'type',type)) from public.accounts where user_id=auth.uid() and deleted_at is null),'[]'), 'categories',coalesce((select jsonb_agg(jsonb_build_object('id',id,'name',name,'kind',kind)) from public.categories where user_id=auth.uid() and deleted_at is null),'[]'), 'commands',coalesce((select jsonb_agg(jsonb_build_object('id',command_id,'payload',payload)) from public.commands where user_id=auth.uid()),'[]'));
$$;
revoke all on function public.finance_snapshot() from public,anon;
grant execute on function public.finance_snapshot() to authenticated;
commit;
