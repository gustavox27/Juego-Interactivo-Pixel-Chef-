import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ProgressionService } from '../progressionService';

// Mock Supabase
vi.mock('../supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          single: vi.fn(() => Promise.resolve({ data: null, error: null })),
          order: vi.fn(() => Promise.resolve({ data: [], error: null })),
        })),
        order: vi.fn(() => Promise.resolve({ data: [], error: null })),
      })),
      insert: vi.fn(() => ({
        select: vi.fn(() => ({
          single: vi.fn(() => Promise.resolve({ data: null, error: null })),
        })),
      })),
      update: vi.fn(() => ({
        eq: vi.fn(() => ({
          select: vi.fn(() => ({
            single: vi.fn(() => Promise.resolve({ data: null, error: null })),
          })),
        })),
      })),
      upsert: vi.fn(() => ({
        select: vi.fn(() => ({
          single: vi.fn(() => Promise.resolve({ data: null, error: null })),
        })),
      })),
    })),
  },
}));

describe('ProgressionService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('calculateLevel', () => {
    it('should calculate correct level for given experience', () => {
      expect(ProgressionService.calculateLevel(0)).toBe(1);
      expect(ProgressionService.calculateLevel(100)).toBe(2);
      expect(ProgressionService.calculateLevel(400)).toBe(3);
      expect(ProgressionService.calculateLevel(900)).toBe(4);
      expect(ProgressionService.calculateLevel(10000)).toBe(11);
    });

    it('should cap level at 100', () => {
      expect(ProgressionService.calculateLevel(1000000)).toBe(100);
    });
  });

  describe('getExperienceForLevel', () => {
    it('should calculate correct experience required for level', () => {
      expect(ProgressionService.getExperienceForLevel(1)).toBe(0);
      expect(ProgressionService.getExperienceForLevel(2)).toBe(100);
      expect(ProgressionService.getExperienceForLevel(3)).toBe(400);
      expect(ProgressionService.getExperienceForLevel(4)).toBe(900);
    });
  });

  describe('checkAchievementRequirements', () => {
    it('should correctly validate achievement requirements', () => {
      const requirements = {
        recipes_completed: 10,
        perfect_recipes: 5,
        fastest_time: 30,
      };

      const validStats = {
        recipesCompleted: 15,
        perfectRecipes: 8,
        fastestTime: 25,
      };

      const invalidStats = {
        recipesCompleted: 5,
        perfectRecipes: 2,
        fastestTime: 45,
      };

      // Use reflection to access private method for testing
      const checkRequirements = (ProgressionService as any).checkAchievementRequirements;
      
      expect(checkRequirements(requirements, validStats)).toBe(true);
      expect(checkRequirements(requirements, invalidStats)).toBe(false);
    });
  });

  describe('processGameCompletion', () => {
    it('should calculate experience correctly based on game result', async () => {
      const gameResult = {
        won: true,
        score: 1000,
        mistakes: 0,
        timeRemaining: 45,
        recipeCompleted: true,
        isPerfect: true,
        completionTime: 75,
        isMultiplayer: false,
      };

      // Mock getUserProgression to return a valid progression
      const mockProgression = {
        id: '1',
        user_id: 'user1',
        level: 5,
        experience: 2500,
        skill_points: 10,
        unlocked_recipes: [],
        cooking_style: 'balanced' as const,
        total_games_won: 10,
        perfect_recipes: 5,
        fastest_completion: 60,
        created_at: '2024-01-01',
        updated_at: '2024-01-01',
      };

      vi.spyOn(ProgressionService, 'getUserProgression').mockResolvedValue(mockProgression);
      vi.spyOn(ProgressionService, 'updateUserProgression').mockResolvedValue(mockProgression);
      vi.spyOn(ProgressionService, 'addExperience').mockResolvedValue(mockProgression);
      vi.spyOn(ProgressionService, 'checkAndUnlockAchievements').mockResolvedValue([]);
      vi.spyOn(ProgressionService, 'getCurrentSeason').mockResolvedValue(null);

      const result = await ProgressionService.processGameCompletion('user1', gameResult);

      expect(result.experienceGained).toBeGreaterThan(0);
      expect(result.newAchievements).toEqual([]);
      expect(result.levelUp).toBe(false);
      expect(result.seasonPointsGained).toBe(0);
    });
  });
});