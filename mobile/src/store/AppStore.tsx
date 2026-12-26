// All app data lives here. Two modes:
//  • Backend mode (Supabase keys set): real accounts and a shared database.
//  • Demo mode (no keys): sample data saved on this phone only.
// Screens use the same actions in both modes.
import React, { createContext, useContext, useEffect, useRef, useState, ReactNode } from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { State, Role, Member, GymClass, Product, Plan, Fight } from './types';
import { seed, uid } from '../data/seed';
import { scheduleClassReminder, cancelReminder, notifyNow } from '../lib/notifications';
import { makeEntryCode, readEntryCode } from '../lib/qr';
import { supabase, backendEnabled } from '../lib/supabase';
import { loadRemote } from './remote';

const DEMO_KEY = 'gym-app-state-v1';
const LOCAL_KEY = 'gym-app-local-v1'; // cart + reminders, kept on the phone in backend mode

export const isActive = (m?: Member | null) => !!m?.expiresAt && new Date(m.expiresAt) > new Date() && !m.banned;

type Result = { ok: boolean; message: string };

const blank = (): State => ({
  user: null, members: [], plans: [], classes: [], bookings: {}, reminders: {}, products: [], cart: [],
  payments: [], messages: [], checkIns: [], announcements: [], fights: [], playlist: [],
});

function useAppState() {
  const [state, setState] = useState<State | null>(null);
  const remote = backendEnabled;
  const [ready, setReady] = useState(!remote); // backend mode: wait for the saved sign-in
  const sb = supabase!;
  const alive = useRef(true);

  const refresh = async () => {
    try {
      const data = await loadRemote();
      if (alive.current) setState((s) => ({ ...(s ?? blank()), ...data }));
    } catch (e: any) {
      if (alive.current) setState((s) => s ?? blank());
      console.warn('Could not load data:', e?.message);
    }
    if (alive.current) setReady(true);
  };

  // ---------- load + save ----------
  useEffect(() => {
    alive.current = true;
    if (!remote) {
      AsyncStorage.getItem(DEMO_KEY)
        .then((raw) => setState(raw ? JSON.parse(raw) : seed()))
        .catch(() => setState(seed()));
      return () => { alive.current = false; };
    }

    AsyncStorage.getItem(LOCAL_KEY)
      .then((raw) => setState((s) => ({ ...(s ?? blank()), ...(raw ? JSON.parse(raw) : {}) })))
      .finally(refresh);

    const { data: authSub } = sb.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') refresh();
    });
    // Live chat and announcements for everyone.
    const channel = sb
      .channel('live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, refresh)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'announcements' }, (payload: any) => {
        refresh();
        notifyNow(`📣 ${payload.new?.title ?? 'New announcement'}`, payload.new?.body ?? '');
      })
      .subscribe();

    return () => {
      alive.current = false;
      authSub.subscription.unsubscribe();
      sb.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    if (!state) return;
    const save = remote ? { cart: state.cart, reminders: state.reminders } : state;
    AsyncStorage.setItem(remote ? LOCAL_KEY : DEMO_KEY, JSON.stringify(save)).catch(() => {});
  }, [state]);

  const set = (fn: (s: State) => State) => setState((s) => (s ? fn(s) : s));
  const s = state as State;
  const me = s?.user ? s.members.find((m) => m.id === s.user!.id) ?? null : null;

  /** Runs a backend call, shows its error, then reloads data. Returns the error text or null. */
  const run = async (call: PromiseLike<{ error: any; data?: any }>): Promise<string | null> => {
    const { error } = await call;
    if (error) {
      Alert.alert('Something went wrong', error.message);
      return error.message;
    }
    await refresh();
    return null;
  };

  const actions = {
    mode: remote ? ('backend' as const) : ('demo' as const),
    refresh,

    // ---------- auth ----------
    /** Demo mode only: sign in with no password. */
    demoLogin(name: string, email: string, role: Role) {
      email = email.trim().toLowerCase();
      if (role === 'owner') {
        set((st) => ({ ...st, user: { id: 'owner', name: name || 'Owner', email, role } }));
        return;
      }
      set((st) => {
        let member = st.members.find((m) => m.email === email);
        const members = [...st.members];
        if (!member) {
          member = { id: uid(), name: name || email.split('@')[0], email, planId: null, expiresAt: null, joinedAt: new Date().toISOString(), banned: false };
          members.push(member);
        }
        return { ...st, members, user: { id: member.id, name: member.name, email, role } };
      });
    },
    async signIn(email: string, password: string): Promise<string | null> {
      const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
      return error ? error.message : null;
    },
    async signUp(name: string, email: string, password: string): Promise<string | null> {
      const { data, error } = await sb.auth.signUp({ email: email.trim(), password, options: { data: { name: name.trim() } } });
      if (error) return error.message;
      if (!data.session) return 'Account created. Check your email to confirm it, then sign in.';
      return null;
    },
    async resetPassword(email: string): Promise<string> {
      const { error } = await sb.auth.resetPasswordForEmail(email.trim());
      return error ? error.message : 'If that email has an account, a reset link is on its way.';
    },
    async logout() {
      if (remote) await sb.auth.signOut();
      set((st) => ({ ...st, user: null, cart: [] }));
    },

    // ---------- membership ----------
    async buyPlan(planId: string): Promise<string | null> {
      if (remote) return run(sb.rpc('buy_plan', { p_plan: planId }));
      set((st) => {
        const plan = st.plans.find((p) => p.id === planId)!;
        const members = st.members.map((m) => {
          if (m.id !== st.user?.id) return m;
          const base = isActive(m) ? new Date(m.expiresAt!).getTime() : Date.now();
          return { ...m, planId, expiresAt: new Date(base + plan.days * 86400000).toISOString() };
        });
        const payment = { id: uid(), memberId: st.user!.id, kind: 'plan' as const, description: `${plan.name} membership`, amount: plan.price, at: new Date().toISOString() };
        return { ...st, members, payments: [payment, ...st.payments] };
      });
      return null;
    },

    /** The text inside the member's entrance QR code. */
    async entryCode(): Promise<string | null> {
      if (remote) {
        const { data, error } = await sb.rpc('entry_code');
        return error ? null : data;
      }
      return me ? makeEntryCode(me.id) : null;
    },

    // ---------- classes ----------
    async book(classId: string): Promise<string | null> {
      const c = s.classes.find((x) => x.id === classId);
      if (!c || !s.user) return 'Class not found.';
      if (remote) {
        const { data, error } = await sb.rpc('book_class', { p_class: classId });
        if (error) return error.message;
        if (data) return data;
      } else {
        if (!isActive(me)) return 'You need an active membership to book classes.';
        const booked = s.bookings[classId] ?? [];
        if (booked.length >= c.capacity && !booked.includes(s.user.id)) return 'This class is full.';
      }
      const reminderId = await scheduleClassReminder(c.title, c.start);
      set((st) => ({
        ...st,
        bookings: remote ? st.bookings : { ...st.bookings, [classId]: [...new Set([...(st.bookings[classId] ?? []), st.user!.id])] },
        reminders: reminderId ? { ...st.reminders, [classId]: reminderId } : st.reminders,
      }));
      if (remote) await refresh();
      return null;
    },
    async cancelBooking(classId: string) {
      await cancelReminder(s.reminders[classId]);
      set((st) => {
        const { [classId]: _, ...reminders } = st.reminders;
        return { ...st, reminders, bookings: remote ? st.bookings : { ...st.bookings, [classId]: (st.bookings[classId] ?? []).filter((id) => id !== st.user?.id) } };
      });
      if (remote) await run(sb.from('bookings').delete().eq('class_id', classId).eq('member_id', s.user!.id));
    },

    // ---------- shop ----------
    addToCart(productId: string) {
      set((st) => {
        const existing = st.cart.find((c) => c.productId === productId);
        const cart = existing ? st.cart.map((c) => (c.productId === productId ? { ...c, qty: c.qty + 1 } : c)) : [...st.cart, { productId, qty: 1 }];
        return { ...st, cart };
      });
    },
    changeQty(productId: string, delta: number) {
      set((st) => ({ ...st, cart: st.cart.map((c) => (c.productId === productId ? { ...c, qty: c.qty + delta } : c)).filter((c) => c.qty > 0) }));
    },
    async checkout(): Promise<string | null> {
      if (remote) {
        const { data, error } = await sb.rpc('checkout', { p_items: s.cart.map((c) => ({ product_id: c.productId, qty: c.qty })) });
        if (error) return error.message;
        if (data) return data;
        set((st) => ({ ...st, cart: [] }));
        await refresh();
        return null;
      }
      for (const item of s.cart) {
        const p = s.products.find((x) => x.id === item.productId);
        if (!p || p.stock < item.qty) return `Not enough stock for ${p?.name ?? 'an item'}.`;
      }
      set((st) => {
        const lines = st.cart.map((c) => ({ ...c, p: st.products.find((x) => x.id === c.productId)! }));
        const total = lines.reduce((sum, l) => sum + l.p.price * l.qty, 0);
        const description = lines.map((l) => `${l.p.name} ×${l.qty}`).join(', ');
        const products = st.products.map((p) => {
          const l = lines.find((x) => x.productId === p.id);
          return l ? { ...p, stock: p.stock - l.qty } : p;
        });
        const payment = { id: uid(), memberId: st.user!.id, kind: 'shop' as const, description, amount: total, at: new Date().toISOString() };
        return { ...st, products, cart: [], payments: [payment, ...st.payments] };
      });
      return null;
    },

    // ---------- community ----------
    async sendMessage(channel: string, text: string) {
      if (!text.trim() || !s.user) return;
      if (remote) {
        await run(sb.from('messages').insert({ channel, text: text.trim() }));
        return;
      }
      set((st) => ({
        ...st,
        messages: [...st.messages, { id: uid(), channel, userId: st.user!.id, userName: st.user!.name, text: text.trim(), at: new Date().toISOString() }],
      }));
    },

    // ---------- entrance ----------
    /** Door scanner: check a scanned QR code. */
    async checkInCode(code: string): Promise<Result> {
      if (remote) {
        const { data, error } = await sb.rpc('check_in', { p_code: code });
        if (error) return { ok: false, message: error.message };
        refresh();
        return data as Result;
      }
      const memberId = readEntryCode(code);
      return memberId ? actions.checkIn(memberId) : { ok: false, message: 'Invalid or expired QR code.' };
    },
    /** Manual check-in by member id. */
    async checkIn(memberId: string): Promise<Result> {
      if (remote) {
        const { data, error } = await sb.rpc('manual_check_in', { p_member: memberId });
        if (error) return { ok: false, message: error.message };
        refresh();
        return data as Result;
      }
      const m = s.members.find((x) => x.id === memberId);
      if (!m) return { ok: false, message: 'Unknown member.' };
      if (m.banned) return { ok: false, message: `${m.name} is blocked.` };
      if (!isActive(m)) return { ok: false, message: `${m.name}: membership expired.` };
      set((st) => ({ ...st, checkIns: [{ id: uid(), memberId, at: new Date().toISOString() }, ...st.checkIns] }));
      return { ok: true, message: `Welcome, ${m.name}!` };
    },

    // ---------- owner / admin ----------
    async addClass(c: Omit<GymClass, 'id'>) {
      if (remote) return void run(sb.from('classes').insert({ title: c.title, coach: c.coach, start: c.start, duration_min: c.durationMin, capacity: c.capacity }));
      set((st) => ({ ...st, classes: [...st.classes, { ...c, id: uid() }].sort((a, b) => a.start.localeCompare(b.start)) }));
    },
    async deleteClass(id: string) {
      if (remote) return void run(sb.from('classes').delete().eq('id', id));
      set((st) => ({ ...st, classes: st.classes.filter((c) => c.id !== id) }));
    },
    async addProduct(p: Omit<Product, 'id'>) {
      if (remote) return void run(sb.from('products').insert(p));
      set((st) => ({ ...st, products: [...st.products, { ...p, id: uid() }] }));
    },
    async updateProduct(id: string, patch: Partial<Product>) {
      if (remote) return void run(sb.from('products').update(patch).eq('id', id));
      set((st) => ({ ...st, products: st.products.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
    },
    async deleteProduct(id: string) {
      if (remote) return void run(sb.from('products').delete().eq('id', id));
      set((st) => ({ ...st, products: st.products.filter((p) => p.id !== id) }));
    },
    async setBanned(id: string, banned: boolean) {
      if (remote) return void run(sb.from('profiles').update({ banned }).eq('id', id));
      set((st) => ({ ...st, members: st.members.map((m) => (m.id === id ? { ...m, banned } : m)) }));
    },
    async extendMember(id: string, days: number) {
      if (remote) return void run(sb.rpc('extend_member', { p_member: id, p_days: days }));
      set((st) => ({
        ...st,
        members: st.members.map((m) => {
          if (m.id !== id) return m;
          const base = isActive(m) ? new Date(m.expiresAt!).getTime() : Date.now();
          return { ...m, expiresAt: new Date(base + days * 86400000).toISOString() };
        }),
      }));
    },
    async deleteMember(id: string) {
      if (remote) return void run(sb.rpc('delete_member', { p_member: id }));
      set((st) => ({ ...st, members: st.members.filter((m) => m.id !== id) }));
    },
    async updatePlan(id: string, patch: Partial<Plan>) {
      if (remote) return void run(sb.from('plans').update(patch).eq('id', id));
      set((st) => ({ ...st, plans: st.plans.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
    },
    async addAnnouncement(title: string, body: string) {
      if (remote) return void run(sb.from('announcements').insert({ title, body })); // members are notified live
      set((st) => ({ ...st, announcements: [{ id: uid(), title, body, at: new Date().toISOString() }, ...st.announcements] }));
      await notifyNow(title, body);
    },
    async deleteAnnouncement(id: string) {
      if (remote) return void run(sb.from('announcements').delete().eq('id', id));
      set((st) => ({ ...st, announcements: st.announcements.filter((a) => a.id !== id) }));
    },
    async deleteMessage(id: string) {
      if (remote) return void run(sb.from('messages').delete().eq('id', id));
      set((st) => ({ ...st, messages: st.messages.filter((m) => m.id !== id) }));
    },
    async addTrack(title: string, artist: string) {
      if (remote) return void run(sb.from('tracks').insert({ title, artist, sort: s.playlist.length + 1 }));
      set((st) => ({ ...st, playlist: [...st.playlist, { id: uid(), title, artist }] }));
    },
    async deleteTrack(id: string) {
      if (remote) return void run(sb.from('tracks').delete().eq('id', id));
      set((st) => ({ ...st, playlist: st.playlist.filter((t) => t.id !== id) }));
    },
    async addFight(f: Omit<Fight, 'id'>) {
      if (remote) return void run(sb.from('fights').insert({ ...f, sort: s.fights.length + 1 }));
      set((st) => ({ ...st, fights: [...st.fights, { ...f, id: uid() }] }));
    },
    async deleteFight(id: string) {
      if (remote) return void run(sb.from('fights').delete().eq('id', id));
      set((st) => ({ ...st, fights: st.fights.filter((f) => f.id !== id) }));
    },
    /** Demo mode only. */
    resetDemo() {
      set((st) => ({ ...seed(), user: st.user }));
    },
  };

  return { state, me, ready, ...actions };
}

type Store = ReturnType<typeof useAppState> & { state: State };
const Ctx = createContext<Store | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const store = useAppState();
  if (!store.state || !store.ready) return null; // still loading
  return <Ctx.Provider value={store as Store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore must be used inside AppProvider');
  return v;
}
