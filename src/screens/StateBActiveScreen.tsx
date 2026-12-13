import React, { useState, useEffect, useRef } from 'react';
import { NookIsotype, FlipToFocusIllustration } from '../assets/vectors';
import { ModalPortal } from '../components/ModalPortal';
import { Volume2, Mic, AlertTriangle, X, LogOut, Check, Command, Smartphone } from 'lucide-react';
import type { Environment, Soundscape, DeviceViewport } from '../types';
import { audio8D } from '../utils/audio8d';
import { triggerHaptic } from '../utils/haptics';

interface StateBActiveScreenProps {
  environment: Environment;
  initialSeconds?: number;
  totalSeconds?: number;
  soundscape: Soundscape;
  audioFreeMode?: boolean;
  deviceViewport?: DeviceViewport;
  phoneSynced?: boolean;
  isPhoneFaceDown?: boolean;
  onTogglePhoneSync?: () => void;
  onTriggerVisualMilestone?: () => void;
  onOpenCommandPalette?: () => void;
  onExitSession: () => void;
  onPhoneLifted: () => void;
  onFaceDownToggle: () => void;
  onChangeSoundscape: () => void;
  onRecordVoiceNote: () => void;
  onOpenQuickNoteManual: () => void;
  onNavigateHome?: () => void;
}

export const StateBActiveScreen: React.FC<StateBActiveScreenProps> = ({
  environment,
  initialSeconds = 2600, // 43:20
  totalSeconds = 2700, // 45:00
  soundscape,
  audioFreeMode = false,
  deviceViewport = 'mobile',
  phoneSynced = false,
  isPhoneFaceDown = false,
  onTogglePhoneSync,
  onTriggerVisualMilestone,
  onOpenCommandPalette,
  onExitSession,
  onPhoneLifted,
  onFaceDownToggle,
  onChangeSoundscape,
  onRecordVoiceNote,
  onOpenQuickNoteManual,
  onNavigateHome,
}) => {
  const [secondsRemaining, setSecondsRemaining] = useState(initialSeconds);
  const [holdProgress, setHoldProgress] = useState(0);
  const [showExitConfirmModal, setShowExitConfirmModal] = useState(false);
  const [milestoneFeedback, setMilestoneFeedback] = useState<string | null>(null);
  const [voiceNoteBanner, setVoiceNoteBanner] = useState(false);
  const holdIntervalRef = useRef<number | null>(null);

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          triggerHaptic('success');
          onExitSession();
          return 0;
        }
        // At 50% milestone, trigger haptic pulse!
        if (prev === Math.floor(totalSeconds / 2)) {
          triggerHaptic('medium');
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [totalSeconds, onExitSession]);

  const mins = Math.floor(secondsRemaining / 60);
  const secs = secondsRemaining % 60;
  const timeFormatted = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

  // Progress arc calculation
  const progressRatio = secondsRemaining / totalSeconds;
  const strokeDashoffset = 565 * (1 - progressRatio);

  // Handle 2-second hold-to-exit prevention of slips
  const startHold = () => {
    triggerHaptic('light');
    let p = 0;
    holdIntervalRef.current = window.setInterval(() => {
      p += 5;
      setHoldProgress(p);
      if (p >= 100) {
        clearInterval(holdIntervalRef.current!);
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
    if (audioFreeMode && onTriggerVisualMilestone) {
      onTriggerVisualMilestone();
    } else {
      setMilestoneFeedback('Hito del 50%: un pulso háptico suave avisará a mitad de sesión.');
      setTimeout(() => setMilestoneFeedback(null), 3000);
    }
  };

  return (
    <div
      style={{
        flex: 1,
        padding: deviceViewport === 'desktop' ? '20px 32px 24px 32px' : '16px 24px 20px 24px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        position: 'relative',
      }}
      className="session-desktop-shell animate-fade-in"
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
            {(deviceViewport === 'desktop' || deviceViewport === 'tablet') && onOpenCommandPalette && (
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  onOpenCommandPalette();
                }}
                style={{
                  padding: '6px 10px',
                  borderRadius: '14px',
                  backgroundColor: 'var(--surface-card)',
                  border: 'var(--card-border)',
                  color: 'var(--text-secondary)',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
                title="Abrir paleta de comandos (Ctrl+K)"
              >
                <Command size={12} color="var(--accent-primary)" />
                <span>Ctrl+K</span>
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

        {/* Banner superior cuando se graba nota de voz: sin penalización */}
        {voiceNoteBanner && (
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
                Modo nota de voz activo
              </p>
              <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px', lineHeight: 1.3 }}>
                Dispositivo levantado permitido: <strong style={{ color: 'var(--accent-primary)' }}>no recibirás ninguna penalización</strong>.
              </p>
            </div>
          </div>
        )}

        <div className="session-desktop-grid">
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
            margin: '8px 0 14px 0',
          }}
        >
          {/* Liquid Glass Bubble surrounding the active timer */}
          <div className="glass-timer-bubble" aria-hidden="true" />

          <svg width="200" height="200" viewBox="0 0 200 200" style={{ position: 'relative', zIndex: 1 }}>
            {/* Background track circle */}
            <circle
              cx="100"
              cy="100"
              r="90"
              stroke="var(--surface-secondary)"
              strokeWidth="10"
              fill="none"
            />
            {/* 50% milestone mark at bottom (y=190) - Clickable */}
            <circle
              cx="100"
              cy="190"
              r="5.5"
              fill="var(--accent-primary)"
              style={{ cursor: 'pointer' }}
              onClick={handleMilestoneClick}
            />

            {/* Dynamic progress ring */}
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
                transition: 'stroke-dashoffset 1s linear',
              }}
            />
          </svg>

          {/* Central timer labels */}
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
              padding: '6px 12px',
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
        {/* Central Card: Desktop Standalone/Synced Companion vs Mobile Flip-to-Focus */}
        {deviceViewport === 'desktop' ? (
          <div
            style={{
              backgroundColor: 'var(--surface-card)',
              borderRadius: 'var(--radius-card)',
              boxShadow: 'var(--shadow-ambient)',
              border: 'var(--card-border)',
              padding: '16px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              marginBottom: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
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
                <div>
                  <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                    {phoneSynced
                      ? isPhoneFaceDown
                        ? 'Móvil sincronizado boca abajo'
                        : 'Móvil sincronizado · Flip-to-Focus listo'
                      : 'Sesión independiente en ordenador'}
                  </h3>
                  <p style={{ fontSize: '11.5px', color: 'var(--accent-primary)', fontWeight: 700, marginTop: '2px' }}>
                    {phoneSynced
                      ? isPhoneFaceDown
                        ? 'Teléfono bloqueado sin distracciones · Temporizador visible en PC'
                        : 'Apoya tu móvil boca abajo para evitar distracciones mientras ves el PC'
                      : 'Sin móvil vinculado · Puedes sincronizarlo para activar Flip-to-Focus'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  onTogglePhoneSync?.();
                }}
                style={{
                  padding: '6px 10px',
                  borderRadius: '10px',
                  border: 'none',
                  backgroundColor: phoneSynced ? 'var(--accent-primary)' : 'var(--surface-secondary)',
                  color: phoneSynced ? 'var(--bg-main)' : 'var(--text-primary)',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                {phoneSynced ? 'Vinculado [F]' : 'Vincular [F]'}
              </button>
            </div>

            {phoneSynced && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '8px', borderTop: '1px solid rgba(120,120,120,0.12)', gap: '8px' }}>
                <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                  Estado Flip-to-Focus del móvil vinculado:
                </span>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('medium');
                    onFaceDownToggle();
                  }}
                  style={{
                    padding: '5px 10px',
                    borderRadius: '9px',
                    border: 'none',
                    backgroundColor: isPhoneFaceDown ? 'var(--surface-secondary)' : 'var(--accent-primary)',
                    color: isPhoneFaceDown ? 'var(--accent-primary)' : 'var(--bg-main)',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {isPhoneFaceDown ? 'Levantar móvil (Probar aviso)' : 'Apoyar móvil boca abajo'}
                </button>
              </div>
            )}
          </div>
        ) : (
        <div
          onClick={onFaceDownToggle}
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
            cursor: 'pointer',
            marginBottom: '14px',
            position: 'relative',
          }}
        >
          <FlipToFocusIllustration />
          <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '8px' }}>
            Coloca el móvil boca abajo
          </h3>

          <div
            style={{
              display: 'flex',
              gap: '6px',
              marginTop: '6px',
            }}
          >
            <div
              style={{
                padding: '4px 10px',
                borderRadius: '12px',
                backgroundColor: 'var(--surface-secondary)',
                color: 'var(--accent-primary)',
                fontSize: '11px',
                fontWeight: 700,
              }}
            >
              Tienes los primeros 5 min de margen para apoyarlo
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                triggerHaptic('warning');
                onPhoneLifted();
              }}
              style={{
                padding: '4px 8px',
                borderRadius: '12px',
                backgroundColor: 'rgba(217, 130, 43, 0.15)',
                color: 'var(--alert-warning)',
                fontSize: '10px',
                fontWeight: 800,
                border: 'none',
                cursor: 'pointer',
              }}
              title="Simular levantar el móvil después de los 5 minutos"
            >
              Levantar 📱
            </button>
          </div>
          <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '6px' }}>
            Toca esta tarjeta para apoyar boca abajo o "Levantar" para probar la alerta
          </p>
        </div>
        )}

        {/* 3 Compact Keyboard-Labeled Action Cards on Desktop vs Volume Buttons on Mobile */}
        {deviceViewport === 'desktop' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', width: '100%' }}>
            <div
              onClick={() => {
                triggerHaptic('medium');
                onChangeSoundscape();
              }}
              style={{
                backgroundColor: 'var(--surface-card)',
                borderRadius: 'var(--radius-card)',
                boxShadow: 'var(--shadow-ambient)',
                border: 'var(--card-border)',
                padding: '12px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '92px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Volume2 size={14} color="var(--accent-primary)" />
                <kbd style={{ padding: '1px 6px', borderRadius: '5px', backgroundColor: 'var(--bg-main)', border: '1px solid rgba(120,120,120,0.25)', fontSize: '10px', fontWeight: 700, color: 'var(--text-secondary)' }}>S</kbd>
              </div>
              <div>
                <h4 style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Sonido 8D
                </h4>
                <p style={{ fontSize: '10.5px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Siguiente pista
                </p>
              </div>
            </div>

            <div
              onClick={() => {
                triggerHaptic('medium');
                onOpenQuickNoteManual();
              }}
              style={{
                backgroundColor: 'var(--surface-card)',
                borderRadius: 'var(--radius-card)',
                boxShadow: 'var(--shadow-ambient)',
                border: 'var(--card-border)',
                padding: '12px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '92px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Mic size={14} color="var(--accent-primary)" />
                <kbd style={{ padding: '1px 6px', borderRadius: '5px', backgroundColor: 'var(--bg-main)', border: '1px solid rgba(120,120,120,0.25)', fontSize: '10px', fontWeight: 700, color: 'var(--text-secondary)' }}>N</kbd>
              </div>
              <div>
                <h4 style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Nota rápida
                </h4>
                <p style={{ fontSize: '10.5px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Sin penalización
                </p>
              </div>
            </div>

            <div
              onClick={() => {
                triggerHaptic('light');
                onOpenCommandPalette?.();
              }}
              style={{
                backgroundColor: 'var(--surface-card)',
                borderRadius: 'var(--radius-card)',
                boxShadow: 'var(--shadow-ambient)',
                border: 'var(--card-border)',
                padding: '12px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '92px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Command size={14} color="var(--accent-primary)" />
                <kbd style={{ padding: '1px 5px', borderRadius: '5px', backgroundColor: 'var(--bg-main)', border: '1px solid rgba(120,120,120,0.25)', fontSize: '9.5px', fontWeight: 700, color: 'var(--text-secondary)' }}>Ctrl+K</kbd>
              </div>
              <div>
                <h4 style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Comandos
                </h4>
                <p style={{ fontSize: '10.5px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Ver los 10 atajos
                </p>
              </div>
            </div>
          </div>
        ) : (
        <div style={{ display: 'flex', gap: 'var(--gap-grid)', width: '100%' }}>
          {/* Left Square: 2x Vol + */}
          <div
            onClick={() => {
              triggerHaptic('medium');
              onChangeSoundscape();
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
              <Volume2 size={12} />
              2× Vol +
            </div>
            <div>
              <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Siguiente pista
              </h4>
              <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Cambia el sonido 8D
              </p>
            </div>
          </div>

          {/* Right Square: Vol - / Teclado */}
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
                onClick={(e) => {
                  e.stopPropagation();
                  triggerHaptic('success');
                  setVoiceNoteBanner(true);
                  setTimeout(() => setVoiceNoteBanner(false), 4500);
                  onRecordVoiceNote();
                }}
                style={{
                  padding: '3px 6px',
                  borderRadius: '6px',
                  backgroundColor: 'var(--surface-secondary)',
                  color: 'var(--accent-primary)',
                  fontSize: '10px',
                  fontWeight: 800,
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '3px',
                }}
                title="Grabar nota rápida por voz"
              >
                <Mic size={10} />
                Voz
              </button>
              <span
                style={{
                  padding: '3px 6px',
                  borderRadius: '6px',
                  backgroundColor: 'var(--surface-secondary)',
                  color: 'var(--text-secondary)',
                  fontSize: '10px',
                  fontWeight: 700,
                }}
              >
                Txt
              </span>
            </div>
            <div>
              <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Nota rápida
              </h4>
              <p style={{ fontSize: '11px', color: 'var(--accent-primary)', fontWeight: 700, marginTop: '2px' }}>
                Levantamiento permitido · Sin penalización
              </p>
            </div>
          </div>
        </div>
        )}
        </div>
        </div>
      </div>

      {/* Slip Prevention: Hold 2s to Finish Button */}
      <div style={{ paddingTop: '10px' }}>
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
          {/* Progress fill bar */}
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
              padding: '24px 24px 36px 24px',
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
              Te quedan <strong>{timeFormatted}</strong> de concentración en <em>{environment.name}</em>. Si sales ahora, el tiempo estudiado quedará registrado en tu historial de concentración.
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
                  transition: 'transform 0.15s ease, opacity 0.15s ease',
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
