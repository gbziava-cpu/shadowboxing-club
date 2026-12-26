export type Role = 'member' | 'owner';

export interface User { id: string; name: string; email: string; role: Role }

export interface Member {
  id: string;
  name: string;
  email: string;
  planId: string | null;
  expiresAt: string | null; // ISO date; membership is active while in the future
  joinedAt: string;
  banned: boolean;
}

export interface Plan { id: string; name: string; price: number; days: number; perks: string[] }

export interface GymClass {
  id: string;
  title: string;
  coach: string;
  start: string; // ISO
  durationMin: number;
  capacity: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  emoji: string;
}

export interface CartItem { productId: string; qty: number }

export interface Payment {
  id: string;
  memberId: string;
  kind: 'plan' | 'shop';
  description: string;
  amount: number;
  at: string;
}

export interface Message { id: string; channel: string; userId: string; userName: string; text: string; at: string }
export interface CheckIn { id: string; memberId: string; at: string }
export interface Announcement { id: string; title: string; body: string; at: string }

export interface Fight {
  id: string;
  title: string;
  fighters: string;
  date: string;
  venue: string;
  result: string;
  story: string;
  lesson: string;
}

export interface Track { id: string; title: string; artist: string }

export interface State {
  user: User | null;
  members: Member[];
  plans: Plan[];
  classes: GymClass[];
  bookings: Record<string, string[]>; // classId -> memberIds
  reminders: Record<string, string>; // classId -> local notification id (this device)
  products: Product[];
  cart: CartItem[];
  payments: Payment[];
  messages: Message[];
  checkIns: CheckIn[];
  announcements: Announcement[];
  fights: Fight[];
  playlist: Track[];
}
