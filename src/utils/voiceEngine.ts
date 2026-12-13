// Web Speech API (Speech-to-Text + Text-to-Speech) & Tactile Click Synthesizer
// Reto 12: Acceso por Voz (STT + TTS) & Reto 5: Dial Tangible E-Ink

export interface ParsedVoiceCommand {
  intent: 'start_session' | 'quick_note' | 'next_sound' | 'time_left' | 'pause_or_stop' | 'toggle_theme' | 'unknown';
  durationMinutes?: number;
  environmentHint?: string;
  noteText?: string;
  themeTarget?: 'dark' | 'light';
  spokenReply: string;
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean((window as unknown as Record<string, unknown>).SpeechRecognition || (window as unknown as Record<string, unknown>).webkitSpeechRecognition);
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speakFeedback(text: string, silentMode: boolean): void {
  if (silentMode || !isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'es-ES';
    utter.rate = 1.02;
    utter.pitch = 1.0;
    const voices = window.speechSynthesis.getVoices();
    const esVoice = voices.find((v) => v.lang.toLowerCase().startsWith('es'));
    if (esVoice) utter.voice = esVoice;
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore audio context autoplay errors
  }
}

export function parseSpanishVoiceCommand(raw: string): ParsedVoiceCommand {
  const text = raw.trim();
  const lower = text.toLowerCase();

  // 1. Quick Note ("nota ...", "apunta ...", "recordar ...")
  const noteMatch = lower.match(/^(?:nota rápida|nota|apunta|apuntar|recordar|recuerda)[:\s]+(.+)$/i);
  if (noteMatch) {
    const idx = lower.indexOf(noteMatch[1]);
    const cleanNote = text.slice(idx).trim();
    return {
      intent: 'quick_note',
      noteText: cleanNote.charAt(0).toUpperCase() + cleanNote.slice(1),
      spokenReply: `Nota guardada sin interrumpir tu sesión: ${cleanNote}.`,
    };
  }

  // 2. Start session ("iniciar ...", "empezar ...", "estudiar ...", "25 minutos", "biblioteca")
  if (/(inicia|iniciar|empieza|empezar|estudiar|sesi[oó]n|biblioteca|escritorio|minutos)/i.test(lower)) {
    const minsMatch = lower.match(/(\d{1,3})\s*(?:min|minutos)?/);
    const mins = minsMatch ? Math.min(120, Math.max(5, parseInt(minsMatch[1], 10))) : 45;
    const envHint = lower.includes('casa') || lower.includes('escritorio')
      ? 'Escritorio Casa'
      : lower.includes('esiiab') || lower.includes('sala')
      ? 'Sala de Estudio ESIIAB'
      : 'Biblioteca General';
    return {
      intent: 'start_session',
      durationMinutes: mins,
      environmentHint: envHint,
      spokenReply: `Iniciando sesión en ${envHint} durante ${mins} minutos. Coloca el móvil boca abajo.`,
    };
  }

  // 3. Time remaining
  if (/(cu[aá]nto queda|tiempo restante|qu[eé] hora|tiempo)/i.test(lower)) {
    return {
      intent: 'time_left',
      spokenReply: 'Te quedan 43 minutos de concentración activa en tu sesión actual.',
    };
  }

  // 4. Next soundscape
  if (/(siguiente|cambia|cambiar|pista|sonido|lluvia|bosque|cafeter[ií]a|ruido)/i.test(lower)) {
    return {
      intent: 'next_sound',
      spokenReply: 'Cambiando paisaje sonoro en audio 8D.',
    };
  }

  // 5. Theme change
  if (/(oscuro|noche)/i.test(lower)) {
    return {
      intent: 'toggle_theme',
      themeTarget: 'dark',
      spokenReply: 'Modo oscuro activado para reducir la fatiga visual.',
    };
  }
  if (/(claro|d[ií]a)/i.test(lower)) {
    return {
      intent: 'toggle_theme',
      themeTarget: 'light',
      spokenReply: 'Modo claro botánico activado.',
    };
  }

  // 6. Pause / Stop
  if (/(pausa|pausar|detener|terminar|salir|parar)/i.test(lower)) {
    return {
      intent: 'pause_or_stop',
      spokenReply: 'Sesión pausada y guardada en tu historial sin penalizaciones.',
    };
  }

  return {
    intent: 'unknown',
    spokenReply: `No reconocí el comando «${text}». Prueba con «Iniciar Biblioteca 45 minutos» o «Nota: repasar Tema 4».`,
  };
}

// Synthesize crisp tactile mechanical detent click for the Tangible E-Ink Dial (Reto 5)
let clickCtx: AudioContext | null = null;
export function playMechanicalDetentClick(pitchHz = 1150): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!clickCtx) clickCtx = new AudioCtx();
    if (clickCtx.state === 'suspended') {
      void clickCtx.resume();
    }
    const now = clickCtx.currentTime;
    const osc = clickCtx.createOscillator();
    const gain = clickCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitchHz, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.022);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);
    osc.connect(gain);
    gain.connect(clickCtx.destination);
    osc.start(now);
    osc.stop(now + 0.026);
  } catch {
    // Silent fallback
  }
}
