/*
  # Sistema de Progresión Avanzado

  1. Nuevas Tablas
    - `user_progression` - Progresión general del usuario
    - `achievements` - Definición de logros disponibles
    - `user_achievements` - Logros obtenidos por usuarios
    - `skill_trees` - Árbol de habilidades
    - `user_skills` - Habilidades desbloqueadas por usuarios
    - `seasons` - Temporadas del juego
    - `season_rewards` - Recompensas por temporada
    - `user_season_progress` - Progreso del usuario en temporadas

  2. Seguridad
    - Habilitar RLS en todas las tablas
    - Políticas para usuarios autenticados
    - Validaciones de integridad de datos

  3. Índices
    - Optimización para consultas frecuentes
*/

-- Tabla de progresión del usuario
CREATE TABLE IF NOT EXISTS user_progression (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  level integer DEFAULT 1 NOT NULL CHECK (level >= 1 AND level <= 100),
  experience integer DEFAULT 0 NOT NULL CHECK (experience >= 0),
  skill_points integer DEFAULT 0 NOT NULL CHECK (skill_points >= 0),
  unlocked_recipes text[] DEFAULT '{}' NOT NULL,
  cooking_style text DEFAULT 'balanced' CHECK (cooking_style IN ('speed', 'precision', 'creative', 'balanced')),
  total_games_won integer DEFAULT 0 NOT NULL CHECK (total_games_won >= 0),
  perfect_recipes integer DEFAULT 0 NOT NULL CHECK (perfect_recipes >= 0),
  fastest_completion integer DEFAULT 0 NOT NULL CHECK (fastest_completion >= 0),
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(user_id)
);

-- Tabla de logros/achievements
CREATE TABLE IF NOT EXISTS achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text NOT NULL,
  icon text DEFAULT '🏆' NOT NULL,
  category text DEFAULT 'general' CHECK (category IN ('general', 'speed', 'precision', 'creative', 'social', 'seasonal')),
  rarity text DEFAULT 'common' CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')),
  requirements jsonb DEFAULT '{}' NOT NULL,
  reward_experience integer DEFAULT 50 NOT NULL CHECK (reward_experience >= 0),
  reward_skill_points integer DEFAULT 1 NOT NULL CHECK (reward_skill_points >= 0),
  is_active boolean DEFAULT true NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Tabla de logros del usuario
CREATE TABLE IF NOT EXISTS user_achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  achievement_id uuid NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
  unlocked_at timestamptz DEFAULT now() NOT NULL,
  progress jsonb DEFAULT '{}' NOT NULL,
  UNIQUE(user_id, achievement_id)
);

-- Tabla del árbol de habilidades
CREATE TABLE IF NOT EXISTS skill_trees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  icon text DEFAULT '⭐' NOT NULL,
  category text NOT NULL CHECK (category IN ('speed', 'precision', 'creative')),
  tier integer DEFAULT 1 NOT NULL CHECK (tier >= 1 AND tier <= 5),
  cost integer DEFAULT 1 NOT NULL CHECK (cost >= 1),
  prerequisites text[] DEFAULT '{}' NOT NULL,
  effects jsonb DEFAULT '{}' NOT NULL,
  is_active boolean DEFAULT true NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Tabla de habilidades del usuario
CREATE TABLE IF NOT EXISTS user_skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  skill_id uuid NOT NULL REFERENCES skill_trees(id) ON DELETE CASCADE,
  unlocked_at timestamptz DEFAULT now() NOT NULL,
  level integer DEFAULT 1 NOT NULL CHECK (level >= 1 AND level <= 5),
  UNIQUE(user_id, skill_id)
);

-- Tabla de temporadas
CREATE TABLE IF NOT EXISTS seasons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  theme text DEFAULT 'general' NOT NULL,
  start_date timestamptz NOT NULL,
  end_date timestamptz NOT NULL,
  is_active boolean DEFAULT false NOT NULL,
  rewards jsonb DEFAULT '[]' NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  CHECK (end_date > start_date)
);

-- Tabla de recompensas por temporada
CREATE TABLE IF NOT EXISTS season_rewards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  season_id uuid NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text NOT NULL,
  icon text DEFAULT '🎁' NOT NULL,
  requirement_type text DEFAULT 'points' CHECK (requirement_type IN ('points', 'games', 'achievements', 'level')),
  requirement_value integer DEFAULT 100 NOT NULL CHECK (requirement_value > 0),
  reward_type text DEFAULT 'cosmetic' CHECK (reward_type IN ('cosmetic', 'recipe', 'title', 'experience')),
  reward_data jsonb DEFAULT '{}' NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL
);

-- Tabla de progreso del usuario en temporadas
CREATE TABLE IF NOT EXISTS user_season_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  season_id uuid NOT NULL REFERENCES seasons(id) ON DELETE CASCADE,
  points integer DEFAULT 0 NOT NULL CHECK (points >= 0),
  games_played integer DEFAULT 0 NOT NULL CHECK (games_played >= 0),
  achievements_unlocked integer DEFAULT 0 NOT NULL CHECK (achievements_unlocked >= 0),
  claimed_rewards text[] DEFAULT '{}' NOT NULL,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL,
  UNIQUE(user_id, season_id)
);

-- Habilitar RLS en todas las tablas
ALTER TABLE user_progression ENABLE ROW LEVEL SECURITY;
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_trees ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE seasons ENABLE ROW LEVEL SECURITY;
ALTER TABLE season_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_season_progress ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para user_progression
CREATE POLICY "Users can read own progression"
  ON user_progression
  FOR SELECT
  TO authenticated
  USING (user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

CREATE POLICY "Users can update own progression"
  ON user_progression
  FOR UPDATE
  TO authenticated
  USING (user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

CREATE POLICY "Users can insert own progression"
  ON user_progression
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- Políticas RLS para achievements
CREATE POLICY "Anyone can read achievements"
  ON achievements
  FOR SELECT
  TO authenticated
  USING (is_active = true);

-- Políticas RLS para user_achievements
CREATE POLICY "Users can read own achievements"
  ON user_achievements
  FOR SELECT
  TO authenticated
  USING (user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

CREATE POLICY "Users can insert own achievements"
  ON user_achievements
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- Políticas RLS para skill_trees
CREATE POLICY "Anyone can read skill trees"
  ON skill_trees
  FOR SELECT
  TO authenticated
  USING (is_active = true);

-- Políticas RLS para user_skills
CREATE POLICY "Users can read own skills"
  ON user_skills
  FOR SELECT
  TO authenticated
  USING (user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

CREATE POLICY "Users can insert own skills"
  ON user_skills
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

CREATE POLICY "Users can update own skills"
  ON user_skills
  FOR UPDATE
  TO authenticated
  USING (user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- Políticas RLS para seasons
CREATE POLICY "Anyone can read active seasons"
  ON seasons
  FOR SELECT
  TO authenticated
  USING (true);

-- Políticas RLS para season_rewards
CREATE POLICY "Anyone can read season rewards"
  ON season_rewards
  FOR SELECT
  TO authenticated
  USING (true);

-- Políticas RLS para user_season_progress
CREATE POLICY "Users can read own season progress"
  ON user_season_progress
  FOR SELECT
  TO authenticated
  USING (user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

CREATE POLICY "Users can insert own season progress"
  ON user_season_progress
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

CREATE POLICY "Users can update own season progress"
  ON user_season_progress
  FOR UPDATE
  TO authenticated
  USING (user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- Índices para optimización
CREATE INDEX IF NOT EXISTS idx_user_progression_user_id ON user_progression(user_id);
CREATE INDEX IF NOT EXISTS idx_user_progression_level ON user_progression(level);
CREATE INDEX IF NOT EXISTS idx_user_achievements_user_id ON user_achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_user_achievements_achievement_id ON user_achievements(achievement_id);
CREATE INDEX IF NOT EXISTS idx_user_skills_user_id ON user_skills(user_id);
CREATE INDEX IF NOT EXISTS idx_user_skills_skill_id ON user_skills(skill_id);
CREATE INDEX IF NOT EXISTS idx_seasons_active ON seasons(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_user_season_progress_user_season ON user_season_progress(user_id, season_id);

-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para updated_at
CREATE TRIGGER update_user_progression_updated_at
    BEFORE UPDATE ON user_progression
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_season_progress_updated_at
    BEFORE UPDATE ON user_season_progress
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();