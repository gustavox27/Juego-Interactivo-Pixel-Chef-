/*
  # Create game_sessions table

  1. New Tables
    - `game_sessions`
      - `id` (uuid, primary key)
      - `room_id` (uuid, foreign key to game_rooms)
      - `recipe_id` (uuid, foreign key to recipes)
      - `status` (text with constraint)
      - `current_round` (integer)
      - `max_rounds` (integer)
      - `time_remaining` (integer)
      - `game_data` (jsonb)
      - `created_at` (timestamp)
      - `started_at` (timestamp)
      - `finished_at` (timestamp)

  2. Security
    - Enable RLS on `game_sessions` table
    - Add policy for anyone to read game sessions
    - Add policy for authenticated users to insert game sessions
    - Add policy for authenticated users to update game sessions
*/

CREATE TABLE IF NOT EXISTS game_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid REFERENCES game_rooms(id) ON DELETE CASCADE NOT NULL,
  recipe_id uuid REFERENCES recipes(id) ON DELETE CASCADE NOT NULL,
  status text DEFAULT 'waiting' CHECK (status IN ('waiting', 'playing', 'finished')),
  current_round integer DEFAULT 1,
  max_rounds integer DEFAULT 3,
  time_remaining integer DEFAULT 120,
  game_data jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  started_at timestamptz,
  finished_at timestamptz
);

ALTER TABLE game_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read game sessions"
  ON game_sessions
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can insert game sessions"
  ON game_sessions
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update game sessions"
  ON game_sessions
  FOR UPDATE
  TO authenticated
  USING (true);