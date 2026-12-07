-- Task 4.1: the site's news pages read published news through a public view.
-- Only news whose publication date has come is listed.
create view public.public_news as
  select title, slug, body_markdown, cover_path, published_at, updated_at
  from public.pub_news
  where published_at is not null and published_at <= now();

grant select on public.public_news to anon, authenticated;
