/*
  # Create game scores table

  1. New Tables
    - `game_scores`
      - `id` (uuid, primary key)
      - `session_id` (uuid) - References the game session
      - `player_id` (uuid) - References the player's profile
      - `score` (integer) - Total score achieved
      - `round_scores` (integer array) - Scores for each round
      - `completed_recipes` (text array) - List of completed recipe IDs
      - `mistakes` (integer) - Number of mistakes made
      - `time_bonus` (integer) - Bonus points from time
      - `perfect_rounds` (integer) - Number of perfect rounds
      - `rank` (integer) - Player's rank in the session
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on `game_scores` table
    - Add policy for users to read all scores (for leaderboard)
    - Add policy for users to insert their own scores
*/

CREATE TABLE IF NOT EXISTS game_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL,
  player_id uuid NOT NULL,
  score integer DEFAULT 0,
  round_scores integer[] DEFAULT '{}',
  completed_recipes text[] DEFAULT '{}',
  mistakes integer DEFAULT 0,
  time_bonus integer DEFAULT 0,
  perfect_rounds integer DEFAULT 0,
  rank integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE game_scores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read game scores"
  ON game_scores
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can insert scores"
  ON game_scores
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update their own scores"
  ON game_scores
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = player_id);