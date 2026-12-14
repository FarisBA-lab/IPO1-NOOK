import React, { useState, useEffect } from 'react';
import {
  Smartphone,
  Monitor,
  Link2,
  X,
  Copy,
  Check,
  RefreshCw,
  CheckCircle2,
  Unlink,
  AlertCircle,
} from 'lucide-react';
import { ModalPortal } from './ModalPortal';
import { formatPairingCode, type LinkRole, type LinkStatus } from '../utils/useDeviceLink';
import { triggerHaptic } from '../utils/haptics';

interface DeviceLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  deviceCode: string;
  role: LinkRole;
  status: LinkStatus;
  connectedCode: string | null;
  errorMsg: string | null;
  onStartHosting: () => void;
  onConnectWithCode: (code: string) => void;
  onRegenerateCode: () => void;
  onDisconnect: () => void;
}

export const DeviceLinkModal: React.FC<DeviceLinkModalProps> = ({
  isOpen,
  onClose,
  deviceCode,
  role,
  status,
  connectedCode,
  errorMsg,
  onStartHosting,
  onConnectWithCode,
  onRegenerateCode,
  onDisconnect,
}) => {
  const isWideDefault = typeof window !== 'undefined' && window.innerWidth >= 720;
  const [tab, setTab] = useState<'host' | 'join'>(isWideDefault ? 'join' : 'host');
  const [codeInput, setCodeInput] = useState('');
  const [copied, setCopied] = useState(false);

  // When opening the modal on the "host" tab (mobile), start listening automatically so the code is immediately active
  useEffect(() => {
    if (isOpen && tab === 'host' && status === 'disconnected') {
      onStartHosting();
    }
  }, [isOpen, tab, status, onStartHosting]);

  if (!isOpen) return null;

  const isConnected = status === 'connected';
  const cleanDigits = codeInput.replace(/\D/g, '').slice(0, 6);

  const handleCopyCode = () => {
    triggerHaptic('light');
    navigator.clipboard?.writeText(deviceCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ModalPortal>
      <div
        className="modal-backdrop-full animate-fade-in"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 9999,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
        }}
        onClick={onClose}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            width: '100%',
            backgroundColor: 'var(--surface-card)',
            borderTopLeftRadius: '28px',
            borderTopRightRadius: '28px',
            padding: '22px 22px calc(24px + env(safe-area-inset-bottom, 0px)) 22px',
            boxShadow: 'var(--shadow-elevated)',
            border: 'var(--card-border)',
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Link2 size={18} color="var(--accent-primary)" />
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                Vincular móvil y ordenador
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                border: 'none',
                backgroundColor: 'var(--surface-secondary)',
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

          {isConnected ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div
                style={{
                  backgroundColor: 'var(--surface-secondary)',
                  borderRadius: '18px',
                  padding: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <CheckCircle2 size={24} color="var(--accent-primary)" style={{ flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)' }}>
                    {role === 'mobile-host' ? 'Ordenador vinculado a este móvil' : 'Conectado al móvil'}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px', lineHeight: 1.4 }}>
                    Código activo: <strong style={{ color: 'var(--accent-primary)' }}>{formatPairingCode(connectedCode || deviceCode)}</strong>. Tus entornos, notas, temporizador y Flip-to-Focus se sincronizan en tiempo real.
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic('warning');
                  onDisconnect();
                }}
                style={{
                  width: '100%',
                  height: '46px',
                  borderRadius: '14px',
                  border: 'none',
                  backgroundColor: 'rgba(201, 74, 74, 0.12)',
                  color: 'var(--error-destructive)',
                  fontSize: '13.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                }}
              >
                <Unlink size={16} />
                <span>Desvincular dispositivos</span>
              </button>
            </div>
          ) : (
            <>
              {/* Role Switcher */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '6px',
                  backgroundColor: 'var(--surface-secondary)',
                  padding: '4px',
                  borderRadius: '14px',
                  marginBottom: '16px',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setTab('host');
                    onStartHosting();
                  }}
                  style={{
                    height: '36px',
                    borderRadius: '10px',
                    border: 'none',
                    backgroundColor: tab === 'host' ? 'var(--accent-primary)' : 'transparent',
                    color: tab === 'host' ? 'var(--bg-main)' : 'var(--text-primary)',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <Smartphone size={14} />
                  <span>Código del móvil</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setTab('join');
                  }}
                  style={{
                    height: '36px',
                    borderRadius: '10px',
                    border: 'none',
                    backgroundColor: tab === 'join' ? 'var(--accent-primary)' : 'transparent',
                    color: tab === 'join' ? 'var(--bg-main)' : 'var(--text-primary)',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <Monitor size={14} />
                  <span>Poner en PC</span>
                </button>
              </div>

              {tab === 'host' ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '12px' }}>
                  <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.45, margin: 0 }}>
                    Abre Nook en tu ordenador, pulsa <strong>Vincular</strong> e introduce este código único:
                  </p>

                  <div
                    style={{
                      width: '100%',
                      padding: '18px 16px',
                      borderRadius: '18px',
                      backgroundColor: 'var(--bg-main)',
                      border: '1.5px solid var(--accent-primary)',
                      fontSize: '34px',
                      fontWeight: 800,
                      letterSpacing: '0.16em',
                      color: 'var(--text-primary)',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {formatPairingCode(deviceCode)}
                  </div>

                  <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      style={{
                        flex: 1,
                        height: '42px',
                        borderRadius: '12px',
                        border: 'none',
                        backgroundColor: 'var(--surface-secondary)',
                        color: 'var(--accent-primary)',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                      }}
                    >
                      {copied ? <Check size={14} /> : <Copy size={14} />}
                      <span>{copied ? 'Copiado' : 'Copiar código'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        onRegenerateCode();
                      }}
                      style={{
                        flex: 1,
                        height: '42px',
                        borderRadius: '12px',
                        border: 'none',
                        backgroundColor: 'var(--surface-secondary)',
                        color: 'var(--text-primary)',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                      }}
                    >
                      <RefreshCw size={14} />
                      <span>Nuevo código</span>
                    </button>
                  </div>

                  <p style={{ fontSize: '11.5px', color: 'var(--accent-primary)', fontWeight: 700, margin: 0 }}>
                    {status === 'waiting'
                      ? 'Esperando conexión desde tu ordenador...'
                      : 'Activando canal seguro de vinculación...'}
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.45, margin: 0 }}>
                    Introduce el código de 6 dígitos que aparece en tu móvil para sincronizar entornos, notas, temporizador y Flip-to-Focus:
                  </p>

                  <input
                    type="text"
                    inputMode="numeric"
                    autoFocus
                    value={formatPairingCode(codeInput)}
                    onChange={(e) => setCodeInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && cleanDigits.length === 6) {
                        onConnectWithCode(cleanDigits);
                      }
                    }}
                    placeholder="000 000"
                    style={{
                      width: '100%',
                      height: '56px',
                      borderRadius: '16px',
                      backgroundColor: 'var(--bg-main)',
                      border: '1.5px solid var(--accent-primary)',
                      textAlign: 'center',
                      fontSize: '26px',
                      fontWeight: 800,
                      letterSpacing: '0.18em',
                      color: 'var(--text-primary)',
                      outline: 'none',
                      fontFamily: 'inherit',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  />

                  <button
                    type="button"
                    disabled={cleanDigits.length !== 6 || status === 'connecting'}
                    onClick={() => {
                      triggerHaptic('medium');
                      onConnectWithCode(cleanDigits);
                    }}
                    style={{
                      width: '100%',
                      height: '48px',
                      borderRadius: '16px',
                      border: 'none',
                      backgroundColor: cleanDigits.length === 6 ? 'var(--accent-primary)' : 'var(--surface-secondary)',
                      color: cleanDigits.length === 6 ? 'var(--bg-main)' : 'var(--text-secondary)',
                      fontSize: '14px',
                      fontWeight: 700,
                      cursor: cleanDigits.length === 6 ? 'pointer' : 'not-allowed',
                    }}
                  >
                    {status === 'connecting' ? 'Conectando con el móvil...' : 'Vincular con móvil'}
                  </button>
                </div>
              )}

              {errorMsg && (
                <div
                  style={{
                    marginTop: '12px',
                    padding: '10px 12px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(217, 130, 43, 0.14)',
                    color: 'var(--text-primary)',
                    fontSize: '12px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '8px',
                    lineHeight: 1.4,
                  }}
                >
                  <AlertCircle size={15} color="var(--alert-warning)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{errorMsg}</span>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </ModalPortal>
  );
};
