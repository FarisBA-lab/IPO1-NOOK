import React, { useState } from 'react';
import { NookIsotype, NfcWavesIllustration } from '../assets/vectors';
import { ArrowLeft, CheckCircle2, AlertCircle, Copy, Check, Radio, QrCode } from 'lucide-react';
import { getEnvTriggers, type Environment } from '../types';
import { encodeEnvironmentQrPayload } from '../utils/qrPayload';
import { triggerHaptic } from '../utils/haptics';

interface NfcScreenProps {
  onBack: () => void;
  onNavigateHome?: () => void;
  onSwitchToQr?: () => void;
  environment: Environment;
  onUpdateAction?: (action: 'instant' | 'preview') => void;
}

interface NdefReadingEvent extends Event {
  message: {
    records: Array<{ data?: DataView }>;
  };
}

interface NdefReaderLike {
  write: (data: { records: Array<{ recordType: string; data: string }> }) => Promise<void>;
  scan: () => Promise<void>;
  addEventListener: (type: 'reading', listener: (ev: NdefReadingEvent) => void) => void;
}

export const NfcScreen: React.FC<NfcScreenProps> = ({
  onBack,
  onNavigateHome,
  onSwitchToQr,
  environment,
  onUpdateAction,
}) => {
  const { hasQr } = getEnvTriggers(environment);
  const [selectedAction, setSelectedAction] = useState<'instant' | 'preview'>(environment.triggerAction || 'instant');
  const [status, setStatus] = useState<'idle' | 'writing' | 'verifying' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState<string>('Toca abajo y acerca tu pegatina NFC a la parte trasera del móvil.');
  const [copiedLink, setCopiedLink] = useState(false);

  const webNfcSupported = typeof window !== 'undefined' && 'NDEFReader' in window;
  const payload = encodeEnvironmentQrPayload({
    id: environment.id,
    name: environment.name,
    defaultDuration: environment.defaultDuration,
    soundscape: environment.soundscape,
    triggerAction: selectedAction,
    trigger: environment.trigger,
    icon: environment.icon,
  });

  const handleRealNfcWrite = async () => {
    triggerHaptic('medium');
    if (!webNfcSupported) {
      setStatus('error');
      setMessage(
        'La escritura directa Web NFC solo funciona en Android Chrome sobre HTTPS. En iPhone o PC puedes copiar el enlace único de abajo y grabarlo con NFC Tools, o usar un Código QR.'
      );
      return;
    }

    try {
      setStatus('writing');
      setMessage('Acerca la parte trasera del teléfono a la etiqueta NFC...');
      const NdefCtor = (window as unknown as { NDEFReader: new () => NdefReaderLike }).NDEFReader;
      const writer = new NdefCtor();
      const recordType = payload.startsWith('http') ? 'url' : 'text';
      await writer.write({
        records: [{ recordType, data: payload }],
      });
      triggerHaptic('success');
      setStatus('success');
      setMessage(`Etiqueta NFC grabada correctamente para «${environment.name}». Ya puedes acercar el móvil para abrirla.`);
    } catch {
      setStatus('error');
      setMessage('No se pudo grabar la etiqueta NFC. Comprueba que el NFC esté activado y la etiqueta no esté bloqueada.');
    }
  };

  const handleVerifyNfc = async () => {
    if (!webNfcSupported) return;
    triggerHaptic('light');
    try {
      setStatus('verifying');
      setMessage('Acerca la etiqueta recién grabada para comprobar que responde...');
      const NdefCtor = (window as unknown as { NDEFReader: new () => NdefReaderLike }).NDEFReader;
      const reader = new NdefCtor();
      await reader.scan();
      reader.addEventListener('reading', (event) => {
        const decoder = new TextDecoder();
        for (const rec of event.message.records) {
          if (rec.data) {
            const raw = decoder.decode(rec.data);
            if (raw.includes(environment.id) || raw.includes(encodeURIComponent(environment.name))) {
              triggerHaptic('success');
              setStatus('success');
              setMessage(`Lectura verificada: la pegatina apunta exactamente a «${environment.name}».`);
              return;
            }
          }
        }
        setStatus('success');
        setMessage('Etiqueta leída correctamente.');
      });
    } catch {
      setStatus('error');
      setMessage('No se pudo iniciar la verificación NFC.');
    }
  };

  const handleCopyPayload = () => {
    triggerHaptic('light');
    navigator.clipboard?.writeText(payload).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  return (
    <div
      style={{
        flex: 1,
        padding: '16px 20px 24px 20px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        position: 'relative',
      }}
      className="animate-fade-in"
    >
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onBack();
            }}
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              backgroundColor: 'var(--surface-card)',
              border: 'var(--card-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--text-primary)',
              boxShadow: 'var(--shadow-ambient)',
            }}
            aria-label="Volver"
          >
            <ArrowLeft size={18} />
          </button>
          <h1 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-primary)' }}>
            Etiqueta NFC única
          </h1>
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              if (onNavigateHome) onNavigateHome();
              else onBack();
            }}
            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'flex', alignItems: 'center' }}
            aria-label="Volver a Inicio"
          >
            <NookIsotype />
          </button>
        </div>

        {/* Dual QR + NFC Switcher when space supports both */}
        {hasQr && onSwitchToQr && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '6px',
              backgroundColor: 'var(--surface-card)',
              padding: '4px',
              borderRadius: '14px',
              border: 'var(--card-border)',
              marginBottom: '14px',
            }}
          >
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onSwitchToQr();
              }}
              style={{
                height: '34px',
                borderRadius: '10px',
                border: 'none',
                backgroundColor: 'transparent',
                color: 'var(--text-secondary)',
                fontSize: '12px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                cursor: 'pointer',
              }}
            >
              <QrCode size={14} />
              <span>Código QR</span>
            </button>
            <button
              type="button"
              style={{
                height: '34px',
                borderRadius: '10px',
                border: 'none',
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--bg-main)',
                fontSize: '12px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                cursor: 'default',
              }}
            >
              <Radio size={14} />
              <span>Etiqueta NFC</span>
            </button>
          </div>
        )}

        {/* Main NFC Card */}
        <div
          style={{
            backgroundColor: 'var(--surface-card)',
            borderRadius: 'var(--radius-card)',
            boxShadow: 'var(--shadow-ambient)',
            border: 'var(--card-border)',
            padding: '20px 18px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: '10px',
            marginBottom: '16px',
          }}
        >
          <NfcWavesIllustration />

          <h3 style={{ fontSize: '15.5px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
            {environment.name}
          </h3>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
              {environment.defaultDuration} min
            </span>
            <span
              style={{
                fontSize: '10.5px',
                fontWeight: 700,
                color: 'var(--accent-primary)',
                backgroundColor: 'var(--surface-secondary)',
                padding: '2px 8px',
                borderRadius: '8px',
                fontFamily: 'monospace',
              }}
            >
              ID: {environment.id.slice(-8)}
            </span>
          </div>

          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.45 }}>
            {message}
          </p>

          {status === 'success' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-primary)', fontSize: '12px', fontWeight: 700 }}>
              <CheckCircle2 size={16} />
              <span>Etiqueta lista para usar</span>
            </div>
          )}

          {status === 'error' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--alert-warning)', fontSize: '12px', fontWeight: 700 }}>
              <AlertCircle size={16} />
              <span>Alternativa: copia el enlace único o usa QR</span>
            </div>
          )}

          {/* Copy unique NDEF URL for iPhone / NFC Tools */}
          <div style={{ display: 'flex', gap: '8px', width: '100%', marginTop: '6px' }}>
            <button
              type="button"
              onClick={handleCopyPayload}
              style={{
                flex: 1,
                height: '38px',
                borderRadius: '12px',
                backgroundColor: 'var(--surface-secondary)',
                color: 'var(--accent-primary)',
                border: 'none',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              {copiedLink ? <Check size={14} /> : <Copy size={14} />}
              <span>{copiedLink ? 'Enlace NFC copiado' : 'Copiar enlace NFC único'}</span>
            </button>

            {webNfcSupported && status === 'success' && (
              <button
                type="button"
                onClick={handleVerifyNfc}
                style={{
                  height: '38px',
                  padding: '0 12px',
                  borderRadius: '12px',
                  backgroundColor: 'var(--surface-secondary)',
                  color: 'var(--accent-primary)',
                  border: 'none',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                <Radio size={14} />
                <span>Probar</span>
              </button>
            )}
          </div>
        </div>

        {/* Action on NFC Tap */}
        <div>
          <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '10px' }}>
            Acción al acercar el móvil
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {(
              [
                { id: 'instant', title: 'Iniciar sesión al instante', desc: 'Arranca la cuenta atrás nada más tocar la pegatina' },
                { id: 'preview', title: 'Abrir vista previa', desc: 'Permite revisar duración y sonido antes de empezar' },
              ] as const
            ).map((opt) => (
              <div
                key={opt.id}
                onClick={() => {
                  triggerHaptic('light');
                  setSelectedAction(opt.id);
                  onUpdateAction?.(opt.id);
                }}
                style={{
                  backgroundColor: 'var(--surface-card)',
                  borderRadius: 'var(--radius-card)',
                  boxShadow: 'var(--shadow-ambient)',
                  border: selectedAction === opt.id ? '2px solid var(--accent-primary)' : 'var(--card-border)',
                  padding: '13px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  cursor: 'pointer',
                }}
              >
                <div
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    border: '2px solid var(--accent-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {selectedAction === opt.id && (
                    <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: 'var(--accent-primary)' }} />
                  )}
                </div>
                <div>
                  <h4 style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)' }}>{opt.title}</h4>
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>{opt.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '16px' }}>
        <button
          type="button"
          onClick={handleRealNfcWrite}
          style={{
            width: '100%',
            height: '52px',
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--bg-main)',
            borderRadius: 'var(--radius-card)',
            border: 'none',
            fontSize: '15px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: 'var(--shadow-ambient)',
          }}
        >
          {status === 'writing'
            ? 'Acerca la etiqueta NFC...'
            : status === 'verifying'
            ? 'Esperando lectura...'
            : 'Grabar etiqueta NFC ahora'}
        </button>

        <button
          type="button"
          onClick={() => {
            triggerHaptic('light');
            if (onNavigateHome) onNavigateHome();
            else onBack();
          }}
          style={{
            width: '100%',
            height: '42px',
            backgroundColor: 'transparent',
            color: 'var(--text-secondary)',
            borderRadius: '14px',
            border: 'none',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Volver a Inicio
        </button>
      </div>
    </div>
  );
};

export default NfcScreen;
