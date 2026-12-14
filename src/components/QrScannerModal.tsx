import React, { useEffect, useRef, useState, useCallback } from 'react';
import jsQR from 'jsqr';
import { Camera, Image as ImageIcon, Radio, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import { ModalPortal } from './ModalPortal';
import { decodeEnvironmentQrPayload, type DecodedQrEnvironment } from '../utils/qrPayload';
import { triggerHaptic } from '../utils/haptics';

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEnvironmentScanned: (env: DecodedQrEnvironment) => void;
}

interface NdefReadingEvent extends Event {
  message: {
    records: Array<{ data?: DataView }>;
  };
}

interface NdefReaderLike {
  scan: () => Promise<void>;
  addEventListener: (type: 'reading', listener: (ev: NdefReadingEvent) => void) => void;
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({
  isOpen,
  onClose,
  onEnvironmentScanned,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<'camera' | 'nfc'>('camera');
  const [statusMsg, setStatusMsg] = useState<string>('Apunta con la cámara al código QR de tu escritorio');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [detectedName, setDetectedName] = useState<string | null>(null);

  const webNfcSupported = typeof window !== 'undefined' && 'NDEFReader' in window;

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  const handleDecodedRaw = useCallback(
    (raw: string) => {
      const parsed = decodeEnvironmentQrPayload(raw);
      const resolved: DecodedQrEnvironment = parsed || {
        name: raw.slice(0, 32) || 'Entorno QR',
        defaultDuration: 45,
        soundscape: 'rain',
        triggerAction: 'instant',
        icon: 'book',
      };
      triggerHaptic('success');
      stopCamera();
      setDetectedName(resolved.name);
      window.setTimeout(() => {
        onEnvironmentScanned(resolved);
        setDetectedName(null);
        onClose();
      }, 550);
    },
    [onClose, onEnvironmentScanned, stopCamera]
  );

  useEffect(() => {
    if (!isOpen || mode !== 'camera') {
      stopCamera();
      return;
    }

    let cancelled = false;

    const startCamera = async () => {
      setErrorMsg(null);
      setStatusMsg('Iniciando cámara trasera...');

      if (!navigator.mediaDevices?.getUserMedia) {
        setErrorMsg('Tu navegador no permite acceso a la cámara aquí (se necesita HTTPS o localhost). Puedes subir una foto del QR abajo.');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setStatusMsg('Escaneando código QR...');

        const tick = () => {
          if (cancelled) return;
          const video = videoRef.current;
          const canvas = canvasRef.current;
          if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
            const w = video.videoWidth;
            const h = video.videoHeight;
            if (w > 0 && h > 0) {
              canvas.width = w;
              canvas.height = h;
              const ctx = canvas.getContext('2d', { willReadFrequently: true });
              if (ctx) {
                ctx.drawImage(video, 0, 0, w, h);
                const imageData = ctx.getImageData(0, 0, w, h);
                const code = jsQR(imageData.data, w, h, { inversionAttempts: 'dontInvert' });
                if (code && code.data) {
                  handleDecodedRaw(code.data);
                  return;
                }
              }
            }
          }
          rafRef.current = requestAnimationFrame(tick);
        };

        rafRef.current = requestAnimationFrame(tick);
      } catch {
        setErrorMsg('No se pudo abrir la cámara. Comprueba los permisos del navegador o elige una foto del QR.');
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [isOpen, mode, handleDecodedRaw, stopCamera]);

  const handleStartNfcScan = async () => {
    setErrorMsg(null);
    if (!webNfcSupported) {
      setErrorMsg('Web NFC solo está disponible en Android Chrome sobre HTTPS. En iPhone o escritorio usa el escáner QR.');
      return;
    }
    try {
      setStatusMsg('Acerca el móvil a la etiqueta NFC de tu escritorio...');
      const NdefCtor = (window as unknown as { NDEFReader: new () => NdefReaderLike }).NDEFReader;
      const reader = new NdefCtor();
      await reader.scan();
      reader.addEventListener('reading', (event) => {
        const decoder = new TextDecoder();
        for (const rec of event.message.records) {
          if (rec.data) {
            const text = decoder.decode(rec.data);
            if (text) {
              handleDecodedRaw(text);
              return;
            }
          }
        }
      });
    } catch {
      setErrorMsg('Permiso NFC denegado o NFC desactivado en el teléfono.');
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current || document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        const data = ctx.getImageData(0, 0, img.width, img.height);
        const code = jsQR(data.data, img.width, img.height);
        if (code && code.data) {
          handleDecodedRaw(code.data);
        } else {
          setErrorMsg('No se detectó ningún código QR válido en esa imagen.');
        }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  if (!isOpen) return null;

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
        onClick={() => {
          stopCamera();
          onClose();
        }}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            width: '100%',
            backgroundColor: 'var(--surface-card)',
            borderTopLeftRadius: '28px',
            borderTopRightRadius: '28px',
            padding: '20px 20px calc(24px + env(safe-area-inset-bottom, 0px)) 20px',
            boxShadow: 'var(--shadow-elevated)',
            borderTop: 'var(--card-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
              Escanear QR o acercar NFC
            </h3>
            <button
              type="button"
              onClick={() => {
                stopCamera();
                onClose();
              }}
              aria-label="Cerrar escáner"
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

          {/* Mode Tabs */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '6px',
              backgroundColor: 'var(--surface-secondary)',
              padding: '4px',
              borderRadius: '14px',
            }}
          >
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setMode('camera');
                setErrorMsg(null);
              }}
              style={{
                padding: '9px',
                borderRadius: '10px',
                border: 'none',
                backgroundColor: mode === 'camera' ? 'var(--accent-primary)' : 'transparent',
                color: mode === 'camera' ? 'var(--bg-main)' : 'var(--text-primary)',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <Camera size={14} />
              <span>Cámara QR</span>
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setMode('nfc');
                handleStartNfcScan();
              }}
              style={{
                padding: '9px',
                borderRadius: '10px',
                border: 'none',
                backgroundColor: mode === 'nfc' ? 'var(--accent-primary)' : 'transparent',
                color: mode === 'nfc' ? 'var(--bg-main)' : 'var(--text-primary)',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <Radio size={14} />
              <span>Lector NFC</span>
            </button>
          </div>

          {/* Viewport Area */}
          {mode === 'camera' ? (
            <div
              style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '4 / 3',
                borderRadius: '18px',
                overflow: 'hidden',
                backgroundColor: '#111615',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <canvas ref={canvasRef} style={{ display: 'none' }} />

              {/* Scanning guide frame */}
              <div
                style={{
                  position: 'absolute',
                  width: '170px',
                  height: '170px',
                  border: '2px solid rgba(250, 249, 245, 0.85)',
                  borderRadius: '20px',
                  boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.35)',
                  pointerEvents: 'none',
                }}
              />

              {detectedName && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: 'rgba(18, 24, 22, 0.88)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FAF9F5',
                    gap: '8px',
                  }}
                >
                  <CheckCircle2 size={36} color="#68B0A0" />
                  <strong style={{ fontSize: '15px' }}>{detectedName}</strong>
                  <span style={{ fontSize: '12px', opacity: 0.8 }}>Iniciando sesión...</span>
                </div>
              )}
            </div>
          ) : (
            <div
              style={{
                padding: '28px 16px',
                borderRadius: '18px',
                backgroundColor: 'var(--surface-secondary)',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <Radio size={36} color="var(--accent-primary)" />
              <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
                {webNfcSupported ? 'Lector NFC activo' : 'NFC no disponible en este navegador'}
              </p>
              <p style={{ fontSize: '11.5px', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>
                {webNfcSupported
                  ? 'Acerca la parte trasera de tu Android a tu pegatina Nook.'
                  : 'Usa la pestaña Cámara QR o sube una foto del código QR de tu escritorio.'}
              </p>
            </div>
          )}

          {/* Status / Error */}
          {errorMsg ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                fontSize: '12px',
                color: 'var(--alert-warning)',
                lineHeight: 1.4,
              }}
            >
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>{errorMsg}</span>
            </div>
          ) : (
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', textAlign: 'center', margin: 0 }}>
              {statusMsg}
            </p>
          )}

          {/* Fallback: scan QR from gallery image */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            style={{ display: 'none' }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            style={{
              width: '100%',
              height: '44px',
              borderRadius: '14px',
              border: 'var(--card-border)',
              backgroundColor: 'var(--surface-secondary)',
              color: 'var(--text-primary)',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            <ImageIcon size={15} color="var(--accent-primary)" />
            <span>Leer código QR desde galería / foto</span>
          </button>
        </div>
      </div>
    </ModalPortal>
  );
};
