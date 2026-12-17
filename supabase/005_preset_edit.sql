-- Moderators can edit any preset (including the example presets); an edit may keep a site-hosted screenshot.
CREATE OR REPLACE FUNCTION public.gallery_save(p_id uuid, p_data jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare me uuid := public.g_need(); l public.layouts; k text; u text; begin
 if coalesce(p_data->>'description','') ~* '(https?://|www\.)' then raise exception 'Links are not allowed in the description; use the Links box.'; end if;
 if not exists (select 1 from jsonb_each_text(coalesce(p_data->'strings','{}')) s where s.value<>'') then raise exception 'Add at least one import string.'; end if;
 for k,u in select key,value from jsonb_each_text(p_data->'strings') loop if u<>'' and u !~ '^!NSUI1![A-Za-z0-9()]+$' then raise exception 'The % string is not a NorthStarUI export.', k; end if; end loop;
 for u in select jsonb_array_elements_text(coalesce(p_data->'links','[]')) loop
  if u !~* '^https://([a-z0-9-]+\.)*(curseforge\.com|wowup\.io|wago\.io|discord\.gg|discord\.com|patreon\.com|twitch\.tv|youtube\.com|youtu\.be|ko-fi\.com|github\.com)(/|$)' then raise exception 'Link not allowed: %', u; end if; end loop;
 if coalesce(p_data->>'slug','') in ('new','edit','admin','submit','mine','layouts','layout','api','moderation') then raise exception 'That custom link is a reserved word.'; end if;
 if exists (select 1 from unnest(array(select jsonb_array_elements_text(coalesce(p_data->'images','[]')))) im where im not like me::text||'/%' and not (im like '/presets/%' and p_id is not null and exists (select 1 from public.layouts x where x.id=p_id and im = any(x.images)))) then raise exception 'Screenshots must be your own uploads.'; end if;
 if coalesce(p_data->>'client','') not in ('retail','forever') then raise exception 'Choose the game version: Retail or WoW Forever.'; end if;
 if p_id is null then
  if coalesce(jsonb_array_length(coalesce(p_data->'images','[]')),0) = 0 then raise exception 'Add a full-screen in-game screenshot.'; end if;
  if coalesce(p_data->>'shot_res','') not in ('1080','1440','4k','uw') then raise exception 'Choose the resolution the screenshot was taken at.'; end if;
  if coalesce(p_data->'strings'->>(p_data->>'shot_res'),'') = '' then raise exception 'Paste the import string for the resolution the screenshot was taken at.'; end if;
 end if;
 if p_id is null then
  insert into public.layouts(shot_res,author_id,title,description,tags,client,strings,ui_scale,images,youtube_url,editmode_string,links,slug)
  values(nullif(p_data->>'shot_res',''),me,p_data->>'title',coalesce(p_data->>'description',''),array(select jsonb_array_elements_text(p_data->'tags')),coalesce(p_data->>'client','retail'),p_data->'strings',nullif(p_data->>'ui_scale','')::numeric,
   array(select jsonb_array_elements_text(coalesce(p_data->'images','[]'))),coalesce(p_data->>'youtube_url',''),coalesce(p_data->>'editmode_string',''),array(select jsonb_array_elements_text(coalesce(p_data->'links','[]'))),nullif(p_data->>'slug',''))
  returning * into l;
 else
  update public.layouts set shot_res=coalesce(nullif(p_data->>'shot_res',''),shot_res),title=p_data->>'title',description=coalesce(p_data->>'description',''),tags=array(select jsonb_array_elements_text(p_data->'tags')),client=coalesce(p_data->>'client','retail'),strings=p_data->'strings',
   ui_scale=nullif(p_data->>'ui_scale','')::numeric,images=array(select jsonb_array_elements_text(coalesce(p_data->'images','[]'))),youtube_url=coalesce(p_data->>'youtube_url',''),editmode_string=coalesce(p_data->>'editmode_string',''),
   links=array(select jsonb_array_elements_text(coalesce(p_data->'links','[]'))),slug=nullif(p_data->>'slug',''),updated_at=now()
  where id=p_id and (author_id=me or coalesce((select is_moderator from public.profiles where id=me),false)) returning * into l;
  if l.id is null then raise exception 'Only the author or a moderator can edit this layout.'; end if;
 end if; return public.g_json(l); end $function$
;
