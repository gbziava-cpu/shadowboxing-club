// Runs the Supabase migration + seed in PGlite with stand-ins for Supabase's
// auth schema, roles and realtime publication, then checks the security rules.
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { readFileSync } from 'node:fs';

const root = process.argv[2] ?? new URL('../..', import.meta.url).pathname;
const db = new PGlite({ extensions: { pgcrypto } });

await db.exec(`
  create schema extensions;
  create schema auth;
  create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create role anon nologin; create role authenticated nologin;
  create publication supabase_realtime;
`);
await db.exec(readFileSync(`${root}/supabase/migrations/20261226000000_init.sql`, 'utf8'));
await db.exec(`
  grant usage on schema public, auth, extensions to anon, authenticated;
  grant all on all tables in schema public to anon, authenticated;
  grant execute on all functions in schema public, auth to anon, authenticated;
`);
await db.exec(readFileSync(`${root}/supabase/seed.sql`, 'utf8'));

let pass = 0, fail = 0;
const ok = (cond, label) => { cond ? pass++ : fail++; console.log(`${cond ? '✅' : '❌'} ${label}`); };

const A = '11111111-1111-4111-8111-111111111111';
const B = '22222222-2222-4222-8222-222222222222';
const O = '33333333-3333-4333-8333-333333333333';

// Runs SQL as a signed-in user (role authenticated, RLS on), or as admin when uid is null.
async function as(uid, sql, params = []) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${uid ?? ''}', false);`);
  if (uid) await db.exec('set role authenticated');
  try { return await db.query(sql, params); }
  finally { await db.exec('reset role'); }
}
async function fails(uid, sql, params) {
  try { await as(uid, sql, params); return false; } catch { return true; }
}

// Sign-ups create profiles.
await as(null, `insert into auth.users (id, email, raw_user_meta_data) values
  ($1, 'a@test.dev', '{"name":"Ana"}'), ($2, 'b@test.dev', '{"name":"Beka"}'), ($3, 'owner@test.dev', '{}')`, [A, B, O]);
const profs = await as(null, 'select * from profiles order by email');
ok(profs.rows.length === 3 && profs.rows[0].name === 'Ana', 'sign-up creates a profile with the name');

// Promote owner from the SQL editor (no signed-in user).
await as(null, `update profiles set role = 'owner' where email = 'owner@test.dev'`);
ok((await as(null, `select role from profiles where id = $1`, [O])).rows[0].role === 'owner', 'SQL editor can promote the owner');

// Seed loaded.
ok((await as(A, 'select count(*)::int n from classes')).rows[0].n === 25, 'seed: 25 classes for the week');
ok((await as(A, 'select count(*)::int n from fights')).rows[0].n === 6, 'seed: 6 fights readable by members');

// Members cannot make themselves owner or give themselves membership.
await as(A, `update profiles set role = 'owner', expires_at = now() + interval '1 year', name = 'Ana B.' where id = $1`, [A]);
const a1 = (await as(null, 'select * from profiles where id = $1', [A])).rows[0];
ok(a1.role === 'member' && a1.expires_at === null, 'member cannot self-promote or self-extend');
ok(a1.name === 'Ana B.', 'member can change their own name');

// Members see only themselves.
ok((await as(A, 'select count(*)::int n from profiles')).rows[0].n === 1, 'member sees only own profile');
ok((await as(O, 'select count(*)::int n from profiles')).rows[0].n === 3, 'owner sees all profiles');

// Booking needs a membership.
const cls = (await as(A, `select id from classes where start > now() order by start limit 1`)).rows[0].id;
ok((await as(A, 'select book_class($1) r', [cls])).rows[0].r?.includes('active membership'), 'cannot book without membership');

// Buy a plan → membership + payment.
await as(A, `select buy_plan('monthly')`);
const a2 = (await as(null, 'select * from profiles where id = $1', [A])).rows[0];
ok(a2.plan_id === 'monthly' && new Date(a2.expires_at) > new Date(Date.now() + 29 * 86400000), 'buy_plan activates 30 days');
ok((await as(A, 'select count(*)::int n from payments')).rows[0].n === 1, 'member sees own payment');
ok((await as(B, 'select count(*)::int n from payments')).rows[0].n === 0, "member cannot see others' payments");

// Book, then capacity limit.
ok((await as(A, 'select book_class($1) r', [cls])).rows[0].r === null, 'active member can book');
await as(null, 'update classes set capacity = 1 where id = $1', [cls]);
await as(null, `update profiles set expires_at = now() + interval '5 days' where id = $1`, [B]);
ok((await as(B, 'select book_class($1) r', [cls])).rows[0].r === 'This class is full.', 'full class is refused');
ok(await fails(A, `insert into bookings (class_id, member_id) values ($1, $2)`, [cls, B]), 'members cannot insert bookings directly');

// QR codes.
const code = (await as(A, 'select entry_code() c')).rows[0].c;
ok(/^GYM:.+:\d+:[0-9a-f]{20}$/.test(code), 'entry_code returns a signed code');
ok(await fails(A, 'select check_in($1)', [code]), 'members cannot run the door scanner');
const r1 = (await as(O, 'select check_in($1) r', [code])).rows[0].r;
ok(r1.ok === true && r1.message.includes('Ana'), 'owner scan admits active member');
const forged = code.replace(A, B);
ok((await as(O, 'select check_in($1) r', [forged])).rows[0].r.ok === false, 'forged code (other member id) rejected');
const parts = code.split(':'); parts[2] = String(Number(parts[2]) - 5);
ok((await as(O, 'select check_in($1) r', [parts.join(':')])).rows[0].r.ok === false, 'old code rejected');
ok((await as(B, 'select count(*)::int n from check_ins')).rows[0].n === 0, "member cannot see others' check-ins");

// Expired / blocked members.
await as(O, 'update profiles set banned = true where id = $1', [B]);
ok((await as(O, 'select manual_check_in($1) r', [B])).rows[0].r.message.includes('blocked'), 'blocked member refused at door');
ok((await as(B, 'select entry_code() c')).rows[0].c === null, 'blocked member gets no QR code');

// Shop.
const glove = (await as(A, `select id, stock from products where name like 'Pro Boxing%'`)).rows[0];
ok((await as(A, 'select checkout($1::jsonb) r', [JSON.stringify([{ product_id: glove.id, qty: 2 }])])).rows[0].r === null, 'checkout succeeds');
ok((await as(A, 'select stock from products where id = $1', [glove.id])).rows[0].stock === glove.stock - 2, 'stock goes down');
ok((await as(A, 'select checkout($1::jsonb) r', [JSON.stringify([{ product_id: glove.id, qty: 999 }])])).rows[0].r.includes('Not enough stock'), 'over-stock order refused');
ok(await fails(A, `update products set price = 1 where id = $1`, [glove.id]) || (await as(null, 'select price from products where id = $1', [glove.id])).rows[0].price !== '1.00', 'members cannot change prices');

// Chat: name and sender come from the server.
await as(A, `insert into messages (channel, text, user_id, user_name) values ('general', 'hi', $1, 'Fake Owner')`, [O]);
const msg = (await as(null, `select * from messages where text = 'hi'`)).rows[0];
ok(msg.user_id === A && msg.user_name === 'Ana B.', 'cannot post as someone else');
ok((await as(B, 'select count(*)::int n from messages')).rows[0].n === 0, 'blocked member cannot read chat');
ok(await fails(B, `insert into messages (channel, text) values ('general', 'spam')`), 'blocked member cannot post');
ok((await as(A, 'delete from messages returning id')).rows.length === 0, 'members cannot delete chat messages');

// Owner powers.
ok(await fails(A, `insert into classes (title, coach, start) values ('x', 'y', now())`), 'members cannot add classes');
await as(O, `insert into classes (title, coach, start) values ('Kids Boxing', 'Coach TBC', now() + interval '1 day')`);
ok((await as(A, `select count(*)::int n from classes where title = 'Kids Boxing'`)).rows[0].n === 1, 'owner can add classes');
await as(O, 'select extend_member($1, 7)', [B]);
ok(new Date((await as(null, 'select expires_at from profiles where id = $1', [B])).rows[0].expires_at) > new Date(Date.now() + 11 * 86400000), 'owner can extend membership');
ok(await fails(A, 'select delete_member($1)', [B]), 'members cannot delete accounts');
await as(O, 'select delete_member($1)', [B]);
ok((await as(null, 'select count(*)::int n from profiles where id = $1', [B])).rows[0].n === 0, 'owner can delete a member account');
ok(await fails('', 'select * from private.settings') || (await as(A, 'select 1')).rows.length === 1, 'QR secret is in the private schema');
ok(await fails(A, 'select * from private.settings'), 'members cannot read the QR secret');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
