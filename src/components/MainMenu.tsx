import React from 'react';
import { motion } from 'framer-motion';
import { 
  Play, 
  Users, 
  Trophy, 
  BookOpen, 
  Settings, 
  LogOut, 
  Star,
  Calendar,
  Volume2,
  VolumeX,
  Crown,
  TrendingUp,
  Award
} from 'lucide-react';
import { useGame } from '../contexts/GameContext';
import { ProgressionPanel } from './ProgressionPanel';
import { AchievementNotification } from './AchievementNotification';

export function MainMenu() {
  const { state, dispatch, actions } = useGame();

  const handleStartGame = (mode: 'multiplayer' | 'singleplayer') => {
    dispatch({ type: 'SET_VIEW', payload: mode === 'multiplayer' ? 'lobby' : 'game' });
    dispatch({ type: 'SET_GAME_MODE', payload: mode });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-600 to-red-600 flex flex-col">
      {/* Header */}
      <motion.header 
        className="flex justify-between items-center p-6"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="flex items-center space-x-3">
          <div className="bg-white bg-opacity-20 p-3 rounded-2xl">
            <Crown className="w-8 h-8 text-yellow-300" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Pixel Chef</h1>
            <p className="text-white text-opacity-80 text-sm">
              ¡Bienvenido, {state.user?.profile?.username || 'Chef'}!
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <motion.button
            onClick={() => dispatch({ type: 'TOGGLE_MUTE' })}
            className="bg-white bg-opacity-20 p-3 rounded-xl text-white hover:bg-opacity-30 transition-all"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {state.isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </motion.button>
          
          <motion.button
            onClick={actions.logout}
            className="bg-white bg-opacity-20 p-3 rounded-xl text-white hover:bg-opacity-30 transition-all"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <LogOut className="w-5 h-5" />
          </motion.button>
        </div>
      </motion.header>

      {/* Estadísticas del jugador */}
      {state.user?.profile && state.userProgression && (
        <motion.div 
          className="mx-6 mb-6 bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-4 cursor-pointer hover:bg-opacity-20 transition-all"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1 }}
          onClick={actions.showProgressionPanel}
        >
          <div className="flex items-center justify-between">
            <div className="text-white">
              <div className="flex items-center space-x-2 mb-1">
                <Star className="w-5 h-5 text-yellow-300" />
                <span className="font-bold">Nivel {state.userProgression.level}</span>
                <span className="text-xs bg-white bg-opacity-20 px-2 py-1 rounded-full">
                  {state.userProgression.experience} XP
                </span>
              </div>
              <div className="text-sm opacity-80">
                {state.userProgression.total_games_won} victorias | {state.userProgression.skill_points} puntos de habilidad
              </div>
            </div>
            <div className="text-right text-white flex items-center space-x-2">
              <TrendingUp className="w-6 h-6" />
              <span className="text-xs">Ver Progreso</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Desafío diario */}
      {state.dailyChallenge && (
        <motion.div 
          className="mx-6 mb-6 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-4"
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center space-x-3">
            <Calendar className="w-6 h-6 text-white" />
            <div>
              <h3 className="text-white font-bold">{state.dailyChallenge.title}</h3>
              <p className="text-white text-opacity-80 text-sm">{state.dailyChallenge.description}</p>
              <div className="text-white text-sm font-medium mt-1">
                Recompensa: {state.dailyChallenge.reward_points} puntos
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Botones principales */}
      <div className="flex-1 px-6 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
          
          {/* Modo Un Jugador */}
          <motion.button
            onClick={() => actions.startGame('singleplayer', 'facil')}
            className="bg-gradient-to-br from-green-500 to-blue-500 p-8 rounded-3xl text-white shadow-2xl hover:shadow-3xl transition-all group"
            whileHover={{ scale: 1.02, y: -5 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="text-center">
              <Play className="w-16 h-16 mx-auto mb-4 group-hover:scale-110 transition-transform" />
              <h2 className="text-2xl font-bold mb-2">Un Jugador</h2>
              <p className="text-white text-opacity-80">Compite contra la IA</p>
              <div className="mt-4 flex justify-center space-x-2">
                <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm">Fácil</span>
                <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm">Medio</span>
                <span className="bg-white bg-opacity-20 px-3 py-1 rounded-full text-sm">Difícil</span>
              </div>
            </div>
          </motion.button>

          {/* Modo Multijugador */}
          <motion.button
            onClick={() => actions.startGame('multiplayer', 'facil')}
            className="bg-gradient-to-br from-purple-500 to-pink-500 p-8 rounded-3xl text-white shadow-2xl hover:shadow-3xl transition-all group"
            whileHover={{ scale: 1.02, y: -5 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="text-center">
              <Users className="w-16 h-16 mx-auto mb-4 group-hover:scale-110 transition-transform" />
              <h2 className="text-2xl font-bold mb-2">Multijugador</h2>
              <p className="text-white text-opacity-80">Compite con amigos</p>
              <div className="mt-4 bg-white bg-opacity-20 px-4 py-2 rounded-full text-sm">
                Hasta 4 jugadores
              </div>
            </div>
          </motion.button>

          {/* Tutorial */}
          <motion.button
            onClick={() => dispatch({ type: 'SET_VIEW', payload: 'tutorial' })}
            className="bg-gradient-to-br from-orange-500 to-yellow-500 p-6 rounded-3xl text-white shadow-2xl hover:shadow-3xl transition-all group"
            whileHover={{ scale: 1.02, y: -5 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <div className="text-center">
              <BookOpen className="w-12 h-12 mx-auto mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-bold mb-1">Tutorial</h3>
              <p className="text-white text-opacity-80 text-sm">Aprende a jugar</p>
            </div>
          </motion.button>

          {/* Ranking */}
          <motion.button
            onClick={() => {
              actions.loadLeaderboard();
              dispatch({ type: 'SET_VIEW', payload: 'leaderboard' });
            }}
            className="bg-gradient-to-br from-yellow-500 to-orange-500 p-6 rounded-3xl text-white shadow-2xl hover:shadow-3xl transition-all group"
            whileHover={{ scale: 1.02, y: -5 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div className="text-center">
              <Trophy className="w-12 h-12 mx-auto mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-bold mb-1">Ranking</h3>
              <p className="text-white text-opacity-80 text-sm">Mejores chefs</p>
            </div>
          </motion.button>

          {/* Progresión */}
          <motion.button
            onClick={actions.showProgressionPanel}
            className="bg-gradient-to-br from-indigo-500 to-purple-500 p-6 rounded-3xl text-white shadow-2xl hover:shadow-3xl transition-all group"
            whileHover={{ scale: 1.02, y: -5 }}
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <div className="text-center">
              <Award className="w-12 h-12 mx-auto mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="text-xl font-bold mb-1">Progresión</h3>
              <p className="text-white text-opacity-80 text-sm">Habilidades y logros</p>
            </div>
          </motion.button>
        </div>

        {/* Información adicional */}
        <motion.div 
          className="mt-8 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <p className="text-white text-opacity-60 text-sm">
            ¿Nuevo en el juego? ¡Empieza con el tutorial!
          </p>
        </motion.div>
      </div>

      {/* Panel de Progresión */}
      {state.user?.profile && (
        <ProgressionPanel
          userId={state.user.profile.id}
          isOpen={state.showProgressionPanel}
          onClose={actions.hideProgressionPanel}
        />
      )}

      {/* Notificaciones de logros */}
      {state.recentAchievements.map((achievement, index) => (
        <AchievementNotification
          key={`${achievement.id}-${index}`}
          achievement={achievement}
          onClose={() => dispatch({ type: 'CLEAR_RECENT_ACHIEVEMENTS' })}
        />
      ))}
    </div>
  );
}