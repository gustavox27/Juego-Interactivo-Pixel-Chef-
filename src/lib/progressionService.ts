import { supabase } from './supabase';

// Interfaces del sistema de progresión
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
  achievement?: Achievement;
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
  skill?: SkillTree;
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

export class ProgressionService {
  // Gestión de progresión del usuario
  static async getUserProgression(userId: string): Promise<UserProgression | null> {
    try {
      const { data, error } = await supabase
        .from('user_progression')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;
      return data;
    } catch (error) {
      console.error('Error al obtener progresión del usuario:', error);
      return null;
    }
  }

  static async createUserProgression(userId: string): Promise<UserProgression | null> {
    try {
      const { data, error } = await supabase
        .from('user_progression')
        .insert({
          user_id: userId,
          level: 1,
          experience: 0,
          skill_points: 0,
          unlocked_recipes: [],
          cooking_style: 'balanced',
        })
        .select();

      if (error) throw error;
      return data && data.length > 0 ? data[0] : null;
    } catch (error) {
      console.error('Error al crear progresión del usuario:', error);
      return null;
    }
  }

  static async updateUserProgression(
    userId: string, 
    updates: Partial<UserProgression>
  ): Promise<UserProgression | null> {
    try {
      const { data, error } = await supabase
        .from('user_progression')
        .update(updates)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error al actualizar progresión del usuario:', error);
      return null;
    }
  }

  static async addExperience(userId: string, experience: number): Promise<UserProgression | null> {
    try {
      const progression = await this.getUserProgression(userId);
      if (!progression) return null;

      const newExperience = progression.experience + experience;
      const newLevel = this.calculateLevel(newExperience);
      const skillPointsGained = newLevel - progression.level;

      const updates: Partial<UserProgression> = {
        experience: newExperience,
        level: newLevel,
        skill_points: progression.skill_points + skillPointsGained,
      };

      return await this.updateUserProgression(userId, updates);
    } catch (error) {
      console.error('Error al añadir experiencia:', error);
      return null;
    }
  }

  static calculateLevel(experience: number): number {
    // Fórmula: nivel = floor(sqrt(experience / 100)) + 1
    // Requiere más experiencia para niveles altos
    return Math.min(Math.floor(Math.sqrt(experience / 100)) + 1, 100);
  }

  static getExperienceForLevel(level: number): number {
    // Experiencia requerida para alcanzar un nivel específico
    return Math.pow(level - 1, 2) * 100;
  }

  // Gestión de logros
  static async getAchievements(): Promise<Achievement[]> {
    try {
      const { data, error } = await supabase
        .from('achievements')
        .select('*')
        .eq('is_active', true)
        .order('category', { ascending: true })
        .order('reward_experience', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error al obtener logros:', error);
      return [];
    }
  }

  static async getUserAchievements(userId: string): Promise<UserAchievement[]> {
    try {
      const { data, error } = await supabase
        .from('user_achievements')
        .select(`
          *,
          achievement:achievements(*)
        `)
        .eq('user_id', userId)
        .order('unlocked_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error al obtener logros del usuario:', error);
      return [];
    }
  }

  static async checkAndUnlockAchievements(
    userId: string, 
    gameStats: {
      recipesCompleted?: number;
      perfectRecipes?: number;
      fastestTime?: number;
      multiplayerGames?: number;
      multiplayerWins?: number;
      creativeRecipes?: number;
      uniqueCombinations?: number;
    }
  ): Promise<Achievement[]> {
    try {
      const [achievements, userAchievements, progression] = await Promise.all([
        this.getAchievements(),
        this.getUserAchievements(userId),
        this.getUserProgression(userId),
      ]);

      const unlockedAchievementIds = new Set(userAchievements.map(ua => ua.achievement_id));
      const newlyUnlocked: Achievement[] = [];

      for (const achievement of achievements) {
        if (unlockedAchievementIds.has(achievement.id)) continue;

        const isUnlocked = this.checkAchievementRequirements(
          achievement.requirements,
          { ...gameStats, progression }
        );

        if (isUnlocked) {
          const { error } = await supabase
            .from('user_achievements')
            .insert({
              user_id: userId,
              achievement_id: achievement.id,
              progress: gameStats,
            });

          if (!error) {
            newlyUnlocked.push(achievement);
            // Otorgar recompensas
            await this.addExperience(userId, achievement.reward_experience);
            if (progression) {
              await this.updateUserProgression(userId, {
                skill_points: progression.skill_points + achievement.reward_skill_points,
              });
            }
          }
        }
      }

      return newlyUnlocked;
    } catch (error) {
      console.error('Error al verificar logros:', error);
      return [];
    }
  }

  private static checkAchievementRequirements(
    requirements: Record<string, any>,
    stats: any
  ): boolean {
    for (const [key, value] of Object.entries(requirements)) {
      switch (key) {
        case 'recipes_completed':
          if ((stats.recipesCompleted || 0) < value) return false;
          break;
        case 'perfect_recipes':
          if ((stats.perfectRecipes || 0) < value) return false;
          break;
        case 'fastest_time':
          if ((stats.fastestTime || Infinity) > value) return false;
          break;
        case 'multiplayer_games':
          if ((stats.multiplayerGames || 0) < value) return false;
          break;
        case 'multiplayer_wins':
          if ((stats.multiplayerWins || 0) < value) return false;
          break;
        case 'creative_recipes':
          if ((stats.creativeRecipes || 0) < value) return false;
          break;
        case 'unique_combinations':
          if ((stats.uniqueCombinations || 0) < value) return false;
          break;
        default:
          // Requisito no reconocido, asumir no cumplido
          return false;
      }
    }
    return true;
  }

  // Gestión del árbol de habilidades
  static async getSkillTrees(): Promise<SkillTree[]> {
    try {
      const { data, error } = await supabase
        .from('skill_trees')
        .select('*')
        .eq('is_active', true)
        .order('category', { ascending: true })
        .order('tier', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error al obtener árbol de habilidades:', error);
      return [];
    }
  }

  static async getUserSkills(userId: string): Promise<UserSkill[]> {
    try {
      const { data, error } = await supabase
        .from('user_skills')
        .select(`
          *,
          skill:skill_trees(*)
        `)
        .eq('user_id', userId)
        .order('unlocked_at', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error al obtener habilidades del usuario:', error);
      return [];
    }
  }

  static async unlockSkill(userId: string, skillId: string): Promise<boolean> {
    try {
      const [skill, userSkills, progression] = await Promise.all([
        supabase.from('skill_trees').select('*').eq('id', skillId).single(),
        this.getUserSkills(userId),
        this.getUserProgression(userId),
      ]);

      if (skill.error || !skill.data || !progression) return false;

      // Verificar si el usuario tiene suficientes puntos de habilidad
      if (progression.skill_points < skill.data.cost) return false;

      // Verificar prerrequisitos
      const unlockedSkillNames = new Set(
        userSkills.map(us => us.skill?.name).filter(Boolean)
      );

      for (const prerequisite of skill.data.prerequisites) {
        if (!unlockedSkillNames.has(prerequisite)) return false;
      }

      // Desbloquear habilidad
      const { error: insertError } = await supabase
        .from('user_skills')
        .insert({
          user_id: userId,
          skill_id: skillId,
          level: 1,
        });

      if (insertError) return false;

      // Descontar puntos de habilidad
      await this.updateUserProgression(userId, {
        skill_points: progression.skill_points - skill.data.cost,
      });

      return true;
    } catch (error) {
      console.error('Error al desbloquear habilidad:', error);
      return false;
    }
  }

  // Gestión de temporadas
  static async getCurrentSeason(): Promise<Season | null> {
    try {
      const { data, error } = await supabase
        .from('seasons')
        .select('*')
        .eq('is_active', true)
        .maybeSingle();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error al obtener temporada actual:', error);
      return null;
    }
  }

  static async getSeasonRewards(seasonId: string): Promise<SeasonReward[]> {
    try {
      const { data, error } = await supabase
        .from('season_rewards')
        .select('*')
        .eq('season_id', seasonId)
        .order('requirement_value', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error al obtener recompensas de temporada:', error);
      return [];
    }
  }

  static async getUserSeasonProgress(
    userId: string, 
    seasonId: string
  ): Promise<UserSeasonProgress | null> {
    try {
      const { data, error } = await supabase
        .from('user_season_progress')
        .select('*')
        .eq('user_id', userId)
        .eq('season_id', seasonId)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data;
    } catch (error) {
      console.error('Error al obtener progreso de temporada:', error);
      return null;
    }
  }

  static async updateSeasonProgress(
    userId: string,
    seasonId: string,
    updates: Partial<UserSeasonProgress>
  ): Promise<UserSeasonProgress | null> {
    try {
      const { data, error } = await supabase
        .from('user_season_progress')
        .upsert({
          user_id: userId,
          season_id: seasonId,
          ...updates,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error al actualizar progreso de temporada:', error);
      return null;
    }
  }

  static async addSeasonPoints(
    userId: string,
    seasonId: string,
    points: number
  ): Promise<UserSeasonProgress | null> {
    try {
      const progress = await this.getUserSeasonProgress(userId, seasonId);
      const currentPoints = progress?.points || 0;

      return await this.updateSeasonProgress(userId, seasonId, {
        points: currentPoints + points,
      });
    } catch (error) {
      console.error('Error al añadir puntos de temporada:', error);
      return null;
    }
  }

  // Utilidades para el juego
  static async processGameCompletion(
    userId: string,
    gameResult: {
      won: boolean;
      score: number;
      mistakes: number;
      timeRemaining: number;
      recipeCompleted: boolean;
      isPerfect: boolean;
      completionTime: number;
      isMultiplayer: boolean;
    }
  ): Promise<{
    experienceGained: number;
    newAchievements: Achievement[];
    levelUp: boolean;
    seasonPointsGained: number;
  }> {
    try {
      const progression = await this.getUserProgression(userId);
      if (!progression) {
        throw new Error('No se encontró progresión del usuario');
      }

      const oldLevel = progression.level;

      // Calcular experiencia ganada
      let experienceGained = Math.floor(gameResult.score / 10);
      if (gameResult.won) experienceGained += 50;
      if (gameResult.isPerfect) experienceGained += 100;
      if (gameResult.timeRemaining > 30) experienceGained += 25;

      // Actualizar estadísticas
      const updates: Partial<UserProgression> = {
        total_games_won: gameResult.won ? progression.total_games_won + 1 : progression.total_games_won,
        perfect_recipes: gameResult.isPerfect ? progression.perfect_recipes + 1 : progression.perfect_recipes,
        fastest_completion: Math.min(progression.fastest_completion || Infinity, gameResult.completionTime),
      };

      await this.updateUserProgression(userId, updates);

      // Añadir experiencia
      const updatedProgression = await this.addExperience(userId, experienceGained);
      const levelUp = updatedProgression ? updatedProgression.level > oldLevel : false;

      // Verificar logros
      const gameStats = {
        recipesCompleted: gameResult.recipeCompleted ? 1 : 0,
        perfectRecipes: gameResult.isPerfect ? 1 : 0,
        fastestTime: gameResult.completionTime,
        multiplayerGames: gameResult.isMultiplayer ? 1 : 0,
        multiplayerWins: gameResult.isMultiplayer && gameResult.won ? 1 : 0,
      };

      const newAchievements = await this.checkAndUnlockAchievements(userId, gameStats);

      // Puntos de temporada
      const currentSeason = await this.getCurrentSeason();
      let seasonPointsGained = 0;
      if (currentSeason) {
        seasonPointsGained = Math.floor(gameResult.score / 5);
        if (gameResult.won) seasonPointsGained += 25;
        await this.addSeasonPoints(userId, currentSeason.id, seasonPointsGained);
      }

      return {
        experienceGained,
        newAchievements,
        levelUp,
        seasonPointsGained,
      };
    } catch (error) {
      console.error('Error al procesar finalización del juego:', error);
      return {
        experienceGained: 0,
        newAchievements: [],
        levelUp: false,
        seasonPointsGained: 0,
      };
    }
  }

  // Aplicar efectos de habilidades
  static async getActiveSkillEffects(userId: string): Promise<Record<string, any>> {
    try {
      const userSkills = await this.getUserSkills(userId);
      const effects: Record<string, any> = {};

      for (const userSkill of userSkills) {
        if (userSkill.skill?.effects) {
          Object.assign(effects, userSkill.skill.effects);
        }
      }

      return effects;
    } catch (error) {
      console.error('Error al obtener efectos de habilidades:', error);
      return {};
    }
  }
}