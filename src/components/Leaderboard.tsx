import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Medal, Star, ArrowLeft, Crown, Award, Target } from 'lucide-react';
import { useGame } from '../contexts/GameContext';

export function Leaderboard() {
  const { state, dispatch, actions } = useGame();

  useEffect(() => {
    actions.loadLeaderboard();
  }, []);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Crown className="w-6 h-6 text-yellow-500" />;
      case 2: return <Medal className="w-6 h-6 text-gray-400" />;
      case 3: return <Award className="w-6 h-6 text-orange-600" />;
      default: return <div className="w-6 h-6 flex items-center justify-center bg-gray-500 text-white rounded-full text-sm font-bold">{rank}</div>;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1: return 'from-yellow-500 to-orange-500';
      case 2: return 'from-gray-400 to-gray-600';
      case 3: return 'from-orange-500 to-red-500';
      default: return 'from-blue-500 to-purple-500';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700">
      {/* Header */}
      <motion.header 
        className="flex items-center justify-between p-6"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <motion.button
          onClick={() => dispatch({ type: 'SET_VIEW', payload: 'menu' })}
          className="bg-white bg-opacity-20 p-3 rounded-xl text-white hover:bg-opacity-30 transition-all"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <ArrowLeft className="w-5 h-5" />
        </motion.button>

        <div className="text-center">
          <h1 className="text-3xl font-bold text-white flex items-center space-x-2">
            <Trophy className="w-8 h-8 text-yellow-400" />
            <span>Ranking Global</span>
          </h1>
          <p className="text-white text-opacity-80">Los mejores chefs de Pixel Chef</p>
        </div>

        <div className="w-12"></div>
      </motion.header>

      {/* Stats Cards */}
      <div className="px-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-6 text-center text-white"
          >
            <Trophy className="w-8 h-8 mx-auto mb-2 text-yellow-400" />
            <div className="text-2xl font-bold">{state.leaderboard.length}</div>
            <div className="text-sm opacity-80">Chefs Activos</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-6 text-center text-white"
          >
            <Star className="w-8 h-8 mx-auto mb-2 text-blue-400" />
            <div className="text-2xl font-bold">
              {state.leaderboard.length > 0 ? Math.max(...state.leaderboard.map(s => s.score)) : 0}
            </div>
            <div className="text-sm opacity-80">Puntuación Máxima</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-6 text-center text-white"
          >
            <Target className="w-8 h-8 mx-auto mb-2 text-green-400" />
            <div className="text-2xl font-bold">
              {state.user?.profile ? (
                state.leaderboard.findIndex(s => s.player?.username === state.user?.profile?.username) + 1 || 'N/A'
              ) : 'N/A'}
            </div>
            <div className="text-sm opacity-80">Tu Posición</div>
          </motion.div>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="px-6 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-6"
        >
          {state.isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-white border-t-transparent mx-auto mb-4"></div>
              <p className="text-white">Cargando ranking...</p>
            </div>
          ) : state.leaderboard.length === 0 ? (
            <div className="text-center py-8 text-white">
              <Trophy className="w-16 h-16 mx-auto mb-4 text-opacity-50" />
              <p className="text-lg font-medium mb-2">¡Sé el primero en el ranking!</p>
              <p className="text-sm opacity-80">Juega algunas partidas para aparecer aquí</p>
            </div>
          ) : (
            <div className="space-y-4">
              {state.leaderboard.map((score, index) => {
                const rank = index + 1;
                const isCurrentUser = score.player?.username === state.user?.profile?.username;
                
                return (
                  <motion.div
                    key={score.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + (index * 0.1) }}
                    className={`relative overflow-hidden rounded-xl transition-all ${
                      isCurrentUser 
                        ? 'bg-gradient-to-r from-green-500 to-blue-500 shadow-lg ring-2 ring-white ring-opacity-50' 
                        : 'bg-white bg-opacity-20 hover:bg-opacity-30'
                    }`}
                  >
                    <div className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="flex-shrink-0">
                            {getRankIcon(rank)}
                          </div>
                          
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="font-bold text-white text-lg">
                                {score.player?.username || 'Chef Anónimo'}
                              </span>
                              {isCurrentUser && (
                                <span className="bg-white bg-opacity-30 px-2 py-1 rounded-full text-xs font-medium text-white">
                                  TÚ
                                </span>
                              )}
                            </div>
                            <div className="flex items-center space-x-4 text-sm text-white text-opacity-80">
                              <span>Puntos: {score.score.toLocaleString()}</span>
                              <span>Errores: {score.mistakes}</span>
                              {score.perfect_rounds > 0 && (
                                <span className="flex items-center space-x-1">
                                  <Star className="w-3 h-3" />
                                  <span>{score.perfect_rounds} perfect{score.perfect_rounds > 1 ? 'os' : 'o'}</span>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-2xl font-bold text-white">
                            #{rank}
                          </div>
                          {score.time_bonus > 0 && (
                            <div className="text-xs text-white text-opacity-80">
                              +{score.time_bonus} tiempo
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Animated background for top 3 */}
                      {rank <= 3 && (
                        <motion.div
                          className={`absolute inset-0 bg-gradient-to-r ${getRankColor(rank)} opacity-20`}
                          animate={{
                            backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                          }}
                          transition={{
                            duration: 3,
                            repeat: Infinity,
                            ease: 'linear',
                          }}
                        />
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Tu estadística personal si no está en el top */}
        {state.user?.profile && !state.leaderboard.some(s => s.player?.username === state.user.profile?.username) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="mt-6 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-4"
          >
            <div className="text-center text-white">
              <div className="text-lg font-bold mb-2">¡Tu aventura está comenzando!</div>
              <p className="text-sm opacity-90 mb-4">
                Completa más partidas para aparecer en el ranking global
              </p>
              <div className="flex justify-center space-x-6 text-sm">
                <div>
                  <div className="font-bold">Nivel</div>
                  <div>{state.user.profile.level}</div>
                </div>
                <div>
                  <div className="font-bold">Partidas</div>
                  <div>{state.user.profile.total_games}</div>
                </div>
                <div>
                  <div className="font-bold">Victorias</div>
                  <div>{state.user.profile.total_wins}</div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}