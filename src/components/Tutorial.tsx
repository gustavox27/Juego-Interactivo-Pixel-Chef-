import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Play, CheckCircle, Star, Clock, Target } from 'lucide-react';
import { useGame } from '../contexts/GameContext';

const tutorialSteps = [
  {
    title: "¡Bienvenido a Pixel Chef! 👨‍🍳",
    content: "En este juego, competirás preparando deliciosas recetas pixeladas. Aprende los controles básicos y conviértete en el chef más rápido.",
    image: "🍳",
    tips: [
      "Sigue las recetas paso a paso",
      "Selecciona los ingredientes correctos",
      "¡La velocidad cuenta para más puntos!"
    ]
  },
  {
    title: "Selecciona Ingredientes 🥕",
    content: "Cuando veas un paso de la receta, deberás seleccionar los ingredientes correctos de la despensa. Los ingredientes necesarios brillarán con un borde dorado.",
    image: "🥗",
    tips: [
      "Toca los ingredientes para seleccionarlos",
      "Los ingredientes requeridos tienen borde dorado",
      "Puedes deseleccionar tocando de nuevo"
    ]
  },
  {
    title: "Completa los Pasos ⏱️",
    content: "Cada receta tiene varios pasos cronometrados. Completa cada acción como cortar, cocinar, o mezclar dentro del tiempo límite para maximizar tus puntos.",
    image: "⚡",
    tips: [
      "Cada paso tiene un tiempo sugerido",
      "Terminar rápido = más puntos",
      "Los errores reducen tu puntuación"
    ]
  },
  {
    title: "Compite en Tiempo Real 🏆",
    content: "En modo multijugador, verás el progreso de otros jugadores. En modo individual, competirás contra la IA en tres niveles de dificultad.",
    image: "🎮",
    tips: [
      "Modo individual: Fácil, Medio, Difícil",
      "Multijugador: hasta 4 jugadores",
      "Gana puntos por velocidad y precisión"
    ]
  },
  {
    title: "¡Listo para Cocinar! 🌟",
    content: "¡Ya conoces lo básico! Empieza con recetas fáciles y ve subiendo de nivel. ¡Buena suerte, Chef!",
    image: "🎉",
    tips: [
      "Practica con recetas fáciles primero",
      "Completa desafíos diarios para más XP",
      "¡Diviértete cocinando!"
    ]
  }
];

export function Tutorial() {
  const { dispatch } = useGame();
  const [currentStep, setCurrentStep] = useState(0);

  const nextStep = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      dispatch({ type: 'SET_VIEW', payload: 'menu' });
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const skipTutorial = () => {
    dispatch({ type: 'SET_VIEW', payload: 'menu' });
  };

  const step = tutorialSteps[currentStep];
  const isLastStep = currentStep === tutorialSteps.length - 1;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600">
      {/* Header */}
      <motion.header 
        className="flex justify-between items-center p-6"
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

        <div className="text-center text-white">
          <h1 className="text-2xl font-bold">Tutorial</h1>
          <p className="text-sm opacity-80">Paso {currentStep + 1} de {tutorialSteps.length}</p>
        </div>

        <motion.button
          onClick={skipTutorial}
          className="bg-white bg-opacity-20 px-4 py-2 rounded-xl text-white text-sm hover:bg-opacity-30 transition-all"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Omitir
        </motion.button>
      </motion.header>

      {/* Progress Bar */}
      <div className="px-6 mb-6">
        <div className="bg-white bg-opacity-20 rounded-full h-2">
          <motion.div
            className="bg-gradient-to-r from-yellow-400 to-orange-400 h-2 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${((currentStep + 1) / tutorialSteps.length) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      {/* Tutorial Content */}
      <div className="flex-1 px-6 pb-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="bg-white bg-opacity-10 backdrop-blur-sm rounded-3xl p-8 max-w-2xl mx-auto"
          >
            {/* Step Image/Icon */}
            <motion.div
              className="text-center mb-6"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <div className="text-8xl mb-4">{step.image}</div>
              <h2 className="text-3xl font-bold text-white mb-4">{step.title}</h2>
              <p className="text-white text-opacity-90 text-lg leading-relaxed">
                {step.content}
              </p>
            </motion.div>

            {/* Tips */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="bg-white bg-opacity-20 rounded-2xl p-6 mb-8"
            >
              <h3 className="text-white font-bold mb-4 flex items-center space-x-2">
                <Star className="w-5 h-5 text-yellow-400" />
                <span>Consejos Importantes:</span>
              </h3>
              <ul className="space-y-3">
                {step.tips.map((tip, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + (index * 0.1), duration: 0.3 }}
                    className="flex items-center space-x-3 text-white text-opacity-90"
                  >
                    <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                    <span>{tip}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>

            {/* Navigation Buttons */}
            <div className="flex justify-between items-center">
              <motion.button
                onClick={prevStep}
                disabled={currentStep === 0}
                className="flex items-center space-x-2 bg-white bg-opacity-20 px-6 py-3 rounded-xl text-white hover:bg-opacity-30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Anterior</span>
              </motion.button>

              <div className="flex space-x-2">
                {tutorialSteps.map((_, index) => (
                  <div
                    key={index}
                    className={`w-3 h-3 rounded-full transition-all ${
                      index === currentStep 
                        ? 'bg-white' 
                        : 'bg-white bg-opacity-30'
                    }`}
                  />
                ))}
              </div>

              <motion.button
                onClick={nextStep}
                className="flex items-center space-x-2 bg-gradient-to-r from-green-500 to-blue-500 px-6 py-3 rounded-xl text-white hover:shadow-lg transition-all"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {isLastStep ? (
                  <>
                    <Play className="w-5 h-5" />
                    <span>¡Empezar!</span>
                  </>
                ) : (
                  <>
                    <span>Siguiente</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </motion.button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Quick Actions for experienced players */}
        {currentStep === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.5 }}
            className="mt-6 text-center"
          >
            <p className="text-white text-opacity-70 text-sm mb-4">
              ¿Ya conoces el juego?
            </p>
            <motion.button
              onClick={skipTutorial}
              className="bg-white bg-opacity-20 px-6 py-2 rounded-xl text-white text-sm hover:bg-opacity-30 transition-all"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Ir directamente al menú
            </motion.button>
          </motion.div>
        )}
      </div>

      {/* Demo Game Preview (last step) */}
      {isLastStep && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="px-6 pb-6"
        >
          <div className="bg-white bg-opacity-10 backdrop-blur-sm rounded-2xl p-4 max-w-2xl mx-auto">
            <div className="flex items-center justify-center space-x-8 text-white">
              <div className="text-center">
                <Clock className="w-8 h-8 mx-auto mb-2 text-blue-400" />
                <div className="text-sm font-bold">Tiempo Real</div>
                <div className="text-xs opacity-80">Cronómetro activo</div>
              </div>
              <div className="text-center">
                <Target className="w-8 h-8 mx-auto mb-2 text-green-400" />
                <div className="text-sm font-bold">Precisión</div>
                <div className="text-xs opacity-80">Ingredientes exactos</div>
              </div>
              <div className="text-center">
                <Star className="w-8 h-8 mx-auto mb-2 text-yellow-400" />
                <div className="text-sm font-bold">Puntuación</div>
                <div className="text-xs opacity-80">Velocidad + Precisión</div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}