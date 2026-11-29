import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, CheckCircle2, ArrowRight, RotateCcw, Eye, Sparkles } from 'lucide-react';
import type { DaltonismType } from '../types';
import { triggerHaptic } from '../utils/haptics';

interface IshiharaTestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyProfile: (profile: DaltonismType) => void;
  currentProfile?: DaltonismType;
}

interface TestQuestion {
  id: number;
  title: string;
  subtitle: string;
  imageSrc: string;
  options: { label: string; value: string }[];
}

const QUESTIONS: TestQuestion[] = [
  {
    id: 1,
    title: 'Lámina 1: Placa de Demostración Universal (Nº 1)',
    subtitle: 'Esta lámina de control debe ser legible por la mayoría de observadores salvo acromatopsia severa.',
    imageSrc: '/ishihara/plate1_12.svg',
    options: [
      { label: 'Veo claramente el número 12', value: '12' },
      { label: 'Veo el número 21', value: '21' },
      { label: 'No distingo ningún número', value: 'none' },
    ],
  },
  {
    id: 2,
    title: 'Lámina 2: Transformación Rojo-Verde (Nº 9)',
    subtitle: 'Evalúa la discriminación en el eje rojo-verde (conos L y M).',
    imageSrc: '/ishihara/plate2_74.svg',
    options: [
      { label: 'Veo el número 74', value: '74' },
      { label: 'Veo el número 21', value: '21' },
      { label: 'No distingo ningún número', value: 'none' },
    ],
  },
  {
    id: 3,
    title: 'Lámina 3: Desaparición Rojo-Verde (Nº 11)',
    subtitle: 'Sensibilidad cromática en tonos anaranjados sobre fondo verde oliva.',
    imageSrc: '/ishihara/plate3_6.png',
    options: [
      { label: 'Veo claramente el número 6', value: '6' },
      { label: 'Veo vagamente un número 9', value: '9' },
      { label: 'No veo ningún número (solo puntos)', value: 'none' },
    ],
  },
  {
    id: 4,
    title: 'Lámina 4: Diagnóstico Protan / Deutan (Nº 23)',
    subtitle: 'Diferencia entre deficiencia al rojo (protanopía) y deficiencia al verde (deuteranopía).',
    imageSrc: '/ishihara/plate4_42.png',
    options: [
      { label: 'Veo el número 42 completo', value: '42' },
      { label: 'Veo solo el número 2', value: '2' },
      { label: 'Veo solo el número 4', value: '4' },
      { label: 'No distingo ningún número', value: 'none' },
    ],
  },
  {
    id: 5,
    title: 'Lámina 5: Discriminación Azul-Amarillo (Tritanopía)',
    subtitle: 'Evalúa la sensibilidad del cono S (longitudes de onda cortas) con luminancia equilibrada.',
    imageSrc: '/ishihara/plate5_tritan_29.png',
    options: [
      { label: 'Veo claramente el número 29', value: '29' },
      { label: 'Veo vagamente un número 70', value: '70' },
      { label: 'No veo ningún número (solo puntos)', value: 'none' },
    ],
  },
];

// Renders a genuine clinical Ishihara / pseudoisochromatic plate
const IshiharaPlateView: React.FC<{ imageSrc: string; title: string }> = ({
  imageSrc,
  title,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '10px 0',
      }}
    >
      <div
        style={{
          width: 204,
          height: 204,
          borderRadius: '50%',
          overflow: 'hidden',
          backgroundColor: '#FFFFFF',
          boxShadow: '0 8px 24px rgba(0,0,0,0.12), inset 0 0 12px rgba(0,0,0,0.05)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          padding: '4px',
        }}
      >
        <img
          src={imageSrc}
          alt={title}
          draggable={false}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            display: 'block',
            userSelect: 'none',
          }}
        />
      </div>
      <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '8px', fontWeight: 600 }}>
        Observa a 40-50 cm bajo iluminación uniforme
      </p>
    </div>
  );
};

export const IshiharaTestModal: React.FC<IshiharaTestModalProps> = ({
  isOpen,
  onClose,
  onApplyProfile,
  currentProfile: _currentProfile,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [testCompleted, setTestCompleted] = useState<boolean>(false);
  const [diagnosedProfile, setDiagnosedProfile] = useState<DaltonismType>('none');

  if (!isOpen) return null;

  const q = QUESTIONS[currentStep];

  const handleSelectOption = (value: string) => {
    triggerHaptic('light');
    const newAnswers = { ...answers, [q.id]: value };
    setAnswers(newAnswers);

    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      evaluateResults(newAnswers);
    }
  };

  const evaluateResults = (userAnswers: Record<number, string>) => {
    // Decision tree based on standard ophthalmological Ishihara evaluation:
    const p1 = userAnswers[1]; // 12 (control)
    const p2 = userAnswers[2]; // 74 vs 21 vs none
    const p3 = userAnswers[3]; // 6 vs 9 vs none
    const p4 = userAnswers[4]; // 42 vs 2 (protan) vs 4 (deutan) vs none
    const p5 = userAnswers[5]; // 29 vs 70 vs none

    let result: DaltonismType = 'none';

    if (p1 === 'none' || (p2 === 'none' && p3 === 'none' && p4 === 'none' && p5 === 'none')) {
      result = 'achromatopsia';
    } else if (p4 === '2') {
      result = 'protanopia';
    } else if (p4 === '4') {
      result = 'deuteranopia';
    } else if (p2 === '21' || p2 === 'none' || p3 === 'none' || p3 === '9') {
      result = p4 === 'none' ? 'protanopia' : 'deuteranopia';
    } else if (p5 === 'none' || p5 === '70') {
      result = 'tritanopia';
    } else {
      result = 'none';
    }

    setDiagnosedProfile(result);
    setTestCompleted(true);
    triggerHaptic('success');
  };

  const handleReset = () => {
    triggerHaptic('medium');
    setCurrentStep(0);
    setAnswers({});
    setTestCompleted(false);
    setDiagnosedProfile('none');
  };

  const getProfileName = (t: DaltonismType): string => {
    switch (t) {
      case 'deuteranopia':
        return 'Deuteranopía (Deficiencia al verde)';
      case 'protanopia':
        return 'Protanopía (Deficiencia al rojo)';
      case 'tritanopia':
        return 'Tritanopía (Deficiencia azul-amarillo)';
      case 'achromatopsia':
        return 'Acromatopsia (Monocromático)';
      case 'none':
      default:
        return 'Visión Default (Tricromática)';
    }
  };

  const getProfileDescription = (t: DaltonismType): string => {
    switch (t) {
      case 'deuteranopia':
        return 'Tus respuestas indican menor sensibilidad a los tonos verdes (conos M). Nook adaptará los acentos de la interfaz a azul cobalto (#1D4ED8) y las alertas a ámbar (#D97706), con indicadores textuales ON/OFF.';
      case 'protanopia':
        return 'Tus respuestas indican absorción reducida de longitudes de onda rojas (conos L). Nook elevará el brillo de los elementos de alerta y empleará azul zafiro (#2563EB) y oro (#CA8A04) para garantizar máximo contraste.';
      case 'tritanopia':
        return 'Tus respuestas sugieren dificultad en el eje azul-amarillo (conos S). La interfaz cambiará a una paleta de alto contraste basada en verde azulado / turquesa (#0D9488) y magenta intenso (#E11D48).';
      case 'achromatopsia':
        return 'Tus respuestas son compatibles con visión monocromática. Nook aplicará la paleta de alto contraste blanco/negro puro con bordes de 1.5 px y símbolos inequívocos en todos los controles interactivos.';
      case 'none':
      default:
        return '¡Excelente! Tus respuestas coinciden con la percepción tricromática convencional. La paleta botánica oficial de Nook te ofrecerá un confort visual óptimo de nivel WCAG 2.2 AAA.';
    }
  };

  const modalContent = (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: 'rgba(15, 22, 19, 0.42)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
      }}
      className="animate-fade-in"
    >
      <div
        style={{
          backgroundColor: 'var(--surface-card)',
          borderTopLeftRadius: '28px',
          borderTopRightRadius: '28px',
          padding: '24px',
          maxHeight: '92%',
          overflowY: 'auto',
          boxShadow: '0 -10px 40px rgba(0,0,0,0.35)',
          borderTop: '1px solid rgba(255,255,255,0.15)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Eye size={20} color="var(--accent-primary)" />
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
              Test de Daltonismo (Ishihara)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
            aria-label="Cerrar test"
          >
            <X size={20} />
          </button>
        </div>

        {!testCompleted ? (
          <div>
            {/* Step Progress Bar */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '16px' }}>
              {QUESTIONS.map((_, idx) => (
                <div
                  key={idx}
                  style={{
                    flex: 1,
                    height: '4px',
                    borderRadius: '2px',
                    backgroundColor: idx <= currentStep ? 'var(--accent-primary)' : 'rgba(120,120,120,0.2)',
                    transition: 'all 0.2s ease',
                  }}
                />
              ))}
            </div>

            <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '4px' }}>
              Lámina {currentStep + 1} de {QUESTIONS.length}
            </p>
            <h4 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '4px' }}>
              {q.title}
            </h4>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '12px', lineHeight: 1.4 }}>
              {q.subtitle}
            </p>

            {/* Ishihara Plate Graphic */}
            <IshiharaPlateView imageSrc={q.imageSrc} title={q.title} />

            {/* Answer Options */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px' }}>
              <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                ¿Qué número distingues en la lámina?
              </p>
              {q.options.map((opt, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSelectOption(opt.value)}
                  style={{
                    width: '100%',
                    padding: '13px 16px',
                    borderRadius: '14px',
                    backgroundColor: 'var(--surface-secondary)',
                    color: 'var(--text-primary)',
                    border: '1px solid rgba(120,120,120,0.15)',
                    fontSize: '13px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    textAlign: 'left',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span>{opt.label}</span>
                  <ArrowRight size={16} color="var(--accent-primary)" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Results and Calibration Screen */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div
              style={{
                padding: '16px',
                borderRadius: '16px',
                backgroundColor: 'var(--surface-secondary)',
                border: '1px solid var(--accent-primary)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {diagnosedProfile === 'none' ? (
                  <CheckCircle2 size={22} color="var(--accent-primary)" />
                ) : (
                  <Sparkles size={22} color="var(--accent-primary)" />
                )}
                <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--accent-primary)', letterSpacing: '0.05em' }}>
                  DIAGNÓSTICO PRELIMINAR DE ACCESIBILIDAD
                </span>
              </div>
              <h4 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-primary)' }}>
                {getProfileName(diagnosedProfile)}
              </h4>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {getProfileDescription(diagnosedProfile)}
              </p>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '6px' }}>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('success');
                  onApplyProfile(diagnosedProfile);
                  onClose();
                }}
                style={{
                  width: '100%',
                  height: '50px',
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--bg-main)',
                  borderRadius: '14px',
                  border: 'none',
                  fontSize: '14px',
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: '0 6px 18px rgba(0,0,0,0.15)',
                }}
              >
                <CheckCircle2 size={18} />
                <span>Aplicar Perfil Calibrado ({diagnosedProfile === 'none' ? 'Default' : diagnosedProfile})</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                style={{
                  width: '100%',
                  height: '42px',
                  backgroundColor: 'transparent',
                  color: 'var(--text-secondary)',
                  borderRadius: '14px',
                  border: '1px solid rgba(120,120,120,0.2)',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
              >
                <RotateCcw size={15} />
                <span>Repetir evaluación</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const target = typeof document !== 'undefined' ? document.getElementById('nook-screen') || document.body : null;
  return target ? createPortal(modalContent, target) : modalContent;
};
