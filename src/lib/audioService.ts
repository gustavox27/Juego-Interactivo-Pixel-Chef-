import { Howl } from 'howler';

export class AudioService {
  private sounds: { [key: string]: Howl } = {};
  private isMuted: boolean = false;

  constructor() {
    this.initializeSounds();
  }

  private initializeSounds() {
    // URLs de sonidos de ejemplo (puedes reemplazarlas por tus propios archivos)
    const soundFiles = {
      chop: '/sounds/chop.mp3',
      cook: '/sounds/cook.mp3',
      sizzle: '/sounds/sizzle.mp3',
      success: '/sounds/success.mp3',
      error: '/sounds/error.mp3',
      tick: '/sounds/tick.mp3',
      victory: '/sounds/victory.mp3',
      click: '/sounds/click.mp3',
      whoosh: '/sounds/whoosh.mp3',
      bell: '/sounds/bell.mp3',
    };

    // Crear objetos Howl para cada sonido
    for (const [name, src] of Object.entries(soundFiles)) {
      this.sounds[name] = new Howl({
        src: [src],
        volume: 0.5,
        preload: true,
        onloaderror: () => {
          // Si no se puede cargar el archivo, crear un sonido silencioso
          console.warn(`No se pudo cargar el sonido: ${name}`);
        }
      });
    }
  }

  play(soundName: string, volume: number = 0.5) {
    if (this.isMuted) return;

    const sound = this.sounds[soundName];
    if (sound) {
      sound.volume(volume);
      sound.play();
    }
  }

  // Sonidos específicos del juego
  playChop() {
    this.play('chop', 0.6);
  }

  playCook() {
    this.play('cook', 0.5);
  }

  playSizzle() {
    this.play('sizzle', 0.4);
  }

  playSuccess() {
    this.play('success', 0.7);
  }

  playError() {
    this.play('error', 0.6);
  }

  playTick() {
    this.play('tick', 0.3);
  }

  playVictory() {
    this.play('victory', 0.8);
  }

  playClick() {
    this.play('click', 0.4);
  }

  playWhoosh() {
    this.play('whoosh', 0.5);
  }

  playBell() {
    this.play('bell', 0.6);
  }

  // Control de volumen
  setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted) {
      Object.values(this.sounds).forEach(sound => sound.pause());
    }
  }

  toggleMute() {
    this.setMuted(!this.isMuted);
    return this.isMuted;
  }

  setVolume(volume: number) {
    Object.values(this.sounds).forEach(sound => {
      sound.volume(volume);
    });
  }

  // Parar todos los sonidos
  stopAll() {
    Object.values(this.sounds).forEach(sound => sound.stop());
  }
}

// Instancia global del servicio de audio
export const audioService = new AudioService();