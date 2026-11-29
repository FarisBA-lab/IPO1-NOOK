import React from 'react';
import { Wifi, BatteryMedium } from 'lucide-react';
import type { DaltonismType } from '../types';

interface PhoneContainerProps {
  children: React.ReactNode;
  showBezel?: boolean;
  isFaceDown?: boolean;
  onPickUp?: () => void;
  activeScreen?: string;
  daltonismType?: DaltonismType;
  theme?: string;
}

export const PhoneContainer: React.FC<PhoneContainerProps> = ({
  children,
  showBezel = true,
  isFaceDown = false,
  onPickUp,
  daltonismType = 'none',
  theme,
}) => {
  return (
    <div
      style={{
        position: 'relative',
        width: showBezel ? '426px' : '402px',
        height: showBezel ? '898px' : '874px',
        padding: showBezel ? '12px' : '0',
        backgroundColor: showBezel ? '#1B201E' : 'transparent',
        borderRadius: showBezel ? '48px' : '0',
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
      }}
    >
      {/* Actual 402 x 874 px Screen Area */}
      <div
        id="nook-screen"
        data-theme={theme}
        data-daltonism={daltonismType}
        style={{
          width: '402px',
          height: '874px',
          background: 'var(--bg-screen, var(--bg-main))',
          color: 'var(--text-primary)',
          borderRadius: showBezel ? '38px' : '0',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: showBezel ? 'none' : 'var(--shadow-ambient)',
          flexShrink: 0,
          boxSizing: 'border-box',
        }}
      >
        {/* Liquid Glass Ambient Caustics Orbs (Active in Glassmorphism themes) */}
        <div className="liquid-glass-caustics" aria-hidden="true" />

        {/* Status Bar: 44px height */}
        <div
          style={{
            height: '44px',
            width: '100%',
            padding: '0 24px',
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

        {/* Home Indicator Bar: 34px bottom space */}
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
              Pantalla apagada para eliminar distracciones. Audio 8D y controles de volumen activos.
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
