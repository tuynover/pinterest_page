-- SQL Migration: Add content_blocks to products table
-- Run this in your Supabase SQL Editor

ALTER TABLE products 
ADD COLUMN IF NOT EXISTS content_blocks jsonb DEFAULT '[]'::jsonb NOT NULL;
