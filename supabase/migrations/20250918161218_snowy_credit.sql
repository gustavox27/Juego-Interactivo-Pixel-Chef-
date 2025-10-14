/*
  # Sistema de Jugadores en Salas

  1. Nueva tabla
    - `room_players` - Jugadores en cada sala
      - `id` (uuid, primary key)
      - `room_id` (uuid, foreign key to game_rooms)
      - `player_id` (uuid, foreign key to profiles)
      - `is_ready` (boolean)
      - `joined_at` (timestamp)

  2. Actualizaciones
    - Agregar campos a `game_rooms` para mejor control
    - Agregar campos a `game_sessions` para sincronización

  3. Seguridad
    - RLS habilitado en todas las tablas
    - Políticas para lectura y escritura apropiadas
*/

-- Tabla para jugadores en salas
CREATE TABLE IF NOT EXISTS room_players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES game_rooms(id) ON DELETE CASCADE,
  player_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  is_ready boolean DEFAULT false,
  joined_at timestamptz DEFAULT now(),
  UNIQUE(room_id, player_id)
);

-- Habilitar RLS
ALTER TABLE room_players ENABLE ROW LEVEL SECURITY;

-- Políticas para room_players
CREATE POLICY "Anyone can read room players"
  ON room_players
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Players can join rooms"
  ON room_players
  FOR INSERT
  TO authenticated
  WITH CHECK (
    player_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Players can update their ready status"
  ON room_players
  FOR UPDATE
  TO authenticated
  USING (
    player_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid()
    )
  );

-- Agregar campos adicionales a game_rooms si no existen
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'game_rooms' AND column_name = 'countdown_started_at'
  ) THEN
    ALTER TABLE game_rooms ADD COLUMN countdown_started_at timestamptz;
  END IF;
END $$;

-- Agregar campos para sincronización en game_sessions
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'game_sessions' AND column_name = 'players_data'
  ) THEN
    ALTER TABLE game_sessions ADD COLUMN players_data jsonb DEFAULT '[]'::jsonb;
  END IF;
END $$;

-- Función para actualizar automáticamente current_players en game_rooms
CREATE OR REPLACE FUNCTION update_room_player_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE game_rooms 
    SET current_players = (
      SELECT COUNT(*) FROM room_players WHERE room_id = NEW.room_id
    )
    WHERE id = NEW.room_id;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE game_rooms 
    SET current_players = (
      SELECT COUNT(*) FROM room_players WHERE room_id = OLD.room_id
    )
    WHERE id = OLD.room_id;
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger para actualizar automáticamente el conteo de jugadores
DROP TRIGGER IF EXISTS trigger_update_room_player_count ON room_players;
CREATE TRIGGER trigger_update_room_player_count
  AFTER INSERT OR DELETE ON room_players
  FOR EACH ROW EXECUTE FUNCTION update_room_player_count();

-- Índices para mejor rendimiento
CREATE INDEX IF NOT EXISTS idx_room_players_room_id ON room_players(room_id);
CREATE INDEX IF NOT EXISTS idx_room_players_player_id ON room_players(player_id);
CREATE INDEX IF NOT EXISTS idx_game_rooms_status ON game_rooms(status);