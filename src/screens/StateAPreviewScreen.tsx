import React, { useState } from 'react';
import { NookIsotype } from '../assets/vectors';
import { ArrowLeft, Edit3, Minus, Plus } from 'lucide-react';
import type { Environment, Soundscape } from '../types';
import { Toggle } from '../components/Toggle';
import { triggerHaptic } from '../utils/haptics';

interface StateAPreviewScreenProps {
  environment: Environment;
  onBack: () => void;
  onEdit: () => void;
  onStartSession: (
    durationMinutes: number,
    tools: {
      flipToFocus: boolean;
      biblioMode: boolean;
      audio8D: boolean;
      soundscape: Soundscape;
      quickNotes: boolean;
    }
  ) => void;
  onNavigateHome?: () => void;
}

export const StateAPreviewScreen: React.FC<StateAPreviewScreenProps> = ({
  environment,
  onBack,
  onEdit,
  onStartSession,
  onNavigateHome,
}) => {
  const [duration, setDuration] = useState(environment.defaultDuration || 45);
  const [flipToFocus, setFlipToFocus] = useState(environment.flipToFocus);
  const [biblioMode, setBiblioMode] = useState(environment.biblioMode);
  const [audio8D, setAudio8D] = useState(environment.audio8D);
  const [soundscape, setSoundscape] = useState<Soundscape>(environment.soundscape || 'rain');
  const [quickNotes, setQuickNotes] = useState(environment.quickNotes);
  const [hapticTestToast, setHapticTestToast] = useState(false);

  const halfMinutes = Math.floor(duration / 2);
  const halfSeconds = duration % 2 !== 0 ? '30' : '00';

  const adjustDuration = (delta: number) => {
    triggerHaptic('light');
    setDuration((prev) => Math.max(5, Math.min(180, prev + delta)));
  };

  const handleTestHaptic = () => {
    triggerHaptic('medium');
    setHapticTestToast(true);
    setTimeout(() => setHapticTestToast(false), 2400);
  };

  const handleStart = () => {
    triggerHaptic('success');
    onStartSession(duration, {
      flipToFocus,
      biblioMode,
      audio8D,
      soundscape,
      quickNotes,
    });
  };

  return (
    <div
      style={{
        flex: 1,
        padding: '16px 24px 24px 24px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        position: 'relative',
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
            marginBottom: '16px',
          }}
        >
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onBack();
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
            aria-label="Volver a Inicio"
            title="Volver a Inicio"
          >
            <ArrowLeft size={18} />
          </button>

          {/* Central Name Pill */}
          <div
            style={{
              padding: '6px 14px',
              borderRadius: '20px',
              backgroundColor: 'var(--surface-card)',
              boxShadow: 'var(--shadow-ambient)',
              border: 'var(--card-border)',
              fontSize: '13px',
              fontWeight: 700,
              color: 'var(--text-primary)',
            }}
          >
            {environment.name}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onEdit();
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
              aria-label="Editar"
              title="Editar"
            >
              <Edit3 size={15} />
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                if (onNavigateHome) onNavigateHome();
                else onBack();
              }}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
              }}
              title="Volver a Inicio"
              aria-label="Volver a Inicio"
            >
              <NookIsotype />
            </button>
          </div>
        </div>

        {/* Timer Module (354 x 172 px) */}
        <div
          style={{
            width: '100%',
            minHeight: '172px',
            backgroundColor: 'var(--surface-card)',
            borderRadius: 'var(--radius-card)',
            boxShadow: 'var(--shadow-ambient)',
            border: 'var(--card-border)',
            padding: '20px 16px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '18px',
          }}
        >
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>
            Duración de la sesión
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', margin: '10px 0' }}>
            <button
              type="button"
              onClick={() => adjustDuration(-5)}
              style={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                backgroundColor: 'var(--surface-secondary)',
                border: 'none',
                color: 'var(--accent-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
              aria-label="Restar 5 minutos"
            >
              <Minus size={20} strokeWidth={2.5} />
            </button>

            <span
              style={{
                fontSize: '48px',
                fontWeight: 800,
                color: 'var(--text-primary)',
                letterSpacing: '-0.03em',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {duration}:00
            </span>

            <button
              type="button"
              onClick={() => adjustDuration(5)}
              style={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                backgroundColor: 'var(--surface-secondary)',
                border: 'none',
                color: 'var(--accent-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
              aria-label="Sumar 5 minutos"
            >
              <Plus size={20} strokeWidth={2.5} />
            </button>
          </div>

          {/* Automatic Haptic Pulse Calculation Pill (Clickable to test haptics) */}
          <button
            type="button"
            onClick={handleTestHaptic}
            style={{
              padding: '6px 14px',
              borderRadius: '12px',
              backgroundColor: 'var(--surface-secondary)',
              fontSize: '11px',
              fontWeight: 700,
              color: 'var(--accent-primary)',
              textAlign: 'center',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
            title="Toca para probar el pulso háptico"
          >
            <span>Un pulso a los {halfMinutes}:{halfSeconds} · Dos pulsos al descansar 🔊</span>
          </button>

          {hapticTestToast && (
            <span style={{ fontSize: '11px', color: 'var(--accent-primary)', marginTop: '6px', fontWeight: 700 }}>
              ¡Pulso háptico emitido! (Vibración del ecuador)
            </span>
          )}
        </div>

        {/* Tools in Mixed Mosaic */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h3 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Herramientas del entorno
            </h3>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
              Ajusta para esta sesión
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap-grid)' }}>
            {/* Row of 2 Squares */}
            <div style={{ display: 'flex', gap: 'var(--gap-grid)', width: '100%' }}>
              <div
                onClick={() => {
                  triggerHaptic('light');
                  setFlipToFocus(!flipToFocus);
                }}
                style={{
                  flex: 1,
                  backgroundColor: 'var(--surface-card)',
                  borderRadius: 'var(--radius-card)',
                  boxShadow: 'var(--shadow-ambient)',
                  border: 'var(--card-border)',
                  padding: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: '112px',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Toggle checked={flipToFocus} onChange={setFlipToFocus} />
                </div>
                <div>
                  <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    Flip-to-Focus
                  </h4>
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    Pantalla oscura
                  </p>
                </div>
              </div>

              <div
                onClick={() => {
                  triggerHaptic('light');
                  setBiblioMode(!biblioMode);
                }}
                style={{
                  flex: 1,
                  backgroundColor: 'var(--surface-card)',
                  borderRadius: 'var(--radius-card)',
                  boxShadow: 'var(--shadow-ambient)',
                  border: 'var(--card-border)',
                  padding: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: '112px',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Toggle checked={biblioMode} onChange={setBiblioMode} />
                </div>
                <div>
                  <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    Modo Biblio
                  </h4>
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    Solo vibración
                  </p>
                </div>
              </div>
            </div>

            {/* Panoramic 1: Audio 8D */}
            <div
              style={{
                width: '100%',
                backgroundColor: 'var(--surface-card)',
                borderRadius: 'var(--radius-card)',
                boxShadow: 'var(--shadow-ambient)',
                border: 'var(--card-border)',
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Aislamiento Audio 8D
                </h4>
                <select
                  value={soundscape}
                  onChange={(e) => setSoundscape(e.target.value as Soundscape)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--accent-primary)',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    outline: 'none',
                    marginTop: '4px',
                    fontFamily: 'inherit',
                  }}
                >
                  <option value="rain">Lluvia suave ▾</option>
                  <option value="whitenoise">Ruido blanco ▾</option>
                  <option value="forest">Bosque binaural ▾</option>
                  <option value="cafe">Cafetería ▾</option>
                </select>
              </div>
              <Toggle checked={audio8D} onChange={setAudio8D} />
            </div>

            {/* Panoramic 2: Notas rápidas */}
            <div
              onClick={() => {
                triggerHaptic('light');
                setQuickNotes(!quickNotes);
              }}
              style={{
                width: '100%',
                backgroundColor: 'var(--surface-card)',
                borderRadius: 'var(--radius-card)',
                boxShadow: 'var(--shadow-ambient)',
                border: 'var(--card-border)',
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Notas rápidas (Voz y teclado)
                </h4>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Sin romper el estado de concentración
                </p>
              </div>
              <Toggle checked={quickNotes} onChange={setQuickNotes} />
            </div>
          </div>
        </div>
      </div>

      {/* Start Session Button */}
      <div style={{ paddingTop: '16px' }}>
        <button
          type="button"
          onClick={handleStart}
          style={{
            width: '100%',
            height: '56px',
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--bg-main)',
            borderRadius: 'var(--radius-card)',
            border: 'none',
            fontSize: '15px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: 'var(--shadow-ambient)',
          }}
        >
          Comenzar sesión de estudio
        </button>
      </div>
    </div>
  );
};

export default StateAPreviewScreen;
