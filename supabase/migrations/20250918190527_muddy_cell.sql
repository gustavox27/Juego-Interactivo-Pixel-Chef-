/*
  # Add current_session_id column to game_rooms table

  1. Schema Changes
    - Add `current_session_id` column to `game_rooms` table
    - Column is nullable UUID type
    - Add foreign key constraint to `game_sessions` table

  2. Security
    - No changes to existing RLS policies needed
*/

-- Add the missing current_session_id column to game_rooms table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'game_rooms' AND column_name = 'current_session_id'
  ) THEN
    ALTER TABLE game_rooms ADD COLUMN current_session_id uuid;
  END IF;
END $$;

-- Add foreign key constraint if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'game_rooms_current_session_id_fkey'
  ) THEN
    ALTER TABLE game_rooms 
    ADD CONSTRAINT game_rooms_current_session_id_fkey 
    FOREIGN KEY (current_session_id) REFERENCES game_sessions(id) ON DELETE SET NULL;
  END IF;
END $$;