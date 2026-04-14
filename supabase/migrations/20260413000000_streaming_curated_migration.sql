-- Streaming curated migration (compatible with existing works model)

alter table if exists public.works
  add column if not exists youtube_url text,
  add column if not exists duration integer,
  add column if not exists tags text[] not null default '{}',
  add column if not exists suggested_category_id uuid references public.categories(id);

update public.works
set youtube_url = embed_url
where youtube_url is null and embed_provider = 'youtube';

update public.works
set duration = duration_secs
where duration is null;

create index if not exists idx_works_category_created_at on public.works(category_id, created_at desc);
create index if not exists idx_works_rating_bayesian on public.works(rating_bayesian desc);
create index if not exists idx_works_duration on public.works(duration);

do $$
declare c record;
begin
  for c in
    select conname
    from pg_constraint
    where conrelid = 'public.reviews'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%rating%'
      and pg_get_constraintdef(oid) ilike '%<= 5%'
  loop
    execute format('alter table public.reviews drop constraint %I', c.conname);
  end loop;
end $$;

alter table if exists public.reviews
  add constraint reviews_rating_check check (rating between 1 and 10);

create or replace function public.compute_bayesian_rating(p_rating_count integer, p_rating_sum integer)
returns numeric
language sql
immutable
as $$
  select case
    when p_rating_count <= 0 then 0
    else round(
      (
        (p_rating_count::numeric / (p_rating_count + 20)::numeric) * (p_rating_sum::numeric / p_rating_count::numeric) +
        (20::numeric / (p_rating_count + 20)::numeric) * 7.0::numeric
      ),
      2
    )
  end
$$;

create or replace view public.catalog_videos as
select
  w.id,
  w.title,
  w.slug,
  w.description,
  coalesce(w.youtube_url, w.embed_url) as youtube_url,
  w.embed_url as original_url,
  w.video_id,
  w.thumbnail_url,
  coalesce(w.duration, w.duration_secs) as duration,
  w.tags,
  w.rating_count,
  w.rating_sum,
  w.rating_bayesian,
  case when w.rating_count > 0 then round((w.rating_sum::numeric / w.rating_count::numeric), 1) else null end as rating_avg,
  w.is_staff_pick,
  w.release_year,
  w.approved_at,
  w.created_at,
  p.id as creator_id,
  p.username as creator_username,
  p.display_name as creator_display_name,
  p.avatar_url as creator_avatar_url,
  c.id as category_id,
  c.name as category_name,
  c.slug as category_slug
from public.works w
left join public.profiles p on p.id = w.creator_id
left join public.categories c on c.id = w.category_id
where w.status = 'approved' and w.deleted_at is null;
