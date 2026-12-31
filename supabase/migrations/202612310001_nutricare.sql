-- Internal tables are never exposed via PostgREST. Only authenticated RPCs below
-- may read or write them. The role is assigned by an administrator in SQL.
create schema nc;
revoke all on schema nc from public, anon, authenticated;
create table nc.accounts (
 id uuid primary key references auth.users on delete cascade,
 staff boolean not null default false,
 full_name text not null check (length(trim(full_name)) between 1 and 120),
 phone text not null check (phone = '' or phone ~ '^\+639[0-9]{9}$'),
 photo text, note text not null default '' check(length(note)<=2000),
 accepted_at timestamptz, seen jsonb not null default '[]'
);
create table nc.children (id text primary key check(id ~ '^NC-[0-9]{3,8}$'), doc jsonb not null,
 check ((doc->>'id'=id and jsonb_typeof(doc->'entries')='array' and
 (doc->>'age')::int between 0 and 17 and doc->>'status' in ('At risk','Stable','Follow-up')
 and doc->>'initials' ~ '^[A-ZÑ]{1,5}$' and (doc->>'height')::numeric>0 and (doc->>'weight')::numeric>0) is true));
create table nc.requests (id text primary key, doc jsonb not null, created_at timestamptz default now(),
 check ((doc->>'id'=id and doc->>'status' in ('Open','Closed','Partially fulfilled')
 and length(trim(doc->>'name')) between 1 and 160 and length(trim(doc->>'unit')) between 1 and 60
 and jsonb_typeof(doc->'quantity')='number' and (doc->>'quantity')::int between 1 and 999999999) is true));
create table nc.posts (id text primary key, doc jsonb not null,
 check ((doc->>'id'=id and length(trim(doc->>'title')) between 1 and 200 and
 length(trim(doc->>'body')) between 1 and 10000 and jsonb_typeof(doc->'published')='boolean') is true));
create table nc.wallets (id text primary key check(id in ('GCash','Maya')), doc jsonb not null,
 check ((doc->>'number' ~ '^09[0-9]{9}$' and length(trim(doc->>'name')) between 1 and 80) is true));
create table nc.gifts (
 id text primary key check(id ~ '^NC-[A-Z0-9]{8,32}$'), donor uuid not null references nc.accounts,
 request text not null references nc.requests, created_at timestamptz not null default clock_timestamp(),
 quantity integer, centavos bigint, method text, proof text,
 revision integer not null default 0,
 state text not null default 'Pending' check(state in ('Pending','Received','Verified','Needs review')),
 check (((quantity>0 and centavos is null and method is null and proof is null and state<>'Verified')
 or (quantity is null and centavos between 1 and 99999999999 and method in ('GCash','Maya','Bank transfer') and state<>'Received')) is true)
);
create index gifts_request on nc.gifts(request);
create index gifts_donor on nc.gifts(donor);
create table nc.messages (id bigint generated always as identity primary key, donor uuid not null references nc.accounts,
 sender uuid not null references nc.accounts, body text not null check(length(trim(body)) between 1 and 2000), sent timestamptz not null default clock_timestamp());
create index messages_donor on nc.messages(donor,id);
create table nc.reads (viewer uuid references nc.accounts, donor uuid references nc.accounts, last_id bigint not null, primary key(viewer,donor));
create table nc.events (actor uuid not null, action text not null, target text, at timestamptz default clock_timestamp());
do $$ declare t text; begin
 foreach t in array array['accounts','children','requests','posts','wallets','gifts','messages','reads','events'] loop
 execute format('alter table nc.%I enable row level security',t);
 end loop;
end $$;

revoke all on all tables in schema nc from public, anon, authenticated;
revoke all on all sequences in schema nc from public, anon, authenticated;

-- A verified session may only enroll itself as a donor. No client role parameter.
create function public.nc_enroll() returns void language plpgsql security definer set search_path='' as $$
declare u auth.users%rowtype;
begin
 select * into strict u from auth.users where id=auth.uid() and email_confirmed_at is not null;
 insert into nc.accounts(id,full_name,phone,accepted_at)
 values(u.id,coalesce(nullif(trim(u.raw_user_meta_data->>'fullName'),''),'Member'),coalesce(u.raw_user_meta_data->>'phone',''),now())
 on conflict(id) do update set accepted_at=coalesce(nc.accounts.accepted_at,now());
end $$;

create function nc.staff() returns boolean language sql stable security definer set search_path='' as $$
 select staff from nc.accounts where id=auth.uid() and accepted_at is not null
$$;

create function public.nc_load() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare me uuid:=auth.uid(); admin boolean:=nc.staff();
begin
 if admin is null then return null; end if;
 return jsonb_build_object('id',me,'role',case when admin then 'smc' else 'donor' end,
 'name',(select full_name from nc.accounts where id=me),
 'seen',(select seen from nc.accounts where id=me),
 'people',(select jsonb_agg(jsonb_build_object('id',a.id,'fullName',a.full_name,'email',u.email,'phone',a.phone,'photo',a.photo,'note',case when admin then a.note else '' end) order by a.full_name)
 from nc.accounts a join auth.users u on u.id=a.id where not a.staff and (admin or a.id=me)),
 'children',case when admin then (select jsonb_agg(doc order by id) from nc.children) end,
 'supplies',(select jsonb_agg(doc || jsonb_build_object('reserved',coalesce((select sum(quantity) from nc.gifts where request=r.id and donor<>me),0)) order by created_at desc) from nc.requests r where admin or doc->>'status'<>'Closed'),
 'posts',(select jsonb_agg(doc order by (doc->>'updated')::bigint desc) from nc.posts where admin or doc->>'published'='true'),
 'rows',(select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id',g.id,'donorId',donor,'requestId',request,'item',r.doc->>'name','unit',r.doc->>'unit',
 'kind',case when quantity is null then 'money' else 'items' end,'quantity',quantity,'centavos',centavos,'method',method,'proofUri',proof,'state',state,'revision',revision,
 'createdAt',floor(extract(epoch from g.created_at)*1000))) order by g.created_at desc)
 from nc.gifts g join nc.requests r on r.id=g.request where admin or donor=me),
 'messages',(select jsonb_agg(jsonb_build_object('id',m.id::text,'donor',m.donor,'mine',m.sender<>m.donor,'body',body,
 'unread',m.id>coalesce(rd.last_id,0) and (m.sender=m.donor)=admin,
 'at',floor(extract(epoch from sent)*1000)) order by m.id)
 from nc.messages m left join nc.reads rd on rd.viewer=me and rd.donor=m.donor where admin or m.donor=me));
end $$;

create function public.nc_wallet(wallet text) returns jsonb language sql stable security definer set search_path='' as $$
 select doc from nc.wallets where id=wallet and nc.staff() is not null
$$;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('nc-private','nc-private',false,5242880,array['image/jpeg','image/png','image/webp']);
grant usage on schema nc to authenticated;
revoke execute on all functions in schema nc from public, anon, authenticated;
grant execute on function nc.staff() to authenticated;
create policy nc_upload on storage.objects for insert to authenticated
 with check(bucket_id='nc-private' and nc.staff()=false and name ~ ('^'||auth.uid()::text||'/(photo|proof)/[a-f0-9-]+\.(jpg|png|webp)$'));
-- A staff download must reference an image still attached to a record.
create function nc.staff_image(object_name text) returns boolean language sql stable security definer set search_path='' as $$
 select nc.staff() is true and (
 exists(select from nc.gifts where proof=object_name)
 or exists(select from nc.accounts where not staff and photo=object_name))
$$;
revoke execute on function nc.staff_image(text) from public,anon;
grant execute on function nc.staff_image(text) to authenticated;
create policy nc_download on storage.objects for select to authenticated
 using(bucket_id='nc-private' and (nc.staff_image(name) or (nc.staff()=false and split_part(name,'/',1)=auth.uid()::text)));

create function nc.check_image(path text, purpose text) returns void language plpgsql set search_path='' as $$
begin
 if path is not null and (path not like auth.uid()::text||'/'||purpose||'/%' or not exists(select from storage.objects where bucket_id='nc-private' and name=path))
 then raise exception 'Invalid image'; end if;
end $$;
revoke execute on function nc.check_image(text,text) from public, anon, authenticated;

-- The database enforces the care form's bounds even for direct RPC callers.
create function nc.validate_care(doc jsonb) returns void language plpgsql set search_path='' as $$
declare dose jsonb; entry jsonb; last_visit date; next_visit date;
begin
 if (jsonb_typeof(doc->'age')='number'
     and doc->>'height' ~ '^[0-9]{1,3}(\.[0-9]{1,2})?$'
     and doc->>'weight' ~ '^[0-9]{1,3}(\.[0-9]{1,2})?$'
     and jsonb_typeof(coalesce(doc->'medications','[]'))='array') is not true then
   raise exception 'Invalid care profile';
 end if;
 last_visit:=nullif(doc->>'last','')::date;
 next_visit:=nullif(doc->>'next','')::date;
 if (last_visit is null)<>(next_visit is null) or next_visit<last_visit
    or last_visit>(now() at time zone 'Asia/Manila')::date then
   raise exception 'Invalid check-up dates';
 end if;
 for dose in select value from jsonb_array_elements(doc->'medications') loop
   if (dose->>'time' ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
       and length(trim(dose->>'name'))>0 and length(trim(dose->>'dose'))>0
       and length(trim(dose->>'instructions'))>0) is not true then
     raise exception 'Invalid medication schedule';
   end if;
 end loop;
 if exists(select 1 from jsonb_array_elements(doc->'medications') m
     group by lower(trim(m->>'name')),m->>'time',lower(trim(m->>'instructions')) having count(*)>1) then
   raise exception 'Duplicate medication schedule';
 end if;
 -- Existing history is immutable. Only the newest entry can be added.
 if jsonb_array_length(doc->'entries')>0 then
   entry:=doc->'entries'->0;
   if (entry->>'kind' in ('Daily record','Check-up') and length(trim(entry->>'note'))>0
       and jsonb_typeof(entry->'time')='number'
       and entry->>'recordedFor' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
       and (entry->>'recordedFor')::date<=(now() at time zone 'Asia/Manila')::date) is not true then
     raise exception 'Invalid care entry';
   end if;
 end if;
end $$;
revoke execute on function nc.validate_care(jsonb) from public, anon, authenticated;

create function public.nc_write(op text, k text, v jsonb, previous jsonb default null)
returns void language plpgsql security definer set search_path='' as $$
declare me uuid:=auth.uid(); admin boolean:=nc.staff(); req jsonb; target uuid; count_used bigint; changed integer;
begin
 if admin is null or k is null or length(k)>80 or octet_length(v::text)>2000000 then raise exception 'Access denied'; end if;
 if op='seen' and jsonb_typeof(v)='array' and jsonb_array_length(v)<=10000 then
  update nc.accounts set seen=v where id=me;
  return;
 elsif op in ('send','read') then
  target:=k::uuid;
  if (not admin and target<>me) or not exists(select from nc.accounts where id=target and not staff) then raise exception 'Invalid conversation'; end if;
  if op='send' then
   insert into nc.messages(donor,sender,body) values(target,me,trim(v->>'body'));
  else
   insert into nc.reads(viewer,donor,last_id) select me,target,id from nc.messages where donor=target and id=(v->>'id')::bigint
   on conflict(viewer,donor) do update set last_id=greatest(nc.reads.last_id,excluded.last_id);
  end if;
  return;
 elsif op='profile' and (admin or k=me::text) then
  if not admin then perform nc.check_image(v->>'photo','photo'); end if;
  update nc.accounts set full_name=trim(v->>'fullName'),phone=v->>'phone',
   photo=case when admin or not (v ? 'photo') then photo else v->>'photo' end, note=case when admin then v->>'note' else note end
   where id=k::uuid and not staff
   and (previous is null or (previous->>'fullName'=full_name and previous->>'phone'=phone and (not admin or previous->>'note'=note)));
 elsif not admin and op='pledge' then
  select doc into strict req from nc.requests where id=v->>'requestId' for update;
  if req->>'status'='Closed' or (v ? 'item' and v->>'item' is distinct from req->>'name') or (v ? 'unit' and v->>'unit' is distinct from req->>'unit') then raise exception 'Closed'; end if;
  if v->>'kind'='items' then
   select coalesce(sum(quantity),0) into count_used from nc.gifts where request=req->>'id';
   if count_used+(v->>'quantity')::int>(req->>'quantity')::int then raise exception 'Quantity exceeded'; end if;
   insert into nc.gifts(id,donor,request,quantity) values(k,me,req->>'id',(v->>'quantity')::int);
  elsif v->>'kind'='money' then
   perform nc.check_image(v->>'proofUri','proof');
   if v->>'method'<>'Bank transfer' then
    perform 1 from nc.wallets where id=v->>'method' and doc=v->'recipient' for share;
    if not found then raise exception 'Wallet changed or unavailable'; end if;
   end if;
   insert into nc.gifts(id,donor,request,centavos,method,proof) values(k,me,req->>'id',(v->>'centavos')::bigint,v->>'method',v->>'proofUri');
  else raise exception 'Invalid pledge'; end if;
 elsif not admin and op='proof' then
  perform nc.check_image(v->>'proofUri','proof');
  update nc.gifts set revision=revision+1,proof=v->>'proofUri',state=case when v->>'proofUri' is null then state else 'Pending' end
   where id=k and donor=me and quantity is null and state<>'Verified' and revision=(previous->>'revision')::int;
 elsif not admin then raise exception 'Staff only';
 elsif op='review' and v->>'state' in ('Verified','Received','Needs review') then
  update nc.gifts set revision=revision+1,state=v->>'state' where id=k and revision=(previous->>'revision')::int and state<>v->>'state' and state in ('Pending','Needs review') and state=previous->>'state'
   and proof is not distinct from (previous->>'proofUri');
 elsif op='wallet' then
  if v is null then delete from nc.wallets where id=k and doc=previous;
  elsif previous is null then insert into nc.wallets values(k,v);
  else update nc.wallets set doc=v where id=k and doc=previous; end if;
 elsif op='request' then
  v:=v-'reserved';
  if previous is null then insert into nc.requests(id,doc) values(k,v);
  else
   select doc into strict req from nc.requests where id=k for update;
   select sum(quantity) into count_used from nc.gifts where request=k;
   if (v->>'quantity')::int<count_used or (exists(select from nc.gifts where request=k) and
   (req->>'name'<>v->>'name' or req->>'unit'<>v->>'unit')) then raise exception 'Existing pledges'; end if;
   update nc.requests set doc=v where id=k and doc=(previous-'reserved');
  end if;
 elsif op='care' then
  perform nc.validate_care(v);
  if previous is null then
   if jsonb_array_length(v->'entries')<>0 then raise exception 'Add care entries after creating the profile'; end if;
   insert into nc.children values(k,v);
  else
   -- Changing a profile or adding an entry must preserve the prior history.
   update nc.children set doc=v where id=k and doc=previous
    and (v->'entries'=doc->'entries' or (v->'entries')-0=doc->'entries');
  end if;
 elsif op='post' then
  if v is null then delete from nc.posts where id=k and doc=previous;
  elsif previous is null then insert into nc.posts values(k,v);
  else update nc.posts set doc=v where id=k and doc=previous; end if;
 else raise exception 'Invalid action'; end if;
 get diagnostics changed=row_count;
 if changed<>1 then raise exception 'Conflict or missing record'; end if;
 insert into nc.events(actor,action,target) values(me,op,k);
end $$;

revoke all on function public.nc_enroll(), public.nc_load(), public.nc_wallet(text), public.nc_write(text,text,jsonb,jsonb) from public,anon;
grant execute on function public.nc_enroll(), public.nc_load(), public.nc_wallet(text), public.nc_write(text,text,jsonb,jsonb) to authenticated;
