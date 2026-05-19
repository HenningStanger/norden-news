-- ============================================================
-- Norden News — initial schema
-- Kjør dette i Supabase SQL Editor (Dashboard → SQL Editor → New query)
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- COUNTRIES
-- ============================================================
CREATE TABLE countries (
  id         TEXT PRIMARY KEY,
  name_no    TEXT NOT NULL,
  name_sv    TEXT NOT NULL,
  name_da    TEXT NOT NULL,
  name_en    TEXT NOT NULL,
  flag_emoji TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO countries (id, name_no, name_sv, name_da, name_en, flag_emoji) VALUES
  ('NO', 'Norge',   'Norge',   'Norge',   'Norway',  '🇳🇴'),
  ('SE', 'Sverige', 'Sverige', 'Sverige', 'Sweden',  '🇸🇪'),
  ('DK', 'Danmark', 'Danmark', 'Danmark', 'Denmark', '🇩🇰');

-- ============================================================
-- CATEGORIES
-- ============================================================
CREATE TABLE categories (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug       TEXT UNIQUE NOT NULL,
  name_no    TEXT NOT NULL,
  name_sv    TEXT NOT NULL,
  name_da    TEXT NOT NULL,
  name_en    TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO categories (slug, name_no, name_sv, name_da, name_en) VALUES
  ('politics',   'Politikk',   'Politik',    'Politik',    'Politics'),
  ('business',   'Næringsliv', 'Näringsliv', 'Erhverv',    'Business'),
  ('sports',     'Sport',      'Sport',      'Sport',      'Sports'),
  ('technology', 'Teknologi',  'Teknologi',  'Teknologi',  'Technology'),
  ('culture',    'Kultur',     'Kultur',     'Kultur',     'Culture'),
  ('local',      'Lokalt',     'Lokalt',     'Lokalt',     'Local'),
  ('world',      'Verden',     'Världen',    'Verden',     'World');

-- ============================================================
-- SOURCES
-- ============================================================
CREATE TABLE sources (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name            TEXT NOT NULL,
  url             TEXT NOT NULL UNIQUE,
  rss_url         TEXT NOT NULL UNIQUE,
  country_id      TEXT NOT NULL REFERENCES countries(id),
  category_id     UUID REFERENCES categories(id),
  language        TEXT NOT NULL DEFAULT 'no',
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  last_fetched_at TIMESTAMPTZ,
  fetch_error     TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Norway
INSERT INTO sources (name, url, rss_url, country_id, language) VALUES
  ('NRK Nyheter',  'https://nrk.no',         'https://www.nrk.no/nyheter/siste.rss',           'NO', 'no'),
  ('VG',           'https://vg.no',           'https://www.vg.no/rss/feed/?limit=20&keywords=', 'NO', 'no'),
  ('Dagbladet',    'https://dagbladet.no',    'https://www.dagbladet.no/nyheter.rss',           'NO', 'no'),
  ('Aftenposten',  'https://aftenposten.no',  'https://www.aftenposten.no/rss.xml',             'NO', 'no'),
  ('E24',          'https://e24.no',          'https://e24.no/rss.xml',                         'NO', 'no');

-- Sweden
INSERT INTO sources (name, url, rss_url, country_id, language) VALUES
  ('SVT Nyheter',  'https://svt.se',          'https://www.svt.se/nyheter/rss.xml',             'SE', 'sv'),
  ('Expressen',    'https://expressen.se',    'https://feeds.expressen.se/nyheter/',            'SE', 'sv'),
  ('Aftonbladet',  'https://aftonbladet.se',  'https://rss.aftonbladet.se/rss2/small/pages/sections/senastenytt/', 'SE', 'sv'),
  ('Dagens Nyheter','https://dn.se',          'https://www.dn.se/rss/',                         'SE', 'sv'),
  ('Sydsvenskan',  'https://sydsvenskan.se',  'https://www.sydsvenskan.se/feeds/articles.xml',  'SE', 'sv');

-- Denmark
INSERT INTO sources (name, url, rss_url, country_id, language) VALUES
  ('DR Nyheder',   'https://dr.dk',           'https://www.dr.dk/nyheder/service/feeds/allenyheder', 'DK', 'da'),
  ('TV2 Nyheder',  'https://tv2.dk',          'https://feeds.tv2.dk/nyheder/rss',               'DK', 'da'),
  ('Politiken',    'https://politiken.dk',    'https://politiken.dk/rss/senestenyt.rss',         'DK', 'da'),
  ('Berlingske',   'https://berlingske.dk',   'https://www.berlingske.dk/rss',                  'DK', 'da'),
  ('BT',           'https://bt.dk',           'https://www.bt.dk/rss',                          'DK', 'da');

-- ============================================================
-- ARTICLES
-- ============================================================
CREATE TABLE articles (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  source_id    UUID NOT NULL REFERENCES sources(id) ON DELETE CASCADE,
  country_id   TEXT NOT NULL REFERENCES countries(id),
  category_id  UUID REFERENCES categories(id),
  title        TEXT NOT NULL,
  slug         TEXT UNIQUE,
  description  TEXT,
  content      TEXT,
  image_url    TEXT,
  author       TEXT,
  source_url   TEXT NOT NULL UNIQUE,
  published_at TIMESTAMPTZ NOT NULL,
  fetched_at   TIMESTAMPTZ DEFAULT NOW(),
  is_visible   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_articles_country   ON articles(country_id);
CREATE INDEX idx_articles_published ON articles(published_at DESC);
CREATE INDEX idx_articles_source    ON articles(source_id);
CREATE INDEX idx_articles_feed      ON articles(country_id, is_visible, published_at DESC);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE articles   ENABLE ROW LEVEL SECURITY;
ALTER TABLE sources    ENABLE ROW LEVEL SECURITY;
ALTER TABLE countries  ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read visible articles"  ON articles   FOR SELECT USING (is_visible = TRUE);
CREATE POLICY "Public read active sources"    ON sources    FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Public read countries"         ON countries  FOR SELECT USING (TRUE);
CREATE POLICY "Public read categories"        ON categories FOR SELECT USING (TRUE);

-- Service role bypass (for RSS fetcher using service key — no RLS needed)
-- The service client uses service_role key which bypasses RLS automatically.

-- ============================================================
-- updated_at trigger
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER articles_updated_at
  BEFORE UPDATE ON articles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER sources_updated_at
  BEFORE UPDATE ON sources
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
