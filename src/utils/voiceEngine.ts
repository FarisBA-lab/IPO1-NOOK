// Web Speech API (Speech-to-Text + Text-to-Speech)
// Reto 12: Acceso por Voz (STT + TTS)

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

export interface VoiceSessionContext {
  isSessionActive?: boolean;
  environmentName?: string;
  durationMinutes?: number;
}

export function parseSpanishVoiceCommand(raw: string, ctx?: VoiceSessionContext): ParsedVoiceCommand {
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
    const envName = ctx?.environmentName || 'Biblioteca General';
    const mins = ctx?.durationMinutes || 45;
    if (ctx?.isSessionActive) {
      return {
        intent: 'time_left',
        spokenReply: `Sigues en tu sesión activa de ${envName} (${mins} minutos configurados). Mantén el móvil boca abajo para no perder el foco.`,
      };
    }
    return {
      intent: 'time_left',
      spokenReply: `Ahora mismo no hay ninguna sesión en marcha. Puedes decir «Iniciar ${envName} ${mins} minutos» para empezar.`,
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
