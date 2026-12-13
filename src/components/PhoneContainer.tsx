import React from 'react';
import { Wifi, BatteryMedium, BellRing, X } from 'lucide-react';
import type { DaltonismType, DeviceViewport } from '../types';

export interface VisualAlertState {
  title: string;
  subtitle: string;
}

interface PhoneContainerProps {
  children: React.ReactNode;
  showBezel?: boolean;
  isFaceDown?: boolean;
  onPickUp?: () => void;
  activeScreen?: string;
  daltonismType?: DaltonismType;
  theme?: string;
  deviceViewport?: DeviceViewport;
  phoneSynced?: boolean;
  onTogglePhoneSync?: () => void;
  audioFreeMode?: boolean;
  visualAlert?: VisualAlertState | null;
  onDismissVisualAlert?: () => void;
}

const VIEWPORT_DIMS: Record<DeviceViewport, { w: number; h: number; bezelRadius: number; screenRadius: number }> = {
  compact: { w: 320, h: 640, bezelRadius: 36, screenRadius: 28 },
  mobile: { w: 402, h: 874, bezelRadius: 48, screenRadius: 38 },
  tablet: { w: 760, h: 600, bezelRadius: 32, screenRadius: 22 },
  desktop: { w: 940, h: 620, bezelRadius: 18, screenRadius: 12 },
};

export const PhoneContainer: React.FC<PhoneContainerProps> = ({
  children,
  showBezel = true,
  isFaceDown = false,
  onPickUp,
  daltonismType = 'none',
  theme,
  deviceViewport = 'mobile',
  phoneSynced = false,
  onTogglePhoneSync,
  audioFreeMode = false,
  visualAlert = null,
  onDismissVisualAlert,
}) => {
  const dims = VIEWPORT_DIMS[deviceViewport];
  return (
    <div
      style={{
        position: 'relative',
        width: showBezel ? `${dims.w + 24}px` : `${dims.w}px`,
        height: showBezel ? `${dims.h + 24}px` : `${dims.h}px`,
        padding: showBezel ? '12px' : '0',
        backgroundColor: showBezel ? '#1B201E' : 'transparent',
        borderRadius: showBezel ? `${dims.bezelRadius}px` : '0',
        boxShadow: showBezel
          ? '0 24px 64px rgba(0,0,0,0.45), 0 2px 8px rgba(0,0,0,0.3), inset 0 0 2px rgba(255,255,255,0.2)'
          : 'var(--shadow-ambient)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        userSelect: 'none',
        boxSizing: 'border-box',
        transition: 'width 0.28s cubic-bezier(0.22, 1, 0.36, 1), height 0.28s cubic-bezier(0.22, 1, 0.36, 1), border-radius 0.28s ease',
      }}
    >
      {/* Dynamic Responsive Screen Area */}
      <div
        id="nook-screen"
        data-theme={theme}
        data-daltonism={daltonismType}
        data-viewport={deviceViewport}
        data-audio-free={audioFreeMode ? 'true' : 'false'}
        style={{
          width: `${dims.w}px`,
          height: `${dims.h}px`,
          background: 'var(--bg-screen, var(--bg-main))',
          color: 'var(--text-primary)',
          borderRadius: showBezel ? `${dims.screenRadius}px` : '0',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: showBezel ? 'none' : 'var(--shadow-ambient)',
          flexShrink: 0,
          boxSizing: 'border-box',
          transition: 'width 0.28s cubic-bezier(0.22, 1, 0.36, 1), height 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* Liquid Glass Ambient Caustics Orbs (Active in Glassmorphism themes) */}
        <div className="liquid-glass-caustics" aria-hidden="true" />

        {/* Status Bar / Desktop Window Bar */}
        {deviceViewport === 'desktop' ? (
          <div
            style={{
              height: '38px',
              width: '100%',
              padding: '0 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '11.5px',
              fontWeight: 700,
              color: 'var(--text-secondary)',
              borderBottom: '1px solid rgba(120, 120, 120, 0.12)',
              zIndex: 40,
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--accent-primary)' }} />
              <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>nook · Escritorio</span>
              <button
                type="button"
                onClick={onTogglePhoneSync}
                style={{
                  padding: '3px 8px',
                  borderRadius: '8px',
                  border: '1px solid rgba(120, 120, 120, 0.2)',
                  backgroundColor: phoneSynced ? 'var(--surface-secondary)' : 'transparent',
                  color: phoneSynced ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  fontSize: '10.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
                title="Alternar vinculación con el móvil para usar funciones móviles: Flip-to-Focus, QR y NFC (Tecla F)"
              >
                {phoneSynced ? 'Móvil vinculado · Funciones móviles [F]' : 'Solo ordenador · Vincular móvil [F]'}
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', opacity: 0.85 }}>
              <span>Ctrl+K Comandos</span>
              <span>09:41</span>
            </div>
          </div>
        ) : (
          <div
            style={{
              height: deviceViewport === 'compact' ? '36px' : '44px',
              width: '100%',
              padding: deviceViewport === 'compact' ? '0 16px' : '0 24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '13px',
              fontWeight: 700,
              color: 'var(--text-primary)',
              zIndex: 40,
              flexShrink: 0,
              letterSpacing: '-0.02em',
            }}
          >
            <span>09:41</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', opacity: 0.85 }}>
              <Wifi size={14} strokeWidth={2.5} />
              <BatteryMedium size={18} strokeWidth={2.2} />
            </div>
          </div>
        )}

        {/* Screen Content */}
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
          }}
        >
          {children}
        </div>

        {/* Home Indicator Bar (mobile/tablet) or Unobtrusive Keyboard Shortcut Strip (desktop) */}
        {deviceViewport === 'desktop' ? (
          <div
            style={{
              height: '28px',
              width: '100%',
              padding: '0 18px',
              borderTop: '1px solid rgba(120, 120, 120, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '10.5px',
              color: 'var(--text-secondary)',
              zIndex: 40,
              flexShrink: 0,
            }}
          >
            <span>
              <strong>1–3</strong> Entornos · <strong>N</strong> Nota · <strong>S</strong> Sonido 8D · <strong>M</strong> Sin sonido · <strong>T</strong> Tema · <strong>F</strong> Sync móvil · <strong>,</strong> Ajustes
            </span>
            <span>
              <strong>Ctrl+K</strong> Todos los comandos · <strong>Esc</strong> Volver
            </span>
          </div>
        ) : (
          <div
            style={{
              height: '30px',
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 40,
              flexShrink: 0,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                width: '134px',
                height: '5px',
                borderRadius: '2.5px',
                backgroundColor: 'var(--text-primary)',
                opacity: 0.22,
              }}
            />
          </div>
        )}

        {/* Reto 7: Aviso Visual Inconfundible de Pantalla Completa (Modo Sin Sonido) */}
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
                borderRadius: showBezel ? `${dims.screenRadius}px` : '0',
              }}
            />
            <div
              role="alert"
              className="animate-fade-in"
              style={{
                position: 'absolute',
                top: '52px',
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

        {/* Face-Down Screen Dimmer / Simulated Surface Contact */}
        {isFaceDown && (
          <div
            onClick={onPickUp}
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(10, 14, 13, 0.96)',
              zIndex: 100,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '32px',
              textAlign: 'center',
              cursor: 'pointer',
              backdropFilter: 'blur(8px)',
            }}
            className="animate-fade-in"
          >
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: '50%',
                backgroundColor: 'rgba(255,255,255,0.06)',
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
                ? 'Pantalla en reposo con modo Sin Sonido activo. Los avisos de hito y fin de sesión se mostrarán visualmente.'
                : 'Pantalla apagada para eliminar distracciones. Audio 8D y controles de volumen activos.'}
            </p>
            <div
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--accent-primary)',
                backgroundColor: 'rgba(46, 107, 94, 0.16)',
                padding: '8px 16px',
                borderRadius: 20,
              }}
            >
              Toca para simular levantar el móvil 📱
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
