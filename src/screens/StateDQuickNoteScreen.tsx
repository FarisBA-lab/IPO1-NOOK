import React, { useState, useEffect } from 'react';
import { X, Check, ShieldCheck } from 'lucide-react';
import { ModalPortal } from '../components/ModalPortal';
import { triggerHaptic } from '../utils/haptics';

interface StateDQuickNoteScreenProps {
  environmentName?: string;
  onSaveNote: (text: string) => void;
  onCancel: () => void;
}

export const StateDQuickNoteScreen: React.FC<StateDQuickNoteScreenProps> = ({
  environmentName = 'Biblioteca General',
  onSaveNote,
  onCancel,
}) => {
  const [text, setText] = useState('Preguntar al profesor de IPO por la estructura del documento de prototipado y revisar las capturas');
  const [safeSeconds, setSafeSeconds] = useState(42);
  const [isShift, setIsShift] = useState(false);
  const [isNum, setIsNum] = useState(false);
  const [showSafeModal, setShowSafeModal] = useState(false);

  // Soft safe pause countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setSafeSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const safeFormatted = `0:${safeSeconds.toString().padStart(2, '0')}`;

  const handleKeyClick = (char: string) => {
    triggerHaptic('light');
    if (text.length < 280) {
      setText((prev) => prev + (isShift ? char.toUpperCase() : char.toLowerCase()));
      if (isShift) setIsShift(false);
    }
  };

  const handleBackspace = () => {
    triggerHaptic('light');
    setText((prev) => prev.slice(0, -1));
  };

  const handleSpace = () => {
    triggerHaptic('light');
    if (text.length < 280) setText((prev) => prev + ' ');
  };

  const handlePredictive = (word: string) => {
    triggerHaptic('light');
    if (text.length + word.length < 280) {
      setText((prev) => (prev.endsWith(' ') || prev === '' ? prev + word + ' ' : prev + ' ' + word + ' '));
    }
  };

  const handleSave = () => {
    triggerHaptic('success');
    onSaveNote(text.trim() || 'Nota rápida');
  };

  // Keyboard Rows
  const row1Letters = ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'];
  const row2Letters = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ñ'];
  const row3Letters = ['Z', 'X', 'C', 'V', 'B', 'N', 'M'];

  const row1Nums = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
  const row2Nums = ['@', '#', '$', '_', '&', '-', '+', '(', ')', '/'];
  const row3Nums = ['*', '"', "'", ':', ';', '!', '?'];

  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        background: 'var(--bg-screen, var(--bg-main))',
      }}
      className="animate-fade-in"
    >
      {/* Top Header & Editor */}
      <div style={{ padding: '12px 20px 0 20px' }}>
        {/* Banner superior: Dispositivo levantado permitido sin penalización */}
        <div
          style={{
            width: '100%',
            backgroundColor: 'var(--surface-secondary)',
            borderRadius: '16px',
            border: '1.5px solid var(--accent-primary)',
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '10px',
            boxShadow: 'var(--shadow-ambient)',
          }}
          className="animate-fade-in"
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--bg-main)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <ShieldCheck size={18} strokeWidth={2.4} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--text-primary)' }}>
                Dispositivo levantado permitido
              </span>
              <span
                style={{
                  fontSize: '9px',
                  fontWeight: 800,
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--bg-main)',
                  padding: '1px 6px',
                  borderRadius: '6px',
                  textTransform: 'uppercase',
                }}
              >
                Sin penalización
              </span>
            </div>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px', lineHeight: 1.3 }}>
              Estás en modo notas: puedes tener el teléfono en la mano para escribir sin que se reinicie tu tiempo de concentración.
            </p>
          </div>
        </div>

        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                onCancel();
              }}
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                backgroundColor: 'var(--surface-card)',
                border: 'var(--card-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'var(--text-primary)',
              }}
              aria-label="Cancelar"
            >
              <X size={16} />
            </button>
            <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Nota rápida manual
            </h2>
          </div>

          {/* Safe Pause Pill (Clickable) */}
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              setShowSafeModal(true);
            }}
            style={{
              padding: '5px 12px',
              borderRadius: '16px',
              backgroundColor: 'var(--surface-secondary)',
              color: 'var(--accent-primary)',
              fontSize: '11px',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              border: 'none',
              cursor: 'pointer',
            }}
            title="Toca para saber más sobre la pausa segura"
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                backgroundColor: 'var(--accent-primary)',
                animation: 'pulseSubtle 1s infinite',
              }}
            />
            <span>Pausa segura · {safeFormatted} ℹ</span>
          </button>
        </div>

        {/* Context subtitle */}
        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
          Se guardará en:{' '}
          <strong style={{ color: 'var(--accent-primary)' }}>
            {environmentName} (Min 14:20)
          </strong>
        </p>

        {/* Elevated Text Box (354 x 220 px) */}
        <div
          style={{
            width: '100%',
            backgroundColor: 'var(--surface-card)',
            borderRadius: 'var(--radius-card)',
            boxShadow: 'var(--shadow-ambient)',
            border: 'var(--card-border)',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            height: '150px',
          }}
        >
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={280}
            placeholder="Escribe lo que necesitas recordar..."
            style={{
              width: '100%',
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontSize: '15px',
              lineHeight: 1.45,
              fontWeight: 500,
              color: 'var(--text-primary)',
              resize: 'none',
              fontFamily: 'inherit',
            }}
          />

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderTop: '1px solid rgba(120, 120, 120, 0.15)',
              paddingTop: '10px',
              marginTop: '4px',
            }}
          >
            <span
              style={{
                padding: '3px 8px',
                borderRadius: '8px',
                backgroundColor: 'var(--surface-secondary)',
                color: 'var(--accent-primary)',
                fontSize: '10px',
                fontWeight: 700,
              }}
            >
              Sin penalización
            </span>

            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 500 }}>
              {text.length} / 280 caract.
            </span>
          </div>
        </div>

        {/* Save button above keyboard */}
        <button
          type="button"
          onClick={handleSave}
          style={{
            width: '100%',
            height: '46px',
            backgroundColor: 'var(--accent-primary)',
            color: 'var(--bg-main)',
            borderRadius: '16px',
            border: 'none',
            fontSize: '14px',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: 'var(--shadow-ambient)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            marginTop: '12px',
          }}
        >
          <Check size={16} strokeWidth={3} />
          <span>Guardar nota y girar el móvil</span>
        </button>
      </div>

      {/* Virtual QWERTY Spanish Keyboard anchored at bottom */}
      <div
        style={{
          width: '100%',
          backgroundColor: 'var(--surface-card)',
          borderTop: 'var(--card-border)',
          boxShadow: '0 -4px 20px rgba(0,0,0,0.06)',
          padding: '6px 4px 10px 4px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
        }}
      >
        {/* Predictive Suggestions Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-around',
            padding: '4px 8px',
            borderBottom: '1px solid rgba(120, 120, 120, 0.1)',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          {['de Figma', 'finales', 'mañana'].map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => handlePredictive(suggestion)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--accent-primary)',
                cursor: 'pointer',
                padding: '4px 10px',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: 700,
              }}
            >
              {suggestion}
            </button>
          ))}
        </div>

        {/* Row 1 */}
        <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
          {(isNum ? row1Nums : row1Letters).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => handleKeyClick(k)}
              style={{
                flex: 1,
                maxWidth: '36px',
                height: '42px',
                borderRadius: '7px',
                backgroundColor: 'var(--bg-main)',
                border: 'var(--card-border)',
                color: 'var(--text-primary)',
                fontSize: '16px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              }}
            >
              {isShift ? k.toUpperCase() : k.toLowerCase()}
            </button>
          ))}
        </div>

        {/* Row 2 */}
        <div style={{ display: 'flex', gap: '4px', justifyContent: 'center', padding: '0 10px' }}>
          {(isNum ? row2Nums : row2Letters).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => handleKeyClick(k)}
              style={{
                flex: 1,
                maxWidth: '36px',
                height: '42px',
                borderRadius: '7px',
                backgroundColor: 'var(--bg-main)',
                border: 'var(--card-border)',
                color: 'var(--text-primary)',
                fontSize: '16px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              }}
            >
              {isShift ? k.toUpperCase() : k.toLowerCase()}
            </button>
          ))}
        </div>

        {/* Row 3 */}
        <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
          <button
            type="button"
            onClick={() => setIsShift(!isShift)}
            style={{
              flex: 1.4,
              height: '42px',
              borderRadius: '7px',
              backgroundColor: isShift ? 'var(--accent-primary)' : 'var(--surface-secondary)',
              color: isShift ? 'var(--bg-main)' : 'var(--text-primary)',
              border: 'var(--card-border)',
              fontSize: '13px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            ⇧
          </button>

          {(isNum ? row3Nums : row3Letters).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => handleKeyClick(k)}
              style={{
                flex: 1,
                maxWidth: '36px',
                height: '42px',
                borderRadius: '7px',
                backgroundColor: 'var(--bg-main)',
                border: 'var(--card-border)',
                color: 'var(--text-primary)',
                fontSize: '16px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
              }}
            >
              {isShift ? k.toUpperCase() : k.toLowerCase()}
            </button>
          ))}

          <button
            type="button"
            onClick={handleBackspace}
            style={{
              flex: 1.4,
              height: '42px',
              borderRadius: '7px',
              backgroundColor: 'var(--surface-secondary)',
              color: 'var(--text-primary)',
              border: 'var(--card-border)',
              fontSize: '14px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            ⌫
          </button>
        </div>

        {/* Row 4: 123 / Space / Listo */}
        <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', padding: '0 4px' }}>
          <button
            type="button"
            onClick={() => setIsNum(!isNum)}
            style={{
              flex: 1.2,
              height: '42px',
              borderRadius: '7px',
              backgroundColor: isNum ? 'var(--accent-primary)' : 'var(--surface-secondary)',
              color: isNum ? 'var(--bg-main)' : 'var(--text-primary)',
              border: 'var(--card-border)',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {isNum ? 'ABC' : '123'}
          </button>

          <button
            type="button"
            onClick={handleSpace}
            style={{
              flex: 4,
              height: '42px',
              borderRadius: '7px',
              backgroundColor: 'var(--bg-main)',
              border: 'var(--card-border)',
              color: 'var(--text-secondary)',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            }}
          >
            espacio
          </button>

          <button
            type="button"
            onClick={handleSave}
            style={{
              flex: 1.5,
              height: '42px',
              borderRadius: '7px',
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--bg-main)',
              border: 'none',
              fontSize: '13px',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            Listo ✓
          </button>
        </div>
      </div>

      {/* Safe Pause Info Modal */}
      {showSafeModal && (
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
          onClick={() => setShowSafeModal(false)}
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
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                ¿Qué es la Pausa Segura?
              </h3>
              <button
                type="button"
                onClick={() => setShowSafeModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
              >
                <X size={20} />
              </button>
            </div>

            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '20px' }}>
              Para evitar romper tu concentración si necesitas apuntar una fórmula o duda en silencio en la biblioteca, la cuenta atrás de reinicio está <strong>suspendida</strong> mientras escribes tu nota. Al guardar o cancelar, volverás a tu sesión.
            </p>

            <button
              type="button"
              onClick={() => setShowSafeModal(false)}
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
              Continuar escribiendo
            </button>
          </div>
        </div>
        </ModalPortal>
      )}
    </div>
  );
};
