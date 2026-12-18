-- Blog posts can now be written on the site (markdown) instead of only linking out.
-- Run this once in the Supabase SQL editor. Existing posts keep working as external links.
alter table blog_posts add column if not exists slug text;
alter table blog_posts add column if not exists content text not null default '';
alter table blog_posts add column if not exists published boolean not null default true;
alter table blog_posts alter column url drop not null;
create unique index if not exists blog_posts_slug_key on blog_posts (slug) where slug is not null;
