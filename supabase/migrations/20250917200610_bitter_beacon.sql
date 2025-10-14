/*
  # Create game_rooms table

  1. New Tables
    - `game_rooms`
      - `id` (uuid, primary key)
      - `name` (text)
      - `host_id` (uuid, foreign key to profiles)
      - `max_players` (integer)
      - `current_players` (integer)
      - `status` (text with constraint)
      - `difficulty` (text with constraint)
      - `is_private` (boolean)
      - `password` (text)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `game_rooms` table
    - Add policy for anyone to read public game rooms
    - Add policy for authenticated users to insert game rooms
    - Add policy for hosts to update their rooms
*/

CREATE TABLE IF NOT EXISTS game_rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  host_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  max_players integer DEFAULT 4,
  current_players integer DEFAULT 1,
  status text DEFAULT 'waiting' CHECK (status IN ('waiting', 'playing', 'finished')),
  difficulty text DEFAULT 'facil' CHECK (difficulty IN ('facil', 'medio', 'dificil')),
  is_private boolean DEFAULT false,
  password text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE game_rooms ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read public game rooms"
  ON game_rooms
  FOR SELECT
  TO public
  USING (NOT is_private OR auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can insert game rooms"
  ON game_rooms
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Hosts can update their rooms"
  ON game_rooms
  FOR UPDATE
  TO authenticated
  USING (host_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));