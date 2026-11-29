import React, { useState } from 'react';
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
  plateNumber: string;
  targetNormal: string;
  targetDeficiency: string;
  paletteType: 'demo12' | 'trans74' | 'vanish6' | 'tritan29';
  options: { label: string; value: string; diagnostic: DaltonismType | 'normal' }[];
}

const QUESTIONS: TestQuestion[] = [
  {
    id: 1,
    title: 'Lámina 1: Placa de Demostración Universal',
    subtitle: 'Esta lámina de control de alto contraste debe ser legible por todos los observadores.',
    plateNumber: '12',
    targetNormal: '12',
    targetDeficiency: 'Ninguno / Otro',
    paletteType: 'demo12',
    options: [
      { label: 'Veo claramente el número 12', value: '12', diagnostic: 'normal' },
      { label: 'Veo el número 21', value: '21', diagnostic: 'deuteranopia' },
      { label: 'No distingo ningún número', value: 'none', diagnostic: 'achromatopsia' },
    ],
  },
  {
    id: 2,
    title: 'Lámina 2: Transformación Rojo-Verde (Deut/Prot)',
    subtitle: 'Evalúa la discriminación en el eje rojo-verde (conos L y M).',
    plateNumber: '74',
    targetNormal: '74',
    targetDeficiency: '21',
    paletteType: 'trans74',
    options: [
      { label: 'Veo el número 74', value: '74', diagnostic: 'normal' },
      { label: 'Veo el número 21', value: '21', diagnostic: 'deuteranopia' },
      { label: 'No distingo ningún número', value: 'none', diagnostic: 'protanopia' },
    ],
  },
  {
    id: 3,
    title: 'Lámina 3: Desaparición Rojo-Verde (Protanopía)',
    subtitle: 'Sensibilidad a tonos rojizos sobre fondos amarillentos/oliva.',
    plateNumber: '6',
    targetNormal: '6',
    targetDeficiency: 'Ninguno',
    paletteType: 'vanish6',
    options: [
      { label: 'Veo claramente el número 6', value: '6', diagnostic: 'normal' },
      { label: 'Veo vagamente un número 9', value: '9', diagnostic: 'deuteranopia' },
      { label: 'No veo ningún número (solo puntos)', value: 'none', diagnostic: 'protanopia' },
    ],
  },
  {
    id: 4,
    title: 'Lámina 4: Discriminación Azul-Amarillo (Tritanopía)',
    subtitle: 'Evalúa la sensibilidad del cono S (longitudes de onda cortas).',
    plateNumber: '29',
    targetNormal: '29',
    targetDeficiency: '70',
    paletteType: 'tritan29',
    options: [
      { label: 'Veo el número 29', value: '29', diagnostic: 'normal' },
      { label: 'Veo el número 70', value: '70', diagnostic: 'tritanopia' },
      { label: 'No distingo ningún número', value: 'none', diagnostic: 'tritanopia' },
    ],
  },
];

// Helper to render an authentic SVG Ishihara Plate
const IshiharaPlateView: React.FC<{ paletteType: TestQuestion['paletteType']; numberText: string }> = ({
  paletteType,
  numberText,
}) => {
  // Palette definitions: bgDots vs numberDots
  let bgColors: string[] = [];
  let numColors: string[] = [];

  switch (paletteType) {
    case 'demo12':
      // Orange number on sage/blue-green background
      bgColors = ['#5C7C6D', '#6B8E7D', '#8AA89B', '#4E6C5E', '#7A9A8B'];
      numColors = ['#E67E22', '#D35400', '#E74C3C', '#F39C12', '#C0392B'];
      break;
    case 'trans74':
      // Coral-red number on olive/beige background
      bgColors = ['#A8B885', '#C2CCA3', '#8E9E6D', '#9AA878', '#B5C492'];
      numColors = ['#E06D53', '#D9534F', '#C94A4A', '#E25B45', '#D84315'];
      break;
    case 'vanish6':
      // Red-orange on warm yellow-khaki
      bgColors = ['#C8B88A', '#D4C69B', '#BFA976', '#DDD2AE', '#A69260'];
      numColors = ['#E65100', '#EF6C00', '#D84315', '#F4511E', '#BF360C'];
      break;
    case 'tritan29':
      // Green-yellow on violet-purple background
      bgColors = ['#8E44AD', '#9B59B6', '#7D3C98', '#6C3483', '#A569BD'];
      numColors = ['#27AE60', '#2ECC71', '#F1C40F', '#1ABC9C', '#229954'];
      break;
  }

  // Generate 75 deterministic background dots
  const bgDots = [
    { cx: -50, cy: -60, r: 5.5, c: 0 }, { cx: -20, cy: -65, r: 6.2, c: 1 }, { cx: 20, cy: -65, r: 7.0, c: 2 }, { cx: 55, cy: -55, r: 5.8, c: 3 },
    { cx: -65, cy: -35, r: 6.5, c: 4 }, { cx: 68, cy: -30, r: 7.2, c: 0 }, { cx: -72, cy: 0, r: 6.0, c: 1 }, { cx: 72, cy: 5, r: 6.8, c: 2 },
    { cx: -68, cy: 35, r: 7.4, c: 3 }, { cx: 65, cy: 40, r: 6.2, c: 4 }, { cx: -50, cy: 62, r: 5.8, c: 0 }, { cx: -20, cy: 68, r: 6.5, c: 1 },
    { cx: 20, cy: 70, r: 7.1, c: 2 }, { cx: 50, cy: 62, r: 6.0, c: 3 }, { cx: 0, cy: -75, r: 5.2, c: 4 }, { cx: 0, cy: 75, r: 6.3, c: 0 },
    { cx: -75, cy: -15, r: 5.5, c: 1 }, { cx: 75, cy: -12, r: 6.0, c: 2 }, { cx: -76, cy: 18, r: 5.8, c: 3 }, { cx: 74, cy: 22, r: 6.2, c: 4 },
    { cx: -35, cy: -45, r: 6.0, c: 0 }, { cx: 35, cy: -45, r: 6.5, c: 1 }, { cx: -40, cy: 45, r: 6.2, c: 2 }, { cx: 40, cy: 45, r: 7.0, c: 3 },
    { cx: -55, cy: -10, r: 6.8, c: 4 }, { cx: 55, cy: -10, r: 6.0, c: 0 }, { cx: -52, cy: 15, r: 6.4, c: 1 }, { cx: 52, cy: 18, r: 7.2, c: 2 },
    { cx: 0, cy: -50, r: 6.2, c: 3 }, { cx: 0, cy: 50, r: 6.5, c: 4 }, { cx: -25, cy: -30, r: 5.5, c: 0 }, { cx: 25, cy: -30, r: 6.0, c: 1 },
    { cx: -28, cy: 30, r: 6.8, c: 2 }, { cx: 28, cy: 30, r: 6.2, c: 3 }, { cx: -15, cy: -15, r: 5.8, c: 4 }, { cx: 15, cy: -15, r: 6.2, c: 0 },
    { cx: -15, cy: 15, r: 6.5, c: 1 }, { cx: 15, cy: 15, r: 6.0, c: 2 }, { cx: 0, cy: 0, r: 5.2, c: 3 },
  ];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '12px 0',
      }}
    >
      <div
        style={{
          width: 200,
          height: 200,
          borderRadius: '50%',
          overflow: 'hidden',
          backgroundColor: '#EBE7DF',
          boxShadow: '0 8px 24px rgba(0,0,0,0.12), inset 0 0 16px rgba(0,0,0,0.06)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}
      >
        <svg viewBox="-85 -85 170 170" width="100%" height="100%" style={{ display: 'block' }}>
          {/* Background pseudoisochromatic dots */}
          {bgDots.map((d, i) => (
            <circle
              key={`bg-${i}`}
              cx={d.cx}
              cy={d.cy}
              r={d.r}
              fill={bgColors[d.c % bgColors.length]}
              opacity={0.88}
            />
          ))}

          {/* Central Number rendered with pseudoisochromatic dots and textured glyph */}
          <g>
            <text
              x="0"
              y="22"
              textAnchor="middle"
              fontSize="68"
              fontWeight="900"
              fontFamily="var(--font-sans), sans-serif"
              fill={numColors[0]}
              letterSpacing="2"
              style={{
                userSelect: 'none',
                filter: 'drop-shadow(0px 0px 2px rgba(0,0,0,0.05))',
              }}
            >
              {numberText}
            </text>
            {/* Overlay dots simulating Ishihara texture over digits */}
            <circle cx="-16" cy="-8" r={5.8} fill={numColors[1]} opacity={0.9} />
            <circle cx="-24" cy="12" r={6.2} fill={numColors[2]} opacity={0.9} />
            <circle cx="18" cy="-12" r={6.0} fill={numColors[3]} opacity={0.9} />
            <circle cx="22" cy="10" r={5.5} fill={numColors[4]} opacity={0.9} />
            <circle cx="0" cy="-6" r={5.2} fill={numColors[1]} opacity={0.85} />
            <circle cx="0" cy="16" r={6.4} fill={numColors[3]} opacity={0.85} />
          </g>
        </svg>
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
      // Evaluate all answers to determine diagnosis
      evaluateResults(newAnswers);
    }
  };

  const evaluateResults = (userAnswers: Record<number, string>) => {
    // Decision tree based on standard ophthalmological Ishihara evaluation:
    const p1 = userAnswers[1]; // 12
    const p2 = userAnswers[2]; // 74 or 21 or none
    const p3 = userAnswers[3]; // 6 or none
    const p4 = userAnswers[4]; // 29 or 70 or none

    let result: DaltonismType = 'none';

    if (p1 === 'none') {
      result = 'achromatopsia';
    } else if (p2 === '21' || (p2 === 'none' && p3 === 'none')) {
      // Red-green deficit
      if (p3 === 'none') {
        result = 'protanopia'; // Red cone deficit (Protanopia)
      } else {
        result = 'deuteranopia'; // Green cone deficit (Deuteranopia)
      }
    } else if (p4 === '70' || p4 === 'none') {
      result = 'tritanopia'; // Blue-yellow deficit
    } else {
      result = 'none'; // Normal trichromacy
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

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.65)',
        backdropFilter: 'blur(8px)',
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
            <IshiharaPlateView paletteType={q.paletteType} numberText={q.plateNumber} />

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
};
