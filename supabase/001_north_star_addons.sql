-- North Star Addons: site CMS, custom guides, issue votes, admin roles.
alter table public.layouts drop constraint if exists layouts_images_check;
alter table public.layouts add constraint layouts_images_check check (cardinality(images) <= 7);
alter table public.layouts drop constraint if exists layouts_tags_check;
alter table public.layouts add constraint layouts_tags_check check (cardinality(tags) between 1 and 14);
alter table public.layouts add column if not exists featured boolean not null default false;

create table if not exists public.site_owner_ids(discord_id text primary key);
alter table public.site_owner_ids enable row level security;
revoke all on public.site_owner_ids from anon, authenticated;
insert into public.site_owner_ids values ('625796542456004639') on conflict do nothing;

create or replace function public.is_site_admin() returns boolean language sql stable security definer set search_path=public as $$
 select coalesce((select is_moderator or role='developer' from public.profiles where id=auth.uid()),false) $$;

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
declare own boolean := exists(select 1 from public.site_owner_ids o where o.discord_id in (new.raw_user_meta_data->>'provider_id', new.raw_user_meta_data->>'sub'));
begin insert into public.profiles(id,username,avatar,role,is_moderator) values(new.id,
  coalesce(new.raw_user_meta_data->'custom_claims'->>'global_name',new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'name',new.raw_user_meta_data->>'user_name','Player'),
  coalesce(new.raw_user_meta_data->>'avatar_url',''), case when own then 'developer' else 'user' end, own) on conflict (id) do nothing; return new; end $$;

-- Site CMS
create table if not exists public.site_settings(key text primary key, value jsonb not null default '""'::jsonb, updated_at timestamptz not null default now());
create table if not exists public.site_pages(
  id uuid primary key default gen_random_uuid(), section text not null check (section in ('showcase','nsui','guides','info')),
  slug text not null check (slug ~ '^[a-z0-9-]{1,60}$'), title text not null, summary text not null default '', body text not null default '',
  hero_image text not null default '', gallery text[] not null default '{}', icon text not null default '', sort int not null default 100,
  published boolean not null default true, updated_at timestamptz not null default now(), unique(section,slug));
create table if not exists public.site_media(id uuid primary key default gen_random_uuid(), path text not null unique, url text not null, name text not null default '', size int not null default 0, mime text not null default '', created_by uuid, created_at timestamptz not null default now());
alter table public.site_settings enable row level security; alter table public.site_pages enable row level security; alter table public.site_media enable row level security;
drop policy if exists "settings read" on public.site_settings; create policy "settings read" on public.site_settings for select using (true);
drop policy if exists "settings admin" on public.site_settings; create policy "settings admin" on public.site_settings for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
drop policy if exists "pages read" on public.site_pages; create policy "pages read" on public.site_pages for select using (published or (select public.is_site_admin()));
drop policy if exists "pages admin" on public.site_pages; create policy "pages admin" on public.site_pages for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
drop policy if exists "media read" on public.site_media; create policy "media read" on public.site_media for select using (true);
drop policy if exists "media admin" on public.site_media; create policy "media admin" on public.site_media for all to authenticated using ((select public.is_site_admin())) with check ((select public.is_site_admin()));
grant select on public.site_settings, public.site_pages, public.site_media to anon, authenticated;
grant insert, update, delete on public.site_settings, public.site_pages, public.site_media to authenticated;

-- Custom guides
create table if not exists public.guides(
  id uuid primary key default gen_random_uuid(), author_id uuid references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 90), description text not null default '' check (char_length(description) <= 5000),
  faction text not null default 'Both' check (faction in ('Alliance','Horde','Both')),
  category text not null default 'Leveling' check (category in ('Leveling','Gold','Professions','Reputation','Achievements','Endgame')),
  client text not null default 'retail' check (client in ('retail','forever')),
  zone text not null default '' check (char_length(zone) <= 80), level_min int, level_max int,
  guide_string text not null check (char_length(guide_string) between 10 and 400000),
  images text[] not null default '{}' check (cardinality(images) <= 7),
  slug text unique check (slug is null or slug ~ '^[a-z0-9-]{3,60}$'), is_sample boolean not null default false, featured boolean not null default false,
  status text not null default 'published' check (status in ('published','hidden')),
  likes_count int not null default 0, comments_count int not null default 0, downloads_count int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists public.guide_favorites(guide_id uuid references public.guides(id) on delete cascade, user_id uuid references public.profiles(id) on delete cascade, primary key(guide_id,user_id));
create table if not exists public.guide_comments(id uuid primary key default gen_random_uuid(), guide_id uuid not null references public.guides(id) on delete cascade, user_id uuid not null references public.profiles(id) on delete cascade, body text not null check (char_length(body) between 1 and 1000), created_at timestamptz not null default now());
create table if not exists public.guide_reports(id uuid primary key default gen_random_uuid(), guide_id uuid references public.guides(id) on delete cascade, comment_id uuid references public.guide_comments(id) on delete set null, reporter uuid references public.profiles(id) on delete set null, reason text not null check (char_length(reason) between 3 and 500), status text not null default 'open', created_at timestamptz not null default now());
create table if not exists public.guide_copy_log(guide_id uuid references public.guides(id) on delete cascade, who text not null, day date not null default current_date, primary key(guide_id,who,day));
alter table public.guides enable row level security; alter table public.guide_favorites enable row level security; alter table public.guide_comments enable row level security;
alter table public.guide_reports enable row level security; alter table public.guide_copy_log enable row level security;
drop policy if exists "guides read" on public.guides; create policy "guides read" on public.guides for select using (status='published' or author_id=(select auth.uid()));
drop policy if exists "guide comments read" on public.guide_comments; create policy "guide comments read" on public.guide_comments for select using (true);
drop policy if exists "own guide favs" on public.guide_favorites; create policy "own guide favs" on public.guide_favorites for select to authenticated using (user_id=(select auth.uid()));
revoke all on public.guides, public.guide_favorites, public.guide_comments, public.guide_reports, public.guide_copy_log from anon, authenticated;
grant select on public.guides, public.guide_comments to anon, authenticated; grant select on public.guide_favorites to authenticated;
create index if not exists guides_author_idx on public.guides(author_id);
create index if not exists guide_favs_user_idx on public.guide_favorites(user_id);
create index if not exists guide_comments_guide_idx on public.guide_comments(guide_id);
create index if not exists guide_comments_user_idx on public.guide_comments(user_id);
create index if not exists guide_reports_guide_idx on public.guide_reports(guide_id);
create index if not exists guide_reports_comment_idx on public.guide_reports(comment_id);
create index if not exists guide_reports_reporter_idx on public.guide_reports(reporter);

create or replace function public.gd_json(g public.guides) returns jsonb language sql stable security definer set search_path=public as $$
 select to_jsonb(g) || jsonb_build_object(
  'author', coalesce((select jsonb_build_object('id',p.id,'username',p.username,'avatar',p.avatar,'role',p.role) from public.profiles p where p.id=g.author_id), jsonb_build_object('username','North Star','role','developer','avatar','')),
  'liked', exists(select 1 from public.guide_favorites f where f.guide_id=g.id and f.user_id=auth.uid()),
  'is_owner', g.author_id is not null and g.author_id=auth.uid()) $$;
create or replace function public.guide_list(p_q text, p_tags text[], p_sort text, p_offset int, p_limit int) returns jsonb language sql stable security definer set search_path=public as $$
 with m as (select g from public.guides g where g.status='published'
   and (coalesce(p_q,'')='' or (g.title||' '||g.description||' '||g.zone||' '||coalesce((select username from public.profiles where id=g.author_id),'')) ilike '%'||p_q||'%')
   and not exists (select 1 from unnest(coalesce(p_tags,'{}'::text[])) tg where not (tg in (g.faction, g.category, initcap(g.client)) or (tg in ('Alliance','Horde') and g.faction='Both'))))
 select jsonb_build_object('total',(select count(*) from m),'rows',coalesce((select jsonb_agg(public.gd_json(x.g) order by x.k desc, (x.g).created_at desc) from (
   select m.g, case when p_sort='newest' then extract(epoch from (m.g).created_at) when p_sort='likes' then (m.g).likes_count else (m.g).downloads_count end as k from m
   order by k desc offset greatest(p_offset,0) limit least(greatest(p_limit,1),48)) x),'[]'::jsonb)) $$;
create or replace function public.guide_get(p_key text) returns jsonb language sql stable security definer set search_path=public as $$
 select public.gd_json(g) from public.guides g where (g.id::text=p_key or g.slug=p_key) and (g.status='published' or g.author_id=auth.uid() or public.is_site_admin()) limit 1 $$;
create or replace function public.guide_save(p_id uuid, p_data jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare me uuid := public.g_need(); g public.guides; s text := trim(coalesce(p_data->>'guide_string','')); base text; n int := 0; begin
 if s !~ '^!PS1![0-9A-Fa-f]{8}![A-Za-z0-9+/]+=?=?$' then raise exception 'That is not a North Star Guides import string (it starts with !PS1!).'; end if;
 if cardinality(array(select jsonb_array_elements_text(coalesce(p_data->'images','[]'))))<1 then raise exception 'Add an intro screenshot.'; end if;
 if exists (select 1 from jsonb_array_elements_text(coalesce(p_data->'images','[]')) im where im not like me::text||'/%') then raise exception 'Screenshots must be your own uploads.'; end if;
 if p_id is null then
  base := trim(both '-' from left(regexp_replace(lower(coalesce(p_data->>'title','guide')),'[^a-z0-9]+','-','g'),50)); if char_length(base)<3 then base:='guide-'||base; end if;
  while exists(select 1 from public.guides where slug=case when n=0 then base else base||'-'||n end) loop n:=n+1; end loop;
  insert into public.guides(author_id,title,description,faction,category,client,zone,level_min,level_max,guide_string,images,slug)
  values(me,trim(p_data->>'title'),coalesce(p_data->>'description',''),coalesce(p_data->>'faction','Both'),coalesce(p_data->>'category','Leveling'),coalesce(p_data->>'client','retail'),coalesce(p_data->>'zone',''),
   nullif(p_data->>'level_min','')::int,nullif(p_data->>'level_max','')::int,s,array(select jsonb_array_elements_text(coalesce(p_data->'images','[]'))),case when n=0 then base else base||'-'||n end) returning * into g;
 else
  update public.guides set title=trim(p_data->>'title'),description=coalesce(p_data->>'description',''),faction=coalesce(p_data->>'faction','Both'),category=coalesce(p_data->>'category','Leveling'),client=coalesce(p_data->>'client','retail'),
   zone=coalesce(p_data->>'zone',''),level_min=nullif(p_data->>'level_min','')::int,level_max=nullif(p_data->>'level_max','')::int,guide_string=s,images=array(select jsonb_array_elements_text(coalesce(p_data->'images','[]'))),updated_at=now()
   where id=p_id and author_id=me returning * into g;
  if g.id is null then raise exception 'Only the author can edit this guide.'; end if;
 end if; return public.gd_json(g); end $$;
create or replace function public.guide_delete(p_id uuid) returns jsonb language plpgsql security definer set search_path=public as $$
declare me uuid := public.g_need(); g public.guides; begin select * into g from public.guides where id=p_id;
 if g.id is null or (g.author_id is distinct from me and not public.is_site_admin()) then raise exception 'Only the author or a moderator can delete this guide.'; end if;
 delete from public.guides where id=p_id; if g.author_id is distinct from me then insert into public.mod_audit(moderator,action,target) values(me,'delete guide',g.title); end if; return jsonb_build_object('ok',true); end $$;
create or replace function public.guide_like(p_id uuid, p_on boolean) returns jsonb language plpgsql security definer set search_path=public as $$
declare me uuid := public.g_need(); n int; begin
 if p_on then insert into public.guide_favorites values(p_id,me) on conflict do nothing; else delete from public.guide_favorites where guide_id=p_id and user_id=me; end if;
 update public.guides set likes_count=(select count(*) from public.guide_favorites where guide_id=p_id) where id=p_id returning likes_count into n; return jsonb_build_object('likes_count',n,'liked',p_on); end $$;
create or replace function public.guide_copy(p_id uuid) returns jsonb language plpgsql security definer set search_path=public as $$
declare who text := coalesce(auth.uid()::text, md5(coalesce(split_part(current_setting('request.headers',true)::json->>'x-forwarded-for',',',1),'anon'))); n int; begin
 insert into public.guide_copy_log(guide_id,who) values(p_id,who) on conflict do nothing;
 if found then update public.guides set downloads_count=downloads_count+1 where id=p_id and status='published'; end if;
 select downloads_count into n from public.guides where id=p_id; return jsonb_build_object('downloads_count',n); end $$;
create or replace function public.guide_comments_list(p_id uuid) returns jsonb language sql stable security definer set search_path=public as $$
 select coalesce(jsonb_agg(to_jsonb(c)||jsonb_build_object('author',jsonb_build_object('username',p.username,'avatar',p.avatar),'mine',c.user_id=auth.uid()) order by c.created_at),'[]')
 from public.guide_comments c join public.profiles p on p.id=c.user_id where c.guide_id=p_id $$;
create or replace function public.guide_comment_add(p_id uuid, p_body text) returns jsonb language plpgsql security definer set search_path=public as $$
declare me uuid := public.g_need(); c public.guide_comments; begin
 if not exists(select 1 from public.guides where id=p_id and status='published') then raise exception 'Guide not found.'; end if;
 insert into public.guide_comments(guide_id,user_id,body) values(p_id,me,trim(p_body)) returning * into c;
 update public.guides set comments_count=(select count(*) from public.guide_comments where guide_id=p_id) where id=p_id; return to_jsonb(c); end $$;
create or replace function public.guide_comment_delete(p_id uuid) returns jsonb language plpgsql security definer set search_path=public as $$
declare me uuid := public.g_need(); c public.guide_comments; begin select * into c from public.guide_comments where id=p_id;
 if c.id is null or (c.user_id<>me and not public.is_site_admin()) then raise exception 'You can only delete your own comments.'; end if;
 delete from public.guide_comments where id=p_id; update public.guides set comments_count=(select count(*) from public.guide_comments where guide_id=c.guide_id) where id=c.guide_id; return jsonb_build_object('ok',true); end $$;
create or replace function public.guide_report(p_guide uuid, p_comment uuid, p_reason text) returns jsonb language plpgsql security definer set search_path=public as $$
declare me uuid := public.g_need(); begin insert into public.guide_reports(guide_id,comment_id,reporter,reason) values(p_guide,p_comment,me,trim(p_reason)); return jsonb_build_object('ok',true); end $$;

-- Bug / feature votes (GitHub issue numbers)
create table if not exists public.issue_votes(issue_number int not null, user_id uuid not null references public.profiles(id) on delete cascade, created_at timestamptz not null default now(), primary key(issue_number,user_id));
alter table public.issue_votes enable row level security;
revoke all on public.issue_votes from anon, authenticated;
create index if not exists issue_votes_user_idx on public.issue_votes(user_id);
create or replace function public.issue_votes_get(p_numbers int[]) returns jsonb language sql stable security definer set search_path=public as $$
 select coalesce(jsonb_object_agg(n::text, jsonb_build_object('votes',(select count(*) from public.issue_votes v where v.issue_number=n),'mine',exists(select 1 from public.issue_votes v where v.issue_number=n and v.user_id=auth.uid()))),'{}')
 from unnest(coalesce(p_numbers,'{}'::int[])) n $$;
create or replace function public.issue_vote(p_number int, p_on boolean) returns jsonb language plpgsql security definer set search_path=public as $$
declare me uuid := public.g_need(); begin
 if p_on then insert into public.issue_votes(issue_number,user_id) values(p_number,me) on conflict do nothing; else delete from public.issue_votes where issue_number=p_number and user_id=me; end if;
 return jsonb_build_object('votes',(select count(*) from public.issue_votes where issue_number=p_number),'mine',p_on); end $$;

-- Rate limit for server relays (issue create / comment): at most 6 per 10 minutes per user.
create table if not exists public.api_rate(user_id uuid not null, kind text not null, at timestamptz not null default now());
alter table public.api_rate enable row level security; revoke all on public.api_rate from anon, authenticated;
create index if not exists api_rate_idx on public.api_rate(user_id, kind, at);
create or replace function public.api_touch(p_kind text) returns jsonb language plpgsql security definer set search_path=public as $$
declare me uuid := public.g_need(); p public.profiles; begin
 if (select count(*) from public.api_rate where user_id=me and kind=p_kind and at>now()-interval '10 minutes')>=6 then raise exception 'Slow down a little: try again in a few minutes.'; end if;
 insert into public.api_rate(user_id,kind) values(me,p_kind); select * into p from public.profiles where id=me;
 return jsonb_build_object('id',p.id,'username',p.username,'avatar',p.avatar); end $$;

-- Admin
create or replace function public.admin_need() returns uuid language plpgsql stable security definer set search_path=public as $$
begin if not public.is_site_admin() then raise exception 'Admins only.'; end if; return auth.uid(); end $$;
create or replace function public.admin_overview() returns jsonb language plpgsql stable security definer set search_path=public as $$
begin perform public.admin_need(); return jsonb_build_object(
 'layouts',(select coalesce(jsonb_agg(jsonb_build_object('id',l.id,'title',l.title,'slug',l.slug,'status',l.status,'featured',l.featured,'is_example',l.is_example,'downloads',l.downloads_count,'likes',l.likes_count,'author',coalesce(p.username,'NorthStarUI'),'created_at',l.created_at) order by l.created_at desc),'[]') from public.layouts l left join public.profiles p on p.id=l.author_id),
 'guides',(select coalesce(jsonb_agg(jsonb_build_object('id',g.id,'title',g.title,'slug',g.slug,'status',g.status,'featured',g.featured,'is_sample',g.is_sample,'downloads',g.downloads_count,'likes',g.likes_count,'author',coalesce(p.username,'North Star'),'created_at',g.created_at) order by g.created_at desc),'[]') from public.guides g left join public.profiles p on p.id=g.author_id),
 'comments',(select coalesce(jsonb_agg(x order by x->>'created_at' desc),'[]') from (
    select jsonb_build_object('id',c.id,'kind','preset','body',c.body,'created_at',c.created_at,'author',p.username,'target',l.title,'target_slug',coalesce(l.slug,l.id::text)) x from public.comments c join public.profiles p on p.id=c.user_id join public.layouts l on l.id=c.layout_id
    union all select jsonb_build_object('id',c.id,'kind','guide','body',c.body,'created_at',c.created_at,'author',p.username,'target',g.title,'target_slug',coalesce(g.slug,g.id::text)) from public.guide_comments c join public.profiles p on p.id=c.user_id join public.guides g on g.id=c.guide_id) s),
 'reports',(select coalesce(jsonb_agg(x order by x->>'created_at'),'[]') from (
    select jsonb_build_object('id',r.id,'kind','preset','reason',r.reason,'created_at',r.created_at,'target',coalesce(l.title,'(deleted)'),'comment',c.body,'reporter',p.username) x from public.reports r left join public.layouts l on l.id=r.layout_id left join public.comments c on c.id=r.comment_id left join public.profiles p on p.id=r.reporter where r.status='open'
    union all select jsonb_build_object('id',r.id,'kind','guide','reason',r.reason,'created_at',r.created_at,'target',coalesce(g.title,'(deleted)'),'comment',c.body,'reporter',p.username) from public.guide_reports r left join public.guides g on g.id=r.guide_id left join public.guide_comments c on c.id=r.comment_id left join public.profiles p on p.id=r.reporter where r.status='open') s),
 'users',(select coalesce(jsonb_agg(to_jsonb(p) order by p.is_moderator desc, p.username),'[]') from public.profiles p)); end $$;
create or replace function public.admin_set(p_kind text, p_id uuid, p_field text, p_on boolean) returns jsonb language plpgsql security definer set search_path=public as $$
declare me uuid := public.admin_need(); begin
 if p_kind='preset' and p_field='featured' then update public.layouts set featured=p_on where id=p_id;
 elsif p_kind='preset' and p_field='hidden' then update public.layouts set status=case when p_on then 'hidden' else 'published' end where id=p_id;
 elsif p_kind='guide' and p_field='featured' then update public.guides set featured=p_on where id=p_id;
 elsif p_kind='guide' and p_field='hidden' then update public.guides set status=case when p_on then 'hidden' else 'published' end where id=p_id;
 elsif p_kind='preset' and p_field='delete' then delete from public.layouts where id=p_id;
 elsif p_kind='guide' and p_field='delete' then delete from public.guides where id=p_id;
 elsif p_kind='preset-comment' and p_field='delete' then delete from public.comments where id=p_id;
 elsif p_kind='guide-comment' and p_field='delete' then delete from public.guide_comments where id=p_id;
 elsif p_kind='preset-report' and p_field='resolve' then update public.reports set status='resolved' where id=p_id;
 elsif p_kind='guide-report' and p_field='resolve' then update public.guide_reports set status='resolved' where id=p_id;
 else raise exception 'Unknown action.'; end if;
 update public.layouts l set comments_count=(select count(*) from public.comments c where c.layout_id=l.id);
 update public.guides g set comments_count=(select count(*) from public.guide_comments c where c.guide_id=g.id);
 insert into public.mod_audit(moderator,action,target) values(me,p_kind||' '||p_field||' '||p_on::text,p_id::text); return jsonb_build_object('ok',true); end $$;
create or replace function public.admin_set_role(p_user uuid, p_role text) returns jsonb language plpgsql security definer set search_path=public as $$
declare me uuid := public.admin_need(); begin
 if p_user=me then raise exception 'You cannot change your own role.'; end if;
 update public.profiles set role=case when p_role='admin' then 'developer' else 'user' end, is_moderator=(p_role in ('admin','moderator')) where id=p_user;
 insert into public.mod_audit(moderator,action,target) values(me,'set role '||p_role,p_user::text); return jsonb_build_object('ok',true); end $$;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.gallery_me(), public.gallery_list(text,text[],text,int,int,boolean), public.gallery_get(text), public.gallery_comments(uuid), public.gallery_copy(uuid),
 public.guide_list(text,text[],text,int,int), public.guide_get(text), public.guide_comments_list(uuid), public.guide_copy(uuid), public.issue_votes_get(int[]), public.is_site_admin() to anon, authenticated;
grant execute on function public.gallery_save(uuid,jsonb), public.gallery_delete(uuid), public.gallery_like(uuid,boolean), public.gallery_comment_add(uuid,text), public.gallery_comment_delete(uuid),
 public.gallery_report(uuid,uuid,text), public.gallery_mod_overview(), public.gallery_mod_resolve(uuid), public.gallery_mod_hide(uuid,boolean), public.gallery_mod_suspend(uuid,int),
 public.guide_save(uuid,jsonb), public.guide_delete(uuid), public.guide_like(uuid,boolean), public.guide_comment_add(uuid,text), public.guide_comment_delete(uuid), public.guide_report(uuid,uuid,text),
 public.issue_vote(int,boolean), public.api_touch(text), public.admin_overview(), public.admin_set(text,uuid,text,boolean), public.admin_set_role(uuid,text) to authenticated;

-- Storage
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
 ('site-assets','site-assets',true,10485760,array['image/webp','image/jpeg','image/png','image/gif']),
 ('guide-images','guide-images',true,3145728,array['image/webp','image/jpeg','image/png']),
 ('issue-images','issue-images',true,3145728,array['image/webp','image/jpeg','image/png','image/gif'])
 on conflict (id) do update set public=excluded.public,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "site assets admin insert" on storage.objects; create policy "site assets admin insert" on storage.objects for insert to authenticated with check (bucket_id='site-assets' and (select public.is_site_admin()));
drop policy if exists "site assets admin select" on storage.objects; create policy "site assets admin select" on storage.objects for select to authenticated using (bucket_id='site-assets' and (select public.is_site_admin()));
drop policy if exists "site assets admin delete" on storage.objects; create policy "site assets admin delete" on storage.objects for delete to authenticated using (bucket_id='site-assets' and (select public.is_site_admin()));
drop policy if exists "user images insert own" on storage.objects; create policy "user images insert own" on storage.objects for insert to authenticated with check (bucket_id in ('guide-images','issue-images') and (storage.foldername(name))[1]=(select auth.uid())::text
 and not coalesce((select suspended_until>now() from public.profiles where id=(select auth.uid())),false));
drop policy if exists "user images select own" on storage.objects; create policy "user images select own" on storage.objects for select to authenticated using (bucket_id in ('guide-images','issue-images') and ((storage.foldername(name))[1]=(select auth.uid())::text or (select public.is_site_admin())));
drop policy if exists "user images delete own" on storage.objects; create policy "user images delete own" on storage.objects for delete to authenticated using (bucket_id in ('guide-images','issue-images') and ((storage.foldername(name))[1]=(select auth.uid())::text or (select public.is_site_admin())));
