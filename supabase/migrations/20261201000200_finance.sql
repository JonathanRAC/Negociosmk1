begin;
-- All mutations below derive ownership from the authenticated session.
create function public.ensure_profile() returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid := auth.uid(); begin
 if u is null then raise exception 'authentication required'; end if;
 insert into public.profiles(id) values(u) on conflict do nothing; return u;
end $$;
create function public.create_financial_account(p_id uuid,p_name text,p_type text,p_currency text) returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid := public.ensure_profile(); begin
 perform pg_advisory_xact_lock(hashtextextended(u::text,0));
 insert into public.accounts(id,user_id,name,type,currency) values(p_id,u,p_name,p_type,p_currency);
 insert into public.ledger_accounts(user_id,account_id,class,currency,name) values(u,p_id,'asset',p_currency,p_name);
 return p_id;
end $$;
create function public.record_financial_event(p_command uuid,p_kind text,p_account uuid,p_amount bigint,p_date date,p_destination uuid default null,p_category uuid default null,p_description text default null) returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid := public.ensure_profile(); a public.ledger_accounts%rowtype; b public.ledger_accounts%rowtype; e uuid; payload jsonb; old_payload jsonb; old_result jsonb; cls text; signum integer; base text;
begin
 perform pg_advisory_xact_lock(hashtextextended(u::text,0));
 payload:=jsonb_build_array(p_kind,p_account,p_amount,p_date,p_destination,p_category,p_description);
 select c.payload,c.result into old_payload,old_result from public.commands c where c.user_id=u and c.command_id=p_command;
 if found then if old_payload<>payload then raise exception 'command conflict'; end if; return (old_result->>'event_id')::uuid; end if;
 if p_amount is null or p_amount<=0 or p_date is null or p_kind is null or p_kind not in ('income','expense','transfer','opening') then raise exception 'invalid event'; end if;
 select l.* into strict a from public.ledger_accounts l join public.accounts x on x.id=l.account_id and x.user_id=l.user_id where l.user_id=u and l.account_id=p_account and x.archived_at is null and x.deleted_at is null;
 select base_currency into base from public.profiles where id=u;
 if p_kind='transfer' then
  if p_destination is null or p_destination=p_account or p_category is not null then raise exception 'invalid transfer'; end if;
  select l.* into strict b from public.ledger_accounts l join public.accounts x on x.id=l.account_id and x.user_id=l.user_id where l.user_id=u and l.account_id=p_destination and x.archived_at is null and x.deleted_at is null;
  if a.currency<>b.currency then raise exception 'cross currency transfer not implemented'; end if;
  signum:=-1;
 else
  if p_destination is not null then raise exception 'unexpected destination'; end if;
  cls:=case p_kind when 'opening' then 'equity' else p_kind end;
  signum:=case when p_kind='expense' then -1 else 1 end;
  if p_kind in ('income','expense') then
   if not exists(select 1 from public.categories where user_id=u and id=p_category and kind=p_kind and archived_at is null and deleted_at is null) then raise exception 'invalid category'; end if;
  elsif p_category is not null then raise exception 'unexpected category'; end if;
  if p_kind='opening' and exists(select 1 from public.postings where user_id=u and ledger_account_id=a.id) then raise exception 'opening only before first posting'; end if;
  select * into b from public.ledger_accounts where user_id=u and account_id is null and class=cls and currency=a.currency limit 1;
  if not found then insert into public.ledger_accounts(user_id,class,currency,name) values(u,cls,a.currency,cls) returning * into b; end if;
 end if;
 insert into public.events(user_id,kind,business_date,command_id,description) values(u,p_kind,p_date,p_command,p_description) returning id into e;
 insert into public.postings(user_id,event_id,ledger_account_id,signed_minor,currency,base_minor,fx_rate) values
 (u,e,a.id,p_amount*signum,a.currency,case when a.currency=base then p_amount*signum end,case when a.currency=base then 1 end),
 (u,e,b.id,-p_amount*signum,b.currency,case when b.currency=base then -p_amount*signum end,case when b.currency=base then 1 end);
 if p_category is not null then insert into public.event_categories(user_id,event_id,category_id,amount_minor,currency) values(u,e,p_category,p_amount,a.currency); end if;
 insert into public.commands(user_id,command_id,payload,result) values(u,p_command,payload,jsonb_build_object('event_id',e));
 return e;
end $$;
create function public.create_category(p_id uuid,p_name text,p_kind text) returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid:=public.ensure_profile(); begin insert into public.categories(id,user_id,name,kind) values(p_id,u,p_name,p_kind); return p_id; end $$;
-- Deferred invariant: every event has at least two postings and balances per currency.
create function public.check_event_balance() returns trigger language plpgsql set search_path='' as $$
declare e uuid; u uuid; begin
 if tg_table_name='events' then e:=new.id; u:=new.user_id; else e:=new.event_id; u:=new.user_id; end if;
 if (select count(*) from public.postings where user_id=u and event_id=e)<2 or exists(select 1 from public.postings where user_id=u and event_id=e group by currency having sum(signed_minor)<>0) then raise exception 'unbalanced event'; end if; return null;
end $$;
create constraint trigger event_balance after insert on public.events deferrable initially deferred for each row execute function public.check_event_balance();
create constraint trigger posting_balance after insert on public.postings deferrable initially deferred for each row execute function public.check_event_balance();
create view public.account_balances with (security_invoker=true) as select a.user_id,a.id,a.currency,coalesce(sum(p.signed_minor),0) as balance_minor from public.accounts a left join public.ledger_accounts l on l.user_id=a.user_id and l.account_id=a.id left join public.postings p on p.user_id=l.user_id and p.ledger_account_id=l.id group by a.user_id,a.id,a.currency;
revoke all on public.account_balances from anon,authenticated;
grant select on public.account_balances to authenticated;
revoke all on function public.ensure_profile(),public.create_financial_account(uuid,text,text,text),public.create_category(uuid,text,text),public.record_financial_event(uuid,text,uuid,bigint,date,uuid,uuid,text),public.check_event_balance() from public,anon,authenticated;
grant execute on function public.ensure_profile(),public.create_financial_account(uuid,text,text,text),public.create_category(uuid,text,text),public.record_financial_event(uuid,text,uuid,bigint,date,uuid,uuid,text) to authenticated;
commit;
