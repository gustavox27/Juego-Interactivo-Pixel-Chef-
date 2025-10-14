import React from 'react';
import { AnimatePresence } from 'framer-motion';
import { GameProvider, useGame } from './contexts/GameContext';
import { Auth } from './components/Auth';
import { MainMenu } from './components/MainMenu';
import { GameLobby } from './components/GameLobby';
import { GameBoard } from './components/GameBoard';
import { Tutorial } from './components/Tutorial';
import { Leaderboard } from './components/Leaderboard';

function AppContent() {
  const { state } = useGame();

  if (state.isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-white border-t-transparent mx-auto mb-4"></div>
          <h2 className="text-2xl font-bold mb-2">Pixel Chef</h2>
          <p>Preparando la cocina...</p>
        </div>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {state.currentView === 'auth' && <Auth key="auth" />}
      {state.currentView === 'menu' && <MainMenu key="menu" />}
      {state.currentView === 'lobby' && <GameLobby key="lobby" />}
      {state.currentView === 'game' && <GameBoard key="game" />}
      {state.currentView === 'tutorial' && <Tutorial key="tutorial" />}
      {state.currentView === 'leaderboard' && <Leaderboard key="leaderboard" />}
    </AnimatePresence>
  );
}

function App() {
  return (
    <GameProvider>
      <AppContent />
    </GameProvider>
  );
}

export default App;