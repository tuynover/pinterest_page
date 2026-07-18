-- SQL Migration: Add views_count and downloads_count to products table
-- Run this in your Supabase SQL Editor

-- 1. Add count columns to products table
ALTER TABLE products ADD COLUMN IF NOT EXISTS views_count integer DEFAULT 0 NOT NULL;
ALTER TABLE products ADD COLUMN IF NOT EXISTS downloads_count integer DEFAULT 0 NOT NULL;

-- 2. Safe RPC function to increment product views
CREATE OR REPLACE FUNCTION increment_views(product_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE products
  SET views_count = views_count + 1
  WHERE id = product_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Safe RPC function to increment product downloads
CREATE OR REPLACE FUNCTION increment_downloads(product_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE products
  SET downloads_count = downloads_count + 1
  WHERE id = product_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
