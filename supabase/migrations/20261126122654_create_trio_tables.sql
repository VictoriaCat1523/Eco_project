/*
# Create Trio tables (single-tenant, no auth)

1. Plain-English summary
Trio is an eco-assistant web app. This migration creates the tables that
store game progress, action history, eco facts, a leaderboard and a global
counter. The app has no sign-in, so all data is intentionally shared.

2. New Tables
- `trio_profile` (single row, id=1): points, per-principle counters, streak, badges.
- `trio_actions`: history log of earned actions (type, title, points).
- `trio_facts`: cached eco facts with category and source (seeded, 18 rows).
- `trio_leaderboard`: demo leaderboard entries (seeded, 5 rows).
- `trio_counter`: global counters, seeded with base "items sorted" value.

3. Security
- RLS enabled on all tables.
- All policies TO anon, authenticated USING/WITH CHECK (true): the app is a
  shared, no-auth experience by design.
- Grants SELECT/INSERT/UPDATE/DELETE (SELECT only where read-only) to
  anon + authenticated.
*/

CREATE TABLE IF NOT EXISTS trio_profile (
  id integer PRIMARY KEY,
  points integer NOT NULL DEFAULT 0,
  reduce_count integer NOT NULL DEFAULT 0,
  reuse_count integer NOT NULL DEFAULT 0,
  recycle_count integer NOT NULL DEFAULT 0,
  co2_saved numeric NOT NULL DEFAULT 0,
  streak_days integer NOT NULL DEFAULT 0,
  last_visit date,
  badges jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS trio_actions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  action_type text NOT NULL,
  title text NOT NULL,
  points integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS trio_facts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  text text NOT NULL,
  category text NOT NULL,
  source text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS trio_leaderboard (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  kind text NOT NULL DEFAULT 'user',
  points integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS trio_counter (
  key text PRIMARY KEY,
  value integer NOT NULL DEFAULT 0
);

INSERT INTO trio_profile (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

INSERT INTO trio_counter (key, value) VALUES ('items_sorted', 48217)
ON CONFLICT (key) DO NOTHING;

INSERT INTO trio_leaderboard (name, kind, points) VALUES
  ('Класс 7«Б», школа №12', 'class', 1840),
  ('Эко-команда «Зелёные»', 'class', 1620),
  ('Мария П.', 'user', 940),
  ('Артём К.', 'user', 875),
  ('Софья В.', 'user', 810)
ON CONFLICT DO NOTHING;

INSERT INTO trio_facts (text, category, source) VALUES
  ('Пластиковая бутылка разлагается около 450 лет, но переработанная превращается в новую тару за считанные недели.', 'Пластик', 'Greenpeace Russia'),
  ('Переработка одной алюминиевой банки экономит энергию, которой хватит, чтобы телевизор работал 3 часа.', 'Металл', 'EPA'),
  ('Стекло можно перерабатывать бесконечно — его качество не падает.', 'Стекло', 'FEVE'),
  ('Из одной тонны макулатуры спасается около 17 деревьев.', 'Бумага', 'Российский экологический союз'),
  ('Банановая кожура в органике становится компостом за месяц, а на свалке выделяет метан годами.', 'Органика', 'FAO'),
  ('Одна пальчиковая батарейка загрязняет почву на площади 20 кв. м.', 'Опасные отходы', 'Росприроднадзор'),
  ('Крышечки от бутылок делают из другого пластика, чем сами бутылки — их сортируют отдельно.', 'Пластик', 'Система «Собирка»'),
  ('Переработанный пластик требует на 88% меньше энергии, чем первичное производство.', 'Пластик', 'OECD'),
  ('Чеки из кассы нельзя выбрасывать в макулатуру — там термобумага с токсинами.', 'Бумага', 'Росэкология'),
  ('Пищевые отходы — крупнейший источник метана на свалках, а он в 28 раз сильнее углекислого газа.', 'Органика', 'IPCC'),
  ('Ртутная лампа содержит до 30 мг ртути — сдавайте её только в специальные пункты.', 'Опасные отходы', 'Гринпис России'),
  ('Многоразовая кружка окупает свой «углеродный след» уже через 20 использований.', 'Пластик', 'UNEP'),
  ('Бумага выдерживает 5–7 циклов переработки, волокна укорачиваются с каждым разом.', 'Бумага', 'CEPI'),
  ('Электроника содержит золото: в тонне старых телефонов его больше, чем в тонне руды.', 'Металл', 'UNEP'),
  ('Стеклянная банка вернётся на полку уже через 30 дней после сдачи.', 'Стекло', 'StekloSoyuz'),
  ('Окурки — самый частый мусор в мире, но их почти нигде не принимают: фильтр — это пластик.', 'Опасные отходы', 'Ocean Conservancy'),
  ('Компост из 100 кг органики заменяет до 15 кг химических удобрений.', 'Органика', 'Российское движение школьников'),
  ('На производство одной футболки уходит около 2700 литров воды.', 'Одежда', 'WWF');

ALTER TABLE trio_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE trio_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE trio_facts ENABLE ROW LEVEL SECURITY;
ALTER TABLE trio_leaderboard ENABLE ROW LEVEL SECURITY;
ALTER TABLE trio_counter ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON trio_profile TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON trio_actions TO anon, authenticated;
GRANT SELECT ON trio_facts TO anon, authenticated;
GRANT SELECT ON trio_leaderboard TO anon, authenticated;
GRANT SELECT, UPDATE ON trio_counter TO anon, authenticated;

DROP POLICY IF EXISTS "trio_profile_shared_access" ON trio_profile;
CREATE POLICY "trio_profile_shared_access" ON trio_profile
FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "trio_actions_shared_access" ON trio_actions;
CREATE POLICY "trio_actions_shared_access" ON trio_actions
FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "trio_facts_public_read" ON trio_facts;
CREATE POLICY "trio_facts_public_read" ON trio_facts
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "trio_leaderboard_public_read" ON trio_leaderboard;
CREATE POLICY "trio_leaderboard_public_read" ON trio_leaderboard
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "trio_counter_shared_access" ON trio_counter;
CREATE POLICY "trio_counter_shared_access" ON trio_counter
FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
