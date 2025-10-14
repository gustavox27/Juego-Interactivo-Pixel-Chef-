/*
  # Create recipes table

  1. New Tables
    - `recipes`
      - `id` (uuid, primary key)
      - `name` (text, unique)
      - `description` (text)
      - `difficulty` (text with constraint)
      - `emoji` (text)
      - `time_limit` (integer)
      - `points` (integer)
      - `steps` (jsonb)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `recipes` table
    - Add policy for anyone to read recipes
    - Add policy for authenticated users to insert recipes
*/

CREATE TABLE IF NOT EXISTS recipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text DEFAULT '',
  difficulty text DEFAULT 'facil' CHECK (difficulty IN ('facil', 'medio', 'dificil')),
  emoji text DEFAULT '🍽️',
  time_limit integer DEFAULT 120,
  points integer DEFAULT 100,
  steps jsonb DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read recipes"
  ON recipes
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can insert recipes"
  ON recipes
  FOR INSERT
  TO authenticated
  WITH CHECK (true);