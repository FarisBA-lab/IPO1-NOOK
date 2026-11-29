import React, { useState } from 'react';
import { ModalPortal } from '../components/ModalPortal';
import { NookIsotype, NfcWavesIllustration } from '../assets/vectors';
import { ArrowLeft, CheckCircle2, Radio, X } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';

interface NfcScreenProps {
  onBack: () => void;
  onNavigateHome?: () => void;
}

export const NfcScreen: React.FC<NfcScreenProps> = ({ onBack, onNavigateHome }) => {
  const [selectedAction, setSelectedAction] = useState<'instant' | 'preview'>('instant');
  const isLinked = true;
  const [showWritingModal, setShowWritingModal] = useState(false);
  const [writeSuccess, setWriteSuccess] = useState(false);

  const handleSimulateWrite = () => {
    triggerHaptic('medium');
    setShowWritingModal(true);
    setWriteSuccess(false);

    setTimeout(() => {
      triggerHaptic('success');
      setWriteSuccess(true);
      setTimeout(() => {
        setShowWritingModal(false);
        setWriteSuccess(false);
      }, 2000);
    }, 1800);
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
            Etiqueta NFC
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

        {/* Top NFC Guidance Card (Clickable to write) */}
        <div
          onClick={handleSimulateWrite}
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
            cursor: 'pointer',
          }}
          title="Toca para simular escritura NFC"
        >
          <NfcWavesIllustration />
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '12px' }}>
            Enlazar pegatina física
          </h3>

          <div style={{ width: '100%', marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {/* Step 1 */}
            <div
              style={{
                padding: '10px 14px',
                borderRadius: '12px',
                backgroundColor: 'var(--surface-secondary)',
                fontSize: '12px',
                color: 'var(--text-primary)',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--bg-main)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '10px',
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                1
              </span>
              <span>Adhiere la etiqueta NFC en tu escritorio</span>
            </div>

            {/* Step 2 */}
            <div
              style={{
                padding: '10px 14px',
                borderRadius: '12px',
                backgroundColor: 'var(--surface-secondary)',
                fontSize: '12px',
                color: 'var(--text-primary)',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--bg-main)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '10px',
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                2
              </span>
              <span>Acerca la parte superior trasera de tu móvil</span>
            </div>
          </div>

          <div
            style={{
              marginTop: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              color: 'var(--accent-primary)',
              fontSize: '12px',
              fontWeight: 700,
            }}
          >
            <CheckCircle2 size={16} />
            <span>{isLinked ? 'Etiqueta NFC vinculada correctamente' : 'Esperando etiqueta...'}</span>
          </div>
        </div>

        {/* Action on Tap */}
        <div>
          <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '10px' }}>
            Acción al acercar el móvil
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
                    Sin mirar pantallas ni configurar temporizadores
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
                    Para ajustar tiempo antes de concentrarte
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
          Guardar vinculación NFC
        </button>
      </div>

      {/* NFC Write Simulator Modal */}
      {showWritingModal && (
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
          onClick={() => setShowWritingModal(false)}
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
              textAlign: 'center',
            }}
            className="animate-fade-in"
          >
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' }}>
              <button
                type="button"
                onClick={() => setShowWritingModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
              >
                <X size={20} />
              </button>
            </div>

            <Radio size={48} color="var(--accent-primary)" style={{ margin: '0 auto 12px auto' }} />

            <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '8px' }}>
              {writeSuccess ? '¡Pegatina NFC Enlazada!' : 'Escribiendo en Pegatina NFC...'}
            </h3>

            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              {writeSuccess
                ? 'Registro NDEF grabado con identificador nook://env/biblioteca. Ya puedes apoyar el teléfono para concentrarte.'
                : 'Mantén el teléfono pegado a la etiqueta adhesiva NFC...'}
            </p>

            <div
              style={{
                padding: '10px 16px',
                borderRadius: '12px',
                backgroundColor: 'var(--surface-secondary)',
                color: 'var(--accent-primary)',
                fontSize: '12px',
                fontWeight: 700,
                display: 'inline-block',
              }}
            >
              Payload: nook://env/biblioteca-general
            </div>
          </div>
        </div>
        </ModalPortal>
      )}
    </div>
  );
};

export default NfcScreen;
