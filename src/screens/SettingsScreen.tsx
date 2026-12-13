import React, { useState } from 'react';
import { ModalPortal } from '../components/ModalPortal';
import { NookIsotype } from '../assets/vectors';
import {
  ArrowLeft,
  ChevronRight,
  LogOut,
  User,
  GraduationCap,
  ShieldCheck,
  Cpu,
  Volume2,
  Mic,
  X,
  Sparkles,
  Palette,
  Sun,
  Moon,
  BookOpen,
  Feather,
  Eye,
  Laptop,
  CheckCircle2,
  VolumeX,
  Hand,
} from 'lucide-react';
import type { Theme, ThemeFamily, ColorMode, DaltonismType, HandednessMode } from '../types';
import { Toggle } from '../components/Toggle';
import { triggerHaptic } from '../utils/haptics';
import { ThemeStoreModal } from '../components/ThemeStoreModal';
import { IshiharaTestModal } from '../components/IshiharaTestModal';

interface SettingsScreenProps {
  currentTheme: Theme;
  themeFamily?: ThemeFamily;
  colorMode?: ColorMode;
  daltonismType?: DaltonismType;
  audioFreeMode?: boolean;
  handednessMode?: HandednessMode;
  onThemeChange: (theme: Theme) => void;
  onColorModeChange?: (mode: ColorMode) => void;
  onThemeFamilyChange?: (family: ThemeFamily) => void;
  onDaltonismChange?: (type: DaltonismType) => void;
  onAudioFreeModeChange?: (enabled: boolean) => void;
  onHandednessModeChange?: (mode: HandednessMode) => void;
  onBack: () => void;
  onLogout: () => void;
}

const THEME_FAMILIES: {
  id: ThemeFamily;
  label: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  variants: {
    light: { id: Theme; label: string };
    dark: { id: Theme; label: string };
  };
}[] = [
  {
    id: 'nook',
    label: 'Nook',
    icon: Sun,
    variants: {
      light: { id: 'light', label: 'Piedra Cálida' },
      dark: { id: 'dark', label: 'Pino Abisal' },
    },
  },
  {
    id: 'glass',
    label: 'Cristal',
    icon: Sparkles,
    variants: {
      light: { id: 'glass-light', label: 'Cristal Nórdico' },
      dark: { id: 'glass-dark', label: 'Cristal Ahumado' },
    },
  },
  {
    id: 'wood',
    label: 'Roble',
    icon: BookOpen,
    variants: {
      light: { id: 'forest-wood', label: 'Otoño Ebanistería' },
      dark: { id: 'wood-dark', label: 'Nogal Nocturno' },
    },
  },
  {
    id: 'mist',
    label: 'Niebla',
    icon: Feather,
    variants: {
      light: { id: 'nordic-mist', label: 'Niebla Nórdica' },
      dark: { id: 'mist-dark', label: 'Tormenta Nórdica' },
    },
  },
  {
    id: 'sepia',
    label: 'Sepia',
    icon: Eye,
    variants: {
      light: { id: 'sepia', label: 'Sepia Solaris' },
      dark: { id: 'sepia-dark', label: 'Sepia Nocturno' },
    },
  },
];

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  currentTheme,
  themeFamily,
  colorMode = 'light',
  daltonismType = 'none',
  audioFreeMode = false,
  handednessMode = 'standard',
  onThemeChange,
  onColorModeChange,
  onThemeFamilyChange,
  onDaltonismChange,
  onAudioFreeModeChange,
  onHandednessModeChange,
  onBack,
  onLogout,
}) => {
  const [colorBlindLabels, setColorBlindLabels] = useState(true);
  const [hapticIntensity, setHapticIntensity] = useState<'suave' | 'media' | 'fuerte'>('media');
  const [showIshiharaModal, setShowIshiharaModal] = useState(false);

  // Modals state
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showSensorsModal, setShowSensorsModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showVolumeModal, setShowVolumeModal] = useState(false);
  const [showGestureModal, setShowGestureModal] = useState<'volPlus' | 'volMinus' | null>(null);
  const [audioVolume, setAudioVolume] = useState(70);
  const [showThemeStore, setShowThemeStore] = useState(false);

  // Derive active family and mode
  const activeFamily: ThemeFamily =
    themeFamily ||
    (currentTheme === 'light' || currentTheme === 'dark'
      ? 'nook'
      : currentTheme.startsWith('glass')
      ? 'glass'
      : currentTheme === 'forest-wood' || currentTheme === 'wood-dark'
      ? 'wood'
      : currentTheme === 'nordic-mist' || currentTheme === 'mist-dark'
      ? 'mist'
      : 'sepia');

  const activeMode: ColorMode =
    colorMode ||
    (currentTheme === 'dark' ||
    currentTheme === 'glass-dark' ||
    currentTheme === 'wood-dark' ||
    currentTheme === 'mist-dark' ||
    currentTheme === 'sepia-dark'
      ? 'dark'
      : 'light');

  const isDarkModeActive =
    activeMode === 'dark' ||
    (activeMode === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches);

  const handleSelectMode = (mode: ColorMode) => {
    if (onColorModeChange) {
      onColorModeChange(mode);
    } else {
      const isDark =
        mode === 'dark' ||
        (mode === 'system' &&
          typeof window !== 'undefined' &&
          window.matchMedia?.('(prefers-color-scheme: dark)').matches);
      const fam = THEME_FAMILIES.find((f) => f.id === activeFamily) || THEME_FAMILIES[0];
      onThemeChange(isDark ? fam.variants.dark.id : fam.variants.light.id);
    }
  };

  const handleSelectFamily = (family: ThemeFamily) => {
    if (onThemeFamilyChange) {
      onThemeFamilyChange(family);
    } else {
      const fam = THEME_FAMILIES.find((f) => f.id === family) || THEME_FAMILIES[0];
      onThemeChange(isDarkModeActive ? fam.variants.dark.id : fam.variants.light.id);
    }
  };

  const currentFamilyObj = THEME_FAMILIES.find((f) => f.id === activeFamily) || THEME_FAMILIES[0];
  const currentVariantObj = isDarkModeActive ? currentFamilyObj.variants.dark : currentFamilyObj.variants.light;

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
            aria-label="Volver a Inicio"
            title="Volver a Inicio"
          >
            <ArrowLeft size={18} />
          </button>
          <h1 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-primary)' }}>
            Ajustes
          </h1>
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onBack();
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

        {/* Profile Card (Interactive) */}
        <div
          onClick={() => {
            triggerHaptic('light');
            setShowProfileModal(true);
          }}
          style={{
            backgroundColor: 'var(--surface-card)',
            borderRadius: 'var(--radius-card)',
            boxShadow: 'var(--shadow-ambient)',
            border: 'var(--card-border)',
            padding: '14px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '18px',
            cursor: 'pointer',
          }}
          role="button"
          tabIndex={0}
          aria-label="Abrir perfil de estudiante"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--bg-main)',
                fontSize: '15px',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              FB
            </div>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Faris Badr-Eddine
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                Grado en Informática · UCLM ESIIAB
              </p>
            </div>
          </div>
          <ChevronRight size={18} color="var(--text-secondary)" />
        </div>

        {/* Theme Selector & Tienda de Temas */}
        <div style={{ marginBottom: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Aspecto y tema visual
            </p>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setShowThemeStore(true);
              }}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--accent-primary)',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '2px 4px',
              }}
            >
              <Sparkles size={13} />
              <span>Tienda (10)</span>
            </button>
          </div>

          {/* Quick Appearance Mode Selector: Claro / Oscuro / Sistema */}
          <div
            style={{
              display: 'flex',
              backgroundColor: 'var(--surface-card)',
              borderRadius: '14px',
              padding: '4px',
              gap: '4px',
              marginBottom: '10px',
              boxShadow: 'var(--shadow-ambient)',
              border: 'var(--card-border)',
            }}
          >
            {[
              { id: 'light', label: 'Claro', icon: Sun },
              { id: 'dark', label: 'Oscuro', icon: Moon },
              { id: 'system', label: 'Sistema', icon: Laptop },
            ].map((m) => {
              const active = activeMode === m.id;
              const ModeIcon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    handleSelectMode(m.id as ColorMode);
                  }}
                  style={{
                    flex: 1,
                    padding: '8px 6px',
                    borderRadius: '10px',
                    border: 'none',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    backgroundColor: active ? 'var(--accent-primary)' : 'transparent',
                    color: active ? 'var(--bg-main)' : 'var(--text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    transition: 'all 0.15s ease',
                    boxShadow: active ? '0 2px 8px rgba(46,107,94,0.18)' : 'none',
                  }}
                >
                  <ModeIcon size={14} strokeWidth={2.4} />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tienda de Temas Promo Card */}
          <div
            onClick={() => {
              triggerHaptic('medium');
              setShowThemeStore(true);
            }}
            style={{
              backgroundColor: 'var(--surface-card)',
              borderRadius: 'var(--radius-card)',
              boxShadow: 'var(--shadow-ambient)',
              border: 'var(--card-border)',
              padding: '14px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
              marginBottom: '10px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 14,
                  backgroundColor: 'var(--surface-secondary)',
                  color: 'var(--accent-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Palette size={20} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    Tema {currentFamilyObj.label} ({currentVariantObj.label})
                  </h4>
                  <span
                    style={{
                      fontSize: '9px',
                      fontWeight: 800,
                      backgroundColor: 'var(--surface-secondary)',
                      color: 'var(--accent-primary)',
                      padding: '2px 6px',
                      borderRadius: '8px',
                    }}
                  >
                    {isDarkModeActive ? 'OSCURO' : 'CLARO'}
                  </span>
                </div>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  10 temas disponibles: Nook, Cristal, Roble, Niebla y Sepia.
                </p>
              </div>
            </div>
            <ChevronRight size={18} color="var(--text-secondary)" />
          </div>

          {/* Quick theme family pill strip (5 Aesthetic Families with current mode variant) */}
          <div
            style={{
              display: 'flex',
              gap: '6px',
              overflowX: 'auto',
              paddingBottom: '4px',
              scrollbarWidth: 'none',
            }}
          >
            {THEME_FAMILIES.map((f) => {
              const Icon = f.icon;
              const isActive = activeFamily === f.id;
              const activeVariant = isDarkModeActive ? f.variants.dark : f.variants.light;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    handleSelectFamily(f.id);
                  }}
                  style={{
                    padding: '7px 11px',
                    borderRadius: '12px',
                    backgroundColor: isActive ? 'var(--accent-primary)' : 'var(--surface-card)',
                    color: isActive ? 'var(--bg-main)' : 'var(--text-secondary)',
                    border: 'var(--card-border)',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    boxShadow: isActive ? '0 4px 12px rgba(46,107,94,0.2)' : 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <Icon size={12} strokeWidth={2.2} />
                  <span>{f.label}: {activeVariant.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Physical Gestures Section in Mixed Mosaic (Interactive) */}
        <div style={{ marginBottom: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Gestos con botones físicos (Móvil boca abajo)
            </p>
            <span style={{ fontSize: '11px', color: 'var(--accent-primary)', fontWeight: 600 }}>Toca para probar</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap-grid)' }}>
            <div style={{ display: 'flex', gap: 'var(--gap-grid)', width: '100%' }}>
              {/* Square Left: 2x Vol + */}
              <div
                onClick={() => {
                  triggerHaptic('light');
                  setShowGestureModal('volPlus');
                }}
                style={{
                  flex: 1,
                  backgroundColor: 'var(--surface-card)',
                  borderRadius: 'var(--radius-card)',
                  boxShadow: 'var(--shadow-ambient)',
                  border: 'var(--card-border)',
                  padding: '14px',
                  minHeight: '100px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                }}
              >
                <span
                  style={{
                    padding: '3px 8px',
                    borderRadius: '8px',
                    backgroundColor: 'var(--surface-secondary)',
                    color: 'var(--accent-primary)',
                    fontSize: '10px',
                    fontWeight: 800,
                    alignSelf: 'flex-start',
                  }}
                >
                  2× clic Vol +
                </span>
                <div>
                  <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    Siguiente pista 8D
                  </h4>
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    Cambia sin levantar
                  </p>
                </div>
              </div>

              {/* Square Right: Hold Vol - */}
              <div
                onClick={() => {
                  triggerHaptic('success');
                  setShowGestureModal('volMinus');
                }}
                style={{
                  flex: 1,
                  backgroundColor: 'var(--surface-card)',
                  borderRadius: 'var(--radius-card)',
                  boxShadow: 'var(--shadow-ambient)',
                  border: 'var(--card-border)',
                  padding: '14px',
                  minHeight: '100px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                }}
              >
                <span
                  style={{
                    padding: '3px 8px',
                    borderRadius: '8px',
                    backgroundColor: 'var(--surface-secondary)',
                    color: 'var(--accent-primary)',
                    fontSize: '10px',
                    fontWeight: 800,
                    alignSelf: 'flex-start',
                  }}
                >
                  Mantener Vol −
                </span>
                <div>
                  <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    Grabar nota voz
                  </h4>
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    Dictado sin mirar
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Panoramic: Volume Level */}
            <div
              onClick={() => {
                triggerHaptic('light');
                setShowVolumeModal(true);
              }}
              style={{
                width: '100%',
                backgroundColor: 'var(--surface-card)',
                borderRadius: 'var(--radius-card)',
                boxShadow: 'var(--shadow-ambient)',
                border: 'var(--card-border)',
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <div>
                <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Ajustar nivel de volumen ({audioVolume}%)
                </h4>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  1 clic simple Vol + / −
                </p>
              </div>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: 'var(--accent-primary)',
                  backgroundColor: 'var(--surface-secondary)',
                  padding: '4px 10px',
                  borderRadius: '10px',
                }}
              >
                Calibrar ▾
              </span>
            </div>
          </div>
        </div>

        {/* Accessibility & Color Blindness Calibration (Reto 1: Daltonismo) */}
        <div style={{ marginBottom: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Inclusión cromática y daltonismo (Reto 1)
            </p>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                color: 'var(--accent-primary)',
                backgroundColor: 'var(--surface-secondary)',
                padding: '2px 8px',
                borderRadius: '8px',
              }}
            >
              WCAG 2.2 AAA
            </span>
          </div>

          <div
            style={{
              backgroundColor: 'var(--surface-card)',
              borderRadius: 'var(--radius-card)',
              boxShadow: 'var(--shadow-ambient)',
              border: 'var(--card-border)',
              padding: '14px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            {/* Ishihara Test Trigger Button */}
            <button
              type="button"
              onClick={() => {
                triggerHaptic('medium');
                setShowIshiharaModal(true);
              }}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '14px',
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--bg-main)',
                border: 'none',
                fontSize: '12px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxShadow: '0 4px 14px rgba(0,0,0,0.12)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Eye size={16} />
                <span>Test de Ishihara (Diagnóstico interactivo)</span>
              </div>
              <ChevronRight size={16} />
            </button>

            {/* Profiles Selector Chips */}
            <div>
              <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                Perfil visual activo:
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {[
                  { id: 'none', label: 'Default' },
                  { id: 'deuteranopia', label: 'Deuteranopía (Verde)' },
                  { id: 'protanopia', label: 'Protanopía (Rojo)' },
                  { id: 'tritanopia', label: 'Tritanopía (Azul-Amarillo)' },
                  { id: 'achromatopsia', label: 'Acromatopsia (Monocromo)' },
                ].map((item) => {
                  const isSelected = daltonismType === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        if (onDaltonismChange) onDaltonismChange(item.id as DaltonismType);
                      }}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '10px',
                        backgroundColor: isSelected ? 'var(--accent-primary)' : 'var(--surface-secondary)',
                        color: isSelected ? 'var(--bg-main)' : 'var(--text-primary)',
                        border: isSelected ? 'none' : '1px solid rgba(120,120,120,0.12)',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {isSelected && <CheckCircle2 size={12} />}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Visual Preview of Daltonism Remapping */}
            <div
              style={{
                backgroundColor: 'var(--surface-secondary)',
                borderRadius: '14px',
                padding: '10px 12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
              }}
            >
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: '10px', fontWeight: 800, color: 'var(--text-secondary)', letterSpacing: '0.04em' }}>
                  CALIBRACIÓN EN TIEMPO REAL
                </p>
                <p style={{ fontSize: '11px', color: 'var(--text-primary)', fontWeight: 600, marginTop: '2px' }}>
                  {daltonismType === 'none'
                    ? 'Acento botánico default'
                    : daltonismType === 'deuteranopia'
                    ? 'Reemplazo a Azul Cobalto (#1D4ED8)'
                    : daltonismType === 'protanopia'
                    ? 'Reemplazo a Azul Zafiro (#2563EB)'
                    : daltonismType === 'tritanopia'
                    ? 'Reemplazo a Turquesa (#0D9488)'
                    : 'Monocromo de alto contraste puro'}
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: '50%',
                    backgroundColor: 'var(--accent-primary)',
                    display: 'inline-block',
                    boxShadow: '0 0 0 2px var(--surface-card)',
                  }}
                  title="Color primario de acento"
                />
                <span
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: '50%',
                    backgroundColor: 'var(--alert-warning)',
                    display: 'inline-block',
                    boxShadow: '0 0 0 2px var(--surface-card)',
                  }}
                  title="Color de alerta"
                />
              </div>
            </div>

            <div style={{ height: '1px', backgroundColor: 'rgba(120, 120, 120, 0.1)' }} />

            {/* Row: ON/OFF text toggle */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Texto ON / OFF explícito
                </h4>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Cero dependencia del canal cromático
                </p>
              </div>
              <Toggle checked={colorBlindLabels} onChange={setColorBlindLabels} />
            </div>

            <div style={{ height: '1px', backgroundColor: 'rgba(120, 120, 120, 0.1)' }} />

            {/* Row: Haptic intensity */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Intensidad háptica
                </h4>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Confirmación táctil de acciones
                </p>
              </div>
              <div style={{ display: 'flex', gap: '4px' }}>
                {(['suave', 'media', 'fuerte'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      triggerHaptic(lvl === 'fuerte' ? 'warning' : lvl === 'media' ? 'medium' : 'light');
                      setHapticIntensity(lvl);
                    }}
                    style={{
                      padding: '4px 8px',
                      borderRadius: '8px',
                      backgroundColor: hapticIntensity === lvl ? 'var(--accent-primary)' : 'var(--surface-secondary)',
                      color: hapticIntensity === lvl ? 'var(--bg-main)' : 'var(--text-secondary)',
                      border: 'none',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      textTransform: 'capitalize',
                    }}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ height: '1px', backgroundColor: 'rgba(120, 120, 120, 0.1)' }} />

            {/* Row 3: Idioma */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Idioma de la aplicación
                </h4>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Adaptación regional
                </p>
              </div>
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-primary)' }}>
                Español (España)
              </span>
            </div>
          </div>
        </div>

        {/* Reto 7 (Accesibilidad Auditiva) y Reto 9 (Ley de Fitts · Uso a una mano) */}
        <div style={{ marginBottom: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Accesibilidad auditiva y ergonomía
            </p>
            <span
              style={{
                fontSize: '10.5px',
                fontWeight: 700,
                color: 'var(--accent-primary)',
                backgroundColor: 'var(--surface-secondary)',
                padding: '2px 8px',
                borderRadius: '8px',
              }}
            >
              Retos 7 y 9
            </span>
          </div>

          <div
            style={{
              backgroundColor: 'var(--surface-card)',
              borderRadius: 'var(--radius-card)',
              boxShadow: 'var(--shadow-ambient)',
              border: 'var(--card-border)',
              padding: '14px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            {/* Reto 7: Modo Sin Sonido */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', flex: 1 }}>
                <VolumeX size={18} color="var(--accent-primary)" style={{ marginTop: '2px', flexShrink: 0 }} />
                <div>
                  <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    Modo Sin Sonido (Reto 7)
                  </h4>
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px', lineHeight: 1.3 }}>
                    Muestra transcripción en notas de voz y sustituye alertas sonoras por avisos visuales claros
                  </p>
                </div>
              </div>
              <Toggle
                checked={audioFreeMode}
                onChange={(val) => onAudioFreeModeChange?.(val)}
              />
            </div>

            <div style={{ height: '1px', backgroundColor: 'rgba(120, 120, 120, 0.1)' }} />

            {/* Reto 9: Ley de Fitts - Modo Una Mano */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <Hand size={18} color="var(--accent-primary)" style={{ marginTop: '2px', flexShrink: 0 }} />
                <div>
                  <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    Uso a una mano · Ley de Fitts (Reto 9)
                  </h4>
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px', lineHeight: 1.3 }}>
                    Acerca Ajustes, Volver y botones clave a la zona inferior del pulgar (≥ 52 px)
                  </p>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                {([
                  { id: 'standard', label: 'Estándar' },
                  { id: 'right', label: 'Diestro' },
                  { id: 'left', label: 'Zurdo' },
                ] as const).map((opt) => {
                  const selected = handednessMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        onHandednessModeChange?.(opt.id);
                      }}
                      style={{
                        padding: '8px 6px',
                        borderRadius: '10px',
                        border: selected ? 'none' : '1px solid rgba(120,120,120,0.14)',
                        backgroundColor: selected ? 'var(--accent-primary)' : 'var(--surface-secondary)',
                        color: selected ? 'var(--bg-main)' : 'var(--text-primary)',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Sensors Status & Calm Links */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '14px' }}>
          {/* Acelerómetro y lector NFC (Interactive Modal) */}
          <div
            onClick={() => {
              triggerHaptic('medium');
              setShowSensorsModal(true);
            }}
            style={{
              backgroundColor: 'var(--surface-card)',
              borderRadius: 'var(--radius-card)',
              boxShadow: 'var(--shadow-ambient)',
              border: 'var(--card-border)',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 12,
                  backgroundColor: 'var(--surface-secondary)',
                  color: 'var(--accent-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Cpu size={18} />
              </div>
              <div>
                <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Acelerómetro y lector NFC
                </h4>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Giroscopio y proximidad calibrados
                </p>
              </div>
            </div>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                color: 'var(--accent-primary)',
                backgroundColor: 'var(--surface-secondary)',
                padding: '4px 10px',
                borderRadius: '10px',
              }}
            >
              Inspeccionar ▾
            </span>
          </div>

          {/* Privacy & Legal Link */}
          <div
            onClick={() => {
              triggerHaptic('light');
              setShowPrivacyModal(true);
            }}
            style={{
              backgroundColor: 'var(--surface-card)',
              borderRadius: 'var(--radius-card)',
              boxShadow: 'var(--shadow-ambient)',
              border: 'var(--card-border)',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <ShieldCheck size={20} color="var(--accent-primary)" />
              <div>
                <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Términos de uso y privacidad local
                </h4>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '1px' }}>
                  Filosofía Calm Tech y almacenamiento en tu equipo
                </p>
              </div>
            </div>
            <ChevronRight size={16} color="var(--text-secondary)" />
          </div>

          {/* About IPO UCLM */}
          <div
            onClick={() => {
              triggerHaptic('light');
              setShowAboutModal(true);
            }}
            style={{
              backgroundColor: 'var(--surface-card)',
              borderRadius: 'var(--radius-card)',
              boxShadow: 'var(--shadow-ambient)',
              border: 'var(--card-border)',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <GraduationCap size={20} color="var(--accent-primary)" />
              <div>
                <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Memoria de Interacción Persona-Ordenador
                </h4>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '1px' }}>
                  Leyes Gestalt, ergonomía de pulgar y WCAG 2.1
                </p>
              </div>
            </div>
            <ChevronRight size={16} color="var(--text-secondary)" />
          </div>
        </div>
      </div>

      {/* Logout button */}
      <div style={{ paddingTop: '8px' }}>
        <button
          type="button"
          onClick={() => {
            triggerHaptic('warning');
            onLogout();
          }}
          style={{
            width: '100%',
            height: '50px',
            backgroundColor: 'rgba(201, 74, 74, 0.1)',
            color: 'var(--error-destructive)',
            borderRadius: 'var(--radius-card)',
            border: 'none',
            fontSize: '14px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
          }}
        >
          <LogOut size={16} />
          <span>Cerrar sesión</span>
        </button>
      </div>

      {/* Reto 9 (Ley de Fitts): Botón Volver en zona inferior del pulgar en modo una mano */}
      {handednessMode !== 'standard' && (
        <div
          style={{
            position: 'sticky',
            bottom: 0,
            paddingTop: '10px',
            paddingBottom: '4px',
            background: 'linear-gradient(180deg, transparent 0%, var(--bg-main) 30%)',
            display: 'flex',
            justifyContent: handednessMode === 'left' ? 'flex-start' : 'flex-end',
          }}
        >
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onBack();
            }}
            style={{
              height: '52px',
              padding: '0 20px',
              borderRadius: 'var(--radius-card)',
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--bg-main)',
              border: 'none',
              fontSize: '13.5px',
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: 'var(--shadow-ambient)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <ArrowLeft size={16} />
            <span>Volver a Inicio (Pulgar)</span>
          </button>
        </div>
      )}

      {/* ===================== MODALS ===================== */}
      <ModalPortal>

      {/* 1. Modal Perfil del Estudiante */}
      {showProfileModal && (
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
          onClick={() => setShowProfileModal(false)}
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <User size={18} color="var(--accent-primary)" />
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Perfil del Estudiante
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-secondary)',
                }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '20px' }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--bg-main)',
                  fontSize: '18px',
                  fontWeight: 800,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                FB
              </div>
              <div>
                <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Faris Badr-Eddine
                </h4>
                <p style={{ fontSize: '12px', color: 'var(--accent-primary)', fontWeight: 600 }}>
                  estudiante@alu.uclm.es
                </p>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Escuela Superior de Ingeniería Informática (Albacete)
                </p>
              </div>
            </div>

            <div
              style={{
                backgroundColor: 'var(--surface-secondary)',
                borderRadius: '16px',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                fontSize: '12px',
                marginBottom: '20px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Asignatura:</span>
                <strong style={{ color: 'var(--text-primary)' }}>Interacción Persona-Ordenador (IPO)</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Curso académico:</span>
                <strong style={{ color: 'var(--text-primary)' }}>2026 / 2027</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Horas de concentración:</span>
                <strong style={{ color: 'var(--accent-primary)' }}>18 h 45 min</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Etiquetas vinculadas:</span>
                <strong style={{ color: 'var(--text-primary)' }}>1 NFC · 1 QR</strong>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('success');
                setShowProfileModal(false);
              }}
              style={{
                width: '100%',
                height: '48px',
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--bg-main)',
                borderRadius: '16px',
                border: 'none',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer',
              }}
            >
              Cerrar perfil
            </button>
          </div>
        </div>
      )}

      {/* 2. Modal Sensores y Hardware */}
      {showSensorsModal && (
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
          onClick={() => setShowSensorsModal(false)}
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
                <Cpu size={18} color="var(--accent-primary)" />
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Calibración de Sensores
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSensorsModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-secondary)',
                }}
              >
                <X size={20} />
              </button>
            </div>

            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: 1.4 }}>
              nook utiliza la fusión de sensores de movimiento y proximidad para ejecutar la filosofía de <em>Calm Technology</em> sin consumo innecesario de energía.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
              <div
                style={{
                  padding: '12px',
                  borderRadius: '14px',
                  backgroundColor: 'var(--surface-secondary)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '12px',
                }}
              >
                <div>
                  <strong style={{ color: 'var(--text-primary)', display: 'block' }}>Acelerómetro Triaxial</strong>
                  <span style={{ color: 'var(--text-secondary)' }}>X: 0.02 · Y: 0.01 · Z: -9.81 m/s²</span>
                </div>
                <span style={{ color: 'var(--accent-primary)', fontWeight: 800 }}>Horizontal</span>
              </div>

              <div
                style={{
                  padding: '12px',
                  borderRadius: '14px',
                  backgroundColor: 'var(--surface-secondary)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '12px',
                }}
              >
                <div>
                  <strong style={{ color: 'var(--text-primary)', display: 'block' }}>Giroscopio (Inclinación)</strong>
                  <span style={{ color: 'var(--text-secondary)' }}>Detección de giro 180° Flip-to-Focus</span>
                </div>
                <span style={{ color: 'var(--accent-primary)', fontWeight: 800 }}>Activo</span>
              </div>

              <div
                style={{
                  padding: '12px',
                  borderRadius: '14px',
                  backgroundColor: 'var(--surface-secondary)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '12px',
                }}
              >
                <div>
                  <strong style={{ color: 'var(--text-primary)', display: 'block' }}>Antena NFC (13.56 MHz)</strong>
                  <span style={{ color: 'var(--text-secondary)' }}>Lectura de registros NDEF (URI nook://)</span>
                </div>
                <span style={{ color: 'var(--accent-primary)', fontWeight: 800 }}>Sincronizada</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('warning');
                  setShowSensorsModal(false);
                }}
                style={{
                  flex: 1,
                  height: '46px',
                  backgroundColor: 'var(--surface-secondary)',
                  color: 'var(--accent-primary)',
                  borderRadius: '14px',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Probar vibración
              </button>
              <button
                type="button"
                onClick={() => setShowSensorsModal(false)}
                style={{
                  flex: 1,
                  height: '46px',
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--bg-main)',
                  borderRadius: '14px',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Listo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Modal Privacidad y Términos */}
      {showPrivacyModal && (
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
          onClick={() => setShowPrivacyModal(false)}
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
              maxHeight: '80%',
              overflowY: 'auto',
            }}
            className="animate-fade-in"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldCheck size={20} color="var(--accent-primary)" />
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Privacidad Local & Calm Tech
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '12px', lineHeight: 1.5, marginBottom: '20px' }}>
              <p>
                <strong style={{ color: 'var(--text-primary)' }}>1. Almacenamiento 100% en el dispositivo:</strong> Las notas de voz y textos capturados durante tus bloques de estudio se guardan de forma encriptada en la memoria local de tu terminal. No enviamos tus grabaciones a servidores externos.
              </p>
              <p>
                <strong style={{ color: 'var(--text-primary)' }}>2. Sin telemetría de distracción:</strong> nook no incluye analíticas de comportamiento, rastreadores ni notificaciones push comerciales. Su objetivo es devolverte la calma mental.
              </p>
              <p>
                <strong style={{ color: 'var(--text-primary)' }}>3. Ámbito de la práctica:</strong> Desarrollado para la asignatura de Interacción Persona-Ordenador de la Universidad de Castilla-La Mancha (ESIIAB).
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowPrivacyModal(false)}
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
              Comprendido
            </button>
          </div>
        </div>
      )}

      {/* 4. Modal Memoria IPO UCLM */}
      {showAboutModal && (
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
          onClick={() => setShowAboutModal(false)}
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
              maxHeight: '80%',
              overflowY: 'auto',
            }}
            className="animate-fade-in"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <GraduationCap size={20} color="var(--accent-primary)" />
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Memoria de Diseño IPO
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAboutModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '10px', lineHeight: 1.5, marginBottom: '20px' }}>
              <p>
                <strong>Geometría Inmutable (402 × 874 px):</strong> Respeta la memoria muscular de Fitts al rotar únicamente los tokens de color entre Claro y Oscuro sin variar coordenadas ni radios.
              </p>
              <p>
                <strong>Leyes de la Gestalt:</strong> Distribución en Mosaico Mixto (tarjeta panorámica de 354 px combinada con tarjetas gemelas de 171 px) para guiar la jerarquía visual mediante Ley de Región Común y Proximidad.
              </p>
              <p>
                <strong>Accesibilidad Daltonismo:</strong> Controles táctiles con etiquetas semánticas textuales explícitas (ON/OFF) y contrastes de color superiores a 4.5:1 (WCAG 2.1 AA).
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAboutModal(false)}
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
              Cerrar informe
            </button>
          </div>
        </div>
      )}

      {/* 5. Modal Calibrar Volumen */}
      {showVolumeModal && (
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
          onClick={() => setShowVolumeModal(false)}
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Volume2 size={18} color="var(--accent-primary)" />
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Calibrar Volumen de Audio 8D
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowVolumeModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', margin: '20px 0' }}>
              <Volume2 size={20} color="var(--text-secondary)" />
              <input
                type="range"
                min="10"
                max="100"
                value={audioVolume}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setAudioVolume(val);
                  triggerHaptic('light');
                }}
                style={{
                  flex: 1,
                  accentColor: 'var(--accent-primary)',
                  cursor: 'pointer',
                }}
              />
              <span style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)', width: '45px' }}>
                {audioVolume}%
              </span>
            </div>

            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '18px' }}>
              También puedes pulsar los botones físicos laterales de volumen del teléfono sin desbloquear la pantalla.
            </p>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('success');
                setShowVolumeModal(false);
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
              Guardar volumen
            </button>
          </div>
        </div>
      )}

      {/* 6. Modal Gestos Físicos Feedback */}
      {showGestureModal && (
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
          onClick={() => setShowGestureModal(null)}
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
                {showGestureModal === 'volPlus' ? (
                  <Volume2 size={20} color="var(--accent-primary)" />
                ) : (
                  <Mic size={20} color="var(--accent-primary)" />
                )}
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  {showGestureModal === 'volPlus' ? 'Gesto 2× Clic Vol +' : 'Gesto Mantener Vol −'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGestureModal(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
              >
                <X size={20} />
              </button>
            </div>

            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '20px' }}>
              {showGestureModal === 'volPlus' ? (
                <>
                  Al pulsar rápidamente dos veces el botón físico de subir volumen, <strong>nook salta al siguiente paisaje sonoro 8D</strong> (Lluvia → Ruido blanco → Bosque → Cafetería) y emite un pulso háptico suave en tu bolsillo o sobre la mesa sin iluminar la pantalla.
                </>
              ) : (
                <>
                  Al mantener presionado el botón físico de bajar volumen, <strong>se inicia una grabación de nota de voz</strong>. Al soltarlo, se guarda en el dispositivo sin penalizar tu tiempo de estudio.
                </>
              )}
            </p>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('success');
                setShowGestureModal(null);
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
              Entendido
            </button>
          </div>
        </div>
      )}
      </ModalPortal>

      {/* Tienda de Temas Modal */}
      <ThemeStoreModal
        isOpen={showThemeStore}
        onClose={() => setShowThemeStore(false)}
        currentTheme={currentTheme}
        colorMode={activeMode}
        onThemeChange={onThemeChange}
        onColorModeChange={handleSelectMode}
      />

      {/* Test de Ishihara Modal (Reto 1: Daltonismo) */}
      <IshiharaTestModal
        isOpen={showIshiharaModal}
        onClose={() => setShowIshiharaModal(false)}
        currentProfile={daltonismType}
        onApplyProfile={(newProfile) => {
          if (onDaltonismChange) {
            onDaltonismChange(newProfile);
          }
        }}
      />
    </div>
  );
};

export default SettingsScreen;
