import React, { useState, useEffect, useRef } from 'react';
import { X, Check, Mic, MicOff } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';

interface StateDQuickNoteScreenProps {
  environmentName?: string;
  onSaveNote: (text: string) => void;
  onCancel: () => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const StateDQuickNoteScreen: React.FC<StateDQuickNoteScreenProps> = ({
  environmentName = 'Biblioteca General',
  onSaveNote,
  onCancel,
}) => {
  const [text, setText] = useState('');
  const [isDictating, setIsDictating] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const handleSave = () => {
    const cleaned = text.trim();
    if (!cleaned) return;
    triggerHaptic('success');
    onSaveNote(cleaned);
  };

  const handleToggleDictation = () => {
    if (isDictating) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setIsDictating(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) return;

    try {
      const rec = new SpeechRec();
      rec.lang = 'es-ES';
      rec.interimResults = true;
      rec.continuous = false;

      const baseText = text.trim();
      rec.onresult = (event) => {
        let spoken = '';
        for (let i = 0; i < event.results.length; i += 1) {
          const item = event.results[i];
          if (item && item[0]) spoken += item[0].transcript;
        }
        setText(baseText ? `${baseText} ${spoken}`.slice(0, 280) : spoken.slice(0, 280));
      };
      rec.onerror = () => setIsDictating(false);
      rec.onend = () => setIsDictating(false);

      recognitionRef.current = rec;
      setIsDictating(true);
      triggerHaptic('light');
      rec.start();
    } catch {
      setIsDictating(false);
    }
  };

  const supportsSpeech =
    typeof window !== 'undefined' &&
    Boolean(
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }).SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition
    );

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        padding: '16px 20px 24px 20px',
        background: 'var(--bg-screen, var(--bg-main))',
      }}
      className="animate-fade-in"
    >
      <div>
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onCancel();
              }}
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                backgroundColor: 'var(--surface-card)',
                border: 'var(--card-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'var(--text-primary)',
                boxShadow: 'var(--shadow-ambient)',
              }}
              aria-label="Cancelar"
            >
              <X size={17} />
            </button>
            <h2 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-primary)' }}>
              Nota rápida
            </h2>
          </div>

          <span
            style={{
              padding: '5px 11px',
              borderRadius: '14px',
              backgroundColor: 'var(--surface-secondary)',
              color: 'var(--accent-primary)',
              fontSize: '11px',
              fontWeight: 700,
            }}
          >
            {environmentName}
          </span>
        </div>

        <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '14px' }}>
          Apunta una idea, fórmula o duda para revisarla al terminar tu sesión.
        </p>

        {/* Native Mobile Text Editor */}
        <div
          style={{
            width: '100%',
            backgroundColor: 'var(--surface-card)',
            borderRadius: 'var(--radius-card)',
            boxShadow: 'var(--shadow-ambient)',
            border: 'var(--card-border)',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '230px',
          }}
        >
          <textarea
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={280}
            placeholder="Escribe o dicta lo que quieras recordar..."
            style={{
              width: '100%',
              flex: 1,
              minHeight: '160px',
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontSize: '15px',
              lineHeight: 1.5,
              fontWeight: 500,
              color: 'var(--text-primary)',
              resize: 'none',
              fontFamily: 'inherit',
            }}
          />

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderTop: '1px solid rgba(120, 120, 120, 0.15)',
              paddingTop: '10px',
              marginTop: '8px',
            }}
          >
            {supportsSpeech ? (
              <button
                type="button"
                onClick={handleToggleDictation}
                style={{
                  padding: '6px 11px',
                  borderRadius: '10px',
                  backgroundColor: isDictating ? 'var(--accent-primary)' : 'var(--surface-secondary)',
                  color: isDictating ? 'var(--bg-main)' : 'var(--accent-primary)',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                {isDictating ? <MicOff size={13} /> : <Mic size={13} />}
                <span>{isDictating ? 'Escuchando...' : 'Dictar por voz'}</span>
              </button>
            ) : (
              <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Guardado local
              </span>
            )}

            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 500 }}>
              {text.length} / 280
            </span>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div style={{ paddingTop: '16px' }}>
        <button
          type="button"
          onClick={handleSave}
          disabled={!text.trim()}
          style={{
            width: '100%',
            height: '52px',
            backgroundColor: text.trim() ? 'var(--accent-primary)' : 'var(--surface-secondary)',
            color: text.trim() ? 'var(--bg-main)' : 'var(--text-secondary)',
            borderRadius: 'var(--radius-card)',
            border: 'none',
            fontSize: '14px',
            fontWeight: 700,
            cursor: text.trim() ? 'pointer' : 'not-allowed',
            boxShadow: 'var(--shadow-ambient)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
          }}
        >
          <Check size={16} strokeWidth={3} />
          <span>Guardar nota y volver</span>
        </button>
      </div>
    </div>
  );
};
