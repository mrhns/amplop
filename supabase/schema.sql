-- Buku Amplop Digital: jalankan di Supabase SQL Editor.
-- Ganti admin@example.com pada policy dengan email admin yang sebenarnya.

create table if not exists public.envelopes (
  id uuid primary key default gen_random_uuid(),
  giver_name varchar(255) not null check (char_length(trim(giver_name)) > 0),
  amount bigint not null check (amount > 0),
  notes text null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists envelopes_giver_name_lower_idx
  on public.envelopes (lower(giver_name));
create index if not exists envelopes_created_at_idx
  on public.envelopes (created_at desc);

create or replace function public.set_updated_at()
returns trigger language plpgsql security invoker set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists envelopes_set_updated_at on public.envelopes;
create trigger envelopes_set_updated_at
before update on public.envelopes
for each row execute function public.set_updated_at();

alter table public.envelopes enable row level security;

drop policy if exists "Public can read envelopes" on public.envelopes;
create policy "Public can read envelopes"
on public.envelopes for select to anon, authenticated using (true);

drop policy if exists "Admins can insert envelopes" on public.envelopes;
create policy "Admins can insert envelopes"
on public.envelopes for insert to authenticated
with check ((auth.jwt() ->> 'email') = 'admin@example.com');

drop policy if exists "Admins can update envelopes" on public.envelopes;
create policy "Admins can update envelopes"
on public.envelopes for update to authenticated
using ((auth.jwt() ->> 'email') = 'admin@example.com')
with check ((auth.jwt() ->> 'email') = 'admin@example.com');

drop policy if exists "Admins can delete envelopes" on public.envelopes;
create policy "Admins can delete envelopes"
on public.envelopes for delete to authenticated
using ((auth.jwt() ->> 'email') = 'admin@example.com');

-- After creating the first admin Auth user, replace admin@example.com above and rerun
-- only the four policy blocks. Do not expose Supabase service_role keys in this project.
