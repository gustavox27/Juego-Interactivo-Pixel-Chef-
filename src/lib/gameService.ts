import { supabase } from './supabase';
import type { 
  Recipe, 
  Ingredient, 
  GameRoom, 
  GameSession, 
  GameScore, 
  RecipeIngredient,
  DailyChallenge 
} from './supabase';

export class GameService {
  // Recetas
  static async getRecipes(difficulty?: string): Promise<Recipe[]> {
    try {
      let query = supabase.from('recipes').select('*');
      
      if (difficulty) {
        query = query.eq('difficulty', difficulty);
      }
      
      const { data, error } = await query.order('difficulty');
      
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error al obtener recetas:', error);
      return [];
    }
  }

  static async getRecipeById(id: string): Promise<Recipe | null> {
    try {
      const { data, error } = await supabase
        .from('recipes')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error al obtener receta:', error);
      return null;
    }
  }

  // Ingredientes
  static async getIngredients(): Promise<Ingredient[]> {
    try {
      const { data, error } = await supabase
        .from('ingredients')
        .select('*')
        .order('category', { ascending: true });
      
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error al obtener ingredientes:', error);
      return [];
    }
  }

  static async getRecipeIngredients(recipeId: string): Promise<(RecipeIngredient & { ingredient: Ingredient })[]> {
    try {
      const { data, error } = await supabase
        .from('recipe_ingredients')
        .select(`
          *,
          ingredient:ingredients(*)
        `)
        .eq('recipe_id', recipeId);
      
      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error al obtener ingredientes de receta:', error);
      return [];
    }
  }

  // Salas multijugador
  static async createGameRoom(
    name: string, 
    hostId: string, 
    difficulty: string, 
    maxPlayers: number = 4,
    isPrivate: boolean = false,
    password: string = ''
  ): Promise<GameRoom | null> {
    try {
      const { data, error } = await supabase
        .from('game_rooms')
        .insert({
          name,
          host_id: hostId,
          max_players: maxPlayers,
          current_players: 1,
          difficulty,
          is_private: isPrivate,
          password,
        })
        .select()
        .single();

      if (error) throw error;

      // Automatically add the host as a player
      if (data) {
        const { error: joinError } = await supabase
          .from('room_players')
          .insert({
            room_id: data.id,
            player_id: hostId,
            is_ready: false,
          });

        if (joinError) {
          console.error('Error adding host to room:', joinError);
          // Don't fail the room creation if we can't add the host
        }
      }

      return data;
    } catch (error) {
      console.error('Error al crear sala:', error);
      return null;
    }
  }

  static async getAvailableRooms(): Promise<GameRoom[]> {
    try {
      const { data, error } = await supabase
        .from('game_rooms')
        .select('*')
        .eq('status', 'waiting')
        .eq('is_private', false)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []).filter(room => room.current_players < room.max_players);
    } catch (error) {
      console.error('Error al obtener salas:', error);
      return [];
    }
  }

  static async joinGameRoom(roomId: string, playerId: string): Promise<boolean> {
    try {
      // Verificar si el jugador ya está en la sala
      const { data: existingPlayer } = await supabase
        .from('room_players')
        .select('*')
        .eq('room_id', roomId)
        .eq('player_id', playerId)
        .maybeSingle();

      if (existingPlayer) {
        return true; // Ya está en la sala
      }

      // Verificar si la sala existe y tiene espacio
      const { data: room, error: roomError } = await supabase
        .from('game_rooms')
        .select('*')
        .eq('id', roomId)
        .eq('status', 'waiting')
        .single();

      if (roomError || !room) {
        throw new Error('Room not found or not available');
      }

      if (room.current_players >= room.max_players) {
        throw new Error('Room is full');
      }

      // Añadir jugador a la sala
      const { error: joinError } = await supabase
        .from('room_players')
        .insert({
          room_id: roomId,
          player_id: playerId,
          is_ready: false,
        });

      if (joinError) throw joinError;

      // Incrementar el contador de jugadores en la sala
      const { error: updateError } = await supabase
        .from('game_rooms')
        .update({ 
          current_players: room.current_players + 1 
        })
        .eq('id', roomId);

      if (updateError) throw updateError;
      return true;
    } catch (error) {
      console.error('Error al unirse a sala:', error);
      return false;
    }
  }

  static async updateGameRoom(roomId: string, updates: Partial<GameRoom>): Promise<boolean> {
    try {
      console.log('Updating game room:', roomId, 'with updates:', updates);
      
      const { error } = await supabase
        .from('game_rooms')
        .update(updates)
        .eq('id', roomId);

      if (error) {
        console.error('Error updating game room:', error);
        throw error;
      }
      
      console.log('Game room updated successfully');
      return true;
    } catch (error) {
      console.error('Error al actualizar sala:', error);
      return false;
    }
  }

  static async getRoomPlayers(roomId: string): Promise<Array<{
    id: string;
    player_id: string;
    is_ready: boolean;
    joined_at: string;
    player: { username: string; avatar_url: string };
  }>> {
    try {
      const { data, error } = await supabase
        .from('room_players')
        .select(`
          *,
          player:profiles(username, avatar_url)
        `)
        .eq('room_id', roomId)
        .order('joined_at', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error al obtener jugadores de sala:', error);
      return [];
    }
  }

  static async updatePlayerReadyStatus(roomId: string, playerId: string, isReady: boolean): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('room_players')
        .update({ is_ready: isReady })
        .eq('room_id', roomId)
        .eq('player_id', playerId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error al actualizar estado ready:', error);
      return false;
    }
  }

  static async leaveGameRoom(roomId: string, playerId: string): Promise<boolean> {
    try {
      // Obtener información actual de la sala
      const { data: room, error: roomError } = await supabase
        .from('game_rooms')
        .select('current_players')
        .eq('id', roomId)
        .single();

      if (roomError) throw roomError;

      const { error } = await supabase
        .from('room_players')
        .delete()
        .eq('room_id', roomId)
        .eq('player_id', playerId);

      if (error) throw error;

      // Decrementar el contador de jugadores en la sala
      const { error: updateError } = await supabase
        .from('game_rooms')
        .update({ 
          current_players: Math.max(0, room.current_players - 1)
        })
        .eq('id', roomId);

      if (updateError) throw updateError;
      return true;
    } catch (error) {
      console.error('Error al salir de la sala:', error);
      return false;
    }
  }

  static async isRoomHost(roomId: string, playerId: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('game_rooms')
        .select('host_id')
        .eq('id', roomId)
        .single();

      if (error) throw error;
      return data?.host_id === playerId;
    } catch (error) {
      console.error('Error al verificar host:', error);
      return false;
    }
  }

  // Sesiones de juego
  static async createGameSession(roomId: string, recipeId: string): Promise<GameSession | null> {
    try {
      console.log('Creating game session for room:', roomId, 'with recipe:', recipeId);
      const { data, error } = await supabase
        .from('game_sessions')
        .insert({
          room_id: roomId,
          recipe_id: recipeId,
          time_remaining: 120, // 2 minutos por defecto
        })
        .select()
        .single();

      if (error) throw error;
      console.log('Game session created successfully:', data);
      return data;
    } catch (error) {
      console.error('Error al crear sesión:', error);
      return null;
    }
  }

  static async getActiveGameSession(roomId: string): Promise<GameSession | null> {
    try {
      console.log('Getting active game session for room:', roomId);
      
      // Intentar obtener la sesión activa con más detalle
      const { data, error } = await supabase
        .from('game_sessions')
        .select('*')
        .eq('room_id', roomId)
        .in('status', ['waiting', 'playing'])
        .order('created_at', { ascending: false })
        .maybeSingle();

      if (error) {
        console.error('Error getting active game session:', error);
        throw error;
      }
      
      console.log('Active game session found:', data);
      
      // Si no se encuentra una sesión activa, intentar buscar la más reciente
      if (!data) {
        console.log('No active session found, trying to get most recent...');
        const { data: recentData, error: recentError } = await supabase
          .from('game_sessions')
          .select('*')
          .eq('room_id', roomId)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        
        if (!recentError && recentData) {
          console.log('Most recent session found:', recentData);
          return recentData;
        }
      }
      
      return data;
    } catch (error) {
      console.error('Error al obtener sesión activa:', error);
      return null;
    }
  }

  static async updateGameSession(sessionId: string, updates: Partial<GameSession>): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('game_sessions')
        .update(updates)
        .eq('id', sessionId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error al actualizar sesión:', error);
      return false;
    }
  }

  // Puntuaciones
  static async saveScore(
    sessionId: string,
    playerId: string,
    score: number,
    gameStats: {
      mistakes: number;
      timeBonus: number;
      perfectRounds: number;
      completedRecipes: string[];
    }
  ): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('game_scores')
        .insert({
          session_id: sessionId,
          player_id: playerId,
          score,
          mistakes: gameStats.mistakes,
          time_bonus: gameStats.timeBonus,
          perfect_rounds: gameStats.perfectRounds,
          completed_recipes: gameStats.completedRecipes,
        });

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error al guardar puntuación:', error);
      return false;
    }
  }

  static async getLeaderboard(limit: number = 10): Promise<(GameScore & { player: { username: string } })[]> {
    try {
      const { data, error } = await supabase
        .from('game_scores')
        .select(`
          *,
          player:profiles(username)
        `)
        .order('score', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error al obtener ranking:', error);
      return [];
    }
  }

  // Desafíos diarios
  static async getTodayChallenge(): Promise<DailyChallenge | null> {
    try {
      const today = new Date().toISOString().split('T')[0];
      const { data, error } = await supabase
        .from('daily_challenges')
        .select('*')
        .eq('date', today)
        .maybeSingle();

      if (error) throw error;
      return data || null;
    } catch (error) {
      console.error('Error al obtener desafío diario:', error);
      return null;
    }
  }

  // IA para modo unijugador
  static generateAIMove(difficulty: 'facil' | 'medio' | 'dificil', gameState: any) {
    const difficultySettings = {
      facil: { speed: 0.7, accuracy: 0.6, mistakes: 0.4 },
      medio: { speed: 0.85, accuracy: 0.8, mistakes: 0.25 },
      dificil: { speed: 1.0, accuracy: 0.95, mistakes: 0.1 }
    };

    const settings = difficultySettings[difficulty];
    const randomDelay = Math.random() * (1000 / settings.speed);
    const makesMistake = Math.random() < settings.mistakes;
    
    return {
      delay: randomDelay,
      accuracy: settings.accuracy,
      makesMistake,
    };
  }

  // Suscripción a cambios en tiempo real
  static subscribeToRoomPlayers(roomId: string, callback: (payload: any) => void) {
    console.log('🔌 Setting up room players subscription for:', roomId);
    
    const channel = supabase
      .channel(`room_players_${roomId}`)
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'room_players',
          filter: `room_id=eq.${roomId}`
        }, 
        (payload) => {
          console.log('👥 Room players change:', payload);
          callback(payload);
        }
      )
      .subscribe((status) => {
        console.log('👥 Room players subscription status:', status);
      });
    
    return channel;
  }

  static subscribeToGameRoom(roomId: string, callback: (payload: any) => void) {
    console.log('🔌 Setting up game room subscription for:', roomId);
    
    const channel = supabase
      .channel(`game_room_${roomId}`)
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'game_rooms',
          filter: `id=eq.${roomId}`
        }, 
        (payload) => {
          console.log('🏠 Game room change:', payload);
          callback(payload);
        }
      )
      .subscribe((status) => {
        console.log('🏠 Game room subscription status:', status);
      });
    
    return channel;
  }

  static subscribeToGameSession(sessionId: string, callback: (payload: any) => void) {
    console.log('🔌 Setting up game session subscription for:', sessionId);
    
    const channel = supabase
      .channel(`game_session_${sessionId}`)
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'game_sessions',
          filter: `id=eq.${sessionId}`
        }, 
        (payload) => {
          console.log('🎯 Game session change:', payload);
          callback(payload);
        }
      )
      .subscribe((status) => {
        console.log('🎯 Game session subscription status:', status);
      });
    
    return channel;
  }

  // Función para verificar el estado de la sala de forma manual (fallback)
  static async pollRoomStatus(roomId: string): Promise<GameRoom | null> {
    try {
      const { data, error } = await supabase
        .from('game_rooms')
        .select('*')
        .eq('id', roomId)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('❌ Error polling room status:', error);
      return null;
    }
  }

  // Función para forzar la sincronización de estado
  static async forceRoomSync(roomId: string): Promise<{
    room: GameRoom | null;
    players: any[];
    session: any | null;
  }> {
    try {
      console.log('🔄 Force syncing room data for:', roomId);
      
      const [room, players, session] = await Promise.all([
        this.pollRoomStatus(roomId),
        this.getRoomPlayers(roomId),
        this.getActiveGameSession(roomId),
      ]);

      console.log('🔄 Force sync results:', { room, players: players.length, session });
      
      return { room, players, session };
    } catch (error) {
      console.error('❌ Error in force room sync:', error);
      return { room: null, players: [], session: null };
    }
  }
}