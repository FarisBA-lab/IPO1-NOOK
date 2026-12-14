import React, { useState } from 'react';
import { NookLogo } from '../assets/vectors';
import { ModalPortal } from '../components/ModalPortal';
import {
  Settings,
  MoreHorizontal,
  BookOpen,
  Laptop,
  Building2,
  Headphones,
  Coffee,
  FlaskConical,
  GraduationCap,
  Library,
  Trees,
  Plus,
  FileText,
  Play,
  Pause,
  Check,
  QrCode,
  Radio,
  X,
  Volume2,
  Smartphone,
  Mic,
  Copy,
  Info,
  VolumeX,
  Link2,
  Command,
} from 'lucide-react';
import { getEnvTriggers, type Environment, type QuickNote } from '../types';
import { triggerHaptic } from '../utils/haptics';

interface HomeScreenProps {
  environments: Environment[];
  quickNotes: QuickNote[];
  onOpenEnvironment: (env: Environment) => void;
  onEditEnvironment: (env: Environment) => void;
  onOpenEnvTrigger?: (env: Environment, mode: 'qr' | 'nfc') => void;
  onNewEnvironment: () => void;
  onNavigateSettings: () => void;
  onScanPhysicalTag: () => void;
  onDeleteNote: (id: string) => void;
  onNavigateHome?: () => void;
  audioFreeMode?: boolean;
  isDeviceLinked?: boolean;
  onOpenDeviceLink?: () => void;
  onOpenCommandPalette?: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  environments,
  quickNotes,
  onOpenEnvironment,
  onEditEnvironment,
  onOpenEnvTrigger,
  onNewEnvironment,
  onNavigateSettings,
  onScanPhysicalTag,
  onDeleteNote,
  onNavigateHome,
  audioFreeMode = false,
  isDeviceLinked = false,
  onOpenDeviceLink,
  onOpenCommandPalette,
}) => {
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

  const squareEnvs = environments.slice(1);

  const getSoundLabel = (s: Environment['soundscape']) =>
    s === 'rain' ? '8D Lluvia' : s === 'whitenoise' ? '8D Blanco' : s === 'forest' ? '8D Bosque' : '8D Café';

  const renderEnvIcon = (iconId: string, size = 20) => {
    switch (iconId) {
      case 'book':
        return <BookOpen size={size} strokeWidth={2.2} />;
      case 'laptop':
        return <Laptop size={size} strokeWidth={2.2} />;
      case 'building':
        return <Building2 size={size} strokeWidth={2.2} />;
      case 'headphones':
        return <Headphones size={size} strokeWidth={2.2} />;
      case 'coffee':
        return <Coffee size={size} strokeWidth={2.2} />;
      case 'lab':
        return <FlaskConical size={size} strokeWidth={2.2} />;
      case 'aula':
        return <GraduationCap size={size} strokeWidth={2.2} />;
      case 'library':
        return <Library size={size} strokeWidth={2.2} />;
      case 'nature':
        return <Trees size={size} strokeWidth={2.2} />;
      default:
        return <Building2 size={size} strokeWidth={2.2} />;
    }
  };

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
            <NookLogo height={28} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
            {audioFreeMode && (
              <span
                title="Modo Sin Sonido activo"
                aria-label="Modo Sin Sonido activo"
                style={{
                  padding: '6px 8px',
                  borderRadius: '14px',
                  backgroundColor: 'var(--surface-secondary)',
                  color: 'var(--accent-primary)',
                  fontSize: '10.5px',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  whiteSpace: 'nowrap',
                }}
              >
                <VolumeX size={13} />
                <span className="hide-label-mobile">Sin sonido</span>
              </span>
            )}
            {onOpenCommandPalette && (
              <button
                type="button"
                className="desktop-only-btn"
                onClick={() => {
                  triggerHaptic('light');
                  onOpenCommandPalette();
                }}
                title="Abrir paleta de comandos (Ctrl+K)"
                style={{
                  padding: '7px 10px',
                  backgroundColor: 'var(--surface-card)',
                  border: 'var(--card-border)',
                  borderRadius: '18px',
                  boxShadow: 'var(--shadow-ambient)',
                  color: 'var(--text-secondary)',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  alignItems: 'center',
                  gap: '5px',
                  whiteSpace: 'nowrap',
                }}
              >
                <Command size={13} color="var(--accent-primary)" />
                <span>Ctrl+K</span>
              </button>
            )}
            {onOpenDeviceLink && (
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  onOpenDeviceLink();
                }}
                title="Vincular móvil y ordenador con código único"
                style={{
                  padding: '7px 10px',
                  backgroundColor: isDeviceLinked ? 'var(--accent-primary)' : 'var(--surface-card)',
                  border: isDeviceLinked ? 'none' : 'var(--card-border)',
                  borderRadius: '18px',
                  boxShadow: 'var(--shadow-ambient)',
                  color: isDeviceLinked ? 'var(--bg-main)' : 'var(--text-primary)',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  whiteSpace: 'nowrap',
                }}
              >
                <Link2 size={13} />
                <span>{isDeviceLinked ? 'Vinculado' : 'Vincular'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onNavigateSettings();
              }}
              style={{
                padding: '7px 12px',
                backgroundColor: 'var(--surface-card)',
                border: 'var(--card-border)',
                borderRadius: '18px',
                boxShadow: 'var(--shadow-ambient)',
                color: 'var(--text-primary)',
                fontSize: '12.5px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                whiteSpace: 'nowrap',
              }}
            >
              <Settings size={15} />
              <span>Ajustes</span>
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
              gap: '8px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h2 style={{ fontSize: '17px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Tus entornos
              </h2>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('medium');
                  onNewEnvironment();
                }}
                style={{
                  padding: '4px 9px',
                  borderRadius: '10px',
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--bg-main)',
                  border: 'none',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
                title="Crear nuevo entorno (+)"
              >
                <Plus size={13} strokeWidth={2.6} />
                <span>Nuevo</span>
              </button>
            </div>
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
                    {renderEnvIcon(primaryEnv.icon, 22)}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {primaryEnv.name}
                    </h3>
                    <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-primary)', marginTop: '2px' }}>
                      {(() => {
                        const t = getEnvTriggers(primaryEnv);
                        const label =
                          t.hasQr && t.hasNfc ? 'QR + NFC' : t.hasQr ? 'QR' : t.hasNfc ? 'NFC' : 'Solo app';
                        return label === 'Solo app'
                          ? `Solo app · ${primaryEnv.defaultDuration} min`
                          : `${label} · ${primaryEnv.triggerAction === 'instant' ? 'Inicio directo' : 'Previa'} · ${primaryEnv.defaultDuration} min`;
                      })()}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {getEnvTriggers(primaryEnv).hasQr && onOpenEnvTrigger && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerHaptic('light');
                        onOpenEnvTrigger(primaryEnv, 'qr');
                      }}
                      style={{
                        height: 30,
                        padding: '0 8px',
                        borderRadius: '10px',
                        backgroundColor: 'var(--surface-secondary)',
                        border: 'none',
                        color: 'var(--accent-primary)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '11px',
                        fontWeight: 800,
                      }}
                      title="Ver código QR único"
                    >
                      <QrCode size={13} />
                      <span>QR</span>
                    </button>
                  )}
                  {getEnvTriggers(primaryEnv).hasNfc && onOpenEnvTrigger && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        triggerHaptic('light');
                        onOpenEnvTrigger(primaryEnv, 'nfc');
                      }}
                      style={{
                        height: 30,
                        padding: '0 8px',
                        borderRadius: '10px',
                        backgroundColor: 'var(--surface-secondary)',
                        border: 'none',
                        color: 'var(--accent-primary)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '11px',
                        fontWeight: 800,
                      }}
                      title="Grabar etiqueta NFC"
                    >
                      <Radio size={13} />
                      <span>NFC</span>
                    </button>
                  )}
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
                      desc: 'Dicta una nota de voz o escríbela en cualquier momento de tu sesión sin perder el temporizador.',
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

            {/* 2-Column Square Mosaic for all remaining & newly created environments */}
            {squareEnvs.length > 0 && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: 'var(--gap-grid)',
                  width: '100%',
                }}
              >
                {squareEnvs.map((env) => (
                  <div
                    key={env.id}
                    className="home-square-card"
                    onClick={() => {
                      triggerHaptic('medium');
                      onOpenEnvironment(env);
                    }}
                    style={{
                      minHeight: '150px',
                      backgroundColor: 'var(--surface-card)',
                      borderRadius: 'var(--radius-card)',
                      boxShadow: 'var(--shadow-ambient)',
                      border: 'var(--card-border)',
                      padding: '14px',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '10px',
                      minWidth: 0,
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '10px' }}>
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
                            flexShrink: 0,
                          }}
                        >
                          {renderEnvIcon(env.icon, 20)}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '3px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                          {getEnvTriggers(env).hasQr && onOpenEnvTrigger && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                triggerHaptic('light');
                                onOpenEnvTrigger(env, 'qr');
                              }}
                              style={{
                                height: 24,
                                padding: '0 6px',
                                borderRadius: '8px',
                                backgroundColor: 'var(--surface-secondary)',
                                border: 'none',
                                color: 'var(--accent-primary)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '3px',
                                fontSize: '10px',
                                fontWeight: 800,
                              }}
                              title={`Ver QR de ${env.name}`}
                            >
                              <QrCode size={11} />
                              <span>QR</span>
                            </button>
                          )}
                          {getEnvTriggers(env).hasNfc && onOpenEnvTrigger && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                triggerHaptic('light');
                                onOpenEnvTrigger(env, 'nfc');
                              }}
                              style={{
                                height: 24,
                                padding: '0 6px',
                                borderRadius: '8px',
                                backgroundColor: 'var(--surface-secondary)',
                                border: 'none',
                                color: 'var(--accent-primary)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '3px',
                                fontSize: '10px',
                                fontWeight: 800,
                              }}
                              title={`Grabar NFC de ${env.name}`}
                            >
                              <Radio size={11} />
                              <span>NFC</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              triggerHaptic('light');
                              onEditEnvironment(env);
                            }}
                            style={{
                              width: 26,
                              height: 26,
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
                            title="Editar entorno"
                          >
                            <MoreHorizontal size={16} />
                          </button>
                        </div>
                      </div>
                      <h4
                        style={{
                          fontSize: '13.5px',
                          fontWeight: 700,
                          color: 'var(--text-primary)',
                          lineHeight: 1.2,
                        }}
                      >
                        {env.name}
                      </h4>
                      <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                        {(() => {
                          const t = getEnvTriggers(env);
                          const label =
                            t.hasQr && t.hasNfc ? 'QR + NFC' : t.hasQr ? 'QR' : t.hasNfc ? 'NFC' : 'Solo app';
                          return label === 'Solo app'
                            ? `Solo app · ${env.defaultDuration}m`
                            : `${label} · ${env.triggerAction === 'instant' ? 'Directo' : 'Previa'} · ${env.defaultDuration}m`;
                        })()}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                      {env.audio8D && (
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
                          {getSoundLabel(env.soundscape)}
                        </span>
                      )}
                      {env.flipToFocus && (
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
                      {env.quickNotes && (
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
                          Notas
                        </span>
                      )}
                      {env.biblioMode && (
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
          <span>Escanear QR o acercar NFC</span>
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
