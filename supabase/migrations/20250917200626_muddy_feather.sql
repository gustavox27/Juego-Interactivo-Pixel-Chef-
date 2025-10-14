/*
  # Update profiles table to add foreign key for favorite_recipe_id

  1. Changes
    - Add foreign key constraint from favorite_recipe_id to recipes.id
    - This ensures data integrity for the favorite recipe reference

  2. Security
    - No changes to existing policies
*/

DO $$
BEGIN
  -- Add foreign key constraint if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'profiles_favorite_recipe_id_fkey'
    AND table_name = 'profiles'
  ) THEN
    ALTER TABLE profiles 
    ADD CONSTRAINT profiles_favorite_recipe_id_fkey 
    FOREIGN KEY (favorite_recipe_id) REFERENCES recipes(id) ON DELETE SET NULL;
  END IF;
END $$;