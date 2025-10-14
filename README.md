# Pixel Chef - Sistema de Progresión Avanzado

Un juego de cocina multijugador con un sistema de progresión completo que incluye niveles, habilidades, logros y temporadas.

## 🚀 Características Principales

### Sistema de Progresión
- **Niveles y Experiencia**: Sistema de niveles basado en experiencia ganada
- **Puntos de Habilidad**: Obtenidos al subir de nivel para desbloquear habilidades
- **Estilos de Cocina**: Especialízate en Velocidad, Precisión o Creatividad

### Árbol de Habilidades
- **Chef Rápido**: Habilidades que mejoran la velocidad de cocción
- **Chef Preciso**: Habilidades que mejoran la precisión y reducen errores
- **Chef Creativo**: Habilidades que desbloquean ingredientes y recetas especiales

### Sistema de Logros
- **Categorías**: General, Velocidad, Precisión, Creatividad, Social, Temporada
- **Rareza**: Común, Raro, Épico, Legendario
- **Recompensas**: Experiencia y puntos de habilidad

### Temporadas
- **Temporadas Activas**: Eventos limitados en el tiempo
- **Recompensas Exclusivas**: Avatares, recetas secretas, títulos
- **Progreso de Temporada**: Puntos acumulables durante la temporada

## 🛠️ Tecnologías Utilizadas

- **Frontend**: React + TypeScript + Tailwind CSS
- **Animaciones**: Framer Motion
- **Base de Datos**: Supabase (PostgreSQL)
- **Audio**: Howler.js
- **Testing**: Vitest + Testing Library

## 📊 Estructura de la Base de Datos

### Nuevas Tablas
- `user_progression`: Progresión general del usuario
- `achievements`: Definición de logros disponibles
- `user_achievements`: Logros obtenidos por usuarios
- `skill_trees`: Árbol de habilidades
- `user_skills`: Habilidades desbloqueadas por usuarios
- `seasons`: Temporadas del juego
- `season_rewards`: Recompensas por temporada
- `user_season_progress`: Progreso del usuario en temporadas

## 🎮 Funcionalidades del Juego

### Modo Un Jugador Mejorado
- **Selección de Dificultad**: Fácil, Medio, Difícil
- **IA Adaptativa**: Oponentes que se adaptan a la dificultad
- **Efectos de Habilidades**: Las habilidades desbloqueadas afectan el gameplay
- **Progresión Automática**: Experiencia y logros se otorgan automáticamente

### Sistema de Recompensas
- **Experiencia por Partida**: Basada en puntuación y rendimiento
- **Logros Automáticos**: Se verifican y desbloquean automáticamente
- **Puntos de Temporada**: Acumulables durante eventos especiales
- **Notificaciones**: Alertas visuales para nuevos logros

## 🧪 Testing

```bash
# Ejecutar tests
npm run test

# Ejecutar tests con interfaz
npm run test:ui
```

## 📈 Fórmulas de Progresión

### Cálculo de Nivel
```typescript
nivel = min(floor(sqrt(experiencia / 100)) + 1, 100)
```

### Experiencia Requerida por Nivel
```typescript
experiencia_requerida = (nivel - 1)² × 100
```

### Experiencia por Partida
- Puntuación base: `puntuación / 10`
- Victoria: `+50 XP`
- Receta perfecta: `+100 XP`
- Tiempo restante > 30s: `+25 XP`

## 🎯 Efectos de Habilidades

### Velocidad
- **Manos Rápidas**: +5% velocidad de preparación
- **Corte Veloz**: +10% velocidad de corte
- **Cocción Express**: +15% velocidad de cocción
- **Maestro del Tiempo**: +20 segundos extra
- **Velocidad Suprema**: +25% velocidad global

### Precisión
- **Ojo Clínico**: Resalta ingredientes correctos
- **Manos Firmes**: -10% probabilidad de errores
- **Técnica Perfecta**: +25% puntos por precisión
- **Concentración**: +5s para decisiones críticas
- **Perfección Absoluta**: x2 puntos por recetas perfectas

### Creatividad
- **Experimentador**: Desbloquea ingredientes opcionales
- **Combinaciones**: Permite mezclar estilos
- **Innovación**: +30% puntos por ingredientes únicos
- **Maestro Creativo**: Crea variaciones de recetas
- **Genio Culinario**: Acceso a recetas secretas

## 🔧 Instalación y Configuración

1. **Clonar el repositorio**
```bash
git clone <repository-url>
cd pixel-chef
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Configurar Supabase**
```bash
cp .env.example .env
# Completar las variables de Supabase
```

4. **Ejecutar migraciones**
```bash
# Las migraciones se ejecutan automáticamente en Supabase
```

5. **Iniciar desarrollo**
```bash
npm run dev
```

## 🚀 Despliegue

El proyecto está configurado para desplegarse automáticamente en plataformas como Vercel, Netlify o similares.

## 📝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver `LICENSE` para más detalles.

## 🎉 Créditos

Desarrollado con ❤️ usando las mejores prácticas de desarrollo web moderno.
PRUEBA 2