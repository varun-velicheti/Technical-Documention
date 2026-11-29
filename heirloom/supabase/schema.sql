-- Heirloom family sharing: database schema for Supabase.
-- Run this once in your Supabase project: Dashboard > SQL Editor > New query > paste > Run.
--
-- Who can see what:
--   * The storyteller (family owner) can read and change everything in their family.
--   * A family member sees records shared with the whole family or marked for them,
--     their own letters (still encrypted), letters they are the keeper of, and gifts made for them.
--   * A family member may add their own side of a memory ("told by" them).
--   * Letter keys are released by the server only on the opening day, or after the
--     letter's keeper confirms the moment. Nobody, not even the storyteller, can read
--     a key before then.

create extension if not exists pgcrypto;

-- ---------- tables ----------
create table if not exists public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  person_id text,                       -- the person's id in the storyteller's family list ('me' for the owner)
  display_name text not null,
  email text,
  role text not null default 'family' check (role in ('owner', 'family', 'keeper')),
  invite_code text unique default encode(gen_random_bytes(9), 'hex'),
  status text not null default 'invited' check (status in ('invited', 'active', 'revoked')),
  invited_at timestamptz not null default now(),
  joined_at timestamptz,
  unique (family_id, user_id)
);

create table if not exists public.records (
  family_id uuid not null references public.families (id) on delete cascade,
  store text not null check (store in ('meta', 'people', 'events', 'heirlooms', 'letters', 'gifts')),
  id text not null,
  data jsonb not null default '{}'::jsonb,
  visible_to text[],                    -- null: the whole family; otherwise person ids
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid() references auth.users (id) on delete set null,
  primary key (family_id, store, id)
);
create index if not exists records_family_updated on public.records (family_id, updated_at);

create table if not exists public.letter_keys (
  family_id uuid not null references public.families (id) on delete cascade,
  letter_id text not null,
  recipient text not null,              -- person id, or 'all'
  unlock_at timestamptz,                -- null for letters that open at a life moment
  keeper text,                          -- person id of the keeper for life-moment letters
  released_at timestamptz,
  key text not null,
  primary key (family_id, letter_id)
);

-- keep updated_at honest
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists records_touch on public.records;
create trigger records_touch before insert or update on public.records
  for each row execute function public.touch_updated_at();

-- ---------- helpers (security definer, so policies never recurse) ----------
create or replace function public.is_owner(fid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from families where id = fid and owner_id = auth.uid());
$$;

create or replace function public.is_member(fid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from members where family_id = fid and user_id = auth.uid() and status = 'active');
$$;

create or replace function public.my_person(fid uuid) returns text
language sql stable security definer set search_path = public as $$
  select person_id from members where family_id = fid and user_id = auth.uid() and status = 'active' limit 1;
$$;

-- ---------- row level security ----------
alter table public.families enable row level security;
alter table public.members enable row level security;
alter table public.records enable row level security;
alter table public.letter_keys enable row level security;

drop policy if exists families_select on public.families;
create policy families_select on public.families for select
  using (owner_id = auth.uid() or public.is_member(id));
drop policy if exists families_insert on public.families;
create policy families_insert on public.families for insert
  with check (owner_id = auth.uid());
drop policy if exists families_update on public.families;
create policy families_update on public.families for update
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
drop policy if exists families_delete on public.families;
create policy families_delete on public.families for delete
  using (owner_id = auth.uid());

drop policy if exists members_select on public.members;
create policy members_select on public.members for select
  using (public.is_owner(family_id) or user_id = auth.uid() or public.is_member(family_id));
drop policy if exists members_write on public.members;
create policy members_write on public.members for all
  using (public.is_owner(family_id)) with check (public.is_owner(family_id));

drop policy if exists records_select on public.records;
create policy records_select on public.records for select using (
  public.is_owner(family_id)
  or (
    public.is_member(family_id)
    and (visible_to is null or public.my_person(family_id) = any (visible_to))
    and (store <> 'letters'
         or data ->> 'to' in (public.my_person(family_id), 'all')
         or data -> 'unlock' ->> 'keeper' = public.my_person(family_id))   -- keepers see letters they keep, still encrypted
  )
);
drop policy if exists records_insert on public.records;
create policy records_insert on public.records for insert with check (
  public.is_owner(family_id)
  or (
    public.is_member(family_id) and store = 'events'
    and data ->> 'toldBy' = public.my_person(family_id)
    and updated_by = auth.uid()
  )
);
drop policy if exists records_update on public.records;
create policy records_update on public.records for update
  using (public.is_owner(family_id) or (store = 'events' and updated_by = auth.uid() and public.is_member(family_id)))
  with check (
    public.is_owner(family_id)
    or (store = 'events' and updated_by = auth.uid() and data ->> 'toldBy' = public.my_person(family_id))
  );
drop policy if exists records_delete on public.records;
create policy records_delete on public.records for delete using (public.is_owner(family_id));

-- letter keys: the storyteller can store a key but never read it back;
-- the recipient can read it only once the letter is due or released.
drop policy if exists keys_insert on public.letter_keys;
create policy keys_insert on public.letter_keys for insert with check (public.is_owner(family_id));
drop policy if exists keys_select on public.letter_keys;
create policy keys_select on public.letter_keys for select using (
  public.is_member(family_id)
  and recipient in (public.my_person(family_id), 'all')
  and ((unlock_at is not null and unlock_at <= now()) or released_at is not null)
);
drop policy if exists keys_delete on public.letter_keys;
create policy keys_delete on public.letter_keys for delete using (public.is_owner(family_id));

-- ---------- invites and keepers ----------
create or replace function public.invite_info(code text)
returns table (family_name text, inviter text, person_name text, role text)
language sql stable security definer set search_path = public as $$
  select f.name,
         coalesce((select o.display_name from members o where o.family_id = f.id and o.role = 'owner' limit 1), f.name),
         m.display_name, m.role
  from members m join families f on f.id = m.family_id
  where m.invite_code = code and m.status = 'invited';
$$;

create or replace function public.accept_invite(code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare fid uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  update members set user_id = auth.uid(), status = 'active', joined_at = now(), invite_code = null
   where invite_code = code and status = 'invited'
     and not exists (select 1 from members x where x.family_id = members.family_id and x.user_id = auth.uid())
  returning family_id into fid;
  if fid is null then raise exception 'This invite link has already been used or is no longer valid.'; end if;
  return fid;
end $$;

-- a keeper confirms a life moment; the letter key is released and the letter marked as released
create or replace function public.release_letter(fid uuid, lid text) returns void
language plpgsql security definer set search_path = public as $$
declare k letter_keys;
begin
  select * into k from letter_keys where family_id = fid and letter_id = lid;
  if k is null then raise exception 'Letter not found.'; end if;
  if k.keeper is null or k.keeper <> my_person(fid) then raise exception 'Only this letter''s keeper can release it.'; end if;
  update letter_keys set released_at = now() where family_id = fid and letter_id = lid;
  update records set data = jsonb_set(data, '{released}', 'true'::jsonb) where family_id = fid and store = 'letters' and id = lid;
end $$;

-- ---------- photos, videos and voice ----------
insert into storage.buckets (id, name, public) values ('media', 'media', false) on conflict (id) do nothing;

drop policy if exists media_select on storage.objects;
create policy media_select on storage.objects for select using (
  bucket_id = 'media'
  and (public.is_owner(((storage.foldername(name))[1])::uuid) or public.is_member(((storage.foldername(name))[1])::uuid))
);
drop policy if exists media_insert on storage.objects;
create policy media_insert on storage.objects for insert with check (
  bucket_id = 'media'
  and (public.is_owner(((storage.foldername(name))[1])::uuid) or public.is_member(((storage.foldername(name))[1])::uuid))
);
drop policy if exists media_update on storage.objects;
create policy media_update on storage.objects for update using (
  bucket_id = 'media' and public.is_owner(((storage.foldername(name))[1])::uuid)
);

-- ---------- privileges ----------
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.families, public.members, public.records, public.letter_keys to authenticated;
grant execute on function public.invite_info(text) to anon, authenticated;
grant execute on function public.accept_invite(text), public.release_letter(uuid, text) to authenticated;
grant execute on function public.is_owner(uuid), public.is_member(uuid), public.my_person(uuid) to authenticated;
