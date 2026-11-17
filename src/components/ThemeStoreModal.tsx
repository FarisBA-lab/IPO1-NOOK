import React, { useState } from 'react';
import {
  ArrowLeft,
  Sparkles,
  Check,
  ShieldCheck,
  Sun,
  Moon,
  Layers,
  BookOpen,
  Feather,
  Palette,
  Eye,
  Laptop,
} from 'lucide-react';
import type { Theme, ColorMode } from '../types';
import { NookIsotype } from '../assets/vectors';
import { triggerHaptic } from '../utils/haptics';

interface ThemeDefinition {
  id: Theme;
  name: string;
  category: 'official' | 'glass' | 'reading';
  badge: string;
  badgeColor: string;
  desc: string;
  details: string;
  icon: React.ComponentType<{ size?: number; color?: string; style?: React.CSSProperties }>;
  swatches: {
    bg: string;
    card: string;
    accent: string;
    secondary: string;
    isGradient?: boolean;
    isGlass?: boolean;
  };
}

const THEMES: ThemeDefinition[] = [
  {
    id: 'light',
    name: 'Nook Piedra Cálida',
    category: 'official',
    badge: 'TEMA NOOK · CLARO DIURNO',
    badgeColor: '#2E6B5E',
    desc: 'Paleta botánica oficial de Nook en piedra cálida y blanco marfil. Cero fatiga visual y sin blancos puros.',
    details: 'Diseñado bajo la especificación HCI de Nook para luz natural de biblioteca y evitar astigmatismo.',
    icon: Sun,
    swatches: {
      bg: '#EFECE6',
      card: '#FAF9F5',
      accent: '#2E6B5E',
      secondary: '#4A6B82',
    },
  },
  {
    id: 'dark',
    name: 'Nook Pino Abisal',
    category: 'official',
    badge: 'TEMA NOOK · OSCURO OLED',
    badgeColor: '#68B0A0',
    desc: 'Paleta oficial nocturna en verde abisal y bosque nocturno. Elimina halación en usuarios con astigmatismo.',
    details: 'Sin negros puros (#000000). Relaja los músculos oculares durante maratones nocturnos de concentración.',
    icon: Moon,
    swatches: {
      bg: '#121816',
      card: '#1C2623',
      accent: '#68B0A0',
      secondary: '#84A9C4',
    },
  },
  {
    id: 'glass-light',
    name: 'Cristal Nórdico',
    category: 'glass',
    badge: 'GLASSMORFISMO · CLARO',
    badgeColor: '#226456',
    desc: 'Vidrio líquido translúcido esmerilado con cáusticas dinámicas y refracción óptica.',
    details: 'Superficies translúcidas al 68% sobre degradado calmo de menta y cielo nórdico. Máxima elegancia visual.',
    icon: Sparkles,
    swatches: {
      bg: 'linear-gradient(135deg, #E6EFEA, #D7E3EC)',
      card: 'rgba(255, 255, 255, 0.72)',
      accent: '#226456',
      secondary: '#39637D',
      isGradient: true,
      isGlass: true,
    },
  },
  {
    id: 'glass-dark',
    name: 'Cristal Ahumado',
    category: 'glass',
    badge: 'GLASSMORFISMO · OSCURO',
    badgeColor: '#5BC3AB',
    desc: 'Vidrio ahumado de obsidiana profunda con reflejos esmeralda bioluminiscentes.',
    details: 'Desenfoque óptico de 24 px con resplandor perimetral fino de jade sobre fondo negro abisal.',
    icon: Layers,
    swatches: {
      bg: 'linear-gradient(135deg, #0A1210, #091316)',
      card: 'rgba(26, 40, 36, 0.68)',
      accent: '#5BC3AB',
      secondary: '#76A8CA',
      isGradient: true,
      isGlass: true,
    },
  },
  {
    id: 'forest-wood',
    name: 'Otoño Ebanistería',
    category: 'reading',
    badge: 'ROBLE Y PERGAMINO · CLARO',
    badgeColor: '#8C532B',
    desc: 'Calidez de biblioteca tradicional: roble suave, pergamino marfil y ámbar noble.',
    details: 'Recomendado para sesiones con lámpara cálida de mesa o cuando se busca desconectar de la frialdad digital.',
    icon: BookOpen,
    swatches: {
      bg: '#EFE8DE',
      card: '#FAF6EF',
      accent: '#8C532B',
      secondary: '#667657',
    },
  },
  {
    id: 'wood-dark',
    name: 'Nogal Nocturno',
    category: 'reading',
    badge: 'EBANISTERÍA NOCTURNA · OSCURO',
    badgeColor: '#D48C48',
    desc: 'Madera de nogal oscuro, cuero encuadernado y luz ámbar de velador clásico.',
    details: 'Tonos castaños oscuros y carbón amaderado que protegen el ritmo circadiano en sesiones nocturnas.',
    icon: BookOpen,
    swatches: {
      bg: '#18130E',
      card: '#231C16',
      accent: '#D48C48',
      secondary: '#A08269',
    },
  },
  {
    id: 'nordic-mist',
    name: 'Niebla Nórdica',
    category: 'reading',
    badge: 'NIEBLA ESCANDINAVA · CLARO',
    badgeColor: '#4C598C',
    desc: 'Atmósfera escandinava de lavanda tenue, niebla pizarra y tonos fríos desaturados.',
    details: 'Atenúa la sobreestimulación sensorial mediante colores relajantes que reducen la ansiedad de examen.',
    icon: Feather,
    swatches: {
      bg: '#EAEBF2',
      card: '#F6F7FC',
      accent: '#4C598C',
      secondary: '#487A8C',
    },
  },
  {
    id: 'mist-dark',
    name: 'Tormenta Nórdica',
    category: 'reading',
    badge: 'PIZARRA ESCANDINAVA · OSCURO',
    badgeColor: '#7C8BCE',
    desc: 'Pizarra oscura del fiordo con reflejos de lavanda nocturna y sombras frías anti-estrés.',
    details: 'Filtra la luz azul residual con una atmósfera envolvente y fresca que calma el estrés pre-examen.',
    icon: Feather,
    swatches: {
      bg: '#111420',
      card: '#1A1F30',
      accent: '#7C8BCE',
      secondary: '#6398AB',
    },
  },
  {
    id: 'sepia',
    name: 'Sepia Solaris',
    category: 'reading',
    badge: 'TINTA ELECTRÓNICA · CLARO',
    badgeColor: '#944D25',
    desc: 'Papel de lectura no reflectante y tinta carbón. Máximo contraste editorial sin reflejos.',
    details: 'Inspirado en pantallas de tinta electrónica para lectura intensiva de manuales y apuntes largos.',
    icon: Eye,
    swatches: {
      bg: '#F4EFE6',
      card: '#FDFBFA',
      accent: '#944D25',
      secondary: '#4F6456',
    },
  },
  {
    id: 'sepia-dark',
    name: 'Sepia Nocturno',
    category: 'reading',
    badge: 'E-INK NOCTURNO · OSCURO',
    badgeColor: '#D47B45',
    desc: 'Carbón mineral cálido y tinta ámbar atenuada inspirada en lectores E-Ink oscuros.',
    details: 'Equilibrio fotométrico perfecto para lectura en penumbra sin encandilar ni forzar los bastones oculares.',
    icon: Eye,
    swatches: {
      bg: '#171412',
      card: '#231E1B',
      accent: '#D47B45',
      secondary: '#7F8F82',
    },
  },
];

interface ThemeStoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTheme: Theme;
  colorMode?: ColorMode;
  onThemeChange: (theme: Theme) => void;
  onColorModeChange?: (mode: ColorMode) => void;
}

export const ThemeStoreModal: React.FC<ThemeStoreModalProps> = ({
  isOpen,
  onClose,
  currentTheme,
  colorMode = 'light',
  onThemeChange,
  onColorModeChange,
}) => {
  const [activeCategory, setActiveCategory] = useState<'all' | 'glass' | 'official' | 'reading'>('all');

  if (!isOpen) return null;

  const filteredThemes = THEMES.filter((t) => {
    if (activeCategory === 'all') return true;
    return t.category === activeCategory;
  });

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 50,
        background: 'var(--bg-screen, var(--bg-main))',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
      className="animate-fade-in"
    >
      {/* Liquid Glass Ambient Caustics Orbs (Active in Glassmorphism themes) */}
      <div className="liquid-glass-caustics" aria-hidden="true" />

      {/* Top Header */}
      <div
        style={{
          height: '56px',
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(120, 120, 120, 0.1)',
          flexShrink: 0,
        }}
      >
        <button
          type="button"
          onClick={() => {
            triggerHaptic('light');
            onClose();
          }}
          style={{
            height: '36px',
            padding: '0 12px',
            borderRadius: '18px',
            backgroundColor: 'var(--surface-card)',
            border: 'var(--card-border)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer',
            color: 'var(--text-primary)',
            boxShadow: 'var(--shadow-ambient)',
            fontSize: '12px',
            fontWeight: 700,
          }}
          aria-label="Volver a Ajustes"
        >
          <ArrowLeft size={16} />
          <span>Ajustes</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Palette size={16} color="var(--accent-primary)" />
          <h2 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
            Tienda de Temas
          </h2>
        </div>

        <div style={{ width: 44, display: 'flex', justifyContent: 'flex-end' }}>
          <NookIsotype />
        </div>
      </div>

      {/* Scrollable Store Content */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px 24px 28px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        {/* Hero Banner */}
        <div
          style={{
            backgroundColor: 'var(--surface-card)',
            borderRadius: 'var(--radius-card)',
            padding: '18px',
            boxShadow: 'var(--shadow-ambient)',
            border: 'var(--card-border)',
            display: 'flex',
            gap: '14px',
            alignItems: 'flex-start',
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              backgroundColor: 'var(--surface-secondary)',
              color: 'var(--accent-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Sparkles size={22} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--text-primary)' }}>
                Boutique Calmada
              </h3>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 800,
                  backgroundColor: 'var(--surface-secondary)',
                  color: 'var(--accent-primary)',
                  padding: '2px 8px',
                  borderRadius: '10px',
                }}
              >
                10 VARIANTES
              </span>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.45 }}>
              Personaliza el lenguaje visual de nook. 5 familias estéticas completas con variantes para luz diurna y penumbra nocturna.
            </p>
          </div>
        </div>

        {/* Quick Appearance Segmented Control in Store */}
        {onColorModeChange && (
          <div
            style={{
              backgroundColor: 'var(--surface-secondary)',
              borderRadius: '16px',
              padding: '4px',
              display: 'flex',
              gap: '4px',
            }}
          >
            {[
              { id: 'light', label: 'Claro', icon: Sun },
              { id: 'dark', label: 'Oscuro', icon: Moon },
              { id: 'system', label: 'Sistema', icon: Laptop },
            ].map((m) => {
              const active = colorMode === m.id;
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    onColorModeChange(m.id as ColorMode);
                  }}
                  style={{
                    flex: 1,
                    height: '36px',
                    borderRadius: '12px',
                    border: 'none',
                    backgroundColor: active ? 'var(--surface-card)' : 'transparent',
                    color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                    fontWeight: active ? 800 : 600,
                    fontSize: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    boxShadow: active ? 'var(--shadow-ambient)' : 'none',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <Icon size={14} />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Ergonomic HCI Reminder Notice */}
        <div
          style={{
            backgroundColor: 'var(--surface-secondary)',
            borderRadius: '16px',
            padding: '12px 14px',
            display: 'flex',
            gap: '10px',
            alignItems: 'center',
            border: 'none',
          }}
        >
          <ShieldCheck size={20} color="var(--accent-primary)" style={{ flexShrink: 0 }} />
          <div>
            <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--accent-primary)' }}>
              REGLA DE GEOMETRÍA INMUTABLE
            </span>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px', lineHeight: 1.35 }}>
              Al cambiar de tema, la posición de los botones, medidas (402×874 px) y radios jamás cambian. Solo rotan los tokens de color para respetar tu memoria muscular.
            </p>
          </div>
        </div>

        {/* Category Tabs */}
        <div
          style={{
            display: 'flex',
            backgroundColor: 'var(--surface-card)',
            borderRadius: '14px',
            padding: '4px',
            gap: '4px',
            boxShadow: 'var(--shadow-ambient)',
            border: 'var(--card-border)',
          }}
        >
          {[
            { id: 'all', label: 'Todos (10)', icon: Palette },
            { id: 'official', label: 'Nook (2)', icon: Sun },
            { id: 'glass', label: 'Glass (2)', icon: Sparkles },
            { id: 'reading', label: 'Lectura (6)', icon: BookOpen },
          ].map((cat) => {
            const active = activeCategory === cat.id;
            const CatIcon = cat.icon;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setActiveCategory(cat.id as typeof activeCategory);
                }}
                style={{
                  flex: 1,
                  padding: '7px 4px',
                  borderRadius: '10px',
                  border: 'none',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  backgroundColor: active ? 'var(--accent-primary)' : 'transparent',
                  color: active ? 'var(--bg-main)' : 'var(--text-secondary)',
                  transition: 'background-color 0.15s ease, color 0.15s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px',
                }}
              >
                <CatIcon size={12} strokeWidth={2.2} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Theme Cards List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {filteredThemes.map((theme) => {
            const isCurrent = currentTheme === theme.id;
            const Icon = theme.icon;

            return (
              <div
                key={theme.id}
                style={{
                  backgroundColor: 'var(--surface-card)',
                  borderRadius: 'var(--radius-card)',
                  boxShadow: isCurrent ? '0 10px 30px rgba(46, 107, 94, 0.18)' : 'var(--shadow-ambient)',
                  border: isCurrent ? '2px solid var(--accent-primary)' : 'var(--card-border)',
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {/* Header of Theme Card */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: 12,
                        backgroundColor: 'var(--surface-secondary)',
                        color: 'var(--accent-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={20} />
                    </div>
                    <div>
                      <h4 style={{ fontSize: '14px', fontWeight: 800, color: 'var(--text-primary)' }}>
                        {theme.name}
                      </h4>
                      <span
                        style={{
                          fontSize: '10px',
                          fontWeight: 800,
                          color: theme.badgeColor,
                          letterSpacing: '0.02em',
                        }}
                      >
                        {theme.badge}
                      </span>
                    </div>
                  </div>

                  {/* Swatches Visual Palette */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      padding: '4px 6px',
                      borderRadius: '12px',
                      backgroundColor: 'var(--surface-secondary)',
                    }}
                    title="Muestras de color del tema"
                  >
                    <div
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        background: theme.swatches.bg,
                        border: '1px solid rgba(0,0,0,0.15)',
                      }}
                    />
                    <div
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        background: theme.swatches.card,
                        border: '1px solid rgba(0,0,0,0.15)',
                      }}
                    />
                    <div
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        backgroundColor: theme.swatches.accent,
                      }}
                    />
                    <div
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: '50%',
                        backgroundColor: theme.swatches.secondary,
                      }}
                    />
                  </div>
                </div>

                {/* Description */}
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                  {theme.desc}
                </p>

                {/* Technical / Sensory Detail */}
                <div
                  style={{
                    backgroundColor: 'var(--surface-secondary)',
                    borderRadius: '10px',
                    padding: '8px 12px',
                    fontSize: '11px',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.4,
                    border: 'none',
                  }}
                >
                  {theme.details}
                </div>

                {/* Action Button Row */}
                <div style={{ display: 'flex', gap: '8px', marginTop: '2px' }}>
                  {isCurrent ? (
                    <div
                      style={{
                        flex: 1,
                        height: '38px',
                        borderRadius: '12px',
                        backgroundColor: 'var(--accent-primary)',
                        color: 'var(--bg-main)',
                        fontSize: '12px',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                      }}
                    >
                      <Check size={16} strokeWidth={2.5} />
                      <span>Tema Actual Aplicado</span>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          triggerHaptic('success');
                          onThemeChange(theme.id);
                        }}
                        style={{
                          flex: 1,
                          height: '38px',
                          borderRadius: '12px',
                          backgroundColor: 'var(--accent-primary)',
                          color: 'var(--bg-main)',
                          border: 'none',
                          fontSize: '12px',
                          fontWeight: 800,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                        }}
                      >
                        <Sparkles size={14} />
                        <span>Aplicar Este Tema</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          triggerHaptic('light');
                          onThemeChange(theme.id);
                        }}
                        style={{
                          height: '38px',
                          padding: '0 14px',
                          borderRadius: '12px',
                          backgroundColor: 'transparent',
                          color: 'var(--text-primary)',
                          border: '1.5px solid var(--accent-primary)',
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <Eye size={13} />
                        <span>Probar</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Preview Box */}
        <div
          style={{
            backgroundColor: 'var(--surface-card)',
            borderRadius: 'var(--radius-card)',
            padding: '16px',
            boxShadow: 'var(--shadow-ambient)',
            border: 'var(--card-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            marginTop: '8px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
              Muestra en tiempo real
            </span>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-primary)' }}>
              {THEMES.find((t) => t.id === currentTheme)?.name} activo
            </span>
          </div>

          <div
            style={{
              padding: '12px 14px',
              borderRadius: '14px',
              backgroundColor: 'var(--surface-secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Biblioteca General
              </p>
              <p style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                Flip-to-Focus · Audio 8D activo
              </p>
            </div>
            <div
              style={{
                padding: '4px 10px',
                borderRadius: '8px',
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--bg-main)',
                fontSize: '11px',
                fontWeight: 800,
              }}
            >
              25 min
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
