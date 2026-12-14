import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { ModalPortal } from '../components/ModalPortal';
import { NookIsotype } from '../assets/vectors';
import { ArrowLeft, Download, Printer, X, Copy, Check, QrCode, Radio } from 'lucide-react';
import { getEnvTriggers, type Environment } from '../types';
import { encodeEnvironmentQrPayload } from '../utils/qrPayload';
import { triggerHaptic } from '../utils/haptics';

interface QrScreenProps {
  onBack: () => void;
  onNavigateHome?: () => void;
  onSwitchToNfc?: () => void;
  environment: Environment;
  onUpdateAction?: (action: 'instant' | 'preview') => void;
}

export const QrScreen: React.FC<QrScreenProps> = ({
  onBack,
  onNavigateHome,
  onSwitchToNfc,
  environment,
  onUpdateAction,
}) => {
  const { hasNfc } = getEnvTriggers(environment);
  const [selectedAction, setSelectedAction] = useState<'instant' | 'preview'>(environment.triggerAction || 'instant');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrSvg, setQrSvg] = useState<string>('');
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);

  const payload = encodeEnvironmentQrPayload({
    id: environment.id,
    name: environment.name,
    defaultDuration: environment.defaultDuration,
    soundscape: environment.soundscape,
    triggerAction: selectedAction,
    trigger: environment.trigger,
    icon: environment.icon,
  });

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(payload, {
      width: 512,
      margin: 2,
      color: { dark: '#1D2321', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});

    QRCode.toString(payload, {
      type: 'svg',
      margin: 2,
      color: { dark: '#1D2321', light: '#FFFFFF' },
    })
      .then((svg) => {
        if (active) setQrSvg(svg);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [payload]);

  const slug =
    environment.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'entorno';

  const handleDownloadPng = () => {
    if (!qrDataUrl) return;
    triggerHaptic('success');
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `nook-qr-${slug}-${environment.id.slice(-6)}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setDownloadFeedback('QR único descargado en PNG');
    setTimeout(() => setDownloadFeedback(null), 2500);
  };

  const handleDownloadSvg = () => {
    if (!qrSvg) return;
    triggerHaptic('success');
    const blob = new Blob([qrSvg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nook-qr-${slug}-${environment.id.slice(-6)}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setDownloadFeedback('QR único descargado en SVG');
    setTimeout(() => setDownloadFeedback(null), 2500);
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
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px',
          }}
        >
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
            Código QR único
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
        {hasNfc && onSwitchToNfc && (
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
              <QrCode size={14} />
              <span>Código QR</span>
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onSwitchToNfc();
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
              <Radio size={14} />
              <span>Etiqueta NFC</span>
            </button>
          </div>
        )}

        {/* Central Real QR Display Card */}
        <div
          style={{
            backgroundColor: 'var(--surface-card)',
            borderRadius: 'var(--radius-card)',
            boxShadow: 'var(--shadow-ambient)',
            border: 'var(--card-border)',
            padding: '20px 16px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginBottom: '18px',
          }}
        >
          <p style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '4px' }}>
            {environment.name}
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
              {environment.defaultDuration} min
            </span>
            <span style={{ fontSize: '10.5px', fontWeight: 700, color: 'var(--accent-primary)', backgroundColor: 'var(--surface-secondary)', padding: '2px 8px', borderRadius: '8px', fontFamily: 'monospace' }}>
              ID: {environment.id.slice(-8)}
            </span>
          </div>

          <div
            onClick={() => {
              triggerHaptic('light');
              setShowPrintModal(true);
            }}
            style={{
              cursor: 'pointer',
              padding: '10px',
              backgroundColor: '#FFFFFF',
              borderRadius: '16px',
              boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
            }}
            title="Toca para ver plantilla imprimible"
          >
            {qrDataUrl ? (
              <img src={qrDataUrl} alt={`Código QR único para ${environment.name}`} style={{ width: 184, height: 184, display: 'block' }} />
            ) : (
              <div style={{ width: 184, height: 184 }} />
            )}
          </div>

          <p style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '14px', marginBottom: '10px', textAlign: 'center' }}>
            Escaneable con la cámara del móvil o con el lector integrado de Nook
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', width: '100%' }}>
            <button
              type="button"
              onClick={handleDownloadPng}
              style={{
                height: '38px',
                borderRadius: '12px',
                backgroundColor: 'var(--surface-secondary)',
                color: 'var(--accent-primary)',
                border: 'none',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
              }}
            >
              <Download size={13} />
              <span>PNG</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              style={{
                height: '38px',
                borderRadius: '12px',
                backgroundColor: 'var(--surface-secondary)',
                color: 'var(--accent-primary)',
                border: 'none',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
              }}
            >
              <Download size={13} />
              <span>SVG</span>
            </button>
            <button
              type="button"
              onClick={() => setShowPrintModal(true)}
              style={{
                height: '38px',
                borderRadius: '12px',
                backgroundColor: 'var(--surface-secondary)',
                color: 'var(--accent-primary)',
                border: 'none',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
              }}
            >
              <Printer size={13} />
              <span>Imprimir</span>
            </button>
            <button
              type="button"
              onClick={handleCopyPayload}
              style={{
                height: '38px',
                borderRadius: '12px',
                backgroundColor: 'var(--surface-secondary)',
                color: 'var(--accent-primary)',
                border: 'none',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
              }}
            >
              {copiedLink ? <Check size={13} /> : <Copy size={13} />}
              <span>{copiedLink ? 'Copiado' : 'Enlace'}</span>
            </button>
          </div>

          {downloadFeedback && (
            <p style={{ marginTop: '10px', fontSize: '11.5px', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: 0 }}>
              {downloadFeedback}
            </p>
          )}
        </div>

        {/* Action on Scan */}
        <div>
          <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '10px' }}>
            Acción codificada en este QR
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {(
              [
                { id: 'instant', title: 'Iniciar sesión al instante', desc: 'Arranca la cuenta atrás nada más escanearlo' },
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

      {/* Done Button */}
      <div style={{ paddingTop: '16px' }}>
        <button
          type="button"
          onClick={() => {
            triggerHaptic('success');
            if (onNavigateHome) onNavigateHome();
            else onBack();
          }}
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
          Listo, volver a Inicio
        </button>
      </div>

      {/* Printable Sheet Modal */}
      {showPrintModal && (
        <ModalPortal>
          <div
            className="modal-backdrop-full"
            style={{ position: 'absolute', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
            onClick={() => setShowPrintModal(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                backgroundColor: 'var(--surface-card)',
                borderTopLeftRadius: '28px',
                borderTopRightRadius: '28px',
                padding: '24px',
                boxShadow: 'var(--shadow-elevated)',
                border: 'var(--card-border)',
              }}
              className="animate-fade-in"
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Printer size={18} color="var(--accent-primary)" />
                  <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                    Pegatina para escritorio
                  </h3>
                </div>
                <button type="button" onClick={() => setShowPrintModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                  <X size={20} />
                </button>
              </div>

              <div
                style={{
                  border: '2px dashed var(--accent-primary)',
                  borderRadius: '16px',
                  padding: '16px',
                  textAlign: 'center',
                  backgroundColor: '#FFFFFF',
                  marginBottom: '16px',
                }}
              >
                {qrDataUrl && <img src={qrDataUrl} alt="QR imprimible" style={{ width: 150, height: 150, margin: '0 auto', display: 'block' }} />}
                <p style={{ fontSize: '13px', fontWeight: 800, color: '#1D2321', marginTop: '8px' }}>
                  Nook · {environment.name}
                </p>
                <p style={{ fontSize: '10.5px', color: '#5A6562', marginTop: '2px' }}>
                  Escanea para iniciar ({environment.defaultDuration} min) · ID {environment.id.slice(-8)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic('success');
                  window.print?.();
                  setShowPrintModal(false);
                }}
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
                Imprimir pegatina
              </button>
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  );
};

export default QrScreen;
