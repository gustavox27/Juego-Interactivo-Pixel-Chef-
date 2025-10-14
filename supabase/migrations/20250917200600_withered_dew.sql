/*
  # Create ingredients table

  1. New Tables
    - `ingredients`
      - `id` (uuid, primary key)
      - `name` (text, unique)
      - `emoji` (text)
      - `category` (text)
      - `rarity` (text)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `ingredients` table
    - Add policy for anyone to read ingredients
    - Add policy for authenticated users to insert ingredients
*/

CREATE TABLE IF NOT EXISTS ingredients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  emoji text DEFAULT '🥄',
  category text DEFAULT 'general',
  rarity text DEFAULT 'common',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE ingredients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read ingredients"
  ON ingredients
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can insert ingredients"
  ON ingredients
  FOR INSERT
  TO authenticated
  WITH CHECK (true);