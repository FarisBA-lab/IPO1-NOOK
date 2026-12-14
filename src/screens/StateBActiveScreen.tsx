import React, { useState, useEffect, useRef, useCallback } from 'react';
import { NookIsotype, FlipToFocusIllustration } from '../assets/vectors';
import { ModalPortal } from '../components/ModalPortal';
import { Volume2, VolumeX, Mic, MicOff, AlertTriangle, X, LogOut, Check, BellRing, Smartphone, Link2 } from 'lucide-react';
import type { Environment, Soundscape } from '../types';
import { audio8D } from '../utils/audio8d';
import { triggerHaptic } from '../utils/haptics';

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: { transcript: string };
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface StateBActiveScreenProps {
  environment: Environment;
  totalSeconds: number;
  soundscape: Soundscape;
  audioFreeMode?: boolean;
  isDeviceLinked?: boolean;
  remoteMobileFaceDown?: boolean;
  onOpenDeviceLink?: () => void;
  onTriggerVisualAlert: (title: string, subtitle: string) => void;
  onExitSession: () => void;
  onFaceDownToggle: () => void;
  onChangeSoundscape: () => void;
  onSaveVoiceNote: (text: string) => void;
  onOpenQuickNoteManual: () => void;
  onNavigateHome?: () => void;
}

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.35);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.7);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.72);
    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 900);
  } catch {
    // Web Audio unavailable
  }
}

export const StateBActiveScreen: React.FC<StateBActiveScreenProps> = ({
  environment,
  totalSeconds,
  soundscape,
  audioFreeMode = false,
  isDeviceLinked = false,
  remoteMobileFaceDown = false,
  onOpenDeviceLink,
  onTriggerVisualAlert,
  onExitSession,
  onFaceDownToggle,
  onChangeSoundscape,
  onSaveVoiceNote,
  onOpenQuickNoteManual,
  onNavigateHome,
}) => {
  const safeTotal = Math.max(60, totalSeconds || 2700);
  const [secondsRemaining, setSecondsRemaining] = useState(safeTotal);
  const [holdProgress, setHoldProgress] = useState(0);
  const [showExitConfirmModal, setShowExitConfirmModal] = useState(false);
  const [milestoneFeedback, setMilestoneFeedback] = useState<string | null>(null);
  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [sensorStatus, setSensorStatus] = useState<'idle' | 'active'>('idle');
  const [isMobileDevice, setIsMobileDevice] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 720 : true
  );

  useEffect(() => {
    const onResize = () => setIsMobileDevice(window.innerWidth < 720);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const endTimeRef = useRef<number>(0);
  const milestoneFiredRef = useRef<boolean>(false);
  const completedFiredRef = useRef<boolean>(false);
  const holdIntervalRef = useRef<number | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  // Real Screen Wake Lock while session is active
  useEffect(() => {
    let sentinel: { release: () => Promise<void> } | null = null;
    const nav = navigator as unknown as {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
    };

    const requestWakeLock = async () => {
      try {
        if (nav.wakeLock) {
          sentinel = await nav.wakeLock.request('screen');
        }
      } catch {
        // Wake Lock not supported or denied
      }
    };

    requestWakeLock();

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        requestWakeLock();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (sentinel) {
        sentinel.release().catch(() => {});
      }
    };
  }, []);

  // Real wall-clock countdown (immune to mobile background timer throttling)
  useEffect(() => {
    const halfSeconds = Math.floor(safeTotal / 2);
    endTimeRef.current = Date.now() + safeTotal * 1000;
    milestoneFiredRef.current = false;
    completedFiredRef.current = false;

    const tick = () => {
      const remaining = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
      setSecondsRemaining(remaining);

      if (!milestoneFiredRef.current && remaining <= halfSeconds && remaining > 0) {
        milestoneFiredRef.current = true;
        if (audioFreeMode) {
          triggerHaptic('warning');
          onTriggerVisualAlert(
            'Mitad de sesión alcanzada (50 %)',
            `Llevas la mitad de tu bloque en ${environment.name}. Sigue así.`
          );
        } else {
          triggerHaptic('medium');
          playGentleChime();
          setMilestoneFeedback('Mitad de sesión alcanzada (50 %).');
          setTimeout(() => setMilestoneFeedback(null), 4000);
        }
      }

      if (remaining === 0 && !completedFiredRef.current) {
        completedFiredRef.current = true;
        if (audioFreeMode) {
          triggerHaptic('success');
          onTriggerVisualAlert(
            'Sesión completada',
            `Has terminado tu bloque de concentración en ${environment.name}.`
          );
        } else {
          triggerHaptic('success');
          playGentleChime();
          onExitSession();
        }
      }
    };

    const timer = window.setInterval(tick, 500);
    return () => window.clearInterval(timer);
  }, [safeTotal, environment.id, audioFreeMode, environment.name, onTriggerVisualAlert, onExitSession]);

  // Cleanup speech recognition and hold timer on unmount
  useEffect(() => {
    return () => {
      if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const mins = Math.floor(secondsRemaining / 60);
  const secs = secondsRemaining % 60;
  const timeFormatted = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

  const progressRatio = Math.max(0, Math.min(1, secondsRemaining / safeTotal));
  const strokeDashoffset = 565 * (1 - progressRatio);

  // Hold 2s to finish (slip prevention)
  const startHold = () => {
    triggerHaptic('light');
    if (holdIntervalRef.current) clearInterval(holdIntervalRef.current);
    let p = 0;
    holdIntervalRef.current = window.setInterval(() => {
      p += 5;
      setHoldProgress(p);
      if (p >= 100) {
        clearInterval(holdIntervalRef.current!);
        holdIntervalRef.current = null;
        triggerHaptic('warning');
        onExitSession();
      }
    }, 100);
  };

  const endHold = () => {
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
    setHoldProgress(0);
  };

  const handleMilestoneClick = () => {
    triggerHaptic('medium');
    if (audioFreeMode) {
      onTriggerVisualAlert(
        'Mitad de sesión (50 %)',
        'Aviso visual y háptico sin sonido: la pantalla parpadea para avisarte en silencio.'
      );
    } else {
      playGentleChime();
      setMilestoneFeedback('Hito del 50 %: aviso háptico y tonal a mitad de sesión.');
      setTimeout(() => setMilestoneFeedback(null), 3200);
    }
  };

  // Real Flip-to-Focus sensor permission on iOS 13+ / toggle face-down
  const handleFlipCardTap = async () => {
    const devOri = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (devOri && typeof devOri.requestPermission === 'function') {
      try {
        const res = await devOri.requestPermission();
        if (res === 'granted') {
          setSensorStatus('active');
        }
      } catch {
        // fallback to manual toggle
      }
    } else {
      setSensorStatus('active');
    }
    triggerHaptic('light');
    onFaceDownToggle();
  };

  // Real voice note transcription via Web Speech API
  const handleToggleVoiceNote = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();

      if (isListeningVoice) {
        try {
          recognitionRef.current?.stop();
        } catch {
          // ignore
        }
        setIsListeningVoice(false);
        if (liveTranscript.trim()) {
          onSaveVoiceNote(liveTranscript.trim());
          setLiveTranscript('');
        }
        return;
      }

      const win = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognitionInstance;
        webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
      };
      const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

      if (!SpeechRec) {
        triggerHaptic('light');
        onOpenQuickNoteManual();
        return;
      }

      try {
        const rec = new SpeechRec();
        rec.lang = 'es-ES';
        rec.interimResults = true;
        rec.continuous = false;

        let finalCaptured = '';

        rec.onresult = (event) => {
          let combined = '';
          for (let i = 0; i < event.results.length; i += 1) {
            const item = event.results[i];
            if (item && item[0]) {
              combined += item[0].transcript;
              if (item.isFinal) {
                finalCaptured = combined;
              }
            }
          }
          setLiveTranscript(combined);
        };

        rec.onerror = () => {
          setIsListeningVoice(false);
          onOpenQuickNoteManual();
        };

        rec.onend = () => {
          setIsListeningVoice(false);
          const textToSave = finalCaptured.trim();
          if (textToSave) {
            onSaveVoiceNote(textToSave);
            setLiveTranscript('');
          }
        };

        recognitionRef.current = rec;
        setLiveTranscript('');
        setIsListeningVoice(true);
        triggerHaptic('success');
        rec.start();
      } catch {
        setIsListeningVoice(false);
        onOpenQuickNoteManual();
      }
    },
    [isListeningVoice, liveTranscript, onOpenQuickNoteManual, onSaveVoiceNote]
  );

  return (
    <div
      style={{
        flex: 1,
        padding: '16px 20px 20px 20px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        position: 'relative',
      }}
      className="session-responsive-shell animate-fade-in"
    >
      <div>
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                backgroundColor: 'var(--surface-card)',
                boxShadow: 'var(--shadow-ambient)',
                border: 'var(--card-border)',
                fontSize: '12px',
                fontWeight: 700,
                color: 'var(--text-primary)',
              }}
            >
              {environment.name}
            </div>
            {audioFreeMode && (
              <button
                type="button"
                onClick={handleMilestoneClick}
                style={{
                  padding: '5px 9px',
                  borderRadius: '14px',
                  backgroundColor: 'var(--surface-secondary)',
                  border: 'none',
                  color: 'var(--accent-primary)',
                  fontSize: '10.5px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
                title="Probar aviso visual sin sonido"
              >
                <BellRing size={12} />
                <span>Aviso visual</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              setShowExitConfirmModal(true);
            }}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
            title="Pausar o volver a Inicio"
            aria-label="Pausar o volver a Inicio"
          >
            <NookIsotype />
          </button>
        </div>

        {/* Live Voice Transcription Banner */}
        {isListeningVoice && (
          <div
            style={{
              width: '100%',
              backgroundColor: 'var(--surface-secondary)',
              borderRadius: '16px',
              border: '1.5px solid var(--accent-primary)',
              padding: '10px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '10px',
              boxShadow: 'var(--shadow-ambient)',
            }}
            className="animate-fade-in"
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--bg-main)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Mic size={15} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: '12px', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.2 }}>
                Escuchando nota de voz...
              </p>
              <p style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '2px', lineHeight: 1.3 }}>
                {liveTranscript || 'Habla ahora. Se guardará automáticamente al terminar.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleToggleVoiceNote}
              style={{
                padding: '5px 10px',
                borderRadius: '10px',
                border: 'none',
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--bg-main)',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Parar
            </button>
          </div>
        )}

        <div className="session-responsive-grid">
        <div>
        {/* Circular Progress Ring */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            padding: '12px 0',
            margin: '6px 0 14px 0',
          }}
        >
          <div className="glass-timer-bubble" aria-hidden="true" />

          <svg width="200" height="200" viewBox="0 0 200 200" style={{ position: 'relative', zIndex: 1 }}>
            <circle
              cx="100"
              cy="100"
              r="90"
              stroke="var(--surface-secondary)"
              strokeWidth="10"
              fill="none"
            />
            <circle
              cx="100"
              cy="190"
              r="5.5"
              fill="var(--accent-primary)"
              style={{ cursor: 'pointer' }}
              onClick={handleMilestoneClick}
            />
            <circle
              cx="100"
              cy="100"
              r="90"
              stroke="var(--accent-primary)"
              strokeWidth="10"
              strokeDasharray="565"
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="none"
              style={{
                transform: 'rotate(-90deg)',
                transformOrigin: '50% 50%',
                transition: 'stroke-dashoffset 0.5s linear',
              }}
            />
          </svg>

          <div
            style={{
              position: 'absolute',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 2,
            }}
          >
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>
              Tiempo restante
            </span>
            <span
              style={{
                fontSize: '44px',
                fontWeight: 800,
                color: 'var(--text-primary)',
                letterSpacing: '-0.03em',
                lineHeight: 1.1,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {timeFormatted}
            </span>
            <span
              style={{
                fontSize: '12px',
                fontWeight: 700,
                color: 'var(--accent-primary)',
                marginTop: '4px',
              }}
            >
              {audioFreeMode ? 'Sin sonido · Visual ON' : audio8D.getSoundscapeName(soundscape)}
            </span>
          </div>
        </div>

        {milestoneFeedback && (
          <div
            style={{
              padding: '7px 12px',
              borderRadius: '12px',
              backgroundColor: 'var(--surface-secondary)',
              color: 'var(--accent-primary)',
              fontSize: '11px',
              fontWeight: 700,
              textAlign: 'center',
              marginBottom: '10px',
            }}
            className="animate-fade-in"
          >
            {milestoneFeedback}
          </div>
        )}

        </div>
        <div>
        {/* Flip-to-Focus Card: only shown on mobile or when a phone is linked */}
        {isMobileDevice || isDeviceLinked ? (
          <div
            onClick={isMobileDevice ? handleFlipCardTap : undefined}
            style={{
              backgroundColor: 'var(--surface-card)',
              borderRadius: 'var(--radius-card)',
              boxShadow: 'var(--shadow-ambient)',
              border: 'var(--card-border)',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              cursor: isMobileDevice ? 'pointer' : 'default',
              marginBottom: '14px',
              position: 'relative',
            }}
          >
            <FlipToFocusIllustration />
            <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '8px' }}>
              {remoteMobileFaceDown
                ? 'Móvil vinculado boca abajo'
                : isMobileDevice
                ? 'Coloca el móvil boca abajo'
                : 'Móvil vinculado · Apóyalo boca abajo'}
            </h3>

            <div
              style={{
                display: 'flex',
                gap: '6px',
                marginTop: '6px',
                flexWrap: 'wrap',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  padding: '4px 10px',
                  borderRadius: '12px',
                  backgroundColor: remoteMobileFaceDown ? 'var(--accent-primary)' : 'var(--surface-secondary)',
                  color: remoteMobileFaceDown ? 'var(--bg-main)' : 'var(--accent-primary)',
                  fontSize: '11px',
                  fontWeight: 700,
                }}
              >
                {remoteMobileFaceDown
                  ? 'Enfoque sincronizado activo'
                  : !isMobileDevice && isDeviceLinked
                  ? 'Esperando a que gires el móvil boca abajo'
                  : sensorStatus === 'active'
                  ? 'Sensor de giro activo · Pantalla AMOLED'
                  : 'Toca aquí o gira el móvil boca abajo'}
              </div>
            </div>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '6px' }}>
              {isMobileDevice
                ? 'Oscurece la pantalla mientras estudias. Al levantarlo volverás directamente al temporizador.'
                : 'Al girar tu móvil boca abajo se oscurece su pantalla y aquí sigues viendo el temporizador.'}
            </p>
          </div>
        ) : (
          <div
            style={{
              backgroundColor: 'var(--surface-card)',
              borderRadius: 'var(--radius-card)',
              boxShadow: 'var(--shadow-ambient)',
              border: 'var(--card-border)',
              padding: '16px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '14px',
              marginBottom: '14px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: '12px',
                  backgroundColor: 'var(--surface-secondary)',
                  color: 'var(--accent-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Smartphone size={20} />
              </div>
              <div style={{ minWidth: 0 }}>
                <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                  Sesión en ordenador
                </h3>
                <p style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '3px', lineHeight: 1.35 }}>
                  Vincula tu móvil con su código de 6 dígitos si quieres usar Flip-to-Focus mientras estudias.
                </p>
              </div>
            </div>
            {onOpenDeviceLink && (
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  onOpenDeviceLink();
                }}
                style={{
                  padding: '8px 12px',
                  borderRadius: '12px',
                  border: 'none',
                  backgroundColor: 'var(--surface-secondary)',
                  color: 'var(--accent-primary)',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  flexShrink: 0,
                }}
              >
                <Link2 size={13} />
                <span>Vincular</span>
              </button>
            )}
          </div>
        )}

        {/* Bottom 2 Action Cards: Soundscape / Audio-Free + Quick Notes */}
        <div style={{ display: 'flex', gap: 'var(--gap-grid)', width: '100%' }}>
          {/* Left Card: Soundscape or Visual Alert Test */}
          <div
            onClick={() => {
              triggerHaptic('medium');
              if (audioFreeMode) {
                handleMilestoneClick();
              } else {
                onChangeSoundscape();
              }
            }}
            style={{
              flex: 1,
              backgroundColor: 'var(--surface-card)',
              borderRadius: 'var(--radius-card)',
              boxShadow: 'var(--shadow-ambient)',
              border: 'var(--card-border)',
              padding: '14px',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '104px',
            }}
          >
            <div
              style={{
                padding: '4px 8px',
                borderRadius: '8px',
                backgroundColor: 'var(--surface-secondary)',
                color: 'var(--accent-primary)',
                fontSize: '11px',
                fontWeight: 800,
                alignSelf: 'flex-start',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              {audioFreeMode ? <VolumeX size={12} /> : <Volume2 size={12} />}
              {audioFreeMode ? 'Sin sonido' : 'Audio 8D'}
            </div>
            <div>
              <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                {audioFreeMode ? 'Probar destello' : 'Siguiente pista'}
              </h4>
              <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                {audioFreeMode ? 'Alerta visual + vibración' : audio8D.getSoundscapeName(soundscape)}
              </p>
            </div>
          </div>

          {/* Right Card: Quick Note (Real Voice Dictation + Manual) */}
          <div
            onClick={() => {
              triggerHaptic('medium');
              onOpenQuickNoteManual();
            }}
            style={{
              flex: 1,
              backgroundColor: 'var(--surface-card)',
              borderRadius: 'var(--radius-card)',
              boxShadow: 'var(--shadow-ambient)',
              border: 'var(--card-border)',
              padding: '14px',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '104px',
            }}
          >
            <div
              style={{
                display: 'flex',
                gap: '4px',
                alignItems: 'center',
                alignSelf: 'flex-start',
              }}
            >
              <button
                type="button"
                onClick={handleToggleVoiceNote}
                style={{
                  padding: '4px 8px',
                  borderRadius: '8px',
                  backgroundColor: isListeningVoice ? 'var(--accent-primary)' : 'var(--surface-secondary)',
                  color: isListeningVoice ? 'var(--bg-main)' : 'var(--accent-primary)',
                  fontSize: '10.5px',
                  fontWeight: 800,
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '3px',
                }}
                title="Dictar nota rápida por voz"
              >
                {isListeningVoice ? <MicOff size={11} /> : <Mic size={11} />}
                {isListeningVoice ? 'Parar' : 'Dictar'}
              </button>
              <span
                style={{
                  padding: '4px 7px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--surface-secondary)',
                  color: 'var(--text-secondary)',
                  fontSize: '10.5px',
                  fontWeight: 700,
                }}
              >
                Texto
              </span>
            </div>
            <div>
              <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Nota rápida
              </h4>
              <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Guarda ideas al vuelo
              </p>
            </div>
          </div>
        </div>
        </div>
        </div>
      </div>

      {/* Hold 2s to Finish Button */}
      <div style={{ paddingTop: '12px' }}>
        <button
          type="button"
          onMouseDown={startHold}
          onMouseUp={endHold}
          onMouseLeave={endHold}
          onTouchStart={startHold}
          onTouchEnd={endHold}
          style={{
            width: '100%',
            height: '52px',
            backgroundColor: 'var(--surface-card)',
            color: 'var(--text-secondary)',
            borderRadius: 'var(--radius-card)',
            border: 'var(--card-border)',
            boxShadow: 'var(--shadow-ambient)',
            fontSize: '14px',
            fontWeight: 700,
            cursor: 'pointer',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              bottom: 0,
              width: `${holdProgress}%`,
              backgroundColor: 'rgba(201, 74, 74, 0.25)',
              transition: 'width 0.1s linear',
            }}
          />
          <span style={{ position: 'relative', zIndex: 2 }}>
            {holdProgress > 0 ? `Mantén presionado... ${Math.round(holdProgress)}%` : 'Mantén pulsado 2 s para finalizar'}
          </span>
        </button>
      </div>

      {/* Exit Confirmation Modal */}
      {showExitConfirmModal && (
        <ModalPortal>
          <div
            className="modal-backdrop-full"
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 9999,
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center',
            }}
            onClick={() => setShowExitConfirmModal(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                backgroundColor: 'var(--surface-card)',
                borderTopLeftRadius: '28px',
                borderTopRightRadius: '28px',
                padding: '24px 24px calc(env(safe-area-inset-bottom, 0px) + 28px) 24px',
                boxShadow: 'var(--shadow-elevated)',
                border: 'var(--card-border)',
              }}
              className="animate-fade-in"
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <AlertTriangle size={20} color="var(--alert-warning)" />
                  <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                    ¿Finalizar sesión anticipadamente?
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowExitConfirmModal(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
                >
                  <X size={20} />
                </button>
              </div>

              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '20px' }}>
                Te quedan <strong>{timeFormatted}</strong> de concentración en <em>{environment.name}</em>. Si sales ahora, la sesión se cerrará y volverás al inicio.
              </p>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  className="btn-glass-accent"
                  onClick={() => setShowExitConfirmModal(false)}
                  style={{
                    flex: 1,
                    height: '46px',
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--bg-main)',
                    borderRadius: '14px',
                    border: 'none',
                    fontWeight: 800,
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <Check size={16} strokeWidth={2.6} />
                  <span>Seguir estudiando</span>
                </button>
                <button
                  type="button"
                  className="btn-exit-session"
                  onClick={() => {
                    triggerHaptic('warning');
                    setShowExitConfirmModal(false);
                    if (onNavigateHome) onNavigateHome();
                    else onExitSession();
                  }}
                  style={{
                    flex: 1,
                    height: '46px',
                    borderRadius: '14px',
                    fontWeight: 800,
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <LogOut size={15} strokeWidth={2.4} />
                  <span>Salir a Inicio</span>
                </button>
              </div>
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  );
};

export default StateBActiveScreen;
