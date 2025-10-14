/*
  # Insert sample data for testing

  1. Sample Data
    - Basic ingredients for cooking
    - Simple recipes with different difficulties
    - A daily challenge for today

  2. Purpose
    - Provides initial data to test the application
    - Ensures queries return results during development
*/

-- Insert sample ingredients
INSERT INTO ingredients (name, emoji, category, rarity) VALUES
  ('Tomate', '🍅', 'vegetales', 'common'),
  ('Cebolla', '🧅', 'vegetales', 'common'),
  ('Ajo', '🧄', 'vegetales', 'common'),
  ('Pollo', '🍗', 'carnes', 'common'),
  ('Pasta', '🍝', 'granos', 'common'),
  ('Queso', '🧀', 'lacteos', 'common'),
  ('Aceite', '🫒', 'condimentos', 'common'),
  ('Sal', '🧂', 'condimentos', 'common'),
  ('Pimienta', '🌶️', 'condimentos', 'common'),
  ('Huevo', '🥚', 'proteinas', 'common')
ON CONFLICT (name) DO NOTHING;

-- Insert sample recipes
INSERT INTO recipes (name, description, difficulty, emoji, time_limit, points, steps) VALUES
  (
    'Pasta Simple',
    'Una deliciosa pasta con tomate y queso',
    'facil',
    '🍝',
    180,
    100,
    '[
      {"step": 1, "action": "hervir", "ingredient": "Pasta", "time": 60, "description": "Hervir la pasta en agua con sal"},
      {"step": 2, "action": "cortar", "ingredient": "Tomate", "time": 30, "description": "Cortar los tomates en cubos"},
      {"step": 3, "action": "mezclar", "ingredient": "Queso", "time": 15, "description": "Agregar queso rallado"}
    ]'::jsonb
  ),
  (
    'Pollo al Ajo',
    'Pollo sazonado con ajo y especias',
    'medio',
    '🍗',
    300,
    200,
    '[
      {"step": 1, "action": "cortar", "ingredient": "Pollo", "time": 45, "description": "Cortar el pollo en trozos"},
      {"step": 2, "action": "picar", "ingredient": "Ajo", "time": 30, "description": "Picar finamente el ajo"},
      {"step": 3, "action": "cocinar", "ingredient": "Aceite", "time": 120, "description": "Cocinar en aceite caliente"},
      {"step": 4, "action": "sazonar", "ingredient": "Sal", "time": 15, "description": "Sazonar con sal y pimienta"}
    ]'::jsonb
  ),
  (
    'Tortilla Española',
    'Clásica tortilla de patatas española',
    'dificil',
    '🥚',
    420,
    300,
    '[
      {"step": 1, "action": "pelar", "ingredient": "Patata", "time": 60, "description": "Pelar y cortar las patatas"},
      {"step": 2, "action": "freir", "ingredient": "Aceite", "time": 180, "description": "Freír las patatas lentamente"},
      {"step": 3, "action": "batir", "ingredient": "Huevo", "time": 30, "description": "Batir los huevos"},
      {"step": 4, "action": "mezclar", "ingredient": null, "time": 60, "description": "Mezclar patatas con huevos"},
      {"step": 5, "action": "cocinar", "ingredient": null, "time": 90, "description": "Cocinar la tortilla por ambos lados"}
    ]'::jsonb
  )
ON CONFLICT (name) DO NOTHING;

-- Insert recipe ingredients relationships
INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, is_required)
SELECT 
  r.id,
  i.id,
  1,
  true
FROM recipes r, ingredients i
WHERE 
  (r.name = 'Pasta Simple' AND i.name IN ('Pasta', 'Tomate', 'Queso', 'Sal')) OR
  (r.name = 'Pollo al Ajo' AND i.name IN ('Pollo', 'Ajo', 'Aceite', 'Sal', 'Pimienta')) OR
  (r.name = 'Tortilla Española' AND i.name IN ('Huevo', 'Aceite', 'Sal'))
ON CONFLICT DO NOTHING;

-- Insert today's daily challenge
INSERT INTO daily_challenges (date, recipe_id, title, description, reward_points, reward_experience)
SELECT 
  CURRENT_DATE,
  r.id,
  'Desafío del Chef Principiante',
  'Prepara una deliciosa pasta simple sin cometer errores',
  150,
  75
FROM recipes r
WHERE r.name = 'Pasta Simple'
ON CONFLICT (date) DO NOTHING;