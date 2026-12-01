begin;
-- Separate debt command registry: existing finance_snapshot only accepts ordinary movements.
create table public.debt_commands (
 user_id uuid not null references public.profiles(id) on delete cascade,
 command_id uuid not null, payload jsonb not null, event_id uuid not null,
 primary key(user_id,command_id), foreign key(user_id,event_id) references public.events(user_id,id)
);
alter table public.debt_commands enable row level security;
revoke all on public.debt_commands from public,anon,authenticated;
grant select on public.debt_commands to authenticated;
create policy own_read on public.debt_commands for select to authenticated using(user_id=(select auth.uid()));
create table public.debt_ledger_links (
 user_id uuid not null, debt_id uuid not null, ledger_id uuid not null, account_id uuid not null,
 primary key(user_id,debt_id), unique(user_id,ledger_id),
 foreign key(user_id,debt_id) references public.debts(user_id,id),
 foreign key(user_id,ledger_id) references public.ledger_accounts(user_id,id),
 foreign key(user_id,account_id) references public.accounts(user_id,id)
);
alter table public.debt_ledger_links enable row level security;
revoke all on public.debt_ledger_links from public,anon,authenticated;
grant select on public.debt_ledger_links to authenticated;
create policy own_read on public.debt_ledger_links for select to authenticated using(user_id=(select auth.uid()));
create index debt_payments_lookup on public.debt_payments(user_id,debt_id);
create function public.open_debt(p_command uuid,p_debt uuid,p_account uuid,p_name text,p_direction text,p_amount bigint,p_date date,p_existing boolean) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=public.ensure_profile(); a public.ledger_accounts%rowtype; l uuid; other uuid; e uuid; contact uuid; old public.debt_commands%rowtype; payload jsonb; s integer;
begin
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(u::text,0));
 payload:=jsonb_build_array('open',p_debt,p_account,p_name,p_direction,p_amount,p_date,p_existing);
 select * into old from public.debt_commands where user_id=u and command_id=p_command;
 if found then if old.payload is distinct from payload then raise exception 'command conflict'; end if; return old.event_id; end if;
 if p_command is null or p_debt is null or p_direction is null or p_direction not in ('payable','receivable') or p_amount is null or p_amount not between 1 and 9007199254740991 or p_date is null or p_existing is null or p_name is null or length(trim(p_name)) not between 1 and 120 then raise exception 'invalid debt'; end if;
 select la.* into strict a from public.ledger_accounts la join public.accounts ac on ac.user_id=la.user_id and ac.id=la.account_id where la.user_id=u and la.account_id=p_account and ac.archived_at is null and ac.deleted_at is null;
 s:=case when p_direction='payable' then -1 else 1 end;
 insert into public.contacts(user_id,name) values(u,trim(p_name)) returning id into contact;
 insert into public.ledger_accounts(user_id,class,currency,name) values(u,case when s=-1 then 'liability' else 'asset' end,a.currency,trim(p_name)) returning id into l;
 if p_existing then insert into public.ledger_accounts(user_id,class,currency,name) values(u,'equity',a.currency,'Debt opening equity') returning id into other; else other:=a.id; end if;
 insert into public.events(user_id,kind,business_date,command_id,description) values(u,'debt_open',p_date,p_command,trim(p_name)) returning id into e;
 insert into public.postings(user_id,event_id,ledger_account_id,signed_minor,currency) values(u,e,l,s*p_amount,a.currency),(u,e,other,-s*p_amount,a.currency);
 insert into public.debts(id,user_id,contact_id,direction,principal_minor,currency,opening_event_id) values(p_debt,u,contact,p_direction,p_amount,a.currency,e);
 insert into public.debt_ledger_links values(u,p_debt,l,p_account);
 insert into public.debt_commands values(u,p_command,payload,e); return e;
end $$;
create function public.pay_debt(p_command uuid,p_debt uuid,p_principal bigint,p_interest bigint,p_date date) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=public.ensure_profile(); d public.debts%rowtype; link public.debt_ledger_links%rowtype; a uuid; i uuid; e uuid; old public.debt_commands%rowtype; payload jsonb; remaining numeric; s integer; opening_date date;
begin
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(u::text,0));
 payload:=jsonb_build_array('pay',p_debt,p_principal,p_interest,p_date);
 select * into old from public.debt_commands where user_id=u and command_id=p_command;
 if found then if old.payload is distinct from payload then raise exception 'command conflict'; end if; return old.event_id; end if;
 if p_command is null or p_date is null or p_principal is null or p_interest is null or p_principal not between 0 and 9007199254740991 or p_interest not between 0 and 9007199254740991 or p_principal+p_interest not between 1 and 9007199254740991 then raise exception 'invalid payment'; end if;
 select * into strict d from public.debts where user_id=u and id=p_debt and status='active' and deleted_at is null;
 select * into strict link from public.debt_ledger_links where user_id=u and debt_id=p_debt;
 select business_date into strict opening_date from public.events where user_id=u and id=d.opening_event_id;
 select d.principal_minor-coalesce(sum(principal_minor),0) into remaining from public.debt_payments where user_id=u and debt_id=p_debt;
 if p_date<opening_date or p_principal>remaining then raise exception 'invalid principal or date'; end if;
 select la.id into strict a from public.ledger_accounts la join public.accounts ac on ac.user_id=la.user_id and ac.id=la.account_id where la.user_id=u and la.account_id=link.account_id and la.currency=d.currency and ac.archived_at is null and ac.deleted_at is null;
 s:=case when d.direction='payable' then -1 else 1 end;
 insert into public.events(user_id,kind,business_date,command_id,description) values(u,'debt_payment',p_date,p_command,'Debt settlement') returning id into e;
 insert into public.postings(user_id,event_id,ledger_account_id,signed_minor,currency) values(u,e,a,s*(p_principal+p_interest),d.currency);
 if p_principal>0 then insert into public.postings(user_id,event_id,ledger_account_id,signed_minor,currency) values(u,e,link.ledger_id,-s*p_principal,d.currency); end if;
 if p_interest>0 then
 insert into public.ledger_accounts(user_id,class,currency,name) values(u,case when s=-1 then 'expense' else 'income' end,d.currency,'Debt interest') returning id into i;
 insert into public.postings(user_id,event_id,ledger_account_id,signed_minor,currency) values(u,e,i,-s*p_interest,d.currency);
 end if;
 insert into public.debt_payments(user_id,debt_id,event_id,principal_minor,interest_minor) values(u,p_debt,e,p_principal,p_interest);
 if remaining=p_principal then update public.debts set status='settled',version=version+1,updated_at=now() where user_id=u and id=p_debt; end if;
 insert into public.debt_commands values(u,p_command,payload,e); return e;
end $$;
-- Deliberately not exposed to mobile until its projection and sync support these events.
revoke all on function public.open_debt(uuid,uuid,uuid,text,text,bigint,date,boolean),public.pay_debt(uuid,uuid,bigint,bigint,date) from public,anon,authenticated;
commit;
