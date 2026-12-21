-- ==========================================================================
-- KISANG — MASTER SUPABASE SQL SCHEMA, TRIGGERS, INDEXES & RLS POLICIES
-- Safe to run in Supabase SQL Editor (idempotent with IF NOT EXISTS / OR REPLACE).
-- ==========================================================================

-- --------------------------------------------------------------------------
-- 1. PROFILES TABLE & AUTH TRIGGERS
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  phone TEXT,
  full_name TEXT,
  preferred_lang TEXT NOT NULL DEFAULT 'hi' CHECK (preferred_lang IN ('hi', 'en')),
  state TEXT,
  district TEXT,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  primary_crops TEXT[] NOT NULL DEFAULT '{}',
  saved_mandis TEXT[] NOT NULL DEFAULT '{}',
  is_admin BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  norm_phone TEXT;
BEGIN
  norm_phone := NULLIF(btrim(COALESCE(NEW.phone, NEW.raw_user_meta_data->>'phone', '')), '');
  IF norm_phone IS NOT NULL AND norm_phone ~ '^\d{10,15}$' THEN
    norm_phone := '+' || norm_phone;
  END IF;
  INSERT INTO public.profiles (id, phone)
  VALUES (NEW.id, norm_phone)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- --------------------------------------------------------------------------
-- 2. CROPS & MANDI PRICES TABLES
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.crops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_hi TEXT NOT NULL,
  name_en TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'grain',
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.mandi_prices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  crop_id UUID REFERENCES public.crops(id) ON DELETE SET NULL,
  mandi_name TEXT NOT NULL,
  district TEXT NOT NULL,
  state TEXT NOT NULL,
  variety TEXT,
  min_price NUMERIC(10, 2) NOT NULL,
  max_price NUMERIC(10, 2) NOT NULL,
  modal_price NUMERIC(10, 2) NOT NULL,
  price_diff NUMERIC(10, 2) NOT NULL DEFAULT 0,
  unit TEXT NOT NULL DEFAULT 'quintal',
  price_date DATE NOT NULL DEFAULT CURRENT_DATE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_mandi_prices_location_date
  ON public.mandi_prices (state, district, price_date DESC);

CREATE INDEX IF NOT EXISTS idx_mandi_prices_crop
  ON public.mandi_prices (crop_id);

DROP TRIGGER IF EXISTS set_mandi_prices_updated_at ON public.mandi_prices;
CREATE TRIGGER set_mandi_prices_updated_at
  BEFORE UPDATE ON public.mandi_prices
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- --------------------------------------------------------------------------
-- 3. SCHEMES & SCHEME PORTAL LINKS TABLES
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.schemes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_hi TEXT NOT NULL,
  title_en TEXT NOT NULL,
  summary_hi TEXT,
  summary_en TEXT,
  level TEXT NOT NULL CHECK (level IN ('central', 'state')),
  states TEXT[] NOT NULL DEFAULT '{}',
  category TEXT NOT NULL DEFAULT 'subsidy',
  documents_hi TEXT[] NOT NULL DEFAULT '{}',
  documents_en TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'maintenance', 'closed')),
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.scheme_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scheme_id UUID NOT NULL REFERENCES public.schemes(id) ON DELETE CASCADE,
  label_hi TEXT NOT NULL,
  label_en TEXT NOT NULL,
  url TEXT NOT NULL,
  btn_style TEXT NOT NULL DEFAULT 'primary' CHECK (btn_style IN ('primary', 'accent', 'outline')),
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_schemes_level_status
  ON public.schemes (level, status, sort_order);

CREATE INDEX IF NOT EXISTS idx_scheme_links_scheme_id
  ON public.scheme_links (scheme_id, sort_order);

DROP TRIGGER IF EXISTS set_schemes_updated_at ON public.schemes;
CREATE TRIGGER set_schemes_updated_at
  BEFORE UPDATE ON public.schemes
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- --------------------------------------------------------------------------
-- 4. VIDEOS, NEWS, PRODUCTS & PRODUCT INTEREST TABLES
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  youtube_video_id TEXT NOT NULL,
  title_hi TEXT NOT NULL,
  title_en TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'general',
  is_published BOOLEAN NOT NULL DEFAULT true,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.news (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title_hi TEXT NOT NULL,
  title_en TEXT NOT NULL,
  summary_hi TEXT,
  summary_en TEXT,
  image_url TEXT,
  source_url TEXT,
  state TEXT,
  is_alert BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT true,
  published_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_hi TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description_hi TEXT,
  description_en TEXT,
  image_url TEXT,
  expected_launch TEXT,
  status TEXT NOT NULL DEFAULT 'coming_soon' CHECK (status IN ('coming_soon', 'available')),
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.product_interest (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (product_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_news_published_state
  ON public.news (is_published, is_alert, published_at DESC);

CREATE INDEX IF NOT EXISTS idx_videos_published_order
  ON public.videos (is_published, sort_order, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_product_interest_product
  ON public.product_interest (product_id);

CREATE INDEX IF NOT EXISTS idx_product_interest_user
  ON public.product_interest (user_id);

-- --------------------------------------------------------------------------
-- 4B. APP SETTINGS & API INTEGRATIONS TABLE
-- --------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.app_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_public BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS set_app_settings_updated_at ON public.app_settings;
CREATE TRIGGER set_app_settings_updated_at
  BEFORE UPDATE ON public.app_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- --------------------------------------------------------------------------
-- 5. ADMIN HELPER FUNCTION & ROW LEVEL SECURITY (RLS) POLICIES
-- --------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = ''
AS $$
  SELECT COALESCE(
    (SELECT is_admin FROM public.profiles WHERE id = (SELECT auth.uid())),
    false
  );
$$;

CREATE OR REPLACE FUNCTION public.own_profile_phone()
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = ''
AS $$
  SELECT phone FROM public.profiles WHERE id = (SELECT auth.uid());
$$;

GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.own_profile_phone() TO authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mandi_prices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schemes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_interest ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- PROFILES: users read/insert/update their own row (without escalating is_admin); admins manage all
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT
  USING ((SELECT auth.uid()) = id OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT
  WITH CHECK ((SELECT auth.uid()) = id AND is_admin = false);

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS saved_mandis TEXT[] NOT NULL DEFAULT '{}';

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS crop_care_plans JSONB NOT NULL DEFAULT '{}'::jsonb;

UPDATE public.profiles SET phone = NULL WHERE phone = '';

DROP INDEX IF EXISTS public.idx_profiles_phone_unique;
CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_phone_unique
  ON public.profiles (phone)
  WHERE phone IS NOT NULL AND phone <> '';

DROP POLICY IF EXISTS "profiles_update_own_no_role_escalation" ON public.profiles;
CREATE POLICY "profiles_update_own_no_role_escalation" ON public.profiles
  FOR UPDATE
  USING ((SELECT auth.uid()) = id)
  WITH CHECK (
    (SELECT auth.uid()) = id
    AND is_admin = (SELECT public.is_admin())
    AND phone IS NOT DISTINCT FROM (SELECT public.own_profile_phone())
  );

DROP POLICY IF EXISTS "profiles_admin_all" ON public.profiles;
CREATE POLICY "profiles_admin_all" ON public.profiles
  FOR ALL
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- CROPS: public read, admin write
DROP POLICY IF EXISTS "crops_public_read" ON public.crops;
CREATE POLICY "crops_public_read" ON public.crops
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "crops_admin_write" ON public.crops;
CREATE POLICY "crops_admin_write" ON public.crops
  FOR ALL
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- MANDI_PRICES: public read, admin write
DROP POLICY IF EXISTS "mandi_prices_public_read" ON public.mandi_prices;
CREATE POLICY "mandi_prices_public_read" ON public.mandi_prices
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "mandi_prices_admin_write" ON public.mandi_prices;
CREATE POLICY "mandi_prices_admin_write" ON public.mandi_prices
  FOR ALL
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- SCHEMES: public read, admin write
DROP POLICY IF EXISTS "schemes_public_read" ON public.schemes;
CREATE POLICY "schemes_public_read" ON public.schemes
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "schemes_admin_write" ON public.schemes;
CREATE POLICY "schemes_admin_write" ON public.schemes
  FOR ALL
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- SCHEME_LINKS: public read, admin write
DROP POLICY IF EXISTS "scheme_links_public_read" ON public.scheme_links;
CREATE POLICY "scheme_links_public_read" ON public.scheme_links
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "scheme_links_admin_write" ON public.scheme_links;
CREATE POLICY "scheme_links_admin_write" ON public.scheme_links
  FOR ALL
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- VIDEOS: published read for all, drafts visible to admin, write for admin
DROP POLICY IF EXISTS "videos_public_read" ON public.videos;
CREATE POLICY "videos_public_read" ON public.videos
  FOR SELECT
  USING (is_published = true OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS "videos_admin_write" ON public.videos;
CREATE POLICY "videos_admin_write" ON public.videos
  FOR ALL
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- NEWS: published read for all, drafts visible to admin, write for admin
DROP POLICY IF EXISTS "news_public_read" ON public.news;
CREATE POLICY "news_public_read" ON public.news
  FOR SELECT
  USING (is_published = true OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS "news_admin_write" ON public.news;
CREATE POLICY "news_admin_write" ON public.news
  FOR ALL
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- PRODUCTS: public read, admin write
DROP POLICY IF EXISTS "products_public_read" ON public.products;
CREATE POLICY "products_public_read" ON public.products
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "products_admin_write" ON public.products;
CREATE POLICY "products_admin_write" ON public.products
  FOR ALL
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

-- PRODUCT_INTEREST: users manage their own "Notify Me" rows; admins read all
DROP POLICY IF EXISTS "product_interest_select_own_or_admin" ON public.product_interest;
CREATE POLICY "product_interest_select_own_or_admin" ON public.product_interest
  FOR SELECT
  USING ((SELECT auth.uid()) = user_id OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS "product_interest_insert_own" ON public.product_interest;
CREATE POLICY "product_interest_insert_own" ON public.product_interest
  FOR INSERT
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "product_interest_delete_own" ON public.product_interest;
CREATE POLICY "product_interest_delete_own" ON public.product_interest
  FOR DELETE
  USING ((SELECT auth.uid()) = user_id);

-- Aggregate product interest counts safely without exposing user_id rows
CREATE OR REPLACE FUNCTION public.get_product_interest_counts()
RETURNS TABLE (product_id UUID, interest_count BIGINT)
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = ''
AS $$
  SELECT pi.product_id, COUNT(*)::BIGINT AS interest_count
  FROM public.product_interest pi
  GROUP BY pi.product_id;
$$;

GRANT EXECUTE ON FUNCTION public.get_product_interest_counts() TO anon, authenticated;

-- APP_SETTINGS: public configs readable by app, private configs & all writes admin-only
GRANT SELECT ON public.app_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.app_settings TO authenticated;

DROP POLICY IF EXISTS "app_settings_public_or_admin_read" ON public.app_settings;
CREATE POLICY "app_settings_public_or_admin_read" ON public.app_settings
  FOR SELECT
  TO anon, authenticated
  USING (is_public = true OR (SELECT public.is_admin()));

DROP POLICY IF EXISTS "app_settings_admin_write" ON public.app_settings;
DROP POLICY IF EXISTS "app_settings_admin_insert" ON public.app_settings;
CREATE POLICY "app_settings_admin_insert" ON public.app_settings
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT public.is_admin()));

DROP POLICY IF EXISTS "app_settings_admin_update" ON public.app_settings;
CREATE POLICY "app_settings_admin_update" ON public.app_settings
  FOR UPDATE
  TO authenticated
  USING ((SELECT public.is_admin()))
  WITH CHECK ((SELECT public.is_admin()));

DROP POLICY IF EXISTS "app_settings_admin_delete" ON public.app_settings;
CREATE POLICY "app_settings_admin_delete" ON public.app_settings
  FOR DELETE
  TO authenticated
  USING ((SELECT public.is_admin()));

-- --------------------------------------------------------------------------
-- 7. SMART CROP CARE PERSISTENCE, SHARED AI CACHE & DAILY QUOTA
-- --------------------------------------------------------------------------
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS crop_care_plans JSONB NOT NULL DEFAULT '{}'::jsonb;

CREATE TABLE IF NOT EXISTS public.ai_crop_insights_cache (
  cache_key TEXT PRIMARY KEY,
  crop_key TEXT NOT NULL,
  stage_key TEXT NOT NULL,
  lang TEXT NOT NULL DEFAULT 'hi',
  insight_text TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.ai_crop_insights_cache ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.ai_crop_insights_cache TO anon, authenticated;

DROP POLICY IF EXISTS "ai_cache_public_read" ON public.ai_crop_insights_cache;
CREATE POLICY "ai_cache_public_read" ON public.ai_crop_insights_cache
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE TABLE IF NOT EXISTS public.ai_daily_usage (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  usage_date DATE NOT NULL,
  request_count INT NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, usage_date)
);

ALTER TABLE public.ai_daily_usage ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "ai_usage_read_own" ON public.ai_daily_usage;
CREATE POLICY "ai_usage_read_own" ON public.ai_daily_usage
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT public.is_admin()));
