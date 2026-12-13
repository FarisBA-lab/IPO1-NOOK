import React, { useState } from 'react';
import { NookLogo } from '../assets/vectors';
import { ModalPortal } from '../components/ModalPortal';
import {
  Settings,
  MoreHorizontal,
  BookOpen,
  Laptop,
  Plus,
  FileText,
  Play,
  Pause,
  Check,
  QrCode,
  X,
  Volume2,
  Smartphone,
  Mic,
  Copy,
  Info,
  VolumeX,
  Command,
} from 'lucide-react';
import type { Environment, QuickNote, DeviceViewport } from '../types';
import { triggerHaptic } from '../utils/haptics';

interface HomeScreenProps {
  environments: Environment[];
  quickNotes: QuickNote[];
  onOpenEnvironment: (env: Environment) => void;
  onEditEnvironment: (env: Environment) => void;
  onNewEnvironment: () => void;
  onNavigateSettings: () => void;
  onScanPhysicalTag: () => void;
  onDeleteNote: (id: string) => void;
  onNavigateHome?: () => void;
  audioFreeMode?: boolean;
  deviceViewport?: DeviceViewport;
  phoneSynced?: boolean;
  onOpenCommandPalette?: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  environments,
  quickNotes,
  onOpenEnvironment,
  onEditEnvironment,
  onNewEnvironment,
  onNavigateSettings,
  onScanPhysicalTag,
  onDeleteNote,
  onNavigateHome,
  audioFreeMode = false,
  deviceViewport = 'mobile',
  phoneSynced = false,
  onOpenCommandPalette,
}) => {
  const supportsKeyboardCommands = deviceViewport === 'tablet' || deviceViewport === 'desktop';
  const kbdStyle: React.CSSProperties = {
    padding: '1px 5px',
    borderRadius: '5px',
    backgroundColor: 'var(--bg-main)',
    border: '1px solid rgba(120, 120, 120, 0.24)',
    color: 'var(--text-secondary)',
    fontSize: '10px',
    fontWeight: 700,
    fontFamily: 'inherit',
    lineHeight: 1.3,
  };
  const [playingNoteId, setPlayingNoteId] = useState<string | null>(null);
  const [selectedToolInfo, setSelectedToolInfo] = useState<{ title: string; desc: string; icon: string } | null>(null);
  const [selectedNoteDetail, setSelectedNoteDetail] = useState<QuickNote | null>(null);
  const [showEnvGuide, setShowEnvGuide] = useState<boolean>(false);
  const [copyFeedback, setCopyFeedback] = useState<boolean>(false);

  const primaryEnv = environments[0] || {
    id: '1',
    name: 'Biblioteca General',
    icon: 'book',
    trigger: 'nfc',
    triggerAction: 'instant',
    defaultDuration: 45,
    flipToFocus: true,
    biblioMode: true,
    audio8D: true,
    soundscape: 'rain',
    quickNotes: true,
  };

  const secondaryEnv = environments[1] || {
    id: '2',
    name: 'Escritorio Casa',
    icon: 'laptop',
    trigger: 'qr',
    triggerAction: 'preview',
    defaultDuration: 50,
    flipToFocus: true,
    biblioMode: false,
    audio8D: true,
    soundscape: 'whitenoise',
    quickNotes: true,
  };

  const extraEnvs = environments.slice(2);

  const getSoundLabel = (s: Environment['soundscape']) =>
    s === 'rain' ? '8D Lluvia' : s === 'whitenoise' ? '8D Blanco' : s === 'forest' ? '8D Bosque' : '8D Café';

  const handleTogglePlay = (id: string) => {
    triggerHaptic('light');
    if (playingNoteId === id) {
      setPlayingNoteId(null);
    } else {
      setPlayingNoteId(id);
      // Simulate 8s voice note playback
      setTimeout(() => setPlayingNoteId((curr) => (curr === id ? null : curr)), 8000);
    }
  };

  const handleCopyNote = (text: string) => {
    triggerHaptic('success');
    navigator.clipboard?.writeText(text);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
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
      className="home-screen-shell animate-fade-in"
    >
      <div>
        {/* Header with Clickable Logo to Home */}
        <div
          className="home-header-row"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px',
          }}
        >
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              if (onNavigateHome) {
                onNavigateHome();
              }
              const screenEl = document.getElementById('nook-screen');
              if (screenEl) screenEl.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
            title="Inicio nook (Clic para volver a la pantalla principal)"
            aria-label="Inicio nook"
          >
            <NookLogo height={32} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {audioFreeMode && (
              <span
                style={{
                  padding: '5px 9px',
                  borderRadius: '14px',
                  backgroundColor: 'var(--surface-secondary)',
                  color: 'var(--accent-primary)',
                  fontSize: '10.5px',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <VolumeX size={12} />
                <span>Sin sonido</span>
              </span>
            )}
            {supportsKeyboardCommands && onOpenCommandPalette && (
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  onOpenCommandPalette();
                }}
                title="Paleta de comandos rápidos (Ctrl + K · Reto 2)"
                aria-label="Abrir paleta de comandos rápidos"
                style={{
                  padding: '7px 10px',
                  backgroundColor: 'var(--surface-card)',
                  border: 'var(--card-border)',
                  borderRadius: '16px',
                  boxShadow: 'var(--shadow-ambient)',
                  color: 'var(--text-secondary)',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <Command size={13} color="var(--accent-primary)" />
                <span>Ctrl+K</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onNavigateSettings();
              }}
              style={{
                padding: '8px 14px',
                backgroundColor: 'var(--surface-card)',
                border: 'var(--card-border)',
                borderRadius: '20px',
                boxShadow: 'var(--shadow-ambient)',
                color: 'var(--text-primary)',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Settings size={15} />
              <span>Ajustes</span>
              {supportsKeyboardCommands && <kbd style={kbdStyle}>,</kbd>}
            </button>
          </div>
        </div>

        <div className="home-responsive-columns">
        {/* Section: Tus entornos */}
        <div className="home-env-section" style={{ marginBottom: '22px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '10px',
            }}
          >
            <h2 style={{ fontSize: '17px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Tus entornos
            </h2>
            <button
              type="button"
              className="btn-help-ghost"
              onClick={() => {
                triggerHaptic('light');
                setShowEnvGuide(true);
              }}
              style={{
                background: 'transparent',
                backgroundColor: 'transparent',
                border: 'none',
                outline: 'none',
                boxShadow: 'none',
                padding: '4px 6px',
                borderRadius: '8px',
                fontSize: '12px',
                color: 'var(--accent-primary)',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <span>Ayuda física</span>
              <Info size={13} />
            </button>
          </div>

          {/* Mixed Mosaic: 1 Panoramic + 2 Squares */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap-grid)' }}>
            {/* Panoramic Primary Card (354 x 138 px) */}
            <div
              className="home-primary-card"
              onClick={() => {
                triggerHaptic('medium');
                onOpenEnvironment(primaryEnv);
              }}
              style={{
                width: '100%',
                minHeight: '138px',
                backgroundColor: 'var(--surface-card)',
                borderRadius: 'var(--radius-card)',
                boxShadow: 'var(--shadow-ambient)',
                border: 'var(--card-border)',
                padding: '16px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'box-shadow 0.15s ease',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 14,
                      backgroundColor: 'var(--surface-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--accent-primary)',
                    }}
                  >
                    <BookOpen size={22} strokeWidth={2.2} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>{primaryEnv.name}</span>
                      {supportsKeyboardCommands && <kbd style={kbdStyle}>1</kbd>}
                    </h3>
                    <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-primary)', marginTop: '2px' }}>
                      {primaryEnv.trigger.toUpperCase()} · {primaryEnv.triggerAction === 'instant' ? 'Inicio directo' : 'Previa'} · {primaryEnv.defaultDuration} min
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerHaptic('light');
                    onEditEnvironment(primaryEnv);
                  }}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  aria-label="Editar entorno"
                  title="Editar entorno"
                >
                  <MoreHorizontal size={20} />
                </button>
              </div>

              {/* Tool chips (Interactive Modals) */}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' }}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerHaptic('light');
                    setSelectedToolInfo({
                      title: 'Flip-to-Focus',
                      desc: 'Al colocar el teléfono boca abajo, la pantalla se apaga automáticamente gracias al acelerómetro y sensor de proximidad. Cero distracciones visuales.',
                      icon: 'flip',
                    });
                  }}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '10px',
                    backgroundColor: 'var(--surface-secondary)',
                    color: 'var(--accent-primary)',
                    fontSize: '11px',
                    fontWeight: 700,
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  Flip-to-Focus ℹ
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerHaptic('light');
                    setSelectedToolInfo({
                      title: 'Aislamiento Audio 8D',
                      desc: 'Paisaje sonoro inmersivo sintetizado en tiempo real con paneo sinusoidal espacial para facilitar ondas cerebrales de máxima concentración alfa y theta.',
                      icon: 'audio',
                    });
                  }}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '10px',
                    backgroundColor: 'var(--surface-secondary)',
                    color: 'var(--accent-primary)',
                    fontSize: '11px',
                    fontWeight: 700,
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  Audio 8D ℹ
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerHaptic('light');
                    setSelectedToolInfo({
                      title: 'Notas Rápidas (Voz y Teclado)',
                      desc: 'Permitido levantar el dispositivo sin penalización: mantén pulsado Vol − para dictar notas de voz o levanta el móvil y accede a la pausa segura con teclado sin que se reinicie tu sesión de estudio.',
                      icon: 'notes',
                    });
                  }}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '10px',
                    backgroundColor: 'var(--surface-secondary)',
                    color: 'var(--accent-primary)',
                    fontSize: '11px',
                    fontWeight: 700,
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  Notas Voz/Txt ℹ
                </button>
              </div>
            </div>

            {/* Row of 2 Parallel Squares (171 px each) */}
            <div style={{ display: 'flex', gap: 'var(--gap-grid)', width: '100%' }}>
              {/* Left Square: Second Environment */}
              <div
                className="home-square-card"
                onClick={() => {
                  triggerHaptic('medium');
                  onOpenEnvironment(secondaryEnv);
                }}
                style={{
                  flex: 1,
                  minHeight: '150px',
                  backgroundColor: 'var(--surface-card)',
                  borderRadius: 'var(--radius-card)',
                  boxShadow: 'var(--shadow-ambient)',
                  border: 'var(--card-border)',
                  padding: '16px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      backgroundColor: 'var(--surface-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--accent-primary)',
                      marginBottom: '10px',
                    }}
                  >
                    <Laptop size={20} strokeWidth={2.2} />
                  </div>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2, display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>{secondaryEnv.name}</span>
                    {supportsKeyboardCommands && <kbd style={kbdStyle}>2</kbd>}
                  </h4>
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    {secondaryEnv.trigger.toUpperCase()} · {secondaryEnv.triggerAction === 'instant' ? 'Directo' : 'Previa'} · {secondaryEnv.defaultDuration}m
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                  {secondaryEnv.audio8D && (
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        color: 'var(--accent-primary)',
                        backgroundColor: 'var(--surface-secondary)',
                        padding: '3px 7px',
                        borderRadius: '8px',
                      }}
                    >
                      {getSoundLabel(secondaryEnv.soundscape)}
                    </span>
                  )}
                  {secondaryEnv.flipToFocus && (
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        color: 'var(--accent-primary)',
                        backgroundColor: 'var(--surface-secondary)',
                        padding: '3px 7px',
                        borderRadius: '8px',
                      }}
                    >
                      Flip
                    </span>
                  )}
                </div>
              </div>

              {/* Right Square: Action Card 'Nuevo entorno' */}
              <div
                className="home-square-card"
                onClick={() => {
                  triggerHaptic('medium');
                  onNewEnvironment();
                }}
                style={{
                  flex: 1,
                  minHeight: '150px',
                  backgroundColor: 'var(--surface-card)',
                  borderRadius: 'var(--radius-card)',
                  boxShadow: 'var(--shadow-ambient)',
                  border: 'var(--card-border)',
                  padding: '16px',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    backgroundColor: 'var(--accent-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--bg-main)',
                  }}
                >
                  <Plus size={22} strokeWidth={2.5} />
                </div>
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>Nuevo entorno</span>
                    {supportsKeyboardCommands && <kbd style={kbdStyle}>+</kbd>}
                  </h4>
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.3 }}>
                    Configura tools, QR o NFC
                  </p>
                </div>
              </div>
            </div>

            {/* Extra / User-created Environments with their exact configured options */}
            {extraEnvs.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
                {extraEnvs.map((env, idx) => (
                  <div
                    key={env.id}
                    onClick={() => {
                      triggerHaptic('medium');
                      onOpenEnvironment(env);
                    }}
                    style={{
                      width: '100%',
                      backgroundColor: 'var(--surface-card)',
                      borderRadius: 'var(--radius-card)',
                      boxShadow: 'var(--shadow-ambient)',
                      border: 'var(--card-border)',
                      padding: '12px 14px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                      <div style={{ minWidth: 0 }}>
                        <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span>{env.name}</span>
                          {supportsKeyboardCommands && idx === 0 && <kbd style={kbdStyle}>3</kbd>}
                        </h4>
                        <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-primary)', marginTop: '2px' }}>
                          {env.trigger.toUpperCase()} · {env.triggerAction === 'instant' ? 'Inicio directo' : 'Previa'} · {env.defaultDuration} min
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          triggerHaptic('light');
                          onEditEnvironment(env);
                        }}
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: '50%',
                          backgroundColor: 'transparent',
                          border: 'none',
                          color: 'var(--text-secondary)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                        aria-label={`Editar ${env.name}`}
                      >
                        <MoreHorizontal size={18} />
                      </button>
                    </div>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {env.flipToFocus && (
                        <span style={{ padding: '3px 8px', borderRadius: '8px', backgroundColor: 'var(--surface-secondary)', color: 'var(--accent-primary)', fontSize: '10.5px', fontWeight: 700 }}>
                          Flip-to-Focus
                        </span>
                      )}
                      {env.audio8D && (
                        <span style={{ padding: '3px 8px', borderRadius: '8px', backgroundColor: 'var(--surface-secondary)', color: 'var(--accent-primary)', fontSize: '10.5px', fontWeight: 700 }}>
                          {getSoundLabel(env.soundscape)}
                        </span>
                      )}
                      {env.quickNotes && (
                        <span style={{ padding: '3px 8px', borderRadius: '8px', backgroundColor: 'var(--surface-secondary)', color: 'var(--accent-primary)', fontSize: '10.5px', fontWeight: 700 }}>
                          Notas Voz/Txt
                        </span>
                      )}
                      {env.biblioMode && (
                        <span style={{ padding: '3px 8px', borderRadius: '8px', backgroundColor: 'var(--surface-secondary)', color: 'var(--accent-primary)', fontSize: '10.5px', fontWeight: 700 }}>
                          Silencio
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Section: Notas rápidas recientes */}
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '10px',
            }}
          >
            <h2 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Notas rápidas recientes
            </h2>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-primary)' }}>
              {audioFreeMode ? 'Transcripción visible' : 'Voz y teclado'}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {quickNotes.length === 0 ? (
              <div
                style={{
                  padding: '24px 16px',
                  backgroundColor: 'var(--surface-card)',
                  borderRadius: 'var(--radius-card)',
                  textAlign: 'center',
                  color: 'var(--text-secondary)',
                  fontSize: '13px',
                }}
              >
                No tienes notas pendientes. Graba con Vol − o escribe en pausa segura.
              </div>
            ) : (
              quickNotes.map((note) => (
                <div
                  key={note.id}
                  className="home-note-card"
                  onClick={() => {
                    triggerHaptic('light');
                    setSelectedNoteDetail(note);
                  }}
                  style={{
                    backgroundColor: 'var(--surface-card)',
                    borderRadius: '18px',
                    boxShadow: 'var(--shadow-ambient)',
                    border: 'var(--card-border)',
                    padding: '12px 14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    transition: 'all 0.2s ease',
                    cursor: 'pointer',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      width: '100%',
                    }}
                  >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: 0 }}>
                    {note.type === 'voice' && !audioFreeMode ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTogglePlay(note.id);
                        }}
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: '50%',
                          backgroundColor: playingNoteId === note.id ? 'var(--accent-primary)' : 'var(--surface-secondary)',
                          color: playingNoteId === note.id ? 'var(--bg-main)' : 'var(--accent-primary)',
                          border: 'none',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                        aria-label="Reproducir nota de voz"
                      >
                        {playingNoteId === note.id ? <Pause size={15} /> : <Play size={15} style={{ marginLeft: 2 }} />}
                      </button>
                    ) : (
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: '50%',
                          backgroundColor: 'var(--surface-secondary)',
                          color: 'var(--accent-primary)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                        title={audioFreeMode ? 'Transcripción escrita activa (Modo Sin Sonido)' : 'Nota de texto'}
                      >
                        <FileText size={16} />
                      </div>
                    )}

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p
                        style={{
                          fontSize: '13px',
                          fontWeight: 700,
                          color: 'var(--text-primary)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {note.title || note.text}
                      </p>
                      <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                        {note.environment} ·{' '}
                        {audioFreeMode
                          ? 'Transcripción escrita · Sin audio'
                          : note.type === 'voice'
                          ? `Audio ${note.duration || '0:09 s'}`
                          : 'Nota de texto'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerHaptic('success');
                      onDeleteNote(note.id);
                    }}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '12px',
                      backgroundColor: 'var(--surface-secondary)',
                      color: 'var(--accent-primary)',
                      border: 'none',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      flexShrink: 0,
                    }}
                  >
                    <Check size={13} strokeWidth={2.5} />
                    Listo
                  </button>
                  </div>

                  {/* Reto 7: Transcripción limpia integrada por tipografía (sin caja de color ni borde lateral) */}
                  {audioFreeMode && (
                    <p
                      style={{
                        margin: 0,
                        paddingTop: '8px',
                        borderTop: '1px solid rgba(120, 120, 120, 0.12)',
                        fontSize: '12px',
                        lineHeight: 1.45,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      «{note.transcript || note.text || note.title}»
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
        </div>
      </div>

      {/* Thumb Zone Fixed Button */}
      <div className="home-cta-bar" style={{ paddingTop: '16px', width: '100%' }}>
        <button
          type="button"
          className="home-cta-btn"
          onClick={() => {
            triggerHaptic('medium');
            onScanPhysicalTag();
          }}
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
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
          }}
        >
          <QrCode size={19} />
          <span>
            {deviceViewport === 'desktop'
              ? phoneSynced
                ? 'Iniciar sesión sincronizada con móvil'
                : 'Iniciar sesión en ordenador'
              : 'Escanear QR o acercar NFC'}
          </span>
          {supportsKeyboardCommands && (
            <kbd
              style={{
                padding: '2px 6px',
                borderRadius: '6px',
                backgroundColor: 'rgba(255,255,255,0.16)',
                color: 'var(--bg-main)',
                fontSize: '10.5px',
                fontWeight: 700,
                fontFamily: 'inherit',
              }}
            >
              Espacio
            </kbd>
          )}
        </button>
      </div>

      {/* ===================== MODALS ===================== */}
      <ModalPortal>
      {/* 1. Modal Info Herramientas */}
      {selectedToolInfo && (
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
          onClick={() => setSelectedToolInfo(null)}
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
                {selectedToolInfo.icon === 'flip' && <Smartphone size={20} color="var(--accent-primary)" />}
                {selectedToolInfo.icon === 'audio' && <Volume2 size={20} color="var(--accent-primary)" />}
                {selectedToolInfo.icon === 'notes' && <Mic size={20} color="var(--accent-primary)" />}
                <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  {selectedToolInfo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedToolInfo(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
              >
                <X size={20} />
              </button>
            </div>

            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '20px' }}>
              {selectedToolInfo.desc}
            </p>

            <button
              type="button"
              onClick={() => setSelectedToolInfo(null)}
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
              Entendido
            </button>
          </div>
        </div>
      )}

      {/* 2. Modal Detalle de Nota Rápida */}
      {selectedNoteDetail && (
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
          onClick={() => setSelectedNoteDetail(null)}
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
                <FileText size={20} color="var(--accent-primary)" />
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Detalle de Nota Rápida
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedNoteDetail(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
              >
                <X size={20} />
              </button>
            </div>

            <div
              style={{
                backgroundColor: 'var(--surface-secondary)',
                borderRadius: '16px',
                padding: '16px',
                marginBottom: '16px',
              }}
            >
              <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.4 }}>
                "{selectedNoteDetail.title || selectedNoteDetail.text}"
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', fontSize: '11px', color: 'var(--text-secondary)' }}>
                <span>Entorno: <strong>{selectedNoteDetail.environment}</strong></span>
                <span>{selectedNoteDetail.type === 'voice' ? `🎙 ${selectedNoteDetail.duration || '0:09 s'}` : '⌨ Teclado'}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => handleCopyNote(selectedNoteDetail.title || selectedNoteDetail.text || '')}
                style={{
                  flex: 1,
                  height: '46px',
                  backgroundColor: 'var(--surface-secondary)',
                  color: 'var(--accent-primary)',
                  borderRadius: '14px',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
              >
                <Copy size={15} />
                <span>{copyFeedback ? 'Copiado ✓' : 'Copiar texto'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic('success');
                  onDeleteNote(selectedNoteDetail.id);
                  setSelectedNoteDetail(null);
                }}
                style={{
                  flex: 1,
                  height: '46px',
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--bg-main)',
                  borderRadius: '14px',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
              >
                <Check size={15} />
                <span>Marcar lista</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Modal Guía de Entornos Físicos */}
      {showEnvGuide && (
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
          onClick={() => setShowEnvGuide(false)}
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
                <Info size={20} color="var(--accent-primary)" />
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Disparadores Físicos en nook
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowEnvGuide(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
              >
                <X size={20} />
              </button>
            </div>

            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '16px' }}>
              En lugar de navegar por listas de apps, vincula una <strong>pegatina NFC</strong> a tu mesa de la biblioteca o un <strong>código QR</strong> impreso en tu escritorio de casa.
            </p>
            <p style={{ fontSize: '12px', color: 'var(--accent-primary)', fontWeight: 700, marginBottom: '20px' }}>
              Al apoyar el teléfono sobre la pegatina, nook entra directamente en modo concentración sin tocar la pantalla.
            </p>

            <button
              type="button"
              onClick={() => setShowEnvGuide(false)}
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
              Entendido
            </button>
          </div>
        </div>
      )}
      </ModalPortal>
    </div>
  );
};

export default HomeScreen;
