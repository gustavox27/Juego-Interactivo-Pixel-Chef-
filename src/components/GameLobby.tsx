import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Plus, 
  Users, 
  ArrowLeft, 
  Play, 
  Lock,
  Unlock,
  Settings,
  RefreshCw,
  Crown,
  UserCheck,
  Clock,
  Zap,
  Wifi,
  WifiOff
} from 'lucide-react';
import { useGame } from '../contexts/GameContext';
import { GameService } from '../lib/gameService';
import type { GameRoom } from '../lib/supabase';

export function GameLobby() {
  const { state, dispatch, actions } = useGame();
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [availableRooms, setAvailableRooms] = useState<GameRoom[]>([]);
  const [roomPlayers, setRoomPlayers] = useState<Array<{
    id: string;
    player_id: string;
    is_ready: boolean;
    joined_at: string;
    player: { username: string; avatar_url: string };
  }>>([]);
  const [isInRoom, setIsInRoom] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isHost, setIsHost] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'disconnected' | 'connecting'>('disconnected');
  const [roomSubscription, setRoomSubscription] = useState<any>(null);
  const [playersSubscription, setPlayersSubscription] = useState<any>(null);
  const [roomForm, setRoomForm] = useState({
    name: '',
    difficulty: 'facil',
    maxPlayers: 4,
    isPrivate: false,
    password: '',
  });
  const [gameStarting, setGameStarting] = useState(false);

  useEffect(() => {
    if (!isInRoom) {
      loadAvailableRooms();
      const interval = setInterval(loadAvailableRooms, 5000);
      return () => clearInterval(interval);
    }
  }, []);

  // Efecto principal para manejar la sala actual
  useEffect(() => {
    if (state.currentRoom) {
      setIsInRoom(true);
      loadRoomPlayers();
      checkIfHost();
      setupRealTimeSubscriptions();
    } else {
      cleanupSubscriptions();
      setIsInRoom(false);
      setRoomPlayers([]);
      setCountdown(0);
      setIsHost(false);
      setConnectionStatus('disconnected');
    }
    
    return () => {
      cleanupSubscriptions();
    };
  }, [state.currentRoom]);

  // Efecto para detectar inicio de juego
  useEffect(() => {
    if (state.currentRoom?.status === 'playing' && 
        state.currentRoom.current_session_id && 
        !gameStarting && 
        !isHost) {
      console.log('🎮 Non-host player detected game start');
      handleGameStartForNonHost();
    }
  }, [state.currentRoom?.status, state.currentRoom?.current_session_id, gameStarting, isHost]);

  const setupRealTimeSubscriptions = async () => {
    if (!state.currentRoom) return;
    
    console.log('🔌 Setting up real-time subscriptions for room:', state.currentRoom.id);
    setConnectionStatus('connecting');
    
    try {
      // Limpiar suscripciones existentes
      cleanupSubscriptions();
      
      // Configurar suscripción a cambios de sala
      const roomSub = GameService.subscribeToGameRoom(
        state.currentRoom.id,
        (payload) => {
          console.log('🏠 Room update received:', payload);
          handleRoomUpdate(payload);
        }
      );
      
      // Configurar suscripción a cambios de jugadores
      const playersSub = GameService.subscribeToRoomPlayers(
        state.currentRoom.id,
        (payload) => {
          console.log('👥 Players update received:', payload);
          handlePlayersUpdate(payload);
        }
      );
      
      setRoomSubscription(roomSub);
      setPlayersSubscription(playersSub);
      setConnectionStatus('connected');
      
      console.log('✅ Real-time subscriptions established');
    } catch (error) {
      console.error('❌ Error setting up subscriptions:', error);
      setConnectionStatus('disconnected');
    }
  };

  const cleanupSubscriptions = () => {
    console.log('🧹 Cleaning up subscriptions');
    
    if (roomSubscription) {
      roomSubscription.unsubscribe();
      setRoomSubscription(null);
    }
    
    if (playersSubscription) {
      playersSubscription.unsubscribe();
      setPlayersSubscription(null);
    }
    
    setConnectionStatus('disconnected');
  };

  const checkIfHost = async () => {
    if (!state.currentRoom || !state.user?.profile) return;
    
    const hostStatus = await GameService.isRoomHost(state.currentRoom.id, state.user.profile.id);
    setIsHost(hostStatus);
    console.log('👑 Host status:', hostStatus ? 'HOST' : 'GUEST');
  };

  const handleRoomUpdate = (payload: any) => {
    console.log('🏠 Processing room update:', payload);
    
    if (payload.eventType === 'UPDATE') {
      const updatedRoom = payload.new;
      console.log('📝 Updating room state:', updatedRoom);
      
      // Actualizar estado de la sala
      dispatch({ type: 'SET_CURRENT_ROOM', payload: updatedRoom });
      
      // Si la sala cambió a 'playing' y no somos el host, iniciar juego
      if (updatedRoom.status === 'playing' && 
          updatedRoom.current_session_id && 
          !gameStarting && 
          !isHost) {
        console.log('🚀 Game start detected for non-host player');
        handleGameStartForNonHost();
      }
    }
  };

  const handlePlayersUpdate = (payload: any) => {
    console.log('👥 Processing players update:', payload);
    
    // Recargar jugadores con un pequeño delay para evitar condiciones de carrera
    setTimeout(() => {
      loadRoomPlayers();
    }, 100);
  };

  const loadRoomPlayers = async () => {
    if (!state.currentRoom) return;
    
    try {
      const players = await GameService.getRoomPlayers(state.currentRoom.id);
      console.log('👥 Loaded room players:', players.length);
      setRoomPlayers(players);
    } catch (error) {
      console.error('Error al cargar jugadores:', error);
    }
  };

  const handleGameStartForNonHost = async () => {
    if (!state.currentRoom) return;
    
    if (gameStarting) {
      console.log('⚠️ Game already starting, ignoring duplicate call');
      return;
    }
    
    setGameStarting(true);
    console.log('🎮 Starting game for non-host player');
    
    try {
      // Obtener la sesión activa
      const session = await GameService.getActiveGameSession(state.currentRoom.id);
      console.log('🎯 Active session found:', session);
      
      if (session) {
        // Configurar sesión y receta
        dispatch({ type: 'SET_CURRENT_SESSION', payload: session });
        await actions.selectRecipe(session.recipe_id);
        
        console.log('⏰ Starting countdown for non-host...');
        startCountdown();
        
        // Navegar al juego después del countdown
        setTimeout(() => {
          console.log('🎮 Countdown finished, navigating to game...');
          dispatch({ type: 'SET_VIEW', payload: 'game' });
          actions.startRound();
          setGameStarting(false);
        }, 5000);
      } else {
        console.error('❌ No active session found for room:', state.currentRoom.id);
        setGameStarting(false);
      }
    } catch (error) {
      console.error('❌ Error starting game for non-host:', error);
      setGameStarting(false);
    }
  };

  const startCountdown = () => {
    console.log('⏰ Starting countdown from 5...');
    setCountdown(5);
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        console.log('⏰ Countdown:', prev - 1);
        return prev - 1;
      });
    }, 1000);
  };
  
  const loadAvailableRooms = async () => {
    try {
      const rooms = await GameService.getAvailableRooms();
      setAvailableRooms(rooms);
    } catch (error) {
      console.error('Error al cargar salas:', error);
    }
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.user?.profile) return;

    setIsLoading(true);
    try {
      const room = await actions.createRoom(
        roomForm.name,
        roomForm.difficulty
      );

      if (room) {
        // Unirse automáticamente a la sala creada
        await handleJoinRoom(room.id);
        setShowCreateRoom(false);
        setRoomForm({
          name: '',
          difficulty: 'facil',
          maxPlayers: 4,
          isPrivate: false,
          password: '',
        });
      }
    } catch (error) {
      console.error('Error al crear sala:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinRoom = async (roomId: string) => {
    if (!state.user?.profile) return;
    
    setIsLoading(true);
    try {
      const success = await GameService.joinGameRoom(roomId, state.user.profile.id);
      if (success) {
        // Cargar información de la sala
        const room = availableRooms.find(r => r.id === roomId);
        if (room) {
          dispatch({ type: 'SET_CURRENT_ROOM', payload: room });
        }
      }
    } catch (error) {
      console.error('Error al unirse a sala:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleHostStartGame = async () => {
    if (!state.currentRoom || !state.user?.profile || !isHost) return;
    
    const allReady = roomPlayers.every(p => p.is_ready);
    if (!allReady || roomPlayers.length < 2 || isLoading) return;
    
    console.log('👑 HOST: Initiating game start...');
    
    setIsLoading(true);
    setGameStarting(true);
    
    try {
      // 1. Seleccionar receta aleatoria
      const availableRecipes = state.recipes.filter(r => r.difficulty === state.currentRoom!.difficulty);
      if (availableRecipes.length > 0) {
        const randomRecipe = availableRecipes[Math.floor(Math.random() * availableRecipes.length)];
        console.log('🍳 HOST: Selected recipe:', randomRecipe.name);
        
        // 2. Crear sesión de juego
        const session = await GameService.createGameSession(state.currentRoom.id, randomRecipe.id);
        
        if (session) {
          console.log('🎯 HOST: Session created:', session.id);
          
          // 3. Actualizar sala a estado 'playing'
          const updateSuccess = await GameService.updateGameRoom(state.currentRoom.id, { 
            status: 'playing',
            current_session_id: session.id,
          });
          
          if (updateSuccess) {
            console.log('✅ HOST: Room updated successfully');
            
            // 4. Actualizar estado local del host inmediatamente
            const updatedRoom = { 
              ...state.currentRoom, 
              status: 'playing' as const, 
              current_session_id: session.id 
            };
            dispatch({ type: 'SET_CURRENT_ROOM', payload: updatedRoom });
            dispatch({ type: 'SET_CURRENT_SESSION', payload: session });
            await actions.selectRecipe(randomRecipe.id);
            
            // 5. Iniciar countdown para el host inmediatamente
            console.log('⏰ HOST: Starting countdown...');
            startCountdown();
            
            // 6. Navegar al juego después del countdown
            setTimeout(() => {
              console.log('🎮 HOST: Countdown finished, starting game...');
              dispatch({ type: 'SET_VIEW', payload: 'game' });
              actions.startRound();
              setGameStarting(false);
            }, 5000);
          } else {
            console.error('❌ HOST: Failed to update room status');
            setGameStarting(false);
          }
        } else {
          console.error('❌ HOST: Failed to create game session');
          setGameStarting(false);
        }
      } else {
        console.error('❌ HOST: No recipes available for difficulty:', state.currentRoom.difficulty);
        setGameStarting(false);
      }
    } catch (error) {
      console.error('❌ HOST: Error starting game:', error);
      setGameStarting(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLeaveRoom = () => {
    if (state.currentRoom && state.user?.profile) {
      GameService.leaveGameRoom(state.currentRoom.id, state.user.profile.id);
    }
    cleanupSubscriptions();
    dispatch({ type: 'SET_CURRENT_ROOM', payload: null });
  };

  const toggleReady = async () => {
    if (!state.currentRoom || !state.user?.profile) return;
    
    const currentPlayer = roomPlayers.find(p => p.player_id === state.user?.profile?.id);
    const newReadyState = !currentPlayer?.is_ready;
    
    const success = await GameService.updatePlayerReadyStatus(
      state.currentRoom.id,
      state.user.profile.id,
      newReadyState
    );
    
    if (success) {
      // Recargar jugadores después de un breve delay
      setTimeout(() => {
        loadRoomPlayers();
      }, 200);
    }
  };
  
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'facil': return 'bg-green-500';
      case 'medio': return 'bg-yellow-500';
      case 'dificil': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getDifficultyText = (difficulty: string) => {
    switch (difficulty) {
      case 'facil': return 'Fácil';
      case 'medio': return 'Medio';
      case 'dificil': return 'Difícil';
      default: return 'Desconocido';
    }
  };

  // Si está en una sala, mostrar la sala de espera
  if (isInRoom && state.currentRoom) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600">
        {/* Header de la sala */}
        <motion.header 
          className="flex justify-between items-center p-6"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <div className="flex items-center space-x-4">
            <motion.button
              onClick={handleLeaveRoom}
              className="bg-white bg-opacity-20 p-3 rounded-xl text-white hover:bg-opacity-30 transition-all"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <ArrowLeft className="w-5 h-5" />
            </motion.button>
            
            <div>
              <h1 className="text-2xl font-bold text-white">{state.currentRoom.name}</h1>
              <p className="text-white text-opacity-80 text-sm">
                Sala de espera • {getDifficultyText(state.currentRoom.difficulty)}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Indicador de conexión */}
            <div className="flex items-center space-x-2">
              {connectionStatus === 'connected' ? (
                <Wifi className="w-5 h-5 text-green-400" />
              ) : connectionStatus === 'connecting' ? (
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
              ) : (
                <WifiOff className="w-5 h-5 text-red-400" />
              )}
              <span className="text-sm text-white text-opacity-80">
                {connectionStatus === 'connected' ? 'En línea' : 
                 connectionStatus === 'connecting' ? 'Conectando...' : 'Desconectado'}
              </span>
            </div>
            
            <div className="text-white text-right">
            <div className="text-lg font-bold">
              {state.currentRoom.current_players}/{state.currentRoom.max_players}
            </div>
            <div className="text-sm opacity-80">Jugadores</div>
            </div>
          </div>
        </motion.header>

        {/* Countdown */}
        {countdown > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          >
            <motion.div
              className="bg-white rounded-3xl p-12 text-center"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              <div className="text-6xl font-bold text-gray-800 mb-4">{countdown}</div>
              <div className="text-xl text-gray-600">
                ¡El juego está por comenzar!
              </div>
              <div className="text-sm text-gray-500 mt-2">
                {isHost ? 'Iniciando como host...' : 'Uniéndose al juego...'}
              </div>
            </motion.div>
          </motion.div>
        )}

        <div className="px-6 pb-6">
          {/* Lista de jugadores */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-6 mb-6"
          >
            <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
              <Users className="w-6 h-6" />
              <span>Jugadores en la Sala</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {roomPlayers.map((roomPlayer, index) => {
                const isCurrentUser = roomPlayer.player_id === state.user?.profile?.id;
                const isRoomHost = state.currentRoom?.host_id === roomPlayer.player_id;
                
                return (
                <motion.div
                  key={roomPlayer.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`bg-white bg-opacity-20 backdrop-blur-sm rounded-xl p-4 ${
                    roomPlayer.is_ready ? 'ring-2 ring-green-400' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                        {roomPlayer.player.username.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-white">
                            {roomPlayer.player.username}
                            {isCurrentUser && ' (Tú)'}
                          </span>
                          {isRoomHost && (
                            <Crown className="w-4 h-4 text-yellow-400" />
                          )}
                        </div>
                        <div className="text-sm text-white text-opacity-80">
                          {roomPlayer.is_ready ? 'Listo' : 'Esperando...'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      {roomPlayer.is_ready ? (
                        <UserCheck className="w-6 h-6 text-green-400" />
                      ) : (
                        <Clock className="w-6 h-6 text-yellow-400" />
                      )}
                    </div>
                  </div>
                </motion.div>
                );
              })}

              {/* Slots vacíos */}
              {Array.from({ length: state.currentRoom.max_players - roomPlayers.length }).map((_, index) => (
                <motion.div
                  key={`empty-${index}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-4 border-2 border-dashed border-white border-opacity-30"
                >
                  <div className="flex items-center justify-center h-16 text-white text-opacity-60">
                    <div className="text-center">
                      <Users className="w-6 h-6 mx-auto mb-1" />
                      <div className="text-sm">Esperando jugador...</div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Controles de la sala */}
          <div className="flex flex-col sm:flex-row gap-4">
            <motion.button
              onClick={toggleReady}
              disabled={isLoading}
              className={`flex-1 py-4 px-6 rounded-2xl font-medium shadow-lg transition-all ${
                roomPlayers.find(p => p.player_id === state.user?.profile?.id)?.is_ready
                  ? 'bg-green-500 hover:bg-green-600 text-white'
                  : 'bg-gray-500 hover:bg-gray-600 text-white'
              } disabled:opacity-50`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-center justify-center space-x-2">
                {roomPlayers.find(p => p.player_id === state.user?.profile?.id)?.is_ready ? (
                  <>
                    <UserCheck className="w-5 h-5" />
                    <span>Listo</span>
                  </>
                ) : (
                  <>
                    <Clock className="w-5 h-5" />
                    <span>Marcar como Listo</span>
                  </>
                )}
              </div>
            </motion.button>

            {/* Solo el host puede iniciar */}
            {isHost && (
              <motion.button
                onClick={handleHostStartGame}
                disabled={!roomPlayers.every(p => p.is_ready) || roomPlayers.length < 2 || isLoading || gameStarting}
                className="flex-1 bg-gradient-to-r from-green-500 to-blue-500 text-white py-4 px-6 rounded-2xl font-medium shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-center justify-center space-x-2">
                  <Zap className="w-5 h-5" />
                  <span>
                    {isLoading || gameStarting ? 'Iniciando...' : 'Iniciar Juego'}
                  </span>
                </div>
              </motion.button>
            )}
          </div>

          {/* Información adicional */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-6 bg-white bg-opacity-10 backdrop-blur-sm rounded-xl p-4"
          >
            <div className="text-white text-center">
              <h3 className="font-bold mb-2">Reglas del Multijugador</h3>
              <div className="text-sm text-white text-opacity-80 space-y-1">
                <p>• Todos los jugadores deben estar listos para comenzar</p>
                <p>• Gana quien complete la receta con mejor puntuación</p>
                <p>• Los puntos se otorgan por velocidad y precisión</p>
                <p>• Puedes ver el progreso de otros jugadores en tiempo real</p>
                {isHost && (
                  <p className="text-yellow-300">• Como host, puedes iniciar el juego cuando todos estén listos</p>
                )}
                {connectionStatus === 'connected' && (
                  <p className="text-green-300 text-xs">• Conectado en tiempo real ✓</p>
                )}
                {connectionStatus === 'disconnected' && (
                  <p className="text-red-300 text-xs">• Problemas de conexión - Reintentando...</p>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600">
      {/* Header */}
      <motion.header 
        className="flex justify-between items-center p-6"
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <div className="flex items-center space-x-4">
          <motion.button
            onClick={() => dispatch({ type: 'SET_VIEW', payload: 'menu' })}
            className="bg-white bg-opacity-20 p-3 rounded-xl text-white hover:bg-opacity-30 transition-all"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          
          <div>
            <h1 className="text-2xl font-bold text-white">Lobby Multijugador</h1>
            <p className="text-white text-opacity-80 text-sm">Únete o crea una sala</p>
          </div>
        </div>

        <motion.button
          onClick={loadAvailableRooms}
          disabled={isLoading}
          className="bg-white bg-opacity-20 p-3 rounded-xl text-white hover:bg-opacity-30 transition-all disabled:opacity-50"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
        </motion.button>
      </motion.header>

      <div className="px-6 pb-6">
        {/* Botones de acción */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <motion.button
            onClick={() => setShowCreateRoom(true)}
            className="flex-1 bg-gradient-to-r from-green-500 to-blue-500 text-white py-4 px-6 rounded-2xl font-medium shadow-lg hover:shadow-xl transition-all"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-center justify-center space-x-2">
              <Plus className="w-5 h-5" />
              <span>Crear Sala</span>
            </div>
          </motion.button>
        </div>

        {/* Modal crear sala */}
        {showCreateRoom && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={() => setShowCreateRoom(false)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-2xl p-6 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Crear Nueva Sala</h2>
              
              <form onSubmit={handleCreateRoom} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre de la sala
                  </label>
                  <input
                    type="text"
                    value={roomForm.name}
                    onChange={(e) => setRoomForm({...roomForm, name: e.target.value})}
                    placeholder="Mi sala épica"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Dificultad
                  </label>
                  <select
                    value={roomForm.difficulty}
                    onChange={(e) => setRoomForm({...roomForm, difficulty: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                  >
                    <option value="facil">Fácil</option>
                    <option value="medio">Medio</option>
                    <option value="dificil">Difícil</option>
                  </select>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowCreateRoom(false)}
                    className="px-6 py-2 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-all"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-6 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-all disabled:opacity-50"
                  >
                    {isLoading ? 'Creando...' : 'Crear Sala'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}

        {/* Lista de salas */}
        <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-6">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
            <Users className="w-6 h-6" />
            <span>Salas Disponibles ({availableRooms.length})</span>
          </h2>

          {availableRooms.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-8 text-white text-opacity-80"
            >
              <Users className="w-16 h-16 mx-auto mb-4 text-opacity-50" />
              <p className="text-lg font-medium mb-2">No hay salas disponibles</p>
              <p className="text-sm">¡Crea la primera sala y empieza la diversión!</p>
            </motion.div>
          ) : (
            <div className="space-y-3">
              {availableRooms.map((room, index) => (
                <motion.div
                  key={room.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white bg-opacity-20 backdrop-blur-sm rounded-xl p-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <div className="flex items-center space-x-2">
                          {room.is_private ? 
                            <Lock className="w-4 h-4 text-yellow-300" /> : 
                            <Unlock className="w-4 h-4 text-green-300" />
                          }
                          <h3 className="font-bold text-white">{room.name}</h3>
                        </div>
                        
                        <div className={`px-2 py-1 rounded-full text-xs font-medium text-white ${getDifficultyColor(room.difficulty)}`}>
                          {getDifficultyText(room.difficulty)}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4 text-sm text-white text-opacity-80">
                        <span className="flex items-center space-x-1">
                          <Users className="w-4 h-4" />
                          <span>{room.current_players}/{room.max_players}</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Crown className="w-4 h-4 text-yellow-300" />
                          <span>Host</span>
                        </span>
                      </div>
                    </div>

                    <motion.button
                      onClick={() => handleJoinRoom(room.id)}
                      disabled={isLoading || room.current_players >= room.max_players}
                      className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-xl font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <div className="flex items-center space-x-2">
                        <Play className="w-4 h-4" />
                        <span>Unirse</span>
                      </div>
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}