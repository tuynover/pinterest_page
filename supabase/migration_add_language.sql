-- SQL Migration: Add language to products table
-- Run this in your Supabase SQL Editor

ALTER TABLE products 
ADD COLUMN IF NOT EXISTS language text DEFAULT 'React' NOT NULL;
