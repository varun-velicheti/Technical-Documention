\set ON_ERROR_STOP 0
\pset tuples_only on
\pset format unaligned
create or replace function pg_temp.as_user(u text) returns void language plpgsql as $$ begin perform set_config('request.jwt.claim.sub', u, false); execute 'set role authenticated'; end $$;
-- OWNER creates family, members, records, keys
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
insert into families (id, name, owner_id) values ('11111111-1111-1111-1111-111111111111', 'Menon family', auth.uid());
insert into members (family_id, user_id, person_id, display_name, role, status, invite_code) values ('11111111-1111-1111-1111-111111111111', auth.uid(), 'me', 'Raghav Menon', 'owner', 'active', null);
insert into members (family_id, person_id, display_name, role, invite_code) values
 ('11111111-1111-1111-1111-111111111111', 'p_aarav', 'Aarav Menon', 'family', 'code-aarav'),
 ('11111111-1111-1111-1111-111111111111', 'p_lakshmi', 'Lakshmi Menon', 'keeper', 'code-lakshmi'),
 ('11111111-1111-1111-1111-111111111111', 'p_diya', 'Diya Menon', 'family', 'code-diya');
insert into records (family_id, store, id, data, visible_to) values
 ('11111111-1111-1111-1111-111111111111','events','e_all','{"title":"for everyone"}',null),
 ('11111111-1111-1111-1111-111111111111','events','e_aarav','{"title":"only aarav"}','{p_aarav}'),
 ('11111111-1111-1111-1111-111111111111','events','e_me','{"title":"only me"}','{}'),
 ('11111111-1111-1111-1111-111111111111','letters','l_aarav','{"to":"p_aarav","sealed":"x"}',null),
 ('11111111-1111-1111-1111-111111111111','letters','l_diya','{"to":"p_diya","sealed":"x"}',null),
 ('11111111-1111-1111-1111-111111111111','letters','l_all','{"to":"all","sealed":"x"}',null),
 ('11111111-1111-1111-1111-111111111111','letters','l_meera','{"to":"p_aarav","sealed":"x","unlock":{"type":"milestone","keeper":"p_lakshmi"}}',null),
 ('11111111-1111-1111-1111-111111111111','gifts','g_diya','{"title":"gift"}','{p_diya}');
insert into letter_keys values
 ('11111111-1111-1111-1111-111111111111','l_aarav','p_aarav', now() - interval '1 day', null, null, 'KEY-AARAV-DUE'),
 ('11111111-1111-1111-1111-111111111111','l_all','all', now() + interval '3 years', null, null, 'KEY-ALL-FUTURE'),
 ('11111111-1111-1111-1111-111111111111','l_meera','p_aarav', null, 'p_lakshmi', null, 'KEY-MILESTONE');
select 'T01 owner sees all records (8): ' || count(*) from records;
select 'T02 owner cannot read any letter key (0): ' || count(*) from letter_keys;
select 'T03 owner sees 4 members: ' || count(*) from members;
reset role;
-- ANON can see invite info but nothing else
set role anon; select set_config('request.jwt.claim.sub','',false);
select 'T04 invite_info for anon: ' || family_name || ' / ' || inviter || ' / ' || person_name from invite_info('code-aarav');
select 'T05 anon reading records is refused: ' || count(*) from records;
reset role;
-- STRANGER can't accept nothing / sees nothing
select pg_temp.as_user('00000000-0000-0000-0000-00000000000d');
select 'T06 stranger sees records (0): ' || count(*) from records;
select 'T07 stranger sees families (0): ' || count(*) from families;
select 'T08 stranger sees invite codes via members (0): ' || count(*) from members;
reset role;
-- AARAV accepts invite
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select 'T09 aarav before accepting sees (0): ' || count(*) from records;
select 'T10 accept returns family: ' || accept_invite('code-aarav');
select 'T11 reuse of same invite fails: ' || accept_invite('code-aarav');
reset role; select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select 'T12 aarav sees (e_all,e_aarav,l_aarav,l_all,l_meera): ' || string_agg(id, ',' order by id) from records;
select 'T13 aarav keys: ' || coalesce(string_agg(letter_id || '=' || key, ','), 'none') from letter_keys;
insert into records (family_id, store, id, data) values ('11111111-1111-1111-1111-111111111111','events','e_by_aarav','{"title":"my side","toldBy":"p_aarav"}');
select 'T14 aarav added own memory: ' || count(*) from records where id='e_by_aarav';
insert into records (family_id, store, id, data) values ('11111111-1111-1111-1111-111111111111','events','e_fake','{"title":"pretend","toldBy":"p_diya"}');
insert into records (family_id, store, id, data) values ('11111111-1111-1111-1111-111111111111','heirlooms','h_x','{"name":"x"}');
update records set data = '{"title":"hacked"}' where id = 'e_all';
select 'T15 e_all unchanged by aarav: ' || (data->>'title') from records where id='e_all';
insert into letter_keys values ('11111111-1111-1111-1111-111111111111','l_x','p_aarav', now(), null, null, 'x');
select 'T16 aarav cannot release a letter he does not keep: ';
select release_letter('11111111-1111-1111-1111-111111111111','l_meera');
insert into members (family_id, person_id, display_name) values ('11111111-1111-1111-1111-111111111111','p_x','Intruder');
reset role;
-- LAKSHMI (keeper) accepts and releases the milestone letter
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
select 'T17 lakshmi joins: ' || accept_invite('code-lakshmi');
reset role; select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
select 'T18 lakshmi sees l_all and the letter she keeps (l_all,l_meera): ' || coalesce(string_agg(id, ',' order by id), 'none') from records where store='letters';
select 'T19 keeper releases: ' || coalesce(release_letter('11111111-1111-1111-1111-111111111111','l_meera')::text, 'ok');
reset role;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select 'T20 aarav keys after release: ' || string_agg(letter_id || '=' || key, ',' order by letter_id) from letter_keys;
select 'T21 letter marked released: ' || (data->>'released') from records where id='l_meera';
reset role;
-- storage
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
insert into storage.objects (bucket_id, name) values ('media', '11111111-1111-1111-1111-111111111111/blob_1');
reset role; select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select 'T22 aarav can see family media: ' || count(*) from storage.objects;
reset role; select pg_temp.as_user('00000000-0000-0000-0000-00000000000d');
select 'T23 stranger sees media (0): ' || count(*) from storage.objects;
insert into storage.objects (bucket_id, name) values ('media', '11111111-1111-1111-1111-111111111111/evil');
reset role;
-- DIYA has not accepted: owner revokes nothing; diya sees gift only after joining
select pg_temp.as_user('00000000-0000-0000-0000-00000000000e');
select 'T24 diya joins: ' || accept_invite('code-diya');
reset role; select pg_temp.as_user('00000000-0000-0000-0000-00000000000e');
select 'T25 diya sees (e_all,e_by_aarav,g_diya,l_all,l_diya): ' || string_agg(id, ',' order by id) from records;
reset role;
