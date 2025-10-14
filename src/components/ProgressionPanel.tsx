import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Star, 
  Trophy, 
  Zap, 
  Target, 
  Palette, 
  Lock, 
  CheckCircle,
  Award,
  Crown,
  TrendingUp,
  Calendar,
  Gift
} from 'lucide-react';
import { ProgressionService, UserProgression, Achievement, SkillTree, UserSkill, Season } from '../lib/progressionService';

interface ProgressionPanelProps {
  userId: string;
  isOpen: boolean;
  onClose: () => void;
}

export function ProgressionPanel({ userId, isOpen, onClose }: ProgressionPanelProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'skills' | 'achievements' | 'season'>('overview');
  const [progression, setProgression] = useState<UserProgression | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [userAchievements, setUserAchievements] = useState<any[]>([]);
  const [skillTrees, setSkillTrees] = useState<SkillTree[]>([]);
  const [userSkills, setUserSkills] = useState<UserSkill[]>([]);
  const [currentSeason, setCurrentSeason] = useState<Season | null>(null);
  const [seasonProgress, setSeasonProgress] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && userId) {
      loadProgressionData();
    }
  }, [isOpen, userId]);

  const loadProgressionData = async () => {
    setIsLoading(true);
    try {
      const [
        progressionData,
        achievementsData,
        userAchievementsData,
        skillTreesData,
        userSkillsData,
        seasonData,
      ] = await Promise.all([
        ProgressionService.getUserProgression(userId),
        ProgressionService.getAchievements(),
        ProgressionService.getUserAchievements(userId),
        ProgressionService.getSkillTrees(),
        ProgressionService.getUserSkills(userId),
        ProgressionService.getCurrentSeason(),
      ]);

      setProgression(progressionData);
      setAchievements(achievementsData);
      setUserAchievements(userAchievementsData);
      setSkillTrees(skillTreesData);
      setUserSkills(userSkillsData);
      setCurrentSeason(seasonData);

      if (seasonData) {
        const seasonProgressData = await ProgressionService.getUserSeasonProgress(userId, seasonData.id);
        setSeasonProgress(seasonProgressData);
      }
    } catch (error) {
      console.error('Error al cargar datos de progresión:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnlockSkill = async (skillId: string) => {
    const success = await ProgressionService.unlockSkill(userId, skillId);
    if (success) {
      await loadProgressionData();
    }
  };

  const getExperienceProgress = () => {
    if (!progression) return 0;
    const currentLevelExp = ProgressionService.getExperienceForLevel(progression.level);
    const nextLevelExp = ProgressionService.getExperienceForLevel(progression.level + 1);
    const progressExp = progression.experience - currentLevelExp;
    const totalExp = nextLevelExp - currentLevelExp;
    return (progressExp / totalExp) * 100;
  };

  const getCookingStyleIcon = (style: string) => {
    switch (style) {
      case 'speed': return <Zap className="w-5 h-5 text-yellow-500" />;
      case 'precision': return <Target className="w-5 h-5 text-blue-500" />;
      case 'creative': return <Palette className="w-5 h-5 text-purple-500" />;
      default: return <Star className="w-5 h-5 text-gray-500" />;
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'text-gray-600 bg-gray-100';
      case 'rare': return 'text-blue-600 bg-blue-100';
      case 'epic': return 'text-purple-600 bg-purple-100';
      case 'legendary': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getSkillsByCategory = (category: string) => {
    return skillTrees.filter(skill => skill.category === category);
  };

  const isSkillUnlocked = (skillId: string) => {
    return userSkills.some(us => us.skill_id === skillId);
  };

  const canUnlockSkill = (skill: SkillTree) => {
    if (!progression || progression.skill_points < skill.cost) return false;
    if (isSkillUnlocked(skill.id)) return false;

    const unlockedSkillNames = new Set(
      userSkills.map(us => us.skill?.name).filter(Boolean)
    );

    return skill.prerequisites.every(prereq => unlockedSkillNames.has(prereq));
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-6 text-white">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">Progresión del Chef</h2>
            <button
              onClick={onClose}
              className="bg-white bg-opacity-20 p-2 rounded-lg hover:bg-opacity-30 transition-all"
            >
              ✕
            </button>
          </div>

          {progression && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-3xl font-bold">{progression.level}</div>
                <div className="text-sm opacity-80">Nivel</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">{progression.experience.toLocaleString()}</div>
                <div className="text-sm opacity-80">Experiencia</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">{progression.skill_points}</div>
                <div className="text-sm opacity-80">Puntos de Habilidad</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">{progression.total_games_won}</div>
                <div className="text-sm opacity-80">Victorias</div>
              </div>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex border-b">
          {[
            { id: 'overview', label: 'Resumen', icon: TrendingUp },
            { id: 'skills', label: 'Habilidades', icon: Star },
            { id: 'achievements', label: 'Logros', icon: Trophy },
            { id: 'season', label: 'Temporada', icon: Calendar },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`flex-1 py-4 px-6 flex items-center justify-center space-x-2 transition-all ${
                activeTab === id
                  ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
              <p className="text-gray-600">Cargando progresión...</p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {/* Overview Tab */}
              {activeTab === 'overview' && progression && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  {/* Experience Progress */}
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="text-lg font-bold mb-4">Progreso de Nivel</h3>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">Nivel {progression.level}</span>
                      <span className="text-sm text-gray-600">
                        {progression.experience} / {ProgressionService.getExperienceForLevel(progression.level + 1)} XP
                      </span>
                    </div>
                    <div className="bg-gray-200 rounded-full h-3">
                      <motion.div
                        className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${getExperienceProgress()}%` }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                      />
                    </div>
                  </div>

                  {/* Cooking Style */}
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h3 className="text-lg font-bold mb-4">Estilo de Cocina</h3>
                    <div className="flex items-center space-x-3">
                      {getCookingStyleIcon(progression.cooking_style)}
                      <span className="font-medium capitalize">{progression.cooking_style}</span>
                    </div>
                  </div>

                  {/* Statistics */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-green-50 rounded-xl p-4 text-center">
                      <div className="text-2xl font-bold text-green-600">{progression.perfect_recipes}</div>
                      <div className="text-sm text-green-700">Recetas Perfectas</div>
                    </div>
                    <div className="bg-blue-50 rounded-xl p-4 text-center">
                      <div className="text-2xl font-bold text-blue-600">{progression.fastest_completion}s</div>
                      <div className="text-sm text-blue-700">Mejor Tiempo</div>
                    </div>
                    <div className="bg-purple-50 rounded-xl p-4 text-center">
                      <div className="text-2xl font-bold text-purple-600">{progression.unlocked_recipes.length}</div>
                      <div className="text-sm text-purple-700">Recetas Desbloqueadas</div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Skills Tab */}
              {activeTab === 'skills' && (
                <motion.div
                  key="skills"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  {['speed', 'precision', 'creative'].map((category) => (
                    <div key={category} className="bg-gray-50 rounded-xl p-6">
                      <h3 className="text-lg font-bold mb-4 flex items-center space-x-2 capitalize">
                        {getCookingStyleIcon(category)}
                        <span>Árbol de {category === 'speed' ? 'Velocidad' : category === 'precision' ? 'Precisión' : 'Creatividad'}</span>
                      </h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                        {getSkillsByCategory(category).map((skill) => {
                          const unlocked = isSkillUnlocked(skill.id);
                          const canUnlock = canUnlockSkill(skill);
                          
                          return (
                            <motion.div
                              key={skill.id}
                              className={`relative p-4 rounded-xl border-2 transition-all ${
                                unlocked
                                  ? 'bg-green-50 border-green-200'
                                  : canUnlock
                                  ? 'bg-blue-50 border-blue-200 cursor-pointer hover:bg-blue-100'
                                  : 'bg-gray-100 border-gray-200 opacity-50'
                              }`}
                              onClick={() => canUnlock && handleUnlockSkill(skill.id)}
                              whileHover={canUnlock ? { scale: 1.02 } : {}}
                              whileTap={canUnlock ? { scale: 0.98 } : {}}
                            >
                              <div className="text-center">
                                <div className="text-2xl mb-2">{skill.icon}</div>
                                <div className="font-bold text-sm mb-1">{skill.name}</div>
                                <div className="text-xs text-gray-600 mb-2">{skill.description}</div>
                                <div className="text-xs font-medium">
                                  Tier {skill.tier} • {skill.cost} puntos
                                </div>
                              </div>
                              
                              {unlocked && (
                                <div className="absolute top-2 right-2">
                                  <CheckCircle className="w-5 h-5 text-green-500" />
                                </div>
                              )}
                              
                              {!unlocked && !canUnlock && (
                                <div className="absolute top-2 right-2">
                                  <Lock className="w-5 h-5 text-gray-400" />
                                </div>
                              )}
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}

              {/* Achievements Tab */}
              {activeTab === 'achievements' && (
                <motion.div
                  key="achievements"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-4"
                >
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-bold">
                      Logros ({userAchievements.length}/{achievements.length})
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {achievements.map((achievement) => {
                      const unlocked = userAchievements.some(ua => ua.achievement_id === achievement.id);
                      
                      return (
                        <motion.div
                          key={achievement.id}
                          className={`p-4 rounded-xl border-2 transition-all ${
                            unlocked
                              ? 'bg-yellow-50 border-yellow-200'
                              : 'bg-gray-50 border-gray-200'
                          }`}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                        >
                          <div className="flex items-start space-x-3">
                            <div className="text-3xl">{achievement.icon}</div>
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-1">
                                <h4 className="font-bold">{achievement.name}</h4>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRarityColor(achievement.rarity)}`}>
                                  {achievement.rarity}
                                </span>
                              </div>
                              <p className="text-sm text-gray-600 mb-2">{achievement.description}</p>
                              <div className="flex items-center space-x-4 text-xs text-gray-500">
                                <span>+{achievement.reward_experience} XP</span>
                                <span>+{achievement.reward_skill_points} puntos</span>
                              </div>
                            </div>
                            {unlocked && (
                              <CheckCircle className="w-6 h-6 text-yellow-500" />
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* Season Tab */}
              {activeTab === 'season' && currentSeason && (
                <motion.div
                  key="season"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-xl p-6 text-white">
                    <h3 className="text-xl font-bold mb-2">{currentSeason.name}</h3>
                    <p className="text-white text-opacity-90 mb-4">{currentSeason.description}</p>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-2xl font-bold">{seasonProgress?.points || 0}</div>
                        <div className="text-sm opacity-80">Puntos de Temporada</div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold">{seasonProgress?.games_played || 0}</div>
                        <div className="text-sm opacity-80">Partidas Jugadas</div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-xl p-6">
                    <h4 className="font-bold mb-4 flex items-center space-x-2">
                      <Gift className="w-5 h-5" />
                      <span>Recompensas de Temporada</span>
                    </h4>
                    <div className="space-y-3">
                      {currentSeason.rewards.map((reward: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-white rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className="text-2xl">🎁</div>
                            <div>
                              <div className="font-medium">{reward.name}</div>
                              <div className="text-sm text-gray-600">{reward.requirement} puntos</div>
                            </div>
                          </div>
                          <div className="text-right">
                            {(seasonProgress?.points || 0) >= reward.requirement ? (
                              <CheckCircle className="w-6 h-6 text-green-500" />
                            ) : (
                              <div className="text-sm text-gray-500">
                                {reward.requirement - (seasonProgress?.points || 0)} puntos restantes
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}