-- Incremental upgrade for existing NutriCare databases. Leave pre-upgrade recipients unknown.
alter table nc.gifts add column recipient jsonb;

-- nc_write has already compared the proposed recipient and locked the wallet.
-- Only the trusted account fields are copied. Later reviews never reread the wallet.
create function nc.capture_recipient() returns trigger language plpgsql
security definer set search_path='' as $$
begin
 if new.method in ('GCash','Maya') then
   select jsonb_build_object('name',doc->>'name','number',doc->>'number')
     into strict new.recipient from nc.wallets where id=new.method for share;
 else
   new.recipient:=null;
 end if;
 return new;
end $$;
revoke all on function nc.capture_recipient() from public,anon,authenticated;
create trigger capture_recipient before insert on nc.gifts
 for each row execute function nc.capture_recipient();

create or replace function public.nc_load() returns jsonb language plpgsql stable security definer set search_path='' as $$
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
 'kind',case when quantity is null then 'money' else 'items' end,'quantity',quantity,'centavos',centavos,'method',method,'recipient',g.recipient,'proofUri',proof,'state',state,'revision',revision,
 'createdAt',floor(extract(epoch from g.created_at)*1000))) order by g.created_at desc)
 from nc.gifts g join nc.requests r on r.id=g.request where admin or donor=me),
 'messages',(select jsonb_agg(jsonb_build_object('id',m.id::text,'donor',m.donor,'mine',m.sender<>m.donor,'body',body,
 'unread',m.id>coalesce(rd.last_id,0) and (m.sender=m.donor)=admin,
 'at',floor(extract(epoch from sent)*1000)) order by m.id)
 from nc.messages m left join nc.reads rd on rd.viewer=me and rd.donor=m.donor where admin or m.donor=me));
end $$;

-- A private, empty signal only. The existing role-checked read returns the messages.
create policy nc_receive_notifications on realtime.messages for select to authenticated
 using (extension='broadcast' and (
   (realtime.topic()='nc:staff' and nc.staff() is true)
   or (realtime.topic()='nc:donor:'||auth.uid()::text and nc.staff() is false)
 ));
create function nc.signal_chat() returns trigger language plpgsql
security definer set search_path='' as $$
begin
 perform realtime.send('{}'::jsonb, 'refresh', 'nc:staff', true);
 perform realtime.send('{}'::jsonb, 'refresh', 'nc:donor:'||new.donor::text, true);
 return new;
exception when others then
 -- A delivery outage must not prevent the original message being saved.
 raise warning 'Chat notification unavailable (%)',sqlstate;
 return new;
end $$;
revoke all on function nc.signal_chat() from public,anon,authenticated;
create trigger signal_chat after insert on nc.messages
 for each row execute function nc.signal_chat();

-- A new attachment must be a fresh upload. This gives cleanup a non-overlapping
-- window. Existing attachments stay readable and profile edits omit the photo.
create or replace function nc.check_image(path text, purpose text) returns void
language plpgsql set search_path='' as $$
begin
 if path is not null and (
    path not like auth.uid()::text||'/'||purpose||'/%'
    or not exists(select 1 from storage.objects where bucket_id='nc-private'
      and name=path and created_at > now()-interval '1 hour')
 ) then raise exception 'Invalid or expired upload'; end if;
end $$;
revoke all on function nc.check_image(text,text) from public,anon,authenticated;

create index if not exists gifts_proof_path on nc.gifts(proof) where proof is not null;
create index if not exists account_photo_path on nc.accounts(photo) where photo is not null;
create function nc.unused_image(path text, uploaded timestamptz)
returns boolean language sql stable security definer set search_path='' as $$
 select nc.staff() is false and uploaded < now()-interval '24 hours'
   and path ~ ('^'||auth.uid()::text||'/(photo|proof)/[a-f0-9-]+\.(jpg|png|webp)$')
   and not exists(select 1 from nc.gifts where proof=path)
   and not exists(select 1 from nc.accounts where photo=path)
$$;
revoke all on function nc.unused_image(text,timestamptz) from public,anon,authenticated;
grant execute on function nc.unused_image(text,timestamptz) to authenticated;

-- List a bounded batch for the signed-in donor. Actual deletion goes through
-- the Storage API, which checks this same policy again at deletion time.
create or replace function public.nc_unused_images() returns table(path text)
language sql stable security invoker set search_path='' as $$
 select name from storage.objects where bucket_id='nc-private'
   and name like auth.uid()::text||'/%'
   and nc.unused_image(name,created_at)
 order by created_at,name limit 50
$$;
revoke all on function public.nc_unused_images() from public,anon,authenticated;
grant execute on function public.nc_unused_images() to authenticated;
create policy nc_remove_unused on storage.objects for delete to authenticated
 using (bucket_id='nc-private' and nc.unused_image(name,created_at));
