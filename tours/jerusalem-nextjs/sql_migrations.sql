-- Create registrations table for Supabase
-- Run this SQL in your Supabase SQL editor

CREATE TABLE IF NOT EXISTS registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  adults INTEGER NOT NULL,
  children INTEGER NOT NULL,
  children_details JSONB,
  notes TEXT,
  total_price INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable Row Level Security (RLS)
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;

-- Create policy to allow inserting registrations (public)
CREATE POLICY "Allow public registrations" ON registrations
  FOR INSERT
  WITH CHECK (true);

-- Create policy to allow reading registrations (authenticated users only)
CREATE POLICY "Allow authenticated users to read registrations" ON registrations
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Create index on created_at for faster queries
CREATE INDEX idx_registrations_created_at ON registrations(created_at DESC);

-- Create index on phone for searching
CREATE INDEX idx_registrations_phone ON registrations(phone);
