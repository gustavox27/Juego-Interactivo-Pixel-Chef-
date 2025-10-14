/*
  # Create daily challenges table

  1. New Tables
    - `daily_challenges`
      - `id` (uuid, primary key)
      - `date` (date, unique) - The date for this daily challenge
      - `recipe_id` (uuid, foreign key) - References the recipe for this challenge
      - `title` (text) - Challenge title
      - `description` (text) - Challenge description
      - `reward_points` (integer) - Points awarded for completion
      - `reward_experience` (integer) - Experience points awarded
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `daily_challenges` table
    - Add policy for all users to read daily challenges
*/

CREATE TABLE IF NOT EXISTS daily_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  date date UNIQUE NOT NULL,
  recipe_id uuid NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  reward_points integer DEFAULT 100,
  reward_experience integer DEFAULT 50,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE daily_challenges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read daily challenges"
  ON daily_challenges
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Only authenticated users can insert daily challenges"
  ON daily_challenges
  FOR INSERT
  TO authenticated
  WITH CHECK (true);