import React from 'react';
import { BellRing, X } from 'lucide-react';
import type { DaltonismType } from '../types';

export interface VisualAlertState {
  title: string;
  subtitle: string;
}

interface MobileShellProps {
  children: React.ReactNode;
  isFaceDown?: boolean;
  onPickUp?: () => void;
  daltonismType?: DaltonismType;
  theme?: string;
  audioFreeMode?: boolean;
  visualAlert?: VisualAlertState | null;
  onDismissVisualAlert?: () => void;
}

export const MobileShell: React.FC<MobileShellProps> = ({
  children,
  isFaceDown = false,
  onPickUp,
  daltonismType = 'none',
  theme,
  audioFreeMode = false,
  visualAlert = null,
  onDismissVisualAlert,
}) => {
  return (
    <div
      style={{
        width: '100%',
        height: '100dvh',
        minHeight: '100vh',
        display: 'flex',
        justifyContent: 'center',
        backgroundColor: 'var(--bg-main)',
        overflow: 'hidden',
      }}
    >
      <div
        id="nook-screen"
        data-theme={theme}
        data-daltonism={daltonismType}
        data-audio-free={audioFreeMode ? 'true' : 'false'}
        style={{
          width: '100%',
          height: '100%',
          background: 'var(--bg-screen, var(--bg-main))',
          color: 'var(--text-primary)',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
          paddingTop: 'env(safe-area-inset-top, 0px)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}
      >
        {/* Liquid Glass Ambient Caustics Orbs (Active in Glassmorphism themes) */}
        <div className="liquid-glass-caustics" aria-hidden="true" />

        {/* Scrollable Screen Body */}
        <div
          className="nook-screen-body"
          style={{
            flex: 1,
            position: 'relative',
            overflowY: 'auto',
            overflowX: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            transition: 'filter 0.22s ease, transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
            transformOrigin: 'center center',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {children}
        </div>

        {/* Full-screen Visual Alert Beacon for Modo Sin Sonido */}
        {visualAlert && (
          <>
            <div
              className="visual-alert-beacon"
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 180,
                pointerEvents: 'none',
              }}
            />
            <div
              role="alert"
              className="animate-fade-in"
              style={{
                position: 'absolute',
                top: 'calc(env(safe-area-inset-top, 0px) + 16px)',
                left: '16px',
                right: '16px',
                zIndex: 190,
                backgroundColor: '#161C1A',
                color: '#FAF9F5',
                borderRadius: '18px',
                padding: '14px 16px',
                boxShadow: '0 16px 38px rgba(0,0,0,0.42)',
                border: '2px solid var(--accent-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: '12px',
                    backgroundColor: 'var(--accent-primary)',
                    color: '#FAF9F5',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <BellRing size={19} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '13.5px', fontWeight: 800, lineHeight: 1.2 }}>
                    {visualAlert.title}
                  </div>
                  <div style={{ fontSize: '11.5px', color: '#C5D3CE', marginTop: '3px', lineHeight: 1.3 }}>
                    {visualAlert.subtitle}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onDismissVisualAlert}
                aria-label="Cerrar aviso visual"
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  border: 'none',
                  backgroundColor: 'rgba(255,255,255,0.12)',
                  color: '#FAF9F5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                }}
              >
                <X size={15} />
              </button>
            </div>
          </>
        )}

        {/* Face-Down AMOLED Blackout Screen */}
        {isFaceDown && (
          <div
            onClick={onPickUp}
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: '#000000',
              zIndex: 100,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '32px',
              textAlign: 'center',
              cursor: 'pointer',
            }}
            className="animate-fade-in"
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                backgroundColor: 'rgba(255,255,255,0.05)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 20,
              }}
            >
              <div
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent-primary)',
                  boxShadow: '0 0 16px var(--accent-primary)',
                }}
              />
            </div>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#E6E4DD', marginBottom: 8 }}>
              Móvil boca abajo en reposo
            </h3>
            <p style={{ fontSize: 13, color: '#8FA39A', maxWidth: 260, lineHeight: 1.5, marginBottom: 24 }}>
              {audioFreeMode
                ? 'Modo Sin Sonido activo. Al llegar la mitad o el fin de sesión verás el aviso visual y vibración.'
                : 'Pantalla oscurecida para ahorrar batería y evitar distracciones. Audio 8D activo.'}
            </p>
            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--accent-primary)',
                backgroundColor: 'rgba(46, 107, 94, 0.16)',
                padding: '9px 18px',
                borderRadius: 20,
              }}
            >
              Toca la pantalla para volver
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
