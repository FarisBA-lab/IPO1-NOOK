import React, { useState, useEffect, useRef } from 'react';
import {
  Radio,
  QrCode,
  Smartphone,
  Volume2,
  Mic,
  Sun,
  Moon,
  Monitor,
  ChevronLeft,
  ChevronRight,
  Layers,
  GripVertical,
  RotateCcw,
  Laptop,
} from 'lucide-react';
import type { Theme, ThemeFamily, ColorMode, DaltonismType, DeviceViewport } from '../types';
import { triggerHaptic } from '../utils/haptics';

interface HardwareSimulatorProps {
  currentTheme: Theme;
  themeFamily?: ThemeFamily;
  colorMode?: ColorMode;
  daltonismType?: DaltonismType;
  deviceViewport?: DeviceViewport;
  ambientLux?: number;
  ambientAutoEnabled?: boolean;
  onThemeChange: (theme: Theme) => void;
  onColorModeChange?: (mode: ColorMode) => void;
  onThemeFamilyChange?: (family: ThemeFamily) => void;
  onDaltonismChange?: (type: DaltonismType) => void;
  onDeviceViewportChange?: (vp: DeviceViewport) => void;
  onAmbientLuxChange?: (lux: number) => void;
  onToggleAmbientAuto?: () => void;
  onOpenVoiceAssistant?: () => void;
  onOpenTangibleDial?: () => void;
  showBezel: boolean;
  onToggleBezel: () => void;
  isFaceDown: boolean;
  onToggleFaceDown: () => void;
  onSimulateNfcTap: () => void;
  onSimulateQrScan: () => void;
  onSimulateVolPlusDouble: () => void;
  onSimulateVolMinusHold: () => void;
}

export const HardwareSimulator: React.FC<HardwareSimulatorProps> = ({
  currentTheme,
  themeFamily,
  colorMode = 'light',
  daltonismType = 'none',
  deviceViewport = 'mobile',
  ambientLux = 220,
  ambientAutoEnabled = false,
  onThemeChange,
  onColorModeChange,
  onThemeFamilyChange,
  onDaltonismChange,
  onDeviceViewportChange,
  onAmbientLuxChange,
  onToggleAmbientAuto,
  onOpenVoiceAssistant,
  onOpenTangibleDial,
  showBezel,
  onToggleBezel,
  isFaceDown,
  onToggleFaceDown,
  onSimulateNfcTap,
  onSimulateQrScan,
  onSimulateVolPlusDouble,
  onSimulateVolMinusHold,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);

  // Position state with initial default to left side
  const [position, setPosition] = useState<{ x: number; y: number }>(() => {
    try {
      const saved = localStorage.getItem('nook-hardware-sim-pos');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return { x: 20, y: 70 };
  });

  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{ startX: number; startY: number; mouseStartX: number; mouseStartY: number } | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  // Dragging event listeners on window
  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!dragRef.current) return;
      const deltaX = e.clientX - dragRef.current.mouseStartX;
      const deltaY = e.clientY - dragRef.current.mouseStartY;

      const panelWidth = panelRef.current?.offsetWidth || 270;
      const panelHeight = panelRef.current?.offsetHeight || 420;

      const maxX = Math.max(0, window.innerWidth - panelWidth);
      const maxY = Math.max(0, window.innerHeight - panelHeight);

      const nextX = Math.max(0, Math.min(maxX, dragRef.current.startX + deltaX));
      const nextY = Math.max(0, Math.min(maxY, dragRef.current.startY + deltaY));

      setPosition({ x: nextX, y: nextY });
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!dragRef.current || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - dragRef.current.mouseStartX;
      const deltaY = e.touches[0].clientY - dragRef.current.mouseStartY;

      const panelWidth = panelRef.current?.offsetWidth || 270;
      const panelHeight = panelRef.current?.offsetHeight || 420;

      const maxX = Math.max(0, window.innerWidth - panelWidth);
      const maxY = Math.max(0, window.innerHeight - panelHeight);

      const nextX = Math.max(0, Math.min(maxX, dragRef.current.startX + deltaX));
      const nextY = Math.max(0, Math.min(maxY, dragRef.current.startY + deltaY));

      setPosition({ x: nextX, y: nextY });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      dragRef.current = null;
      try {
        localStorage.setItem('nook-hardware-sim-pos', JSON.stringify(position));
      } catch {
        // ignore
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchmove', handleTouchMove);
    window.addEventListener('touchend', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging, position]);

  const handleStartDrag = (clientX: number, clientY: number, target: HTMLElement) => {
    // Avoid dragging when clicking on interactive buttons or selects inside the header
    if (target.closest('button')) {
      return;
    }
    setIsDragging(true);
    dragRef.current = {
      startX: position.x,
      startY: position.y,
      mouseStartX: clientX,
      mouseStartY: clientY,
    };
  };

  const handleResetPosition = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic('light');
    const defaultPos = { x: 20, y: 70 };
    setPosition(defaultPos);
    try {
      localStorage.setItem('nook-hardware-sim-pos', JSON.stringify(defaultPos));
    } catch {
      // ignore
    }
  };

  // Render when collapsed
  if (!isExpanded) {
    return (
      <div
        ref={panelRef}
        onMouseDown={(e) => handleStartDrag(e.clientX, e.clientY, e.target as HTMLElement)}
        onTouchStart={(e) => {
          if (e.touches.length === 1) {
            handleStartDrag(e.touches[0].clientX, e.touches[0].clientY, e.target as HTMLElement);
          }
        }}
        style={{
          position: 'fixed',
          left: `${position.x}px`,
          top: `${position.y}px`,
          zIndex: 9999,
          backgroundColor: '#1E242B',
          color: '#E6E4DD',
          borderRadius: 20,
          boxShadow: isDragging
            ? '0 16px 40px rgba(0,0,0,0.7), 0 0 0 2px #68B0A0'
            : '0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(104, 176, 160, 0.3)',
          padding: '12px 14px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '8px',
          cursor: isDragging ? 'grabbing' : 'grab',
          backdropFilter: 'blur(12px)',
          userSelect: 'none',
          touchAction: 'none',
        }}
        title="Arrastra para mover o haz clic en la flecha para expandir"
        className="animate-fade-in"
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            backgroundColor: '#68B0A0',
            boxShadow: '0 0 8px #68B0A0',
          }}
        />
        <GripVertical size={14} color="#8FA39A" />
        <Layers size={18} color="#68B0A0" />
        <span
          style={{
            writingMode: 'vertical-rl',
            transform: 'rotate(180deg)',
            fontSize: '11px',
            fontWeight: 800,
            letterSpacing: '0.05em',
            color: '#FAF9F5',
            marginTop: '4px',
          }}
        >
          SIMULADOR IPO
        </span>
        <button
          type="button"
          onClick={() => {
            triggerHaptic('light');
            setIsExpanded(true);
          }}
          style={{
            background: 'none',
            border: 'none',
            color: '#8FA39A',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          aria-label="Expandir simulador"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    );
  }

  // Render when expanded (Freely draggable panel)
  return (
    <div
      ref={panelRef}
      style={{
        position: 'fixed',
        left: `${position.x}px`,
        top: `${position.y}px`,
        zIndex: 9999,
        backgroundColor: '#161C1A',
        color: '#E6E4DD',
        borderRadius: 24,
        boxShadow: isDragging
          ? '0 24px 64px rgba(0,0,0,0.8), 0 0 0 2px #68B0A0'
          : '0 20px 48px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.08)',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        width: '270px',
        maxHeight: '92vh',
        overflowY: 'auto',
        fontSize: '12px',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(104, 176, 160, 0.25)',
        transition: isDragging ? 'box-shadow 0.15s ease' : 'box-shadow 0.25s ease',
        userSelect: isDragging ? 'none' : 'auto',
      }}
      className="animate-fade-in"
      aria-label="Panel flotante del simulador de hardware"
    >
      {/* Draggable Header handle */}
      <div
        onMouseDown={(e) => handleStartDrag(e.clientX, e.clientY, e.target as HTMLElement)}
        onTouchStart={(e) => {
          if (e.touches.length === 1) {
            handleStartDrag(e.touches[0].clientX, e.touches[0].clientY, e.target as HTMLElement);
          }
        }}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          paddingBottom: '10px',
          cursor: isDragging ? 'grabbing' : 'grab',
          touchAction: 'none',
        }}
        title="Arrastra desde aquí para mover el panel"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <GripVertical size={16} color="#8FA39A" style={{ cursor: isDragging ? 'grabbing' : 'grab' }} />
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: '#68B0A0',
              boxShadow: '0 0 8px #68B0A0',
              flexShrink: 0,
            }}
          />
          <div>
            <h2 style={{ fontSize: '13px', fontWeight: 800, letterSpacing: '0.01em', color: '#FAF9F5' }}>
              Simulador Hardware
            </h2>
            <p style={{ fontSize: '10px', color: '#8FA39A', marginTop: '1px' }}>
              Arrastra para mover libremente
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <button
            type="button"
            onClick={handleResetPosition}
            style={{
              width: 26,
              height: 26,
              borderRadius: '50%',
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: 'none',
              color: '#8FA39A',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            title="Restablecer posición inicial"
            aria-label="Restablecer posición"
          >
            <RotateCcw size={13} />
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              setIsExpanded(false);
            }}
            style={{
              width: 26,
              height: 26,
              borderRadius: '50%',
              backgroundColor: 'rgba(255,255,255,0.06)',
              border: 'none',
              color: '#8FA39A',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            title="Minimizar panel"
            aria-label="Minimizar panel"
          >
            <ChevronLeft size={16} />
          </button>
        </div>
      </div>

      {/* Sección 1: Disparadores Físicos */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <span style={{ fontSize: '10px', fontWeight: 800, color: '#8FA39A', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Disparadores Físicos
        </span>

        <button
          type="button"
          onClick={() => {
            triggerHaptic('success');
            onSimulateNfcTap();
          }}
          style={{
            width: '100%',
            padding: '9px 12px',
            borderRadius: '12px',
            backgroundColor: 'rgba(104, 176, 160, 0.16)',
            color: '#68B0A0',
            border: '1px solid rgba(104, 176, 160, 0.35)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontWeight: 700,
            fontSize: '12px',
            transition: 'transform 0.1s ease',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Radio size={15} />
            <span>Acercar Pegatina NFC</span>
          </div>
          <span style={{ fontSize: '10px', opacity: 0.8 }}>13.56 MHz</span>
        </button>

        <button
          type="button"
          onClick={() => {
            triggerHaptic('success');
            onSimulateQrScan();
          }}
          style={{
            width: '100%',
            padding: '9px 12px',
            borderRadius: '12px',
            backgroundColor: 'rgba(132, 169, 196, 0.16)',
            color: '#84A9C4',
            border: '1px solid rgba(132, 169, 196, 0.35)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontWeight: 700,
            fontSize: '12px',
            transition: 'transform 0.1s ease',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <QrCode size={15} />
            <span>Escanear Código QR</span>
          </div>
          <span style={{ fontSize: '10px', opacity: 0.8 }}>Óptico</span>
        </button>
      </div>

      {/* Sección 2: Orientación Móvil */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <span style={{ fontSize: '10px', fontWeight: 800, color: '#8FA39A', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Orientación (Flip-to-Focus)
        </span>

        <button
          type="button"
          onClick={() => {
            triggerHaptic('medium');
            onToggleFaceDown();
          }}
          style={{
            width: '100%',
            padding: '10px 12px',
            borderRadius: '12px',
            backgroundColor: isFaceDown ? '#D9822B' : 'rgba(255,255,255,0.08)',
            color: isFaceDown ? '#FFFFFF' : '#E6E4DD',
            border: isFaceDown ? '1px solid #F0A85D' : '1px solid rgba(255,255,255,0.12)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontWeight: 700,
            fontSize: '12px',
            textAlign: 'left',
            transition: 'all 0.2s ease',
          }}
        >
          <Smartphone size={16} />
          <div>
            <div style={{ lineHeight: 1.2 }}>
              {isFaceDown ? 'Móvil boca abajo' : 'Móvil en mano'}
            </div>
            <span style={{ fontSize: '10px', opacity: 0.85, fontWeight: 500 }}>
              {isFaceDown ? 'Pantalla apagada (en mesa)' : 'Pantalla encendida (boca arriba)'}
            </span>
          </div>
        </button>
      </div>

      {/* Sección 3: Botones Físicos de Volumen */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <span style={{ fontSize: '10px', fontWeight: 800, color: '#8FA39A', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Botones Físicos (Sin mirar)
        </span>

        <button
          type="button"
          onClick={() => {
            triggerHaptic('light');
            onSimulateVolPlusDouble();
          }}
          title="Cambiar pista de sonido 8D"
          style={{
            width: '100%',
            padding: '9px 12px',
            borderRadius: '12px',
            backgroundColor: 'rgba(255,255,255,0.06)',
            color: '#E6E4DD',
            border: '1px solid rgba(255,255,255,0.12)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontWeight: 700,
            fontSize: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Volume2 size={15} />
            <span>[2× Vol +] Siguiente pista</span>
          </div>
          <span style={{ fontSize: '10px', color: '#68B0A0' }}>8D</span>
        </button>

        <button
          type="button"
          onClick={() => {
            triggerHaptic('success');
            onSimulateVolMinusHold();
          }}
          title="Grabar nota de voz (Levantamiento permitido sin penalización)"
          style={{
            width: '100%',
            padding: '9px 12px',
            borderRadius: '12px',
            backgroundColor: 'rgba(255,255,255,0.06)',
            color: '#E6E4DD',
            border: '1px solid rgba(255,255,255,0.12)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontWeight: 700,
            fontSize: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Mic size={15} />
            <span>[Mantener Vol −] Nota voz</span>
          </div>
          <span style={{ fontSize: '10px', color: '#68B0A0' }}>Sin penaliz.</span>
        </button>
      </div>

      {/* Sección 4: Aspecto & Modo (Claro / Oscuro / Sistema) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '10px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '10px', fontWeight: 800, color: '#8FA39A', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Modo & Tema
          </span>
          <span style={{ fontSize: '9px', fontWeight: 700, color: '#68B0A0' }}>
            {currentTheme}
          </span>
        </div>

        {/* Quick Mode Toggle */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '4px' }}>
          {[
            { id: 'light', label: 'Claro', icon: Sun },
            { id: 'dark', label: 'Oscuro', icon: Moon },
            { id: 'system', label: 'Sistema', icon: Laptop },
          ].map((m) => {
            const active = colorMode === m.id;
            const ModeIcon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  if (onColorModeChange) onColorModeChange(m.id as ColorMode);
                }}
                style={{
                  padding: '5px 4px',
                  borderRadius: '6px',
                  backgroundColor: active ? '#68B0A0' : 'rgba(255,255,255,0.06)',
                  color: active ? '#121816' : '#8FA39A',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px',
                  fontSize: '9px',
                  fontWeight: 700,
                }}
              >
                <ModeIcon size={10} />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        {/* 5 Theme Families */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '4px' }}>
          {[
            { id: 'nook', label: 'Nook' },
            { id: 'glass', label: 'Cristal' },
            { id: 'wood', label: 'Roble' },
            { id: 'mist', label: 'Niebla' },
            { id: 'sepia', label: 'Sepia' },
          ].map((f) => {
            const active = themeFamily === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  if (onThemeFamilyChange) {
                    onThemeFamilyChange(f.id as ThemeFamily);
                  } else {
                    onThemeChange(f.id === 'nook' ? 'light' : `${f.id}-light` as Theme);
                  }
                }}
                style={{
                  padding: '6px 2px',
                  borderRadius: '6px',
                  backgroundColor: active ? 'rgba(104, 176, 160, 0.25)' : 'rgba(255,255,255,0.04)',
                  color: active ? '#68B0A0' : '#8FA39A',
                  border: active ? '1px solid #68B0A0' : '1px solid transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '2px',
                  fontSize: '9px',
                  fontWeight: 700,
                  textAlign: 'center',
                }}
              >
                <span>{f.label}</span>
              </button>
            );
          })}
        </div>

        {/* Daltonismo Simulator (Reto 1) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '6px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '9px', fontWeight: 800, color: '#8FA39A', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Daltonismo (Reto 1)
            </span>
            <span style={{ fontSize: '9px', fontWeight: 700, color: '#68B0A0' }}>
              {daltonismType === 'none' ? 'Default' : daltonismType}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '3px' }}>
            {[
              { id: 'none', label: 'Default' },
              { id: 'deuteranopia', label: 'Deut.' },
              { id: 'protanopia', label: 'Prot.' },
              { id: 'tritanopia', label: 'Trit.' },
              { id: 'achromatopsia', label: 'Acro.' },
            ].map((d) => {
              const active = daltonismType === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    if (onDaltonismChange) onDaltonismChange(d.id as DaltonismType);
                  }}
                  style={{
                    padding: '4px 2px',
                    borderRadius: '5px',
                    backgroundColor: active ? '#68B0A0' : 'rgba(255,255,255,0.05)',
                    color: active ? '#121816' : '#8FA39A',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '8.5px',
                    fontWeight: 700,
                    textAlign: 'center',
                  }}
                  title={`Simular adaptación a ${d.label}`}
                >
                  {d.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Ordenador e Interacción: Reto 12 (Voz), Reto 5 (Dial TUI), Reto 15 (Escala + Luz) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '6px' }}>
          <span style={{ fontSize: '9px', fontWeight: 800, color: '#8FA39A', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Ordenador e Interacción
          </span>

          {/* Reto 12 & Reto 5 Quick Launchers */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onOpenVoiceAssistant?.();
              }}
              style={{
                padding: '6px 4px',
                borderRadius: '6px',
                backgroundColor: 'rgba(104, 176, 160, 0.16)',
                color: '#FAF9F5',
                border: '1px solid rgba(104, 176, 160, 0.35)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                fontSize: '9.5px',
                fontWeight: 700,
              }}
              title="Reto 12: Acceso por Voz (Speech-to-Text + Text-to-Speech)"
            >
              <Mic size={11} color="#68B0A0" />
              <span>Voz (R12)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onOpenTangibleDial?.();
              }}
              style={{
                padding: '6px 4px',
                borderRadius: '6px',
                backgroundColor: 'rgba(104, 176, 160, 0.16)',
                color: '#FAF9F5',
                border: '1px solid rgba(104, 176, 160, 0.35)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                fontSize: '9.5px',
                fontWeight: 700,
              }}
              title="Reto 5: Interacción Tangible (Dial Físico E-Ink)"
            >
              <Radio size={11} color="#68B0A0" />
              <span>Dial TUI (R5)</span>
            </button>
          </div>

          {/* Reto 15: Multi-device Responsive Viewport */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2px' }}>
            <span style={{ fontSize: '8.5px', fontWeight: 700, color: '#8FA39A' }}>
              Pantalla (R15)
            </span>
            <span style={{ fontSize: '8.5px', fontWeight: 700, color: '#68B0A0' }}>
              {deviceViewport === 'compact' ? '320×640' : deviceViewport === 'tablet' ? '760×600' : '402×874'}
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '3px' }}>
            {[
              { id: 'compact', label: 'Compacto' },
              { id: 'mobile', label: 'Móvil' },
              { id: 'tablet', label: 'Tablet' },
            ].map((vp) => {
              const active = deviceViewport === vp.id;
              return (
                <button
                  key={vp.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    onDeviceViewportChange?.(vp.id as DeviceViewport);
                  }}
                  style={{
                    padding: '4px 2px',
                    borderRadius: '5px',
                    backgroundColor: active ? '#68B0A0' : 'rgba(255,255,255,0.05)',
                    color: active ? '#121816' : '#8FA39A',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '8.5px',
                    fontWeight: 700,
                  }}
                >
                  {vp.label}
                </button>
              );
            })}
          </div>

          {/* Reto 15: Ambient Light Sensor (Lux) */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2px' }}>
            <span style={{ fontSize: '8.5px', fontWeight: 700, color: '#8FA39A' }}>
              Sensor Luz ({ambientLux} lx)
            </span>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onToggleAmbientAuto?.();
              }}
              style={{
                padding: '2px 6px',
                borderRadius: '4px',
                backgroundColor: ambientAutoEnabled ? '#68B0A0' : 'rgba(255,255,255,0.08)',
                color: ambientAutoEnabled ? '#121816' : '#8FA39A',
                border: 'none',
                fontSize: '8px',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              {ambientAutoEnabled ? 'AUTO: ON' : 'AUTO: OFF'}
            </button>
          </div>
          <input
            type="range"
            min={0}
            max={1000}
            step={5}
            value={ambientLux}
            onChange={(e) => onAmbientLuxChange?.(Number(e.target.value))}
            aria-label="Simulador de sensor de luz ambiental en lux"
            style={{ width: '100%', accentColor: '#68B0A0', cursor: 'pointer', height: '4px' }}
          />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '3px' }}>
            {[
              { lx: 15, label: 'Noche (15)' },
              { lx: 220, label: 'Sala (220)' },
              { lx: 880, label: 'Sol (880)' },
            ].map((p) => (
              <button
                key={p.lx}
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  onAmbientLuxChange?.(p.lx);
                }}
                style={{
                  padding: '3px 2px',
                  borderRadius: '4px',
                  backgroundColor: Math.abs(ambientLux - p.lx) < 35 && ambientAutoEnabled ? 'rgba(104, 176, 160, 0.28)' : 'rgba(255,255,255,0.04)',
                  color: '#D4DFDA',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '8px',
                  fontWeight: 700,
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            triggerHaptic('light');
            onToggleBezel();
          }}
          title="Alternar entre marco de smartphone o lienzo 402x874 limpio para inspeccionar"
          style={{
            width: '100%',
            padding: '8px 10px',
            borderRadius: '10px',
            backgroundColor: showBezel ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.05)',
            color: showBezel ? '#FAF9F5' : '#8FA39A',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            fontWeight: 600,
            fontSize: '11px',
            marginTop: '2px',
          }}
        >
          <Monitor size={14} />
          <span>{showBezel ? 'Marco Móvil: ON' : 'Marco: OFF (DevTools)'}</span>
        </button>
      </div>
    </div>
  );
};

export default HardwareSimulator;
