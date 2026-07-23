-- ============================================================
-- DAForGames - PostgreSQL Schema
-- Run via `npm run migrate` (see migrations/run.js)
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto"; -- for gen_random_uuid()

-- ---------- USERS & AUTH ----------
CREATE TABLE IF NOT EXISTS users (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username            VARCHAR(32) UNIQUE NOT NULL,
  email               VARCHAR(255) UNIQUE NOT NULL,
  password_hash       VARCHAR(255) NOT NULL,
  avatar_url          VARCHAR(500) DEFAULT '/avatars/default.png',
  role                VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'moderator', 'admin')),
  status              VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'banned', 'pending')),
  email_verified      BOOLEAN NOT NULL DEFAULT FALSE,
  email_verify_token  VARCHAR(255),
  email_verify_expires TIMESTAMPTZ,
  reset_token         VARCHAR(255),
  reset_token_expires TIMESTAMPTZ,
  refresh_token_hash  VARCHAR(255), -- current valid refresh token (hashed)
  preferred_language  VARCHAR(5) NOT NULL DEFAULT 'en',
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- CATEGORIES & TAGS ----------
CREATE TABLE IF NOT EXISTS categories (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(60) UNIQUE NOT NULL,
  slug        VARCHAR(60) UNIQUE NOT NULL,
  icon        VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS tags (
  id    SERIAL PRIMARY KEY,
  name  VARCHAR(40) UNIQUE NOT NULL,
  slug  VARCHAR(40) UNIQUE NOT NULL
);

-- ---------- DEVELOPERS ----------
CREATE TABLE IF NOT EXISTS developers (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(120) NOT NULL,
  website       VARCHAR(255),
  logo_url      VARCHAR(500),
  description   TEXT
);

-- ---------- GAMES ----------
CREATE TABLE IF NOT EXISTS games (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title               VARCHAR(150) NOT NULL,
  slug                VARCHAR(160) UNIQUE NOT NULL,
  short_description   VARCHAR(300),
  description         TEXT,
  developer_id        INTEGER REFERENCES developers(id) ON DELETE SET NULL,
  category_id         INTEGER REFERENCES categories(id) ON DELETE SET NULL,
  cover_image_url     VARCHAR(500),
  banner_image_url    VARCHAR(500),
  trailer_url         VARCHAR(500),
  version             VARCHAR(30) DEFAULT '1.0.0',
  file_size_mb        NUMERIC(10, 2),
  download_url        VARCHAR(500),
  min_requirements    JSONB, -- { os, cpu, ram, gpu, storage, directx }
  rec_requirements    JSONB,
  status              VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'unpublished')),
  is_featured         BOOLEAN NOT NULL DEFAULT FALSE,
  release_date        DATE,
  is_preorder         BOOLEAN NOT NULL DEFAULT FALSE,
  preorder_release_at TIMESTAMPTZ, -- countdown target
  price_cents         INTEGER DEFAULT 0, -- 0 = free
  downloads_count     INTEGER NOT NULL DEFAULT 0,
  views_count         INTEGER NOT NULL DEFAULT 0,
  avg_rating          NUMERIC(3, 2) NOT NULL DEFAULT 0,
  rating_count        INTEGER NOT NULL DEFAULT 0,
  created_by          UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_games_status ON games(status);
CREATE INDEX IF NOT EXISTS idx_games_category ON games(category_id);
CREATE INDEX IF NOT EXISTS idx_games_featured ON games(is_featured);
CREATE INDEX IF NOT EXISTS idx_games_title_trgm ON games USING GIN (to_tsvector('english', title));

CREATE TABLE IF NOT EXISTS game_tags (
  game_id UUID REFERENCES games(id) ON DELETE CASCADE,
  tag_id  INTEGER REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (game_id, tag_id)
);

CREATE TABLE IF NOT EXISTS game_screenshots (
  id        SERIAL PRIMARY KEY,
  game_id   UUID REFERENCES games(id) ON DELETE CASCADE,
  image_url VARCHAR(500) NOT NULL,
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS game_changelog (
  id          SERIAL PRIMARY KEY,
  game_id     UUID REFERENCES games(id) ON DELETE CASCADE,
  version     VARCHAR(30) NOT NULL,
  notes       TEXT NOT NULL,
  released_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- REVIEWS / RATINGS / REPORTS ----------
CREATE TABLE IF NOT EXISTS reviews (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id     UUID REFERENCES games(id) ON DELETE CASCADE,
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
  rating      SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment     TEXT,
  status      VARCHAR(20) NOT NULL DEFAULT 'visible' CHECK (status IN ('visible', 'hidden', 'pending')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(game_id, user_id)
);

CREATE TABLE IF NOT EXISTS review_reports (
  id          SERIAL PRIMARY KEY,
  review_id   UUID REFERENCES reviews(id) ON DELETE CASCADE,
  reported_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reason      VARCHAR(255) NOT NULL,
  status      VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'dismissed')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- WISHLIST / FAVORITES / DOWNLOAD HISTORY ----------
CREATE TABLE IF NOT EXISTS wishlists (
  user_id  UUID REFERENCES users(id) ON DELETE CASCADE,
  game_id  UUID REFERENCES games(id) ON DELETE CASCADE,
  added_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, game_id)
);

CREATE TABLE IF NOT EXISTS favorites (
  user_id  UUID REFERENCES users(id) ON DELETE CASCADE,
  game_id  UUID REFERENCES games(id) ON DELETE CASCADE,
  added_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, game_id)
);

CREATE TABLE IF NOT EXISTS download_history (
  id           SERIAL PRIMARY KEY,
  user_id      UUID REFERENCES users(id) ON DELETE CASCADE,
  game_id      UUID REFERENCES games(id) ON DELETE CASCADE,
  downloaded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ip_address   VARCHAR(64)
);

-- ---------- PRE-ORDERS ----------
CREATE TABLE IF NOT EXISTS preorders (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID REFERENCES users(id) ON DELETE CASCADE,
  game_id     UUID REFERENCES games(id) ON DELETE CASCADE,
  status      VARCHAR(20) NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled', 'fulfilled')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, game_id)
);

-- ---------- ANNOUNCEMENTS ----------
CREATE TABLE IF NOT EXISTS announcements (
  id          SERIAL PRIMARY KEY,
  title       VARCHAR(200) NOT NULL,
  body        TEXT NOT NULL,
  image_url   VARCHAR(500),
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_by  UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- SITE SETTINGS (singleton row, key-value fallback) ----------
CREATE TABLE IF NOT EXISTS site_settings (
  key         VARCHAR(60) PRIMARY KEY,
  value       JSONB NOT NULL
);

-- ---------- ACTIVITY / AUDIT LOG ----------
CREATE TABLE IF NOT EXISTS activity_logs (
  id          SERIAL PRIMARY KEY,
  actor_id    UUID REFERENCES users(id) ON DELETE SET NULL,
  action      VARCHAR(100) NOT NULL,   -- e.g. 'game.publish', 'user.ban'
  target_type VARCHAR(50),
  target_id   VARCHAR(100),
  metadata    JSONB,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------- SITE VISITS (lightweight analytics) ----------
CREATE TABLE IF NOT EXISTS site_visits (
  id          SERIAL PRIMARY KEY,
  path        VARCHAR(255) NOT NULL,
  visited_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- updated_at auto-touch trigger, reused across tables
CREATE OR REPLACE FUNCTION touch_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_users_updated ON users;
CREATE TRIGGER trg_users_updated BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();

DROP TRIGGER IF EXISTS trg_games_updated ON games;
CREATE TRIGGER trg_games_updated BEFORE UPDATE ON games
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
