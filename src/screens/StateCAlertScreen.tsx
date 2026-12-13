import React, { useState, useEffect } from 'react';
import { FlipToFocusIllustration, NookIsotype } from '../assets/vectors';
import { ModalPortal } from '../components/ModalPortal';
import { AlertCircle, Keyboard, ArrowRight, Info, X } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';

interface StateCAlertScreenProps {
  onReturnToSession: () => void;
  onOpenQuickNote: () => void;
  onTerminateSession: () => void;
  onNavigateHome?: () => void;
}

export const StateCAlertScreen: React.FC<StateCAlertScreenProps> = ({
  onReturnToSession,
  onOpenQuickNote,
  onTerminateSession,
  onNavigateHome,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(5);
  const [showExplanationModal, setShowExplanationModal] = useState(false);

  useEffect(() => {
    // Initial warning vibration
    triggerHaptic('warning');

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          triggerHaptic('warning');
          // Timer expired: block reset / terminate
          onTerminateSession();
          return 0;
        }
        triggerHaptic('light');
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [onTerminateSession]);

  const progressOffset = 440 * (1 - secondsLeft / 5);

  return (
    <div
      style={{
        flex: 1,
        padding: '16px 24px 20px 24px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        position: 'relative',
      }}
      className="animate-fade-in"
    >
      <div>
        {/* Header with return option */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--alert-warning)' }}>
            Estado C: Alerta de Desconexión
          </span>
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              if (onNavigateHome) onNavigateHome();
              else onTerminateSession();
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

        {/* Amber Semantic Warning Banner */}
        <div
          style={{
            width: '100%',
            backgroundColor: 'rgba(217, 130, 43, 0.12)',
            borderRadius: '18px',
            border: '1.5px solid var(--alert-warning)',
            padding: '12px 14px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
            marginBottom: '16px',
          }}
        >
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: '50%',
              backgroundColor: 'var(--alert-warning)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              marginTop: '2px',
            }}
          >
            <AlertCircle size={18} strokeWidth={2.5} />
          </div>
          <div>
            <h3 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2 }}>
              Has levantado el teléfono
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Vuelve a apoyarlo boca abajo antes de{' '}
              <strong style={{ color: 'var(--alert-warning)' }}>5 segundos para no reiniciar el bloque</strong>
            </p>
          </div>
        </div>

        {/* 5-Second Countdown Sphere */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            padding: '10px 0',
            margin: '6px 0 12px 0',
          }}
        >
          {/* Liquid Glass Bubble */}
          <div className="glass-timer-bubble glass-timer-bubble-alert" aria-hidden="true" />

          <svg width="150" height="150" viewBox="0 0 150 150" style={{ position: 'relative', zIndex: 1 }}>
            <circle
              cx="75"
              cy="75"
              r="65"
              stroke="rgba(217, 130, 43, 0.2)"
              strokeWidth="8"
              fill="none"
            />
            <circle
              cx="75"
              cy="75"
              r="65"
              stroke="var(--alert-warning)"
              strokeWidth="8"
              strokeDasharray="408"
              strokeDashoffset={progressOffset}
              strokeLinecap="round"
              fill="none"
              style={{
                transform: 'rotate(-90deg)',
                transformOrigin: '50% 50%',
                transition: 'stroke-dashoffset 0.9s linear',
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
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--alert-warning)' }}>
              Reinicio del bloque en
            </span>
            <span
              style={{
                fontSize: '48px',
                fontWeight: 800,
                color: 'var(--text-primary)',
                letterSpacing: '-0.03em',
                lineHeight: 1,
                fontVariantNumeric: 'tabular-nums',
              }}
              className="countdown-anim"
            >
              0{secondsLeft}s
            </span>
          </div>
        </div>

        {/* Status Pill OUTSIDE the sphere (Clickable) */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              setShowExplanationModal(true);
            }}
            style={{
              padding: '6px 16px',
              borderRadius: '20px',
              backgroundColor: 'var(--surface-secondary)',
              color: 'var(--text-secondary)',
              fontSize: '12px',
              fontWeight: 700,
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
            title="¿Por qué se pausa el audio?"
          >
            <span>Audio 8D en pausa · 14:20 restantes</span>
            <Info size={13} color="var(--accent-primary)" />
          </button>
        </div>

        {/* Reminder Table Support Card */}
        <div
          onClick={() => {
            triggerHaptic('success');
            onReturnToSession();
          }}
          style={{
            backgroundColor: 'var(--surface-card)',
            borderRadius: 'var(--radius-card)',
            boxShadow: 'var(--shadow-ambient)',
            border: 'var(--card-border)',
            padding: '12px 16px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            cursor: 'pointer',
            marginBottom: '12px',
          }}
        >
          <FlipToFocusIllustration isAlert={true} />
          <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>
            Apoya la pantalla contra la mesa para reanudar
          </p>
          <span style={{ fontSize: '11px', color: 'var(--accent-primary)', fontWeight: 600, marginTop: '2px' }}>
            Toca aquí para simular que apoyas el móvil de nuevo
          </span>
        </div>

        {/* Dedicated Card: Escribir nota rápida (Biblioteca en silencio) */}
        <div
          onClick={() => {
            triggerHaptic('medium');
            onOpenQuickNote();
          }}
          style={{
            width: '100%',
            backgroundColor: 'var(--surface-card)',
            borderRadius: 'var(--radius-card)',
            border: '2px solid var(--accent-primary)',
            boxShadow: 'var(--shadow-ambient)',
            padding: '14px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            cursor: 'pointer',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 14,
                backgroundColor: 'var(--surface-secondary)',
                color: 'var(--accent-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Keyboard size={22} strokeWidth={2.2} />
            </div>
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Escribir nota rápida
              </h4>
              <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-primary)', marginTop: '2px' }}>
                Levantamiento permitido · No recibirás ninguna penalización
              </p>
            </div>
          </div>

          <div
            style={{
              padding: '6px 14px',
              borderRadius: '12px',
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--bg-main)',
              fontSize: '12px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <span>Abrir</span>
            <ArrowRight size={14} />
          </div>
        </div>
      </div>

      {/* Destructive Terminate Button */}
      <div style={{ paddingTop: '8px' }}>
        <button
          type="button"
          onClick={() => {
            triggerHaptic('warning');
            onTerminateSession();
          }}
          style={{
            width: '100%',
            height: '50px',
            backgroundColor: 'rgba(201, 74, 74, 0.1)',
            color: 'var(--error-destructive)',
            borderRadius: 'var(--radius-card)',
            border: 'none',
            fontSize: '14px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Terminar sesión ahora
        </button>
      </div>

      {/* Explanation Modal */}
      {showExplanationModal && (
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
          onClick={() => setShowExplanationModal(false)}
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
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                Regla de Desconexión en Calma
              </h3>
              <button
                type="button"
                onClick={() => setShowExplanationModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
              >
                <X size={20} />
              </button>
            </div>

            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '20px' }}>
              Para evitar que consultes redes sociales impulsivamente, levantar el teléfono detiene de inmediato el audio ambiental y te concede <strong>5 segundos</strong> para reubicarlo boca abajo o pulsar en "Escribir nota rápida" si necesitas apuntar algo importante.
            </p>

            <button
              type="button"
              onClick={() => setShowExplanationModal(false)}
              style={{
                width: '100%',
                height: '46px',
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--bg-main)',
                borderRadius: '14px',
                border: 'none',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer',
              }}
            >
              Comprendido
            </button>
          </div>
        </div>
        </ModalPortal>
      )}
    </div>
  );
};

export default StateCAlertScreen;
