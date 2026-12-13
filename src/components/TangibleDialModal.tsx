import React, { useState, useEffect, useRef } from 'react';
import { X, RotateCw, RotateCcw, Radio, Play, Pause, Mic, Nfc, Layers } from 'lucide-react';
import { ModalPortal } from './ModalPortal';
import type { Environment } from '../types';
import { playMechanicalDetentClick } from '../utils/voiceEngine';
import { triggerHaptic } from '../utils/haptics';

interface TangibleDialModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeEnvironment: Environment;
  onStartFromDial: (durationMinutes: number) => void;
  onQuickNoteFromDial: (text: string) => void;
}

export const TangibleDialModal: React.FC<TangibleDialModalProps> = ({
  isOpen,
  onClose,
  activeEnvironment,
  onStartFromDial,
  onQuickNoteFromDial,
}) => {
  const [minutes, setMinutes] = useState<number>(activeEnvironment.defaultDuration || 45);
  const [dialAngle, setDialAngle] = useState<number>(0);
  const [ringPaired, setRingPaired] = useState<boolean>(true);
  const [dialSessionRunning, setDialSessionRunning] = useState<boolean>(false);
  const [secondsLeft, setSecondsLeft] = useState<number>((activeEnvironment.defaultDuration || 45) * 60);
  const [lastTranslation, setLastTranslation] = useState<{
    uToI: string;
    iToS: string;
    sToO: string;
    oToU: string;
  }>({
    uToI: 'Mano sobre dial + Anillo NFC',
    iToS: 'Carga entorno Biblioteca General',
    sToO: 'Refresco E-Ink + Aro LED verde',
    oToU: 'Atención periférica (sin móvil)',
  });

  const dialRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<boolean>(false);
  const lastPointerAngleRef = useRef<number | null>(null);

  useEffect(() => {
    if (!dialSessionRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [dialSessionRunning]);

  if (!isOpen) return null;

  const stepMinutes = (delta: number) => {
    const next = Math.min(90, Math.max(10, minutes + delta));
    if (next === minutes) return;
    setMinutes(next);
    setSecondsLeft(next * 60);
    setDialAngle((prev) => prev + (delta > 0 ? 24 : -24));
    playMechanicalDetentClick(delta > 0 ? 1280 : 940);
    triggerHaptic('light');
    setLastTranslation({
      uToI: delta > 0 ? 'Giro horario (+24°)' : 'Giro antihorario (−24°)',
      iToS: `Duración ajustada a ${next} min`,
      sToO: 'Clic mecánico + Refresco E-Ink',
      oToU: 'Feedback táctil sin mirar pantalla',
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dialRef.current) return;
    const rect = dialRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
    // Only drag on outer metallic bezel ring (radius 64..110)
    if (dist < 62) return;
    draggingRef.current = true;
    lastPointerAngleRef.current = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || !dialRef.current || lastPointerAngleRef.current === null) return;
    const rect = dialRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const curAngle = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
    let diff = curAngle - lastPointerAngleRef.current;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    if (Math.abs(diff) >= 22) {
      stepMinutes(diff > 0 ? 5 : -5);
      lastPointerAngleRef.current = curAngle;
    }
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
    lastPointerAngleRef.current = null;
  };

  const handleCenterPress = () => {
    playMechanicalDetentClick(780);
    triggerHaptic('medium');
    if (!dialSessionRunning) {
      setDialSessionRunning(true);
      setSecondsLeft(minutes * 60);
      setLastTranslation({
        uToI: 'Pulsación central firme',
        iToS: `Arranca sesión (${minutes} min)`,
        sToO: 'Aro LED activo + Audio 8D',
        oToU: 'Estado visible en periferia',
      });
    } else {
      setDialSessionRunning(false);
      setLastTranslation({
        uToI: 'Pulsación central (pausa)',
        iToS: 'Pausa segura sin penalización',
        sToO: 'Aro LED ámbar tenue',
        oToU: 'Tiempo conservado en E-Ink',
      });
    }
  };

  const handleTangibleVoiceNote = () => {
    playMechanicalDetentClick(1450);
    triggerHaptic('success');
    onQuickNoteFromDial(`Nota desde Dial E-Ink (${activeEnvironment.name}, ${minutes} min)`);
    setLastTranslation({
      uToI: 'Pulsación larga / toque en anillo',
      iToS: 'Guarda susurro sin sacar móvil',
      sToO: 'Pulso háptico en dedo + E-Ink',
      oToU: 'Confirmación silenciosa (0 distracciones)',
    });
  };

  const formatClock = (s: number) => {
    const mm = Math.floor(s / 60).toString().padStart(2, '0');
    const ss = (s % 60).toString().padStart(2, '0');
    return `${mm}:${ss}`;
  };

  const progressRatio = dialSessionRunning ? secondsLeft / (minutes * 60) : minutes / 90;
  const ringCircumference = 2 * Math.PI * 96;
  const ringOffset = ringCircumference * (1 - progressRatio);
  const ledColor = dialSessionRunning ? '#34D399' : ringPaired ? '#68B0A0' : '#F59E0B';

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
            padding: '18px 20px 22px 20px',
            maxHeight: '92%',
            overflowY: 'auto',
            boxShadow: '0 -12px 36px rgba(0,0,0,0.32)',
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
                <Radio size={18} />
              </div>
              <div>
                <h3 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                  Dial Tangible E-Ink (TUI)
                </h3>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: 0 }}>
                  Reto 5 · Smart-Its + Anillo NFC + LED periférico
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar dial tangible"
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

          {/* Interactive Physical Rotary Dial with E-Ink Core & Ambient LED Ring */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
            <div
              ref={dialRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onWheel={(e) => {
                e.preventDefault();
                stepMinutes(e.deltaY < 0 ? 5 : -5);
              }}
              style={{
                width: 214,
                height: 214,
                borderRadius: '50%',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'radial-gradient(circle at 35% 30%, #3A423E 0%, #1C211F 68%, #101412 100%)',
                boxShadow: `0 12px 28px rgba(0,0,0,0.34), 0 0 22px ${ledColor}44, inset 0 1px 2px rgba(255,255,255,0.22)`,
                cursor: 'grab',
                touchAction: 'none',
                userSelect: 'none',
              }}
              title="Arrastra el aro exterior o usa la rueda del ratón para girar el dial"
            >
              {/* Perimeter LED Progress Arc */}
              <svg
                width="214"
                height="214"
                viewBox="0 0 214 214"
                style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)', pointerEvents: 'none' }}
              >
                <circle cx="107" cy="107" r="96" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="5" />
                <circle
                  cx="107"
                  cy="107"
                  r="96"
                  fill="none"
                  stroke={ledColor}
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  style={{ transition: 'stroke-dashoffset 0.25s ease, stroke 0.25s ease' }}
                />
              </svg>

              {/* Rotating tactile indicator notch on physical bezel */}
              <div
                style={{
                  position: 'absolute',
                  inset: 12,
                  borderRadius: '50%',
                  transform: `rotate(${dialAngle}deg)`,
                  transition: 'transform 0.16s cubic-bezier(0.22, 1, 0.36, 1)',
                  pointerEvents: 'none',
                }}
              >
                <div
                  style={{
                    width: 6,
                    height: 12,
                    borderRadius: 3,
                    backgroundColor: '#E5E7EB',
                    margin: '2px auto 0 auto',
                    boxShadow: '0 0 6px rgba(255,255,255,0.6)',
                  }}
                />
              </div>

              {/* Center Circular E-Ink Matte Paper Display (Pressable!) */}
              <button
                type="button"
                onClick={handleCenterPress}
                style={{
                  width: 146,
                  height: 146,
                  borderRadius: '50%',
                  border: '2px solid #2A2E2C',
                  backgroundColor: '#E6E4DC',
                  color: '#181A18',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '2px',
                  cursor: 'pointer',
                  boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.18)',
                  padding: '10px',
                }}
              >
                <span style={{ fontSize: '9px', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#4B504C' }}>
                  E-INK · {dialSessionRunning ? 'EN FOCO' : 'LISTO'}
                </span>
                <span style={{ fontSize: '30px', fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1.05, fontVariantNumeric: 'tabular-nums' }}>
                  {dialSessionRunning ? formatClock(secondsLeft) : `${minutes}m`}
                </span>
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#2F3633', maxWidth: '112px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {activeEnvironment.name}
                </span>
                <span style={{ fontSize: '9px', fontWeight: 700, color: '#525854', marginTop: '3px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                  {dialSessionRunning ? <Pause size={10} /> : <Play size={10} />}
                  <span>{dialSessionRunning ? 'Pulsa: pausar' : 'Pulsa: iniciar'}</span>
                </span>
              </button>
            </div>

            {/* Tactile Step Controls + Smart Ring NFC Pairing */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%' }}>
              <button
                type="button"
                onClick={() => stepMinutes(-5)}
                style={{
                  flex: 1,
                  height: '36px',
                  borderRadius: '10px',
                  border: 'var(--card-border)',
                  backgroundColor: 'var(--surface-secondary)',
                  color: 'var(--text-primary)',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px',
                }}
              >
                <RotateCcw size={13} />
                <span>−5 min</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setRingPaired((v) => !v);
                  playMechanicalDetentClick(1320);
                  triggerHaptic('light');
                }}
                style={{
                  flex: 1.2,
                  height: '36px',
                  borderRadius: '10px',
                  border: 'none',
                  backgroundColor: ringPaired ? 'var(--accent-primary)' : 'var(--surface-secondary)',
                  color: ringPaired ? 'var(--bg-main)' : 'var(--text-primary)',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px',
                }}
              >
                <Nfc size={13} />
                <span>{ringPaired ? 'Anillo NFC: ON' : 'Enlazar Anillo'}</span>
              </button>
              <button
                type="button"
                onClick={() => stepMinutes(5)}
                style={{
                  flex: 1,
                  height: '36px',
                  borderRadius: '10px',
                  border: 'var(--card-border)',
                  backgroundColor: 'var(--surface-secondary)',
                  color: 'var(--text-primary)',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px',
                }}
              >
                <RotateCw size={13} />
                <span>+5 min</span>
              </button>
            </div>
          </div>

          {/* Live Abowd & Beale U-I-S-O Translation Strip */}
          <div
            style={{
              backgroundColor: 'var(--surface-secondary)',
              borderRadius: '14px',
              padding: '10px 12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '10px', fontWeight: 800, color: 'var(--accent-primary)', letterSpacing: '0.04em' }}>
              <Layers size={12} />
              <span>TRADUCCIÓN EN VIVO · MARCO ABOWD &amp; BEALE (U-I-S-O)</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', fontSize: '10.5px', color: 'var(--text-primary)' }}>
              <div><strong>Articulación (U→I):</strong> {lastTranslation.uToI}</div>
              <div><strong>Ejecución (I→S):</strong> {lastTranslation.iToS}</div>
              <div><strong>Presentación (S→O):</strong> {lastTranslation.sToO}</div>
              <div><strong>Observación (O→U):</strong> {lastTranslation.oToU}</div>
            </div>
          </div>

          {/* Bottom Tangible Actions synced with App */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <button
              type="button"
              onClick={handleTangibleVoiceNote}
              style={{
                height: '42px',
                borderRadius: '12px',
                border: 'var(--card-border)',
                backgroundColor: 'var(--surface-secondary)',
                color: 'var(--text-primary)',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <Mic size={14} color="var(--accent-primary)" />
              <span>Nota táctil silenciosa</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onStartFromDial(minutes);
                onClose();
              }}
              style={{
                height: '42px',
                borderRadius: '12px',
                border: 'none',
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--bg-main)',
                fontSize: '12px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <Play size={14} />
              <span>Sincronizar ({minutes} min)</span>
            </button>
          </div>
        </div>
      </div>
    </ModalPortal>
  );
};
