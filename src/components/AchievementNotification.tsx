import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, X, Star } from 'lucide-react';
import { Achievement } from '../lib/progressionService';
import { audioService } from '../lib/audioService';

interface AchievementNotificationProps {
  achievement: Achievement;
  onClose: () => void;
}

export function AchievementNotification({ achievement, onClose }: AchievementNotificationProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Reproducir sonido de logro
    audioService.playSuccess();

    // Auto-cerrar después de 5 segundos
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300); // Esperar a que termine la animación
    }, 5000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'from-gray-500 to-gray-600';
      case 'rare': return 'from-blue-500 to-blue-600';
      case 'epic': return 'from-purple-500 to-purple-600';
      case 'legendary': return 'from-yellow-500 to-orange-500';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const getRarityGlow = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'shadow-gray-500/50';
      case 'rare': return 'shadow-blue-500/50';
      case 'epic': return 'shadow-purple-500/50';
      case 'legendary': return 'shadow-yellow-500/50';
      default: return 'shadow-gray-500/50';
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -100, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -100, scale: 0.8 }}
          className="fixed top-4 right-4 z-50 max-w-sm"
        >
          <motion.div
            className={`bg-gradient-to-r ${getRarityColor(achievement.rarity)} rounded-2xl p-6 text-white shadow-2xl ${getRarityGlow(achievement.rarity)}`}
            animate={{
              boxShadow: [
                '0 10px 25px rgba(0,0,0,0.3)',
                '0 15px 35px rgba(0,0,0,0.4)',
                '0 10px 25px rgba(0,0,0,0.3)',
              ],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Trophy className="w-6 h-6 text-yellow-300" />
                <span className="font-bold text-lg">¡Logro Desbloqueado!</span>
              </div>
              <button
                onClick={() => {
                  setIsVisible(false);
                  setTimeout(onClose, 300);
                }}
                className="bg-white bg-opacity-20 p-1 rounded-lg hover:bg-opacity-30 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Achievement Content */}
            <div className="flex items-center space-x-4">
              <motion.div
                className="text-4xl"
                animate={{
                  scale: [1, 1.2, 1],
                  rotate: [0, 10, -10, 0],
                }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  repeatDelay: 2,
                }}
              >
                {achievement.icon}
              </motion.div>
              
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <h3 className="font-bold text-lg">{achievement.name}</h3>
                  <span className="bg-white bg-opacity-30 px-2 py-1 rounded-full text-xs font-medium uppercase">
                    {achievement.rarity}
                  </span>
                </div>
                <p className="text-white text-opacity-90 text-sm mb-3">
                  {achievement.description}
                </p>
                
                {/* Rewards */}
                <div className="flex items-center space-x-4 text-sm">
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-300" />
                    <span>+{achievement.reward_experience} XP</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-4 h-4 bg-blue-400 rounded-full flex items-center justify-center">
                      <span className="text-xs font-bold">P</span>
                    </div>
                    <span>+{achievement.reward_skill_points} puntos</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Animated particles */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 bg-yellow-300 rounded-full"
                  initial={{
                    x: Math.random() * 300,
                    y: Math.random() * 200,
                    opacity: 0,
                  }}
                  animate={{
                    y: [null, -50],
                    opacity: [0, 1, 0],
                  }}
                  transition={{
                    duration: 2,
                    delay: i * 0.2,
                    repeat: Infinity,
                    repeatDelay: 3,
                  }}
                />
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}