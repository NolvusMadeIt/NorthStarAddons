insert into public.guides(author_id,title,description,faction,category,client,zone,level_min,level_max,guide_string,images,slug,is_sample) values
(null,'Elwynn Forest 1-10 (Sample)','**Sample guide** posted by the North Star team to show how a community guide page looks.

A short human starting route: Northshire Abbey, Goldshire and the farms east of the road, ending at the Eastvale Logging Camp.','Alliance','Leveling','retail','Elwynn Forest',1,10,'!PS1!212036e4!eNodjsEKwjAQRH8l7EmhUQOecrTo0UtPIh6CXW0gTUp2q0jpv7vJdd7MYxZ4pTw6BmsaCP6JkRAstK0+3fRxd4AG3rPvJVvA90JiyjwQu7wnN04BNYbvL0YtGiTWRpuyYc+heM4VqkuFqkC16epuKy0385Cy1K5FqjqxSvrBTD7F+ogYJwJ7f6zrHyEgNuQ=',array['/img/modules/quest-tracker-4.jpg'],'sample-elwynn-forest-1-10',true),
(null,'Durotar 1-10 (Sample)','**Sample guide** posted by the North Star team to show how a community guide page looks.

The orc and troll start: the Valley of Trials, Razor Hill and Sen''jin Village.','Horde','Leveling','retail','Durotar',1,10,'!PS1!6c6c3259!eNoljjELwjAQhf9KuEmhUQNOGa2zSycRh2CiDaRJubu4lP53L3V83/t4vAXeBSfHYE0HKb5CpgAW+l5f7vp8OEEHnxq9sAWilyYX5JHY4ZHcNKegfcUiURttms2RU1u4/rFqWO2Gzd1L7yqPBUW4tSE1iCP0G5BiydsL4jAT2MdzXX9sbDJZ',array['/img/modules/minimap-4.jpg'],'sample-durotar-1-10',true),
(null,'Herbalism Gold Loop (Sample)','**Sample guide** posted by the North Star team to show how a community guide page looks.

A herb-farming loop for mid-level characters with a gathering skill.','Both','Gold','forever','Stranglethorn Vale',30,45,'!PS1!47fa3989!eNo1jj0PgkAQRP/KZStNOD8SK0oppDA2VMZYnLLCJQdLdhcbwn93IbGdN/MyE3yIu6CQHzNI8Y29IORQFP5896fdATJoxlhbNkGsjfTE2ooG3kvohoS+RX6FFKXzDaXaM42KttKoaTGVf+wuht2VaHCbap1urRZGbYmtd1u8rjKxpV9kidSvp0RxEMgfz3n+AUf6OYk=',array['/img/modules/bags-4.jpg'],'sample-herbalism-gold-route',true)
on conflict (slug) do nothing;
insert into public.site_settings(key,value) values
('site_title','"North Star Addons"'::jsonb),
('tagline','"NorthStarUI and North Star Guides for World of Warcraft"'::jsonb),
('hero_headline','"Your UI and your route, under one star."'::jsonb),
('hero_subheadline','"NorthStarUI rebuilds your interface. North Star Guides walks you from level 1 to the cap. Share presets and guides with the community, and report bugs straight to the developer."'::jsonb),
('hero_image','"/img/hero.jpg"'::jsonb),
('logo','"/img/logo.png"'::jsonb),
('discord_invite','"https://discord.com/invite/wf8RqbB3"'::jsonb),
('nsui_download_url','""'::jsonb),
('nsui_version','"0.1.0"'::jsonb),
('guides_download_url','""'::jsonb),
('guides_version','"0.4.4.2"'::jsonb),
('announcement_enabled','false'::jsonb),
('announcement_text','""'::jsonb),
('about_image','"/img/modules/settings-window-4.jpg"'::jsonb)
on conflict (key) do nothing;
alter table public.site_pages add column if not exists grp text not null default '';
