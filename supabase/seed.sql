-- Starter content. Run after the migration (SQL Editor → paste → Run).
-- ⚠ PLACEHOLDERS: plan prices, product prices/stock and coach names are examples.
-- Replace them with real values in the app's admin panel before launch.

insert into public.plans (id, name, price, days, perks, sort) values
  ('drop',    'Day Pass',  15,  1,   '{"One day of open gym","Any one group class"}', 1),
  ('monthly', 'Monthly',   79,  30,  '{"Unlimited open gym","Unlimited group classes","Community chat"}', 2),
  ('quarter', '3 Months',  209, 90,  '{"Everything in Monthly","10% off shop"}', 3),
  ('yearly',  'Yearly',    749, 365, '{"Everything in 3 Months","2 personal sessions","Free hand wraps"}', 4);

insert into public.products (name, category, price, stock, emoji) values
  ('Pro Boxing Gloves 14oz', 'Gloves', 89, 12, '🥊'),
  ('Hand Wraps 4.5m', 'Wraps', 12, 40, '🩹'),
  ('Gel Mouth Guard', 'Protection', 18, 25, '🦷'),
  ('Sparring Headgear', 'Protection', 65, 8, '⛑️'),
  ('Speed Jump Rope', 'Training', 22, 30, '➰'),
  ('Focus Mitts (pair)', 'Training', 49, 10, '🧤'),
  ('Boxing Shoes', 'Apparel', 110, 6, '👟'),
  ('Club T-Shirt', 'Apparel', 25, 50, '👕');

-- One week of classes starting today (gym's local time zone: set it below).
with days as (select generate_series(0, 6) as d),
     t(title, coach, hh, mins, cap) as (values
       ('Boxing Fundamentals', 'Coach TBC', 8, 60, 20),
       ('Conditioning Circuit', 'Coach TBC', 12, 45, 20),
       ('Pad Work & Combos', 'Coach TBC', 18, 60, 20),
       ('Sparring Night', 'Coach TBC', 20, 90, 12))
insert into public.classes (title, coach, start, duration_min, capacity)
select t.title, t.coach,
       ((current_date + days.d)::timestamp + make_interval(hours => t.hh)) at time zone 'Asia/Tbilisi',
       t.mins, t.cap
from days, t
where not (t.title = 'Sparring Night' and days.d % 2 = 1);

insert into public.announcements (title, body) values
  ('Welcome to the new app!', 'Book classes, show your QR pass at the door and shop gear right here.');

insert into public.tracks (title, artist, sort) values
  ('Eye of the Tiger', 'Survivor', 1),
  ('Gonna Fly Now', 'Bill Conti', 2),
  ('Lose Yourself', 'Eminem', 3),
  ('Till I Collapse', 'Eminem', 4),
  ('Remember the Name', 'Fort Minor', 5),
  ('X Gon'' Give It to Ya', 'DMX', 6),
  ('Stronger', 'Kanye West', 7),
  ('Can''t Be Touched', 'Roy Jones Jr.', 8);

insert into public.fights (title, fighters, date, venue, result, story, lesson, sort) values
  ('The Rumble in the Jungle', 'Muhammad Ali vs George Foreman', '30 Oct 1974', 'Kinshasa, Zaire', 'Ali by KO, round 8',
   'Foreman was the younger, heavier hitter and the big favourite. Ali leaned on the ropes and let Foreman throw power shots at his arms and body for round after round, taunting him the whole time. By the eighth round Foreman was exhausted, and Ali dropped him with a fast right-hand combination.',
   'Rope-a-dope: a tight guard and good ring IQ can drain a stronger puncher. Make the other fighter work and save your energy for the opening.', 1),
  ('The Thrilla in Manila', 'Muhammad Ali vs Joe Frazier III', '1 Oct 1975', 'Quezon City, Philippines', 'Ali by RTD, after round 14',
   'The third fight of their rivalry, fought in brutal heat. Frazier''s relentless pressure and left hook hurt Ali in the middle rounds, then Ali took over late. Frazier''s eyes were nearly swollen shut, and his trainer Eddie Futch stopped the fight before the 15th.',
   'Conditioning and willpower decide close fights. It also shows that a good corner protects its fighter.', 2),
  ('The War', 'Marvin Hagler vs Thomas Hearns', '15 Apr 1985', 'Las Vegas, USA', 'Hagler by TKO, round 3',
   'Possibly the most intense first round in boxing history. Both men threw bombs from the opening bell. Hagler was cut badly, so he pushed forward even harder before the referee could stop it, and he finished Hearns in the third.',
   'Pressure and a solid chin can beat reach and speed. When time is against you, commit fully.', 3),
  ('The Biggest Upset', 'James "Buster" Douglas vs Mike Tyson', '11 Feb 1990', 'Tokyo, Japan', 'Douglas by KO, round 10',
   'Tyson was undefeated and Douglas was a huge underdog. Douglas used his height and a stiff jab to keep Tyson at range all night. He survived a knockdown in the 8th, and in the 10th an uppercut and a combination ended it.',
   'The jab is the most important punch in boxing. Distance control beats raw power.', 4),
  ('Gatti–Ward I', 'Arturo Gatti vs Micky Ward', '18 May 2002', 'Uncasville, USA', 'Ward by majority decision',
   'Ten rounds of non-stop action. Round 9 is often called the round of the century: Ward dropped Gatti with a left hook to the body, and both fighters nearly collapsed trading punches before the bell.',
   'Body shots pay off. A hook to the liver can change a fight in a single punch.', 5),
  ('Corrales–Castillo I', 'Diego Corrales vs José Luis Castillo', '7 May 2005', 'Las Vegas, USA', 'Corrales by TKO, round 10',
   'An inside war from start to finish. In the 10th round Corrales was knocked down twice and looked finished. He got up, landed a right hand that hurt Castillo, and won by stoppage moments later.',
   'Never stop fighting until the referee says so. Composure under fire wins fights.', 6);
