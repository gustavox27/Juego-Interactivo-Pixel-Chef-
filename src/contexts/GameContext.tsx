import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { AuthService } from '../lib/auth';
import { GameService } from '../lib/gameService';
import { ProgressionService } from '../lib/progressionService';
import { audioService } from '../lib/audioService';
import type { AuthUser, Recipe, Ingredient, GameRoom, GameSession, UserProgression } from '../lib/supabase';
import type { Achievement } from '../lib/progressionService';

interface GameState {
  user: AuthUser | null;
  userProgression: UserProgression | null;
  isLoading: boolean;
  error: string | null;
  currentView: 'menu' | 'lobby' | 'game' | 'tutorial' | 'leaderboard' | 'auth';
  gameMode: 'multiplayer' | 'singleplayer' | null;
  difficulty: 'facil' | 'medio' | 'dificil';
  recipes: Recipe[];
  ingredients: Ingredient[];
  currentRecipe: Recipe | null;
  recipeIngredients: Ingredient[];
  currentRoom: GameRoom | null;
  currentSession: GameSession | null;
  gameData: {
    score: number;
    mistakes: number;
    timeRemaining: number;
    currentStep: number;
    selectedIngredients: string[];
    completedSteps: number[];
    isPlaying: boolean;
    round: number;
    maxRounds: number;
  };
  leaderboard: any[];
  dailyChallenge: any;
  isMuted: boolean;
  showProgressionPanel: boolean;
  recentAchievements: Achievement[];
}

type GameAction = 
  | { type: 'SET_USER'; payload: AuthUser | null }
  | { type: 'SET_USER_PROGRESSION'; payload: UserProgression | null }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_VIEW'; payload: GameState['currentView'] }
  | { type: 'SET_GAME_MODE'; payload: GameState['gameMode'] }
  | { type: 'SET_DIFFICULTY'; payload: GameState['difficulty'] }
  | { type: 'SET_RECIPES'; payload: Recipe[] }
  | { type: 'SET_INGREDIENTS'; payload: Ingredient[] }
  | { type: 'SET_CURRENT_RECIPE'; payload: Recipe | null }
  | { type: 'SET_RECIPE_INGREDIENTS'; payload: Ingredient[] }
  | { type: 'SET_CURRENT_ROOM'; payload: GameRoom | null }
  | { type: 'SET_CURRENT_SESSION'; payload: GameSession | null }
  | { type: 'UPDATE_GAME_DATA'; payload: Partial<GameState['gameData']> }
  | { type: 'SET_LEADERBOARD'; payload: any[] }
  | { type: 'SET_DAILY_CHALLENGE'; payload: any }
  | { type: 'TOGGLE_MUTE' }
  | { type: 'SELECT_INGREDIENT'; payload: string }
  | { type: 'RESET_GAME' }
  | { type: 'SHOW_PROGRESSION_PANEL'; payload: boolean }
  | { type: 'ADD_RECENT_ACHIEVEMENT'; payload: Achievement }
  | { type: 'CLEAR_RECENT_ACHIEVEMENTS' };

const initialState: GameState = {
  user: null,
  userProgression: null,
  isLoading: false,
  error: null,
  currentView: 'menu',
  gameMode: null,
  difficulty: 'facil',
  recipes: [],
  ingredients: [],
  currentRecipe: null,
  recipeIngredients: [],
  currentRoom: null,
  currentSession: null,
  gameData: {
    score: 0,
    mistakes: 0,
    timeRemaining: 0,
    currentStep: 0,
    selectedIngredients: [],
    completedSteps: [],
    isPlaying: false,
    round: 1,
    maxRounds: 3,
  },
  leaderboard: [],
  dailyChallenge: null,
  isMuted: false,
  showProgressionPanel: false,
  recentAchievements: [],
};

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'SET_USER_PROGRESSION':
      return { ...state, userProgression: action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_VIEW':
      return { ...state, currentView: action.payload };
    case 'SET_GAME_MODE':
      return { ...state, gameMode: action.payload };
    case 'SET_DIFFICULTY':
      return { ...state, difficulty: action.payload };
    case 'SET_RECIPES':
      return { ...state, recipes: action.payload };
    case 'SET_INGREDIENTS':
      return { ...state, ingredients: action.payload };
    case 'SET_CURRENT_RECIPE':
      return { ...state, currentRecipe: action.payload };
    case 'SET_RECIPE_INGREDIENTS':
      return { ...state, recipeIngredients: action.payload };
    case 'SET_CURRENT_ROOM':
      return { ...state, currentRoom: action.payload };
    case 'SET_CURRENT_SESSION':
      return { ...state, currentSession: action.payload };
    case 'UPDATE_GAME_DATA':
      return { 
        ...state, 
        gameData: { ...state.gameData, ...action.payload }
      };
    case 'SET_LEADERBOARD':
      return { ...state, leaderboard: action.payload };
    case 'SET_DAILY_CHALLENGE':
      return { ...state, dailyChallenge: action.payload };
    case 'TOGGLE_MUTE':
      const newMuteState = !state.isMuted;
      audioService.setMuted(newMuteState);
      return { ...state, isMuted: newMuteState };
    case 'SELECT_INGREDIENT':
      const selectedIngredients = state.gameData.selectedIngredients.includes(action.payload)
        ? state.gameData.selectedIngredients.filter(id => id !== action.payload)
        : [...state.gameData.selectedIngredients, action.payload];
      return {
        ...state,
        gameData: { ...state.gameData, selectedIngredients }
      };
    case 'RESET_GAME':
      return {
        ...state,
        gameData: {
          ...initialState.gameData,
          round: state.gameData.round,
          maxRounds: state.gameData.maxRounds,
        }
      };
    case 'SHOW_PROGRESSION_PANEL':
      return { ...state, showProgressionPanel: action.payload };
    case 'ADD_RECENT_ACHIEVEMENT':
      return { 
        ...state, 
        recentAchievements: [...state.recentAchievements, action.payload]
      };
    case 'CLEAR_RECENT_ACHIEVEMENTS':
      return { ...state, recentAchievements: [] };
    default:
      return state;
  }
}

const GameContext = createContext<{
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  actions: {
    login: (email: string, password: string) => Promise<boolean>;
    register: (email: string, password: string, username: string) => Promise<boolean>;
    logout: () => Promise<void>;
    startGame: (mode: 'multiplayer' | 'singleplayer', difficulty: 'facil' | 'medio' | 'dificil') => Promise<void>;
    loadRecipes: () => Promise<void>;
    loadIngredients: () => Promise<void>;
    selectRecipe: (recipeId: string) => Promise<void>;
    createRoom: (name: string, difficulty: string) => Promise<boolean>;
    joinRoom: (roomId: string) => Promise<boolean>;
    startRound: () => Promise<void>;
    submitStep: (stepIndex: number, selectedIngredients: string[]) => boolean;
    completeGame: () => Promise<void>;
    loadLeaderboard: () => Promise<void>;
    loadDailyChallenge: () => Promise<void>;
    loadUserProgression: () => Promise<void>;
    showProgressionPanel: () => void;
    hideProgressionPanel: () => void;
  };
} | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  // Inicialización
  useEffect(() => {
    const init = async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      try {
        const user = await AuthService.getCurrentUser();
        dispatch({ type: 'SET_USER', payload: user });
        
        if (user) {
          dispatch({ type: 'SET_VIEW', payload: 'menu' });
          await loadUserProgression();
        } else {
          dispatch({ type: 'SET_VIEW', payload: 'auth' });
        }
        
        // Cargar datos iniciales
        await Promise.all([
          loadRecipes(),
          loadIngredients(),
          loadLeaderboard(),
          loadDailyChallenge(),
        ]);
        
      } catch (error) {
        dispatch({ type: 'SET_ERROR', payload: 'Error al inicializar la aplicación' });
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    };

    init();
  }, []);

  // Funciones de autenticación
  const login = async (email: string, password: string): Promise<boolean> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const { user, error } = await AuthService.signIn(email, password);
      
      if (error) {
        dispatch({ type: 'SET_ERROR', payload: error.message });
        return false;
      }

      const fullUser = await AuthService.getCurrentUser();
      dispatch({ type: 'SET_USER', payload: fullUser });
      dispatch({ type: 'SET_VIEW', payload: 'menu' });
      await loadUserProgression();
      audioService.playSuccess();
      return true;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Error al iniciar sesión' });
      return false;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const register = async (email: string, password: string, username: string): Promise<boolean> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    dispatch({ type: 'SET_ERROR', payload: null });

    try {
      const { user, error } = await AuthService.signUp(email, password, username);
      
      if (error) {
        dispatch({ type: 'SET_ERROR', payload: error.message });
        return false;
      }

      audioService.playSuccess();
      return true;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Error al crear cuenta' });
      return false;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const logout = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });

    try {
      await AuthService.signOut();
      dispatch({ type: 'SET_USER', payload: null });
      dispatch({ type: 'SET_VIEW', payload: 'auth' });
      dispatch({ type: 'RESET_GAME' });
      dispatch({ type: 'SET_USER_PROGRESSION', payload: null });
      audioService.playClick();
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Error al cerrar sesión' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  // Funciones del juego
  const loadRecipes = async () => {
    try {
      const recipes = await GameService.getRecipes();
      // Filter out recipes without valid steps to prevent undefined errors
      const validRecipes = recipes.filter(r => r.steps && r.steps.length > 0);
      dispatch({ type: 'SET_RECIPES', payload: validRecipes });
    } catch (error) {
      console.error('Error al cargar recetas:', error);
    }
  };

  const loadIngredients = async () => {
    try {
      const ingredients = await GameService.getIngredients();
      dispatch({ type: 'SET_INGREDIENTS', payload: ingredients });
    } catch (error) {
      console.error('Error al cargar ingredientes:', error);
    }
  };

  const selectRecipe = async (recipeId: string) => {
    try {
      const recipe = await GameService.getRecipeById(recipeId);
      const recipeIngredients = await GameService.getRecipeIngredients(recipeId);
      
      // Validate recipe has valid steps
      if (!recipe || !recipe.steps || !Array.isArray(recipe.steps) || recipe.steps.length === 0) {
        dispatch({ type: 'SET_ERROR', payload: 'La receta seleccionada no tiene pasos válidos' });
        dispatch({ type: 'SET_VIEW', payload: 'menu' });
        return;
      }
      
      dispatch({ type: 'SET_CURRENT_RECIPE', payload: recipe });
      dispatch({ 
        type: 'SET_RECIPE_INGREDIENTS', 
        payload: recipeIngredients.map(ri => ri.ingredient).filter(Boolean)
      });
    } catch (error) {
      console.error('Error al seleccionar receta:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Error al cargar la receta' });
      dispatch({ type: 'SET_VIEW', payload: 'menu' });
    }
  };

  const startGame = async (mode: 'multiplayer' | 'singleplayer', difficulty: 'facil' | 'medio' | 'dificil') => {
    dispatch({ type: 'SET_GAME_MODE', payload: mode });
    dispatch({ type: 'SET_DIFFICULTY', payload: difficulty });
    
    if (mode === 'multiplayer') {
      dispatch({ type: 'SET_VIEW', payload: 'lobby' });
    } else {
      // Para modo individual, ir directamente al juego
      dispatch({ type: 'SET_VIEW', payload: 'game' });
    }
  };

  const createRoom = async (name: string, difficulty: string): Promise<GameRoom | null> => {
    if (!state.user?.profile) return false;

    try {
      const room = await GameService.createGameRoom(name, state.user.profile.id, difficulty);
      if (room) {
        dispatch({ type: 'SET_CURRENT_ROOM', payload: room });
        audioService.playSuccess();
        return room;
      }
      return null;
    } catch (error) {
      console.error('Error al crear sala:', error);
      return null;
    }
  };

  const joinRoom = async (roomId: string): Promise<boolean> => {
    if (!state.user?.profile) return false;

    try {
      const success = await GameService.joinGameRoom(roomId, state.user.profile.id);
      if (success) {
        // Forzar sincronización completa de la sala
        const syncResult = await GameService.forceRoomSync(roomId);
        if (syncResult.room) {
          dispatch({ type: 'SET_CURRENT_ROOM', payload: syncResult.room });
          console.log('✅ Successfully joined and synced room:', syncResult.room.name);
        } else {
          console.error('❌ Failed to sync room after joining');
          return false;
        }
        audioService.playSuccess();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error al unirse a sala:', error);
      return false;
    }
  };

  const startRound = async () => {
    if (!state.currentRecipe) return;

    dispatch({ 
      type: 'UPDATE_GAME_DATA', 
      payload: { 
        isPlaying: true,
        timeRemaining: state.currentRecipe.time_limit,
        currentStep: 0,
        selectedIngredients: [],
        completedSteps: [],
      }
    });

    // Iniciar temporizador
    const timer = setInterval(() => {
      dispatch({ type: 'UPDATE_GAME_DATA', payload: { 
        timeRemaining: Math.max(0, state.gameData.timeRemaining - 1)
      }});
      
      if (state.gameData.timeRemaining <= 0) {
        clearInterval(timer);
        completeGame();
      }
      
      if (state.gameData.timeRemaining <= 10) {
        audioService.playTick();
      }
    }, 1000);

    audioService.playBell();
  };

  const submitStep = (stepIndex: number, selectedIngredients: string[]): boolean => {
    if (!state.currentRecipe) return false;

    const step = state.currentRecipe.steps[stepIndex];
    const requiredIngredient = step.ingredient;
    
    // Verificar si se seleccionó el ingrediente correcto
    const isCorrect = !requiredIngredient || 
      selectedIngredients.some(id => {
        const ingredient = state.ingredients.find(i => i.id === id);
        return ingredient?.name === requiredIngredient;
      });

    if (isCorrect) {
      const newCompletedSteps = [...state.gameData.completedSteps, stepIndex];
      const isLastStep = stepIndex === state.currentRecipe.steps.length - 1;
      
      dispatch({ 
        type: 'UPDATE_GAME_DATA', 
        payload: { 
          score: state.gameData.score + (step.time * 10),
          selectedIngredients: [],
          completedSteps: newCompletedSteps,
          currentStep: isLastStep ? stepIndex : stepIndex + 1,
          isPlaying: !isLastStep
        }
      });
      audioService.playSuccess();
      
      // Verificar si es el último paso
      if (isLastStep) {
        completeGame();
      }
      
      return true;
    } else {
      dispatch({ 
        type: 'UPDATE_GAME_DATA', 
        payload: { 
          mistakes: state.gameData.mistakes + 1,
          score: Math.max(0, state.gameData.score - 10)
        }
      });
      audioService.playError();
      return false;
    }
  };

  const completeGame = async () => {
    if (!state.user?.profile || !state.currentRecipe) return;

    // Calcular puntuación final
    const timeBonus = state.gameData.timeRemaining * 5;
    const perfectBonus = state.gameData.mistakes === 0 ? 100 : 0;
    const finalScore = state.gameData.score + timeBonus + perfectBonus;
    
    dispatch({ 
      type: 'UPDATE_GAME_DATA', 
      payload: { 
        score: finalScore,
        timeBonus,
      }
    });

    // Procesar finalización del juego con el sistema de progresión
    const gameResult = {
      won: state.gameData.currentStep >= state.currentRecipe.steps.length,
      score: finalScore,
      mistakes: state.gameData.mistakes,
      timeRemaining: state.gameData.timeRemaining,
      recipeCompleted: true,
      isPerfect: state.gameData.mistakes === 0,
      completionTime: state.currentRecipe.time_limit - state.gameData.timeRemaining,
      isMultiplayer: state.gameMode === 'multiplayer',
    };

    const progressionResult = await ProgressionService.processGameCompletion(
      state.user.profile.id,
      gameResult
    );

    // Mostrar nuevos logros
    for (const achievement of progressionResult.newAchievements) {
      dispatch({ type: 'ADD_RECENT_ACHIEVEMENT', payload: achievement });
    }

    // Actualizar progresión del usuario
    await loadUserProgression();

    // Guardar puntuación si hay sesión activa
    if (state.currentSession && state.user?.profile) {
      await GameService.saveScore(
        state.currentSession.id,
        state.user.profile.id,
        finalScore,
        {
          mistakes: state.gameData.mistakes,
          timeBonus,
          perfectRounds: state.gameData.mistakes === 0 ? 1 : 0,
          completedRecipes: state.currentRecipe ? [state.currentRecipe.id] : [],
        }
      );
    }

    audioService.playVictory();
    
    // Recargar leaderboard
    await loadLeaderboard();
  };

  const loadLeaderboard = async () => {
    try {
      const leaderboard = await GameService.getLeaderboard();
      dispatch({ type: 'SET_LEADERBOARD', payload: leaderboard });
    } catch (error) {
      console.error('Error al cargar leaderboard:', error);
    }
  };

  const loadDailyChallenge = async () => {
    try {
      const challenge = await GameService.getTodayChallenge();
      dispatch({ type: 'SET_DAILY_CHALLENGE', payload: challenge });
    } catch (error) {
      console.error('Error al cargar desafío diario:', error);
    }
  };

  const loadUserProgression = async () => {
    if (!state.user?.profile) return;

    try {
      let progression = await ProgressionService.getUserProgression(state.user.profile.id);
      
      // Si no existe progresión, crearla
      if (!progression) {
        progression = await ProgressionService.createUserProgression(state.user.profile.id);
      }
      
      dispatch({ type: 'SET_USER_PROGRESSION', payload: progression });
    } catch (error) {
      console.error('Error al cargar progresión del usuario:', error);
    }
  };

  const showProgressionPanel = () => {
    dispatch({ type: 'SHOW_PROGRESSION_PANEL', payload: true });
  };

  const hideProgressionPanel = () => {
    dispatch({ type: 'SHOW_PROGRESSION_PANEL', payload: false });
  };

  const actions = {
    login,
    register,
    logout,
    startGame,
    loadRecipes,
    loadIngredients,
    selectRecipe,
    createRoom,
    joinRoom,
    startRound,
    submitStep,
    completeGame,
    loadLeaderboard,
    loadDailyChallenge,
    loadUserProgression,
    showProgressionPanel,
    hideProgressionPanel,
  };

  return (
    <GameContext.Provider value={{ state, dispatch, actions }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame debe usarse dentro de un GameProvider');
  }
  return context;
}