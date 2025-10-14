/*
  # Update game_scores table with proper foreign key

  1. Changes
    - Add foreign key constraint from player_id to profiles.id
    - This enables the relationship needed for leaderboard queries

  2. Security
    - Policies already exist from previous migration
*/

DO $$
BEGIN
  -- Add foreign key constraint if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'game_scores_player_id_fkey'
    AND table_name = 'game_scores'
  ) THEN
    ALTER TABLE game_scores 
    ADD CONSTRAINT game_scores_player_id_fkey 
    FOREIGN KEY (player_id) REFERENCES profiles(id) ON DELETE CASCADE;
  END IF;
END $$;