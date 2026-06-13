create table public.caretakers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  role text not null check (role in ('caretaker','nurse','babysitter','physio','elder_care')),
  city text not null,
  area text,
  phone text not null,
  hourly_rate numeric not null default 0,
  experience_years int default 0,
  bio text,
  photo_url text,
  languages text[] default '{}',
  available boolean not null default true,
  suspended boolean not null default false,
  rating_avg numeric not null default 0,
  rating_count int not null default 0,
  bad_reports int not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.caretakers to anon, authenticated;
grant insert, update, delete on public.caretakers to authenticated;
grant all on public.caretakers to service_role;
alter table public.caretakers enable row level security;
create policy "anyone read caretakers" on public.caretakers for select using (true);
create policy "user register self" on public.caretakers for insert to authenticated with check (auth.uid() = user_id);
create policy "user update own ct" on public.caretakers for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "user delete own ct" on public.caretakers for delete to authenticated using (auth.uid() = user_id);

create table public.caretaker_bookings (
  id uuid primary key default gen_random_uuid(),
  caretaker_id uuid references public.caretakers(id) on delete cascade not null,
  client_id uuid references auth.users(id) on delete cascade not null,
  start_at timestamptz not null,
  hours int not null default 1,
  notes text,
  status text not null default 'pending' check (status in ('pending','accepted','rejected','completed','cancelled')),
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.caretaker_bookings to authenticated;
grant all on public.caretaker_bookings to service_role;
alter table public.caretaker_bookings enable row level security;
create policy "client or provider read bk" on public.caretaker_bookings for select to authenticated using (
  auth.uid() = client_id or auth.uid() = (select user_id from public.caretakers where id = caretaker_id)
);
create policy "client create bk" on public.caretaker_bookings for insert to authenticated with check (auth.uid() = client_id);
create policy "client or provider update bk" on public.caretaker_bookings for update to authenticated using (
  auth.uid() = client_id or auth.uid() = (select user_id from public.caretakers where id = caretaker_id)
);

create table public.caretaker_reviews (
  id uuid primary key default gen_random_uuid(),
  caretaker_id uuid references public.caretakers(id) on delete cascade not null,
  client_id uuid references auth.users(id) on delete cascade not null,
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  unique (caretaker_id, client_id)
);
grant select on public.caretaker_reviews to anon, authenticated;
grant insert, update, delete on public.caretaker_reviews to authenticated;
grant all on public.caretaker_reviews to service_role;
alter table public.caretaker_reviews enable row level security;
create policy "public reviews read" on public.caretaker_reviews for select using (true);
create policy "client write own review" on public.caretaker_reviews for insert to authenticated with check (auth.uid() = client_id);
create policy "client edit own review" on public.caretaker_reviews for update to authenticated using (auth.uid() = client_id);
create policy "client delete own review" on public.caretaker_reviews for delete to authenticated using (auth.uid() = client_id);

create or replace function public.recalc_caretaker_rating()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_avg numeric; v_count int; v_bad int; v_ct uuid;
begin
  v_ct := coalesce(new.caretaker_id, old.caretaker_id);
  select coalesce(avg(rating),0), count(*), count(*) filter (where rating <= 2)
    into v_avg, v_count, v_bad
    from public.caretaker_reviews
    where caretaker_id = v_ct;
  update public.caretakers
    set rating_avg = round(v_avg::numeric, 2),
        rating_count = v_count,
        bad_reports = v_bad,
        suspended = (v_bad >= 3 and v_avg < 2.5)
    where id = v_ct;
  return null;
end;$$;

create trigger trg_recalc_caretaker_rating
after insert or update or delete on public.caretaker_reviews
for each row execute function public.recalc_caretaker_rating();