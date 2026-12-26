import { State, GymClass } from '../store/types';

export const uid = () => Math.random().toString(36).slice(2, 10);

const at = (daysFromNow: number, h: number, m = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};
const inDays = (n: number) => new Date(Date.now() + n * 86400000).toISOString();

const TEMPLATES: [string, string, number, number][] = [
  ['Boxing Fundamentals', 'Coach Alex', 8, 60],
  ['Conditioning Circuit', 'Coach Maya', 12, 45],
  ['Pad Work & Combos', 'Coach Sam', 18, 60],
  ['Sparring Night', 'Coach Alex', 20, 90],
];

function weekOfClasses(): GymClass[] {
  const list: GymClass[] = [];
  for (let d = 0; d < 7; d++) {
    TEMPLATES.forEach(([title, coach, hour, durationMin], i) => {
      if (title === 'Sparring Night' && d % 2 === 1) return; // sparring every other day
      list.push({ id: uid(), title, coach, start: at(d, hour), durationMin, capacity: i === 3 ? 12 : 20 });
    });
  }
  return list;
}

export function seed(): State {
  return {
    user: null,
    members: [
      { id: 'm1', name: 'Luka B.', email: 'luka@example.com', planId: 'monthly', expiresAt: inDays(18), joinedAt: inDays(-120), banned: false },
      { id: 'm2', name: 'Nino K.', email: 'nino@example.com', planId: 'yearly', expiresAt: inDays(240), joinedAt: inDays(-300), banned: false },
      { id: 'm3', name: 'Dato M.', email: 'dato@example.com', planId: 'monthly', expiresAt: inDays(-3), joinedAt: inDays(-60), banned: false },
    ],
    plans: [
      { id: 'drop', name: 'Day Pass', price: 15, days: 1, perks: ['One day of open gym', 'Any one group class'] },
      { id: 'monthly', name: 'Monthly', price: 79, days: 30, perks: ['Unlimited open gym', 'Unlimited group classes', 'Community chat'] },
      { id: 'quarter', name: '3 Months', price: 209, days: 90, perks: ['Everything in Monthly', '10% off shop'] },
      { id: 'yearly', name: 'Yearly', price: 749, days: 365, perks: ['Everything in 3 Months', '2 personal sessions', 'Free hand wraps'] },
    ],
    classes: weekOfClasses(),
    bookings: {},
    reminders: {},
    products: [
      { id: 'p1', name: 'Pro Boxing Gloves 14oz', category: 'Gloves', price: 89, stock: 12, emoji: '🥊' },
      { id: 'p2', name: 'Hand Wraps 4.5m', category: 'Wraps', price: 12, stock: 40, emoji: '🩹' },
      { id: 'p3', name: 'Gel Mouth Guard', category: 'Protection', price: 18, stock: 25, emoji: '🦷' },
      { id: 'p4', name: 'Sparring Headgear', category: 'Protection', price: 65, stock: 8, emoji: '⛑️' },
      { id: 'p5', name: 'Speed Jump Rope', category: 'Training', price: 22, stock: 30, emoji: '➰' },
      { id: 'p6', name: 'Focus Mitts (pair)', category: 'Training', price: 49, stock: 10, emoji: '🧤' },
      { id: 'p7', name: 'Boxing Shoes', category: 'Apparel', price: 110, stock: 6, emoji: '👟' },
      { id: 'p8', name: 'Club T-Shirt', category: 'Apparel', price: 25, stock: 50, emoji: '👕' },
    ],
    cart: [],
    payments: [
      { id: uid(), memberId: 'm1', kind: 'plan', description: 'Monthly membership', amount: 79, at: inDays(-12) },
      { id: uid(), memberId: 'm2', kind: 'plan', description: 'Yearly membership', amount: 749, at: inDays(-125) },
      { id: uid(), memberId: 'm1', kind: 'shop', description: 'Hand Wraps 4.5m ×2', amount: 24, at: inDays(-2) },
    ],
    messages: [
      { id: uid(), channel: 'general', userId: 'm2', userName: 'Nino K.', text: 'Who is coming to pad work tonight? 🥊', at: inDays(-0.1) },
      { id: uid(), channel: 'general', userId: 'm1', userName: 'Luka B.', text: "I'll be there!", at: inDays(-0.09) },
      { id: uid(), channel: 'sparring', userId: 'm1', userName: 'Luka B.', text: 'Looking for a 70kg sparring partner on Thursday.', at: inDays(-1) },
    ],
    checkIns: [],
    announcements: [
      { id: uid(), title: 'Welcome to the new app!', body: 'Book classes, show your QR pass at the door and shop gear right here.', at: inDays(-1) },
    ],
    fights: [
      {
        id: 'f1', title: 'The Rumble in the Jungle', fighters: 'Muhammad Ali vs George Foreman',
        date: '30 Oct 1974', venue: 'Kinshasa, Zaire', result: 'Ali by KO, round 8',
        story: 'Foreman was the younger, heavier hitter and the big favourite. Ali leaned on the ropes and let Foreman throw power shots at his arms and body for round after round, taunting him the whole time. By the eighth round Foreman was exhausted, and Ali dropped him with a fast right-hand combination.',
        lesson: 'Rope-a-dope: a tight guard and good ring IQ can drain a stronger puncher. Make the other fighter work and save your energy for the opening.',
      },
      {
        id: 'f2', title: 'The Thrilla in Manila', fighters: 'Muhammad Ali vs Joe Frazier III',
        date: '1 Oct 1975', venue: 'Quezon City, Philippines', result: "Ali by RTD, after round 14",
        story: "The third fight of their rivalry, fought in brutal heat. Frazier's relentless pressure and left hook hurt Ali in the middle rounds, then Ali took over late. Frazier's eyes were nearly swollen shut, and his trainer Eddie Futch stopped the fight before the 15th.",
        lesson: 'Conditioning and willpower decide close fights. It also shows that a good corner protects its fighter.',
      },
      {
        id: 'f3', title: 'The War', fighters: 'Marvin Hagler vs Thomas Hearns',
        date: '15 Apr 1985', venue: 'Las Vegas, USA', result: 'Hagler by TKO, round 3',
        story: 'Possibly the most intense first round in boxing history. Both men threw bombs from the opening bell. Hagler was cut badly, so he pushed forward even harder before the referee could stop it, and he finished Hearns in the third.',
        lesson: 'Pressure and a solid chin can beat reach and speed. When time is against you, commit fully.',
      },
      {
        id: 'f4', title: 'The Biggest Upset', fighters: 'James "Buster" Douglas vs Mike Tyson',
        date: '11 Feb 1990', venue: 'Tokyo, Japan', result: 'Douglas by KO, round 10',
        story: 'Tyson was undefeated and Douglas was a huge underdog. Douglas used his height and a stiff jab to keep Tyson at range all night. He survived a knockdown in the 8th, and in the 10th an uppercut and a combination ended it.',
        lesson: 'The jab is the most important punch in boxing. Distance control beats raw power.',
      },
      {
        id: 'f5', title: 'Gatti–Ward I', fighters: 'Arturo Gatti vs Micky Ward',
        date: '18 May 2002', venue: 'Uncasville, USA', result: 'Ward by majority decision',
        story: "Ten rounds of non-stop action. Round 9 is often called the round of the century: Ward dropped Gatti with a left hook to the body, and both fighters nearly collapsed trading punches before the bell.",
        lesson: 'Body shots pay off. A hook to the liver can change a fight in a single punch.',
      },
      {
        id: 'f6', title: 'Corrales–Castillo I', fighters: 'Diego Corrales vs José Luis Castillo',
        date: '7 May 2005', venue: 'Las Vegas, USA', result: 'Corrales by TKO, round 10',
        story: 'An inside war from start to finish. In the 10th round Corrales was knocked down twice and looked finished. He got up, landed a right hand that hurt Castillo, and won by stoppage moments later.',
        lesson: 'Never stop fighting until the referee says so. Composure under fire wins fights.',
      },
    ],
    playlist: [
      { id: uid(), title: 'Eye of the Tiger', artist: 'Survivor' },
      { id: uid(), title: 'Gonna Fly Now', artist: 'Bill Conti' },
      { id: uid(), title: 'Lose Yourself', artist: 'Eminem' },
      { id: uid(), title: "Till I Collapse", artist: 'Eminem' },
      { id: uid(), title: 'Remember the Name', artist: 'Fort Minor' },
      { id: uid(), title: "X Gon' Give It to Ya", artist: 'DMX' },
      { id: uid(), title: 'Stronger', artist: 'Kanye West' },
      { id: uid(), title: "Can't Be Touched", artist: 'Roy Jones Jr.' },
    ],
  };
}

export { weekOfClasses };
