-- Database Schema for Landing Page (Web Showcase)

-- Drop table if exists
drop table if exists products;

-- Create products table
create table products (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  image_url text,
  type text check (type in ('free', 'paid')) default 'free' not null,
  download_url text, -- For free items, zip download link
  price numeric default 0 not null, -- For paid items, price in VND or USD
  demo_url text, -- Link to live demo
  features text[] default '{}'::text[] not null, -- List of features (e.g. ['Tailwind CSS', 'Responsive', 'React'])
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table products enable row level security;

-- Create Policy to allow anonymous users to view products (Read)
create policy "Allow public read access" on products
  for select using (true);

-- Create Policy to allow authenticated users (admin) to perform all actions
create policy "Allow admin all access" on products
  for all to authenticated
  using (true)
  with check (true);
