/*
  # Create recipe_ingredients table

  1. New Tables
    - `recipe_ingredients`
      - `id` (uuid, primary key)
      - `recipe_id` (uuid, foreign key to recipes)
      - `ingredient_id` (uuid, foreign key to ingredients)
      - `quantity` (integer)
      - `is_required` (boolean)

  2. Security
    - Enable RLS on `recipe_ingredients` table
    - Add policy for anyone to read recipe ingredients
    - Add policy for authenticated users to insert recipe ingredients
*/

CREATE TABLE IF NOT EXISTS recipe_ingredients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id uuid REFERENCES recipes(id) ON DELETE CASCADE NOT NULL,
  ingredient_id uuid REFERENCES ingredients(id) ON DELETE CASCADE NOT NULL,
  quantity integer DEFAULT 1,
  is_required boolean DEFAULT true
);

ALTER TABLE recipe_ingredients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read recipe ingredients"
  ON recipe_ingredients
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Authenticated users can insert recipe ingredients"
  ON recipe_ingredients
  FOR INSERT
  TO authenticated
  WITH CHECK (true);