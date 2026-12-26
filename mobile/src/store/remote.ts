// Reads everything the signed-in user may see from Supabase and converts it to
// the app's State shape. Security rules on the server decide what comes back:
// members get their own profile/payments, the owner gets everyone's.
import { supabase } from '../lib/supabase';
import { State } from './types';

type Remote = Omit<State, 'cart' | 'reminders'>;

const empty: Remote = {
  user: null, members: [], plans: [], classes: [], bookings: {}, products: [], payments: [],
  messages: [], checkIns: [], announcements: [], fights: [], playlist: [],
};

export async function loadRemote(): Promise<Remote> {
  const sb = supabase!;
  const { data: auth } = await sb.auth.getSession();
  const uid = auth.session?.user.id;
  if (!uid) return empty;

  const since = new Date(Date.now() - 7 * 86400000).toISOString();
  const [profiles, plans, classes, bookings, products, payments, messages, checkIns, announcements, fights, tracks] = await Promise.all([
    sb.from('profiles').select('*').order('joined_at'),
    sb.from('plans').select('*').order('sort'),
    sb.from('classes').select('*').gte('start', since).order('start'),
    sb.from('bookings').select('class_id, member_id'),
    sb.from('products').select('*').order('name'),
    sb.from('payments').select('*').order('at', { ascending: false }).limit(300),
    sb.from('messages').select('*').order('at', { ascending: false }).limit(300),
    sb.from('check_ins').select('*').order('at', { ascending: false }).limit(300),
    sb.from('announcements').select('*').order('at', { ascending: false }).limit(50),
    sb.from('fights').select('*').order('sort'),
    sb.from('tracks').select('*').order('sort'),
  ]);

  const firstError = [profiles, plans, classes, bookings, products, payments, messages, checkIns, announcements, fights, tracks].find((r) => r.error);
  if (firstError?.error) throw new Error(firstError.error.message);

  const members = (profiles.data ?? []).map((p: any) => ({
    id: p.id, name: p.name, email: p.email, planId: p.plan_id, expiresAt: p.expires_at, joinedAt: p.joined_at, banned: p.banned, role: p.role,
  }));
  const me = members.find((m) => m.id === uid);

  const bookingMap: Record<string, string[]> = {};
  for (const b of bookings.data ?? []) (bookingMap[b.class_id] ??= []).push(b.member_id);

  return {
    user: me ? { id: me.id, name: me.name, email: me.email, role: me.role } : null,
    // The owner account is staff, not a paying member, so keep it out of member lists.
    members: members.filter((m) => m.role !== 'owner').map(({ role, ...m }) => m),
    plans: (plans.data ?? []).map((p: any) => ({ id: p.id, name: p.name, price: Number(p.price), days: p.days, perks: p.perks ?? [] })),
    classes: (classes.data ?? []).map((c: any) => ({ id: c.id, title: c.title, coach: c.coach, start: c.start, durationMin: c.duration_min, capacity: c.capacity })),
    bookings: bookingMap,
    products: (products.data ?? []).map((p: any) => ({ id: p.id, name: p.name, category: p.category, price: Number(p.price), stock: p.stock, emoji: p.emoji })),
    payments: (payments.data ?? []).map((p: any) => ({ id: p.id, memberId: p.member_id, kind: p.kind, description: p.description, amount: Number(p.amount), at: p.at })),
    messages: (messages.data ?? []).reverse().map((m: any) => ({ id: m.id, channel: m.channel, userId: m.user_id, userName: m.user_name, text: m.text, at: m.at })),
    checkIns: (checkIns.data ?? []).map((c: any) => ({ id: c.id, memberId: c.member_id, at: c.at })),
    announcements: (announcements.data ?? []).map((a: any) => ({ id: a.id, title: a.title, body: a.body, at: a.at })),
    fights: (fights.data ?? []).map((f: any) => ({ id: f.id, title: f.title, fighters: f.fighters, date: f.date, venue: f.venue, result: f.result, story: f.story, lesson: f.lesson })),
    playlist: (tracks.data ?? []).map((t: any) => ({ id: t.id, title: t.title, artist: t.artist })),
  };
}
