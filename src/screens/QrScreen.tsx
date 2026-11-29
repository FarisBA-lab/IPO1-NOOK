import React, { useState } from 'react';
import { ModalPortal } from '../components/ModalPortal';
import { NookIsotype, QrCodeVector } from '../assets/vectors';
import { ArrowLeft, Download, Printer, X } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';

interface QrScreenProps {
  onBack: () => void;
  onNavigateHome?: () => void;
  environmentName?: string;
}

export const QrScreen: React.FC<QrScreenProps> = ({
  onBack,
  onNavigateHome,
  environmentName = 'Sala de Estudio ESIIAB',
}) => {
  const [selectedAction, setSelectedAction] = useState<'instant' | 'preview'>('instant');
  const [downloadFeedback, setDownloadFeedback] = useState<string | null>(null);
  const [showPrintModal, setShowPrintModal] = useState(false);

  const handleExport = (format: string) => {
    triggerHaptic('success');
    setDownloadFeedback(`Generando ${format}...`);
    setTimeout(() => {
      setDownloadFeedback(`${format} descargado correctamente ✓`);
      setTimeout(() => setDownloadFeedback(null), 2500);
    }, 800);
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
            title="Volver"
          >
            <ArrowLeft size={18} />
          </button>
          <h1 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-primary)' }}>
            Código QR
          </h1>
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              if (onNavigateHome) onNavigateHome();
              else onBack();
            }}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
            title="Volver a Inicio"
            aria-label="Volver a Inicio"
          >
            <NookIsotype />
          </button>
        </div>

        {/* Central QR Display Card */}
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
            marginBottom: '20px',
          }}
        >
          <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '14px' }}>
            {environmentName}
          </p>

          {/* QR vector (Clickable to preview printable sheet) */}
          <div
            onClick={() => {
              triggerHaptic('light');
              setShowPrintModal(true);
            }}
            style={{ cursor: 'pointer' }}
            title="Toca para ver plantilla de impresión"
          >
            <QrCodeVector size={168} />
          </div>

          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '16px', marginBottom: '12px' }}>
            Exportar para imprimir o guardar
          </p>

          {/* Export buttons: PNG, SVG, PDF A4 */}
          <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
            {['PNG', 'SVG', 'PDF A4'].map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => handleExport(fmt)}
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
                  gap: '4px',
                }}
              >
                <Download size={13} />
                <span>{fmt}</span>
              </button>
            ))}
          </div>

          {downloadFeedback && (
            <div
              style={{
                marginTop: '12px',
                padding: '6px 14px',
                borderRadius: '12px',
                backgroundColor: 'rgba(46, 107, 94, 0.12)',
                color: 'var(--accent-primary)',
                fontSize: '11px',
                fontWeight: 700,
                textAlign: 'center',
                width: '100%',
              }}
              className="animate-fade-in"
            >
              {downloadFeedback}
            </div>
          )}
        </div>

        {/* Action on Scan */}
        <div>
          <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '10px' }}>
            Acción al escanear el código
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {/* Option 1: Instant Start */}
            <div
              onClick={() => {
                triggerHaptic('light');
                setSelectedAction('instant');
              }}
              style={{
                backgroundColor: 'var(--surface-card)',
                borderRadius: 'var(--radius-card)',
                boxShadow: 'var(--shadow-ambient)',
                border: selectedAction === 'instant' ? '2px solid var(--accent-primary)' : 'var(--card-border)',
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    border: '2px solid var(--accent-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {selectedAction === 'instant' && (
                    <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: 'var(--accent-primary)' }} />
                  )}
                </div>
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    Iniciar sesión al instante
                  </h4>
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    Arranca la cuenta atrás sin tocar menús
                  </p>
                </div>
              </div>
              {selectedAction === 'instant' && (
                <span
                  style={{
                    padding: '3px 8px',
                    borderRadius: '8px',
                    backgroundColor: 'var(--surface-secondary)',
                    color: 'var(--accent-primary)',
                    fontSize: '10px',
                    fontWeight: 800,
                  }}
                >
                  Elegido
                </span>
              )}
            </div>

            {/* Option 2: Open Preview */}
            <div
              onClick={() => {
                triggerHaptic('light');
                setSelectedAction('preview');
              }}
              style={{
                backgroundColor: 'var(--surface-card)',
                borderRadius: 'var(--radius-card)',
                boxShadow: 'var(--shadow-ambient)',
                border: selectedAction === 'preview' ? '2px solid var(--accent-primary)' : 'var(--card-border)',
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    border: '2px solid var(--accent-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {selectedAction === 'preview' && (
                    <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: 'var(--accent-primary)' }} />
                  )}
                </div>
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    Abrir solo la vista previa
                  </h4>
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    Permite revisar herramientas antes de empezar
                  </p>
                </div>
              </div>
              {selectedAction === 'preview' && (
                <span
                  style={{
                    padding: '3px 8px',
                    borderRadius: '8px',
                    backgroundColor: 'var(--surface-secondary)',
                    color: 'var(--accent-primary)',
                    fontSize: '10px',
                    fontWeight: 800,
                  }}
                >
                  Elegido
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div style={{ paddingTop: '16px' }}>
        <button
          type="button"
          onClick={() => {
            triggerHaptic('success');
            onBack();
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
          }}
        >
          Guardar vinculación QR
        </button>
      </div>

      {/* Printable Sheet Modal */}
      {showPrintModal && (
        <ModalPortal>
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
                  Plantilla de Pegatina para Escritorio
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPrintModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
              >
                <X size={20} />
              </button>
            </div>

            <div
              style={{
                border: '2px dashed var(--accent-primary)',
                borderRadius: '16px',
                padding: '16px',
                textAlign: 'center',
                backgroundColor: 'var(--surface-secondary)',
                marginBottom: '16px',
              }}
            >
              <QrCodeVector size={120} />
              <p style={{ fontSize: '12px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '8px' }}>
                nook · {environmentName}
              </p>
              <p style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Recortar por la línea de puntos y pegar en la mesa de estudio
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
              Imprimir plantilla
            </button>
          </div>
        </div>
        </ModalPortal>
      )}
    </div>
  );
};

export default QrScreen;
