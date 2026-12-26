-- Shadowboxing Club backend: tables, security rules and server functions.
-- Run once on a new Supabase project (SQL Editor → paste → Run), or `supabase db push`.

create extension if not exists pgcrypto with schema extensions;

-- ───────────── tables ─────────────

create table public.plans (
  id text primary key,
  name text not null,
  price numeric(10,2) not null check (price >= 0),
  days int not null check (days > 0),
  perks text[] not null default '{}',
  sort int not null default 0
);

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default '',
  email text not null default '',
  role text not null default 'member' check (role in ('member', 'owner')),
  banned boolean not null default false,
  plan_id text references public.plans on delete set null,
  expires_at timestamptz,
  joined_at timestamptz not null default now()
);

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  coach text not null,
  start timestamptz not null,
  duration_min int not null default 60 check (duration_min > 0),
  capacity int not null default 20 check (capacity > 0)
);
create index on public.classes (start);

create table public.bookings (
  class_id uuid not null references public.classes on delete cascade,
  member_id uuid not null references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (class_id, member_id)
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'Other',
  price numeric(10,2) not null check (price >= 0),
  stock int not null default 0 check (stock >= 0),
  emoji text not null default '🥊'
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  member_id uuid references public.profiles on delete set null,
  kind text not null check (kind in ('plan', 'shop')),
  description text not null,
  amount numeric(10,2) not null,
  at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  channel text not null,
  user_id uuid not null references public.profiles on delete cascade,
  user_name text not null default '',
  text text not null check (char_length(text) between 1 and 2000),
  at timestamptz not null default now()
);
create index on public.messages (channel, at);

create table public.check_ins (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.profiles on delete cascade,
  at timestamptz not null default now()
);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null default '',
  at timestamptz not null default now()
);

create table public.fights (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  fighters text not null,
  date text not null default '',
  venue text not null default '',
  result text not null default '',
  story text not null default '',
  lesson text not null default '',
  sort int not null default 0
);

create table public.tracks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  artist text not null,
  sort int not null default 0
);

-- Secret used to sign entrance QR codes. The "private" schema is not exposed by the API.
create schema if not exists private;
create table private.settings (key text primary key, value text not null);
insert into private.settings (key, value)
values ('qr_secret', encode(extensions.gen_random_bytes(32), 'hex'));

-- ───────────── helpers ─────────────

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'owner');
$$;

create or replace function public.is_active_member(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = uid and not banned and expires_at > now());
$$;

-- Create a profile for every new account.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, name, email)
  values (new.id, coalesce(nullif(new.raw_user_meta_data ->> 'name', ''), split_part(new.email, '@', 1)), new.email);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Members may change their own name only. Role, block status and membership
-- dates change only through the owner or the server functions below.
create or replace function public.guard_profile() returns trigger
language plpgsql set search_path = public as $$
begin
  if auth.uid() is not null and not is_owner() and coalesce(current_setting('app.trusted', true), '') <> 'on' then
    new.role := old.role;
    new.banned := old.banned;
    new.plan_id := old.plan_id;
    new.expires_at := old.expires_at;
    new.email := old.email;
    new.joined_at := old.joined_at;
  end if;
  return new;
end $$;
create trigger guard_profile before update on public.profiles
  for each row execute function public.guard_profile();

-- Chat names come from the sender's profile, so nobody can post as someone else.
create or replace function public.stamp_message() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.user_id := auth.uid();
  new.user_name := (select name from profiles where id = auth.uid());
  new.at := now();
  return new;
end $$;
create trigger stamp_message before insert on public.messages
  for each row execute function public.stamp_message();

-- ───────────── row level security ─────────────

alter table public.plans enable row level security;
alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.bookings enable row level security;
alter table public.products enable row level security;
alter table public.payments enable row level security;
alter table public.messages enable row level security;
alter table public.check_ins enable row level security;
alter table public.announcements enable row level security;
alter table public.fights enable row level security;
alter table public.tracks enable row level security;

-- Public catalogue (the website can read these without signing in).
create policy "read plans" on public.plans for select using (true);
create policy "read classes" on public.classes for select using (true);
create policy "read products" on public.products for select using (true);
create policy "read fights" on public.fights for select using (true);
create policy "read tracks" on public.tracks for select using (true);
create policy "read announcements" on public.announcements for select using (true);

-- Owner edits everything in the catalogue.
create policy "owner writes plans" on public.plans for all to authenticated using (is_owner()) with check (is_owner());
create policy "owner writes classes" on public.classes for all to authenticated using (is_owner()) with check (is_owner());
create policy "owner writes products" on public.products for all to authenticated using (is_owner()) with check (is_owner());
create policy "owner writes fights" on public.fights for all to authenticated using (is_owner()) with check (is_owner());
create policy "owner writes tracks" on public.tracks for all to authenticated using (is_owner()) with check (is_owner());
create policy "owner writes announcements" on public.announcements for all to authenticated using (is_owner()) with check (is_owner());

-- Profiles: you see yourself; the owner sees everyone.
create policy "read own profile" on public.profiles for select to authenticated using (id = auth.uid() or is_owner());
create policy "update own profile" on public.profiles for update to authenticated using (id = auth.uid() or is_owner());
create policy "owner deletes profiles" on public.profiles for delete to authenticated using (is_owner());

-- Bookings: everyone signed in can count spots; you cancel your own. New bookings go through book_class().
create policy "read bookings" on public.bookings for select to authenticated using (true);
create policy "cancel own booking" on public.bookings for delete to authenticated using (member_id = auth.uid() or is_owner());

-- Payments and check-ins: yours, or all for the owner. Written only by server functions.
create policy "read own payments" on public.payments for select to authenticated using (member_id = auth.uid() or is_owner());
create policy "read own check-ins" on public.check_ins for select to authenticated using (member_id = auth.uid() or is_owner());

-- Chat: any member who is not blocked can read and post; the owner moderates.
create policy "read chat" on public.messages for select to authenticated
  using (not exists (select 1 from profiles where id = auth.uid() and banned));
create policy "post chat" on public.messages for insert to authenticated
  with check (not exists (select 1 from profiles where id = auth.uid() and banned));
create policy "owner deletes chat" on public.messages for delete to authenticated using (is_owner());

-- ───────────── server functions (called from the app) ─────────────

-- Buy or extend a membership. PAYMENT IS SIMULATED: phase 3 replaces this with a
-- Stripe checkout whose webhook calls the same logic after the card is charged.
create or replace function public.buy_plan(p_plan text) returns timestamptz
language plpgsql security definer set search_path = public as $$
declare
  v_plan plans;
  v_new timestamptz;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  select * into v_plan from plans where id = p_plan;
  if not found then raise exception 'Unknown plan'; end if;
  select greatest(coalesce(expires_at, now()), now()) + make_interval(days => v_plan.days)
    into v_new from profiles where id = auth.uid() and not banned;
  if v_new is null then raise exception 'Your account is blocked'; end if;
  perform set_config('app.trusted', 'on', true);
  update profiles set plan_id = v_plan.id, expires_at = v_new where id = auth.uid();
  insert into payments (member_id, kind, description, amount)
  values (auth.uid(), 'plan', v_plan.name || ' membership', v_plan.price);
  return v_new;
end $$;

-- Book a class. Returns an error message, or null when booked.
create or replace function public.book_class(p_class uuid) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_class classes;
begin
  if not is_active_member(auth.uid()) then return 'You need an active membership to book classes.'; end if;
  select * into v_class from classes where id = p_class for update;
  if not found then return 'Class not found.'; end if;
  if v_class.start < now() then return 'This class has already started.'; end if;
  if exists (select 1 from bookings where class_id = p_class and member_id = auth.uid()) then return null; end if;
  if (select count(*) from bookings where class_id = p_class) >= v_class.capacity then return 'This class is full.'; end if;
  insert into bookings (class_id, member_id) values (p_class, auth.uid());
  return null;
end $$;

-- Buy shop items: p_items = [{"product_id": "...", "qty": 2}, ...]. PAYMENT IS SIMULATED.
create or replace function public.checkout(p_items jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare
  v_item jsonb;
  v_p products;
  v_qty int;
  v_total numeric := 0;
  v_desc text := '';
begin
  if auth.uid() is null then return 'Not signed in.'; end if;
  if jsonb_array_length(p_items) = 0 then return 'Your cart is empty.'; end if;
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item ->> 'qty')::int;
    select * into v_p from products where id = (v_item ->> 'product_id')::uuid for update;
    if not found then return 'A product is no longer available.'; end if;
    if v_qty < 1 or v_p.stock < v_qty then return 'Not enough stock for ' || v_p.name || '.'; end if;
  end loop;
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item ->> 'qty')::int;
    update products set stock = stock - v_qty where id = (v_item ->> 'product_id')::uuid returning * into v_p;
    v_total := v_total + v_p.price * v_qty;
    v_desc := v_desc || case when v_desc = '' then '' else ', ' end || v_p.name || ' ×' || v_qty;
  end loop;
  insert into payments (member_id, kind, description, amount) values (auth.uid(), 'shop', v_desc, v_total);
  return null;
end $$;

-- Entrance QR code, signed with the server secret. Changes every 30 seconds.
create or replace function public.entry_code() returns text
language plpgsql security definer set search_path = public as $$
declare
  v_body text;
begin
  if not is_active_member(auth.uid()) then return null; end if;
  v_body := 'GYM:' || auth.uid() || ':' || floor(extract(epoch from now()) / 30)::bigint;
  return v_body || ':' || left(encode(extensions.hmac(v_body, (select value from private.settings where key = 'qr_secret'), 'sha256'), 'hex'), 20);
end $$;

create or replace function private.admit(p_member uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_m profiles;
begin
  select * into v_m from profiles where id = p_member;
  if not found then return jsonb_build_object('ok', false, 'message', 'Unknown member.'); end if;
  if v_m.banned then return jsonb_build_object('ok', false, 'message', v_m.name || ' is blocked.'); end if;
  if v_m.expires_at is null or v_m.expires_at <= now() then
    return jsonb_build_object('ok', false, 'message', v_m.name || ': membership expired.');
  end if;
  insert into check_ins (member_id) values (p_member);
  return jsonb_build_object('ok', true, 'message', 'Welcome, ' || v_m.name || '!');
end $$;

-- Door scanner (owner/staff only): verify a scanned code and log the visit.
create or replace function public.check_in(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_parts text[] := string_to_array(p_code, ':');
  v_body text;
  v_age bigint;
begin
  if not is_owner() then raise exception 'Only staff can check members in'; end if;
  if array_length(v_parts, 1) <> 4 or v_parts[1] <> 'GYM' then
    return jsonb_build_object('ok', false, 'message', 'Not a gym QR code.');
  end if;
  v_body := v_parts[1] || ':' || v_parts[2] || ':' || v_parts[3];
  if left(encode(extensions.hmac(v_body, (select value from private.settings where key = 'qr_secret'), 'sha256'), 'hex'), 20) <> v_parts[4] then
    return jsonb_build_object('ok', false, 'message', 'Invalid QR code.');
  end if;
  v_age := floor(extract(epoch from now()) / 30)::bigint - v_parts[3]::bigint;
  if v_age < 0 or v_age > 1 then
    return jsonb_build_object('ok', false, 'message', 'QR code expired. Ask the member to refresh.');
  end if;
  return private.admit(v_parts[2]::uuid);
end $$;

-- Manual check-in from the admin panel (member forgot their phone).
create or replace function public.manual_check_in(p_member uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not is_owner() then raise exception 'Only staff can check members in'; end if;
  return private.admit(p_member);
end $$;

-- Owner: add days to a membership.
create or replace function public.extend_member(p_member uuid, p_days int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_owner() then raise exception 'Owner only'; end if;
  perform set_config('app.trusted', 'on', true);
  update profiles set expires_at = greatest(coalesce(expires_at, now()), now()) + make_interval(days => p_days)
  where id = p_member;
end $$;

-- Owner: delete a member's account completely.
create or replace function public.delete_member(p_member uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_owner() then raise exception 'Owner only'; end if;
  if p_member = auth.uid() then raise exception 'You cannot delete your own account here'; end if;
  delete from auth.users where id = p_member;
end $$;

-- Table access for the API roles. Row level security above still decides which rows each user sees.
grant usage on schema public to anon, authenticated;
grant select on public.plans, public.classes, public.products, public.fights, public.tracks, public.announcements to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on function public.buy_plan(text), public.book_class(uuid), public.checkout(jsonb), public.entry_code(),
  public.check_in(text), public.manual_check_in(uuid), public.extend_member(uuid, int), public.delete_member(uuid),
  public.is_owner() to authenticated;

revoke all on function private.admit(uuid) from public;
revoke execute on function public.is_active_member(uuid) from anon;

-- Live updates for chat and announcements.
alter publication supabase_realtime add table public.messages, public.announcements;
