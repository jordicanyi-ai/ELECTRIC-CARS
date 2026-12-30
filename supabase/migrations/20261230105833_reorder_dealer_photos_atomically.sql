create or replace function public.reorder_dealer_photos(target_listing uuid, ordered_photo_ids uuid[])
returns integer
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  owner_id uuid;
  actual_count integer;
  changed_count integer;
begin
  if auth.uid() is null or ordered_photo_ids is null or cardinality(ordered_photo_ids)>15 then
    raise exception 'Invalid photo order or missing authentication' using errcode='22023';
  end if;
  select l.dealer_id into owner_id
  from public.vehicle_listings l
  where l.id=target_listing and l.status in ('draft','rejected') and public.is_dealer_member(l.dealer_id)
  for update;
  if not found then
    raise exception 'You can only reorder photos of your editable listings' using errcode='42501';
  end if;
  perform p.id from public.vehicle_photos p where p.listing_id=target_listing order by p.id for update;
  select count(*) into actual_count from public.vehicle_photos p where p.listing_id=target_listing;
  if actual_count<>cardinality(ordered_photo_ids)
     or (select count(distinct x.photo_id) from unnest(ordered_photo_ids) as x(photo_id))<>actual_count
     or exists (select 1 from unnest(ordered_photo_ids) as x(photo_id) where not exists (select 1 from public.vehicle_photos p where p.listing_id=target_listing and p.id=x.photo_id)) then
    raise exception 'The photo list changed. Reload the gallery and try again.' using errcode='22023';
  end if;
  update public.vehicle_photos p set position=(x.ordinality-1)::integer
  from unnest(ordered_photo_ids) with ordinality as x(photo_id,ordinality)
  where p.listing_id=target_listing and p.id=x.photo_id;
  get diagnostics changed_count=row_count;
  if changed_count<>actual_count then
    raise exception 'Photo order could not be saved' using errcode='42501';
  end if;
  return changed_count;
end;
$function$;
revoke all on function public.reorder_dealer_photos(uuid,uuid[]) from public, anon;
grant execute on function public.reorder_dealer_photos(uuid,uuid[]) to authenticated;
comment on function public.reorder_dealer_photos(uuid,uuid[]) is 'Atomically reorder existing photos of an authenticated dealer-owned editable listing; preserves storage paths and photo rows.';
