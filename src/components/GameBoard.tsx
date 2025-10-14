import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Clock, 
  Star, 
  Target, 
  ArrowLeft, 
  CheckCircle, 
  XCircle,
  Trophy,
  Zap,
  Heart,
  ChefHat,
  Users
} from 'lucide-react';
import { useGame } from '../contexts/GameContext';
import { audioService } from '../lib/audioService';
import { ProgressionService } from '../lib/progressionService';
import { GameService } from '../lib/gameService';

export function GameBoard() {
  const { state, dispatch, actions } = useGame();
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [showRecipeSelect, setShowRecipeSelect] = useState(true);
  const [difficultySelect, setDifficultySelect] = useState<'facil' | 'medio' | 'dificil' | null>(null);
  const [skillEffects, setSkillEffects] = useState<Record<string, any>>({});
  const [aiOpponents, setAiOpponents] = useState<Array<{
    id: string;
    name: string;
    score: number;
    currentStep: number;
    avatar: string;
    isFinished: boolean;
  }>>([]);
  const [multiplayerOpponents, setMultiplayerOpponents] = useState<Array<{
    id: string;
    username: string;
    score: number;
    currentStep: number;
    avatar: string;
    isFinished: boolean;
    mistakes: number;
  }>>([]);

  useEffect(() => {
    // Cargar efectos de habilidades del usuario
    if (state.user?.profile) {
      loadSkillEffects();
    }

    // Para modo singleplayer, configurar oponentes IA
    if (state.gameMode === 'singleplayer' && state.currentRecipe) {
      // Generar oponentes IA
      const opponents = [
        { id: 'ai1', name: 'Chef Bot', score: 0, currentStep: 0, avatar: '🤖', isFinished: false },
        { id: 'ai2', name: 'Cocina IA', score: 0, currentStep: 0, avatar: '👨‍🍳', isFinished: false },
      ];
      setAiOpponents(opponents);
      // Limpiar oponentes multijugador en modo singleplayer
      setMultiplayerOpponents([]);
    } else if (state.gameMode === 'multiplayer' && state.currentSession?.id) {
      // Limpiar oponentes IA en modo multijugador
      setAiOpponents([]);
      // Cargar jugadores reales del multijugador
      loadRealMultiplayerOpponents();
      
      // Suscribirse a actualizaciones en tiempo real
      const subscription = GameService.subscribeToGameSession(
        state.currentSession.id,
        handleGameUpdate
      );
      
      return () => {
        subscription?.unsubscribe();
      };
    }
  }, [state.user, state.gameMode, state.currentRecipe, state.currentSession]);

  const loadRealMultiplayerOpponents = async () => {
    if (!state.currentRoom || !state.user?.profile) return;
    
    try {
      // Cargar jugadores reales de la sala
      const roomPlayers = await GameService.getRoomPlayers(state.currentRoom.id);
      
      // Filtrar al usuario actual y convertir a formato de oponentes
      const opponents = roomPlayers
        .filter(player => player.player_id !== state.user?.profile?.id)
        .map(player => ({
          id: player.player_id,
          username: player.player.username,
          score: 0,
          currentStep: 0,
          avatar: '👨‍🍳', // Usar avatar por defecto o el del jugador si está disponible
          isFinished: false,
          mistakes: 0
        }));
      
      setMultiplayerOpponents(opponents);
    } catch (error) {
      console.error('Error al cargar oponentes multijugador:', error);
    }
  };

  const handleGameUpdate = (payload: any) => {
    console.log('Game update:', payload);
    
    // Solo procesar actualizaciones si estamos en modo multijugador
    if (state.gameMode !== 'multiplayer') return;
    
    // Actualizar progreso de otros jugadores basado en datos reales
    if (payload.eventType === 'UPDATE') {
      const updatedData = payload.new;
      
      // Actualizar el oponente específico si existe en nuestra lista
      setMultiplayerOpponents(prev => prev.map(opponent => {
        if (opponent.id === updatedData.player_id) {
          return {
            ...opponent,
            score: updatedData.score || opponent.score,
            currentStep: updatedData.current_step || opponent.currentStep,
            mistakes: updatedData.mistakes || opponent.mistakes,
            isFinished: updatedData.is_finished || opponent.isFinished,
          };
        }
        return opponent;
      }));
    }
  };
  const loadSkillEffects = async () => {
    if (!state.user?.profile) return;
    
    const effects = await ProgressionService.getActiveSkillEffects(state.user.profile.id);
    setSkillEffects(effects);
  };

  const handleDifficultySelect = (difficulty: 'facil' | 'medio' | 'dificil') => {
    setDifficultySelect(difficulty);
    dispatch({ type: 'SET_DIFFICULTY', payload: difficulty });
  };

  const handleRecipeSelect = async (recipeId: string) => {
    await actions.selectRecipe(recipeId);
    setShowRecipeSelect(false);
  };

  const handleIngredientSelect = (ingredientId: string) => {
    audioService.playClick();
    setSelectedIngredients(prev => 
      prev.includes(ingredientId) 
        ? prev.filter(id => id !== ingredientId)
        : [...prev, ingredientId]
    );
  };

  const handleSubmitStep = () => {
    if (!state.currentRecipe) return;

    const currentStep = state.currentRecipe.steps[state.gameData.currentStep];
    const success = actions.submitStep(state.gameData.currentStep, selectedIngredients);
    
    setSelectedIngredients([]);

    if (success) {
      // Simular progreso de IA
      setAiOpponents(prev => prev.map(ai => ({
        ...ai,
        currentStep: Math.min(ai.currentStep + (Math.random() > 0.5 ? 1 : 0), state.currentRecipe!.steps.length - 1),
        score: ai.score + Math.floor(Math.random() * 50),
        isFinished: ai.currentStep >= state.currentRecipe!.steps.length - 1
      })));
    } else if (state.gameMode === 'multiplayer') {
      // Enviar actualización a otros jugadores
      // Aquí se enviaría el progreso actual a la base de datos
      // para que otros jugadores lo vean en tiempo real
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getStepIcon = (action: string) => {
    switch (action.toLowerCase()) {
      case 'cortar': case 'picar': return '🔪';
      case 'cocinar': case 'freír': case 'asar': return '🍳';
      case 'hervir': return '🫖';
      case 'mezclar': return '🥄';
      case 'servir': return '🍽️';
      default: return '👨‍🍳';
    }
  };

  // Seleccionar receta
  if (state.gameMode === 'singleplayer' && showRecipeSelect) {
    // Primero mostrar selección de dificultad si no se ha seleccionado
    if (!difficultySelect) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <motion.button
                onClick={() => dispatch({ type: 'SET_VIEW', payload: 'menu' })}
                className="bg-white bg-opacity-20 p-3 rounded-xl text-white hover:bg-opacity-30 transition-all"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <ArrowLeft className="w-5 h-5" />
              </motion.button>

              <h1 className="text-3xl font-bold text-white text-center">
                Selecciona la Dificultad
              </h1>

              <div></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  difficulty: 'facil' as const,
                  name: 'Fácil',
                  description: 'Perfecto para principiantes',
                  color: 'from-green-500 to-emerald-600',
                  icon: '🌱',
                  features: ['Recetas simples', 'Más tiempo', 'Ingredientes básicos']
                },
                {
                  difficulty: 'medio' as const,
                  name: 'Medio',
                  description: 'Para chefs con experiencia',
                  color: 'from-yellow-500 to-orange-600',
                  icon: '🔥',
                  features: ['Recetas variadas', 'Tiempo estándar', 'Ingredientes diversos']
                },
                {
                  difficulty: 'dificil' as const,
                  name: 'Difícil',
                  description: 'Solo para maestros',
                  color: 'from-red-500 to-pink-600',
                  icon: '⚡',
                  features: ['Recetas complejas', 'Tiempo limitado', 'Ingredientes raros']
                }
              ].map((option, index) => (
                <motion.button
                  key={option.difficulty}
                  onClick={() => handleDifficultySelect(option.difficulty)}
                  className={`bg-gradient-to-br ${option.color} p-8 rounded-3xl text-white shadow-2xl hover:shadow-3xl transition-all`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <div className="text-center">
                    <div className="text-6xl mb-4">{option.icon}</div>
                    <h3 className="text-2xl font-bold mb-2">{option.name}</h3>
                    <p className="text-white text-opacity-90 mb-4">{option.description}</p>
                    <div className="space-y-2">
                      {option.features.map((feature, i) => (
                        <div key={i} className="text-sm bg-white bg-opacity-20 rounded-full px-3 py-1">
                          {feature}
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </div>
      );
    }

    // Mostrar selección de recetas para la dificultad elegida
    const targetDifficulty = difficultySelect;
    const recipesForDifficulty = state.recipes.filter(r => r.difficulty === targetDifficulty);
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-600 via-blue-600 to-purple-600 p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto"
        >
          <div className="flex items-center justify-between mb-6">
            <motion.button
              onClick={() => dispatch({ type: 'SET_VIEW', payload: state.gameMode === 'multiplayer' ? 'lobby' : 'menu' })}
              className="bg-white bg-opacity-20 p-3 rounded-xl text-white hover:bg-opacity-30 transition-all"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <ArrowLeft className="w-5 h-5" />
            </motion.button>

            <h1 className="text-2xl font-bold text-white text-center">
              Selecciona tu receta - Nivel {targetDifficulty}
            </h1>

            <div></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recipesForDifficulty.map((recipe, index) => (
              <motion.button
                key={recipe.id}
                onClick={() => handleRecipeSelect(recipe.id)}
                className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-6 text-white hover:bg-opacity-20 transition-all"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <div className="text-6xl mb-4">{recipe.emoji}</div>
                <h3 className="text-xl font-bold mb-2">{recipe.name}</h3>
                <p className="text-white text-opacity-80 text-sm mb-4">{recipe.description}</p>
                <div className="flex justify-between items-center text-sm">
                  <span className="flex items-center space-x-1">
                    <Clock className="w-4 h-4" />
                    <span>
                      {skillEffects.bonus_time 
                        ? recipe.time_limit + skillEffects.bonus_time 
                        : recipe.time_limit}s
                    </span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-400" />
                    <span>{recipe.points}</span>
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </div>
    );
  }

  if (!state.currentRecipe) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-600 to-gray-800 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-white border-t-transparent mx-auto mb-4"></div>
          <p>Cargando receta...</p>
        </div>
      </div>
    );
  }

  const currentStep = state.currentRecipe.steps[state.gameData.currentStep];
  const progress = (state.gameData.currentStep / state.currentRecipe.steps.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-500 via-red-500 to-pink-500">
      {/* Header del juego */}
      <motion.header 
        className="flex justify-between items-center p-4"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <motion.button
          onClick={() => dispatch({ type: 'SET_VIEW', payload: state.gameMode === 'multiplayer' ? 'lobby' : 'menu' })}
          className="bg-white bg-opacity-20 p-2 rounded-lg text-white hover:bg-opacity-30 transition-all"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <ArrowLeft className="w-5 h-5" />
        </motion.button>

        <div className="text-center text-white">
          <h1 className="text-lg font-bold">{state.currentRecipe.emoji} {state.currentRecipe.name}</h1>
          <p className="text-sm opacity-80">Ronda {state.gameData.round} de {state.gameData.maxRounds}</p>
        </div>

        <div className="flex items-center space-x-3 text-white">
          <div className="text-right">
            <div className="text-lg font-bold">{state.gameData.score}</div>
            <div className="text-xs opacity-80">Puntos</div>
          </div>
        </div>
      </motion.header>

      {/* Panel de estado del juego */}
      <div className="px-4 mb-4">
        <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-4">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center space-x-2 text-white">
              <Clock className="w-5 h-5" />
              <span className="font-bold text-lg">
                {formatTime(Math.max(0, state.gameData.timeRemaining + (skillEffects.bonus_time || 0)))}
              </span>
            </div>

            <div className="flex items-center space-x-4 text-white text-sm">
              <span className="flex items-center space-x-1">
                <Target className="w-4 h-4" />
                <span>Paso {state.gameData.currentStep + 1}/{state.currentRecipe.steps.length}</span>
              </span>
              <span className="flex items-center space-x-1">
                <XCircle className="w-4 h-4 text-red-300" />
                <span>{state.gameData.mistakes}</span>
              </span>
            </div>
          </div>

          {/* Barra de progreso */}
          <div className="bg-white bg-opacity-20 rounded-full h-2 mb-2">
            <motion.div
              className="bg-gradient-to-r from-yellow-400 to-orange-400 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
      </div>

      {/* Competidores (modo single player con IA) */}
      {(state.gameMode === 'singleplayer' && aiOpponents.length > 0) && (
        <div className="px-4 mb-4">
          <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-4">
            <h3 className="text-white font-bold mb-3 flex items-center space-x-2">
              <Trophy className="w-5 h-5" />
              <span>Competidores</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Tu progreso */}
              <div className="bg-blue-500 bg-opacity-30 rounded-lg p-3 text-white">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-2xl">👤</span>
                  <div>
                    <div className="font-bold">Tú</div>
                    <div className="text-xs opacity-80">Puntos: {state.gameData.score}</div>
                  </div>
                </div>
                <div className="bg-white bg-opacity-20 rounded-full h-2">
                  <div 
                    className="bg-blue-400 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${(state.gameData.currentStep / state.currentRecipe.steps.length) * 100}%` }}
                  />
                </div>
              </div>

              {/* Oponentes IA */}
              {aiOpponents.map((opponent) => (
                <div key={opponent.id} className="bg-gray-500 bg-opacity-30 rounded-lg p-3 text-white">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-2xl">{opponent.avatar}</span>
                    <div>
                      <div className="font-bold text-sm">{opponent.name}</div>
                      <div className="text-xs opacity-80">Puntos: {opponent.score}</div>
                    </div>
                  </div>
                  <div className="bg-white bg-opacity-20 rounded-full h-2">
                    <div 
                      className="bg-red-400 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${(opponent.currentStep / state.currentRecipe.steps.length) * 100}%` }}
                    />
                  </div>
                  {opponent.isFinished && (
                    <div className="text-xs text-green-300 mt-1">¡Terminado!</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Competidores multijugador */}
      {state.gameMode === 'multiplayer' && multiplayerOpponents.length > 0 && (
        <div className="px-4 mb-4">
          <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-4">
            <h3 className="text-white font-bold mb-3 flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <span>Jugadores en Vivo</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              {/* Tu progreso */}
              <div className="bg-blue-500 bg-opacity-30 rounded-lg p-3 text-white">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="text-2xl">👤</span>
                  <div>
                    <div className="font-bold text-sm">Tú</div>
                    <div className="text-xs opacity-80">
                      {state.gameData.score} pts • {state.gameData.mistakes} errores
                    </div>
                  </div>
                </div>
                <div className="bg-white bg-opacity-20 rounded-full h-2">
                  <div 
                    className="bg-blue-400 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${(state.gameData.currentStep / state.currentRecipe.steps.length) * 100}%` }}
                  />
                </div>
              </div>

              {/* Otros jugadores */}
              {multiplayerOpponents.map((opponent) => (
                <div key={opponent.id} className={`rounded-lg p-3 text-white ${
                  opponent.isFinished ? 'bg-green-500 bg-opacity-30' : 'bg-gray-500 bg-opacity-30'
                }`}>
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-2xl">{opponent.avatar}</span>
                    <div>
                      <div className="font-bold text-sm">{opponent.username}</div>
                      <div className="text-xs opacity-80">
                        {opponent.score} pts • {opponent.mistakes} errores
                      </div>
                    </div>
                  </div>
                  <div className="bg-white bg-opacity-20 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-500 ${
                        opponent.isFinished ? 'bg-green-400' : 'bg-orange-400'
                      }`}
                      style={{ width: `${(opponent.currentStep / state.currentRecipe.steps.length) * 100}%` }}
                    />
                  </div>
                  {opponent.isFinished && (
                    <div className="text-xs text-green-300 mt-1 flex items-center space-x-1">
                      <CheckCircle className="w-3 h-3" />
                      <span>¡Terminado!</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {/* Paso actual */}
      <div className="px-4 mb-6">
        <motion.div
          key={state.gameData.currentStep}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-6"
        >
          <div className="text-center mb-6">
            <div className="text-6xl mb-3">{getStepIcon(currentStep.action)}</div>
            <h2 className="text-2xl font-bold text-white mb-2">
              {currentStep.action} {currentStep.ingredient && `- ${currentStep.ingredient}`}
            </h2>
            <p className="text-white text-opacity-80">{currentStep.description}</p>
            <div className="mt-2 text-sm text-white text-opacity-60">
              Tiempo sugerido: {currentStep.time}s
            </div>
          </div>

          {/* Selección de ingredientes (si es necesario) */}
          {currentStep.ingredient && (
            <div className="mb-6">
              <h3 className="text-white font-bold mb-3 text-center">
                Selecciona los ingredientes:
              </h3>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                {state.recipeIngredients.map((ingredient) => {
                  const isSelected = selectedIngredients.includes(ingredient.id);
                  const isRequired = ingredient.name === currentStep.ingredient;
                  const isHighlighted = skillEffects.ingredient_highlight && isRequired;
                  
                  return (
                    <motion.button
                      key={ingredient.id}
                      onClick={() => handleIngredientSelect(ingredient.id)}
                      className={`p-4 rounded-xl text-center transition-all ${
                        isSelected 
                          ? 'bg-green-500 bg-opacity-80 shadow-lg' 
                          : isHighlighted
                          ? 'bg-yellow-500 bg-opacity-60 ring-4 ring-yellow-300 shadow-lg'
                          : isRequired
                          ? 'bg-yellow-500 bg-opacity-40 ring-2 ring-yellow-400'
                          : 'bg-white bg-opacity-20 hover:bg-opacity-30'
                      }`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <div className="text-3xl mb-2">{ingredient.emoji}</div>
                      <div className="text-white text-xs font-medium">{ingredient.name}</div>
                      {isSelected && (
                        <CheckCircle className="w-4 h-4 text-white mx-auto mt-1" />
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Botón de acción */}
          <div className="text-center">
            <motion.button
              onClick={handleSubmitStep}
              disabled={currentStep.ingredient && selectedIngredients.length === 0}
              className="bg-gradient-to-r from-green-500 to-blue-500 text-white px-8 py-4 rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="flex items-center space-x-2">
                <Zap className="w-6 h-6" />
                <span>
                  {currentStep.ingredient ? 'Continuar Paso' : 'Completar Paso'}
                </span>
              </div>
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* Ingredientes disponibles (parte inferior) */}
      <div className="px-4 pb-6">
        <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-4">
          <h3 className="text-white font-bold mb-3 text-center flex items-center justify-center space-x-2">
            <ChefHat className="w-5 h-5" />
            <span>Despensa</span>
          </h3>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
            {state.ingredients.slice(0, 16).map((ingredient) => (
              <motion.div
                key={ingredient.id}
                className="bg-white bg-opacity-20 p-2 rounded-lg text-center"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <div className="text-2xl mb-1">{ingredient.emoji}</div>
                <div className="text-white text-xs">{ingredient.name}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal de fin de juego */}
      <AnimatePresence>
        {!state.gameData.isPlaying && state.gameData.currentStep > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white rounded-2xl p-8 max-w-md w-full text-center"
            >
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-3xl font-bold text-gray-800 mb-4">
                ¡Plato Completado!
              </h2>
              
              <div className="bg-gray-100 rounded-xl p-4 mb-6">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="font-bold text-gray-800">Puntuación Final</div>
                    <div className="text-2xl font-bold text-blue-600">{state.gameData.score}</div>
                  </div>
                  <div>
                    <div className="font-bold text-gray-800">Tiempo Bonus</div>
                    <div className="text-2xl font-bold text-green-600">
                      {(state.gameData.timeBonus || 0) + (skillEffects.precision_bonus ? Math.floor((state.gameData.timeBonus || 0) * 0.25) : 0)}
                    </div>
                  </div>
                  <div>
                    <div className="font-bold text-gray-800">Errores</div>
                    <div className="text-2xl font-bold text-red-600">{state.gameData.mistakes}</div>
                  </div>
                  <div>
                    <div className="font-bold text-gray-800">Tiempo</div>
                    <div className="text-2xl font-bold text-purple-600">
                      {formatTime(state.currentRecipe.time_limit - state.gameData.timeRemaining)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex space-x-3">
                <motion.button
                  onClick={() => dispatch({ type: 'SET_VIEW', payload: 'menu' })}
                  className="flex-1 bg-gray-500 text-white py-3 rounded-xl font-medium hover:bg-gray-600 transition-all"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Menú Principal
                </motion.button>
                <motion.button
                  onClick={() => {
                    dispatch({ type: 'RESET_GAME' });
                    setShowRecipeSelect(true);
                    setDifficultySelect(null);
                  }}
                  className="flex-1 bg-gradient-to-r from-green-500 to-blue-500 text-white py-3 rounded-xl font-medium hover:shadow-lg transition-all"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Jugar de Nuevo
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}