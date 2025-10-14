import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Faltan las variables de entorno de Supabase');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Tipos TypeScript para la base de datos
export interface Profile {
  id: string;
  user_id: string;
  username: string;
  avatar_url: string;
  level: number;
  experience: number;
  total_games: number;
  total_wins: number;
  favorite_recipe_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Ingredient {
  id: string;
  name: string;
  emoji: string;
  category: string;
  rarity: string;
  created_at: string;
}

export interface Recipe {
  id: string;
  name: string;
  description: string;
  difficulty: 'facil' | 'medio' | 'dificil';
  emoji: string;
  time_limit: number;
  points: number;
  steps: RecipeStep[];
  created_at: string;
}

export interface RecipeStep {
  step: number;
  action: string;
  ingredient: string | null;
  time: number;
  description: string;
}

export interface RecipeIngredient {
  id: string;
  recipe_id: string;
  ingredient_id: string;
  quantity: number;
  is_required: boolean;
}

export interface GameRoom {
  id: string;
  name: string;
  host_id: string;
  max_players: number;
  current_players: number;
  status: 'waiting' | 'playing' | 'finished';
  difficulty: 'facil' | 'medio' | 'dificil';
  is_private: boolean;
  password?: string;
  current_session_id?: string;
  created_at: string;
}

export interface GameSession {
  id: string;
  room_id: string;
  recipe_id: string;
  status: 'waiting' | 'playing' | 'finished';
  current_round: number;
  max_rounds: number;
  time_remaining: number;
  game_data: any;
  created_at: string;
  started_at?: string;
  finished_at?: string;
}

export interface GameScore {
  id: string;
  session_id: string;
  player_id: string;
  score: number;
  round_scores: number[];
  completed_recipes: string[];
  mistakes: number;
  time_bonus: number;
  perfect_rounds: number;
  rank: number;
  created_at: string;
}

export interface DailyChallenge {
  id: string;
  date: string;
  recipe_id: string;
  title: string;
  description: string;
  reward_points: number;
  reward_experience: number;
  created_at: string;
}

// Nuevas interfaces para el sistema de progresión
export interface UserProgression {
  id: string;
  user_id: string;
  level: number;
  experience: number;
  skill_points: number;
  unlocked_recipes: string[];
  cooking_style: 'speed' | 'precision' | 'creative' | 'balanced';
  total_games_won: number;
  perfect_recipes: number;
  fastest_completion: number;
  created_at: string;
  updated_at: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'general' | 'speed' | 'precision' | 'creative' | 'social' | 'seasonal';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  requirements: Record<string, any>;
  reward_experience: number;
  reward_skill_points: number;
  is_active: boolean;
  created_at: string;
}

export interface UserAchievement {
  id: string;
  user_id: string;
  achievement_id: string;
  unlocked_at: string;
  progress: Record<string, any>;
}

export interface SkillTree {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'speed' | 'precision' | 'creative';
  tier: number;
  cost: number;
  prerequisites: string[];
  effects: Record<string, any>;
  is_active: boolean;
  created_at: string;
}

export interface UserSkill {
  id: string;
  user_id: string;
  skill_id: string;
  unlocked_at: string;
  level: number;
}

export interface Season {
  id: string;
  name: string;
  description: string;
  theme: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  rewards: any[];
  created_at: string;
}

export interface SeasonReward {
  id: string;
  season_id: string;
  name: string;
  description: string;
  icon: string;
  requirement_type: 'points' | 'games' | 'achievements' | 'level';
  requirement_value: number;
  reward_type: 'cosmetic' | 'recipe' | 'title' | 'experience';
  reward_data: Record<string, any>;
  created_at: string;
}

export interface UserSeasonProgress {
  id: string;
  user_id: string;
  season_id: string;
  points: number;
  games_played: number;
  achievements_unlocked: number;
  claimed_rewards: string[];
  created_at: string;
  updated_at: string;
}