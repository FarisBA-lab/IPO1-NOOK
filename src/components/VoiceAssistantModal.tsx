import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Volume2, VolumeX, X, Send, Sparkles, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { ModalPortal } from './ModalPortal';
import type { SocialContext } from '../types';
import {
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  parseSpanishVoiceCommand,
  speakFeedback,
  type ParsedVoiceCommand,
} from '../utils/voiceEngine';
import { triggerHaptic } from '../utils/haptics';

interface VoiceAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  socialContext: SocialContext;
  onSocialContextChange: (ctx: SocialContext) => void;
  onExecuteCommand: (cmd: ParsedVoiceCommand) => void;
  isSessionActive?: boolean;
  activeEnvironmentName?: string;
  activeDurationMinutes?: number;
}

interface DialogueTurn {
  role: 'user' | 'system';
  text: string;
  meta?: string;
}

const DEMO_COMMANDS = [
  'Iniciar Biblioteca 45 minutos',
  'Nota: repasar modelo de Abowd y Beale',
  '¿Cuánto tiempo queda?',
  'Cambiar sonido 8D',
];

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
  isOpen,
  onClose,
  socialContext,
  onSocialContextChange,
  onExecuteCommand,
  isSessionActive = false,
  activeEnvironmentName = 'Biblioteca General',
  activeDurationMinutes = 45,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcriptInput, setTranscriptInput] = useState('');
  const [dialogue, setDialogue] = useState<DialogueTurn[]>([
    {
      role: 'system',
      text: 'Detectado entorno habitual. ¿Iniciamos sesión de 45 min en Biblioteca General o prefieres dictar una nota?',
      meta: 'Iniciativa mixta · TTS es-ES',
    },
  ]);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const sttSupported = isSpeechRecognitionSupported();
  const ttsSupported = isSpeechSynthesisSupported();
  const isSilentLibrary = socialContext === 'library';

  useEffect(() => {
    if (!isOpen && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const processUtterance = (spokenText: string) => {
    const trimmed = spokenText.trim();
    if (!trimmed) return;
    triggerHaptic('medium');

    const parsed = parseSpanishVoiceCommand(trimmed, {
      isSessionActive,
      environmentName: activeEnvironmentName,
      durationMinutes: activeDurationMinutes,
    });
    setDialogue((prev) => [
      ...prev,
      { role: 'user', text: trimmed, meta: 'STT · Entrada vocal' },
      {
        role: 'system',
        text: parsed.spokenReply,
        meta: isSilentLibrary
          ? 'Modo Biblioteca (Silencioso · Háptico + Visual)'
          : 'TTS · Síntesis de voz es-ES',
      },
    ]);

    speakFeedback(parsed.spokenReply, isSilentLibrary);
    onExecuteCommand(parsed);
    setTranscriptInput('');
  };

  const handleToggleMic = () => {
    triggerHaptic('light');
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    if (!sttSupported) {
      // Graceful interactive demo simulation when SpeechRecognition is unavailable
      setIsListening(true);
      setTimeout(() => {
        setIsListening(false);
        processUtterance('Iniciar Biblioteca 45 minutos');
      }, 950);
      return;
    }

    try {
      const SpeechRec =
        (window as unknown as Record<string, new () => {
          lang: string;
          interimResults: boolean;
          maxAlternatives: number;
          onresult: (e: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void;
          onerror: () => void;
          onend: () => void;
          start: () => void;
          stop: () => void;
        }>).SpeechRecognition ||
        (window as unknown as Record<string, new () => {
          lang: string;
          interimResults: boolean;
          maxAlternatives: number;
          onresult: (e: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void;
          onerror: () => void;
          onend: () => void;
          start: () => void;
          stop: () => void;
        }>).webkitSpeechRecognition;

      const rec = new SpeechRec();
      rec.lang = 'es-ES';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event) => {
        const text = event.results[0]?.[0]?.transcript || '';
        setIsListening(false);
        if (text) processUtterance(text);
      };
      rec.onerror = () => {
        setIsListening(false);
      };
      rec.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = rec;
      setIsListening(true);
      rec.start();
    } catch {
      setIsListening(false);
    }
  };

  return (
    <ModalPortal>
      <div
        className="modal-backdrop-full animate-fade-in"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
        }}
        onClick={onClose}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            backgroundColor: 'var(--surface-card)',
            borderTopLeftRadius: '28px',
            borderTopRightRadius: '28px',
            padding: '20px 20px 24px 20px',
            maxHeight: '90%',
            overflowY: 'auto',
            boxShadow: '0 -12px 36px rgba(0,0,0,0.28)',
            borderTop: 'var(--card-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '10px',
                  backgroundColor: 'var(--surface-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--accent-primary)',
                }}
              >
                <Mic size={18} />
              </div>
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                  Acceso por Voz (STT + TTS)
                </h3>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: 0 }}>
                  Web Speech API · Reto 12
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar asistente de voz"
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                backgroundColor: 'var(--surface-secondary)',
                border: 'none',
                color: 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={16} />
            </button>
          </div>

          {/* Contexto Social Selector (Pudor en Biblioteca vs Privado) */}
          <div
            style={{
              backgroundColor: 'var(--surface-secondary)',
              borderRadius: '14px',
              padding: '8px 10px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-secondary)', letterSpacing: '0.04em' }}>
                CONTEXTO SOCIAL Y PUDOR (SALIDA TTS)
              </span>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  color: isSilentLibrary ? 'var(--alert-warning)' : 'var(--accent-primary)',
                }}
              >
                {isSilentLibrary ? 'TTS Silenciado' : ttsSupported ? 'TTS Activo' : 'TTS Simulado'}
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  onSocialContextChange('private');
                  speakFeedback('Modo habitación privada. Respuestas por voz activadas.', false);
                }}
                style={{
                  padding: '8px',
                  borderRadius: '10px',
                  border: 'none',
                  backgroundColor: !isSilentLibrary ? 'var(--accent-primary)' : 'var(--surface-card)',
                  color: !isSilentLibrary ? 'var(--bg-main)' : 'var(--text-primary)',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '5px',
                }}
              >
                <Volume2 size={14} />
                <span>Privado (Voz ON)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                  }
                  onSocialContextChange('library');
                }}
                style={{
                  padding: '8px',
                  borderRadius: '10px',
                  border: 'none',
                  backgroundColor: isSilentLibrary ? 'var(--accent-primary)' : 'var(--surface-card)',
                  color: isSilentLibrary ? 'var(--bg-main)' : 'var(--text-primary)',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '5px',
                }}
              >
                <VolumeX size={14} />
                <span>Biblioteca (Silencio)</span>
              </button>
            </div>
            {isSilentLibrary && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '10.5px', color: 'var(--text-secondary)' }}>
                <ShieldAlert size={13} color="var(--alert-warning)" />
                <span>Silencio automático en sala pública: solo texto y háptica.</span>
              </div>
            )}
          </div>

          {/* Dialogue History */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              maxHeight: '155px',
              overflowY: 'auto',
              padding: '2px',
            }}
          >
            {dialogue.map((turn, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: turn.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '88%',
                  backgroundColor: turn.role === 'user' ? 'var(--accent-primary)' : 'var(--surface-secondary)',
                  color: turn.role === 'user' ? 'var(--bg-main)' : 'var(--text-primary)',
                  borderRadius: turn.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
                  padding: '8px 11px',
                  fontSize: '12px',
                  lineHeight: 1.35,
                  fontWeight: 600,
                }}
              >
                <div>{turn.text}</div>
                {turn.meta && (
                  <div style={{ fontSize: '9.5px', opacity: 0.78, marginTop: '3px', fontWeight: 700 }}>
                    {turn.meta}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Central Push-to-Talk Mic Button */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', padding: '4px 0' }}>
            <button
              type="button"
              onClick={handleToggleMic}
              style={{
                width: '100%',
                height: '48px',
                borderRadius: '14px',
                border: 'none',
                backgroundColor: isListening ? 'var(--error-destructive)' : 'var(--accent-primary)',
                color: 'var(--bg-main)',
                fontSize: '13px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: 'var(--shadow-ambient)',
              }}
            >
              {isListening ? <MicOff size={18} /> : <Mic size={18} />}
              <span>{isListening ? 'Escuchando en español (es-ES)...' : 'Hablar comando ahora (STT)'}</span>
            </button>
          </div>

          {/* Quick Demo Command Chips */}
          <div>
            <p style={{ fontSize: '10.5px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Sparkles size={12} color="var(--accent-primary)" />
              <span>Prueba comandos vocales en 1 clic (con respuesta TTS):</span>
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {DEMO_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => processUtterance(cmd)}
                  style={{
                    padding: '6px 10px',
                    borderRadius: '10px',
                    border: 'var(--card-border)',
                    backgroundColor: 'var(--surface-secondary)',
                    color: 'var(--text-primary)',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <CheckCircle2 size={11} color="var(--accent-primary)" />
                  <span>«{cmd}»</span>
                </button>
              ))}
            </div>
          </div>

          {/* Manual utterance simulator input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              processUtterance(transcriptInput);
            }}
            style={{ display: 'flex', gap: '6px' }}
          >
            <input
              type="text"
              value={transcriptInput}
              onChange={(e) => setTranscriptInput(e.target.value)}
              placeholder="Simular dictado: «Nota: estudiar Tema 4»"
              style={{
                flex: 1,
                height: '40px',
                borderRadius: '12px',
                border: 'var(--card-border)',
                backgroundColor: 'var(--surface-secondary)',
                color: 'var(--text-primary)',
                padding: '0 12px',
                fontSize: '12px',
                outline: 'none',
              }}
            />
            <button
              type="submit"
              aria-label="Ejecutar comando de voz"
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                border: 'none',
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--bg-main)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      </div>
    </ModalPortal>
  );
};
