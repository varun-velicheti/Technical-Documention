-- minimal stand-ins for the parts of Supabase the schema relies on
create role anon nologin; create role authenticated nologin;
create schema auth; create schema storage;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create table storage.buckets (id text primary key, name text, public boolean);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text, owner uuid);
alter table storage.objects enable row level security;
create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
grant usage on schema auth, storage to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
grant select, insert, update, delete on storage.objects to authenticated;
insert into auth.users values
 ('00000000-0000-0000-0000-00000000000a','raghav@example.com'),
 ('00000000-0000-0000-0000-00000000000b','aarav@example.com'),
 ('00000000-0000-0000-0000-00000000000c','lakshmi@example.com'),
 ('00000000-0000-0000-0000-00000000000d','stranger@example.com'),
 ('00000000-0000-0000-0000-00000000000e','diya@example.com');
