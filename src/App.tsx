import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  getEnvTriggers,
  type Screen,
  type Theme,
  type ThemeFamily,
  type ColorMode,
  type Environment,
  type QuickNote,
  type Soundscape,
  type DaltonismType,
} from './types';
import { MobileShell, type VisualAlertState } from './components/MobileShell';
import { QrScannerModal } from './components/QrScannerModal';
import { DeviceLinkModal } from './components/DeviceLinkModal';
import { CommandPaletteModal, type CommandItem } from './components/CommandPaletteModal';
import { HomeScreen } from './screens/HomeScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { NewEnvironmentScreen } from './screens/NewEnvironmentScreen';
import { QrScreen } from './screens/QrScreen';
import { NfcScreen } from './screens/NfcScreen';
import { StateAPreviewScreen } from './screens/StateAPreviewScreen';
import { StateBActiveScreen } from './screens/StateBActiveScreen';
import { StateDQuickNoteScreen } from './screens/StateDQuickNoteScreen';
import { audio8D } from './utils/audio8d';
import { triggerHaptic } from './utils/haptics';
import { loadFromStorage, saveToStorage } from './utils/storage';
import { useDeviceLink, type SyncedStatePacket } from './utils/useDeviceLink';
import { decodeEnvironmentFromCurrentUrl, type DecodedQrEnvironment } from './utils/qrPayload';

export const resolveTheme = (family: ThemeFamily, mode: ColorMode): Theme => {
  const isDark =
    mode === 'dark' ||
    (mode === 'system' && typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);

  switch (family) {
    case 'nook':
      return isDark ? 'dark' : 'light';
    case 'glass':
      return isDark ? 'glass-dark' : 'glass-light';
    case 'wood':
      return isDark ? 'wood-dark' : 'forest-wood';
    case 'mist':
      return isDark ? 'mist-dark' : 'nordic-mist';
    case 'sepia':
      return isDark ? 'sepia-dark' : 'sepia';
    default:
      return isDark ? 'dark' : 'light';
  }
};

export const getThemeFamily = (theme: Theme): ThemeFamily => {
  if (theme === 'light' || theme === 'dark') return 'nook';
  if (theme === 'glass-light' || theme === 'glass-dark') return 'glass';
  if (theme === 'forest-wood' || theme === 'wood-dark') return 'wood';
  if (theme === 'nordic-mist' || theme === 'mist-dark') return 'mist';
  if (theme === 'sepia' || theme === 'sepia-dark') return 'sepia';
  return 'nook';
};

export const getThemeMode = (theme: Theme): 'light' | 'dark' => {
  if (
    theme === 'dark' ||
    theme === 'glass-dark' ||
    theme === 'wood-dark' ||
    theme === 'mist-dark' ||
    theme === 'sepia-dark'
  ) {
    return 'dark';
  }
  return 'light';
};

const DEFAULT_ENVIRONMENTS: Environment[] = [
  {
    id: 'biblio-1',
    name: 'Biblioteca General',
    icon: 'book',
    trigger: 'both',
    hasQr: true,
    hasNfc: true,
    triggerAction: 'instant',
    defaultDuration: 45,
    flipToFocus: true,
    biblioMode: true,
    audio8D: true,
    soundscape: 'rain',
    quickNotes: true,
  },
  {
    id: 'casa-1',
    name: 'Escritorio Casa',
    icon: 'laptop',
    trigger: 'qr',
    hasQr: true,
    hasNfc: false,
    triggerAction: 'preview',
    defaultDuration: 50,
    flipToFocus: true,
    biblioMode: false,
    audio8D: true,
    soundscape: 'whitenoise',
    quickNotes: true,
  },
  {
    id: 'sala-1',
    name: 'Sala de Estudio',
    icon: 'building',
    trigger: 'nfc',
    hasQr: false,
    hasNfc: true,
    triggerAction: 'instant',
    defaultDuration: 45,
    flipToFocus: true,
    biblioMode: true,
    audio8D: true,
    soundscape: 'forest',
    quickNotes: true,
  },
];

const DEFAULT_NOTES: QuickNote[] = [
  {
    id: 'note-1',
    type: 'voice',
    title: 'Repasar apuntes antes del examen',
    transcript: 'Repasar los ejercicios del tema 3 y preparar el esquema de resumen.',
    duration: '0:09 s',
    environment: 'Biblioteca General',
    timestamp: 'Hoy',
  },
];

function resolveInitialBootState(): {
  environments: Environment[];
  activeEnvironment: Environment;
  screen: Screen;
  soundscape: Soundscape;
  durationMin: number;
  bootToast: string | null;
} {
  const storedEnvs = loadFromStorage<Environment[]>('environments', DEFAULT_ENVIRONMENTS);
  const baseEnvs = storedEnvs.length > 0 ? storedEnvs : DEFAULT_ENVIRONMENTS;
  const decoded = decodeEnvironmentFromCurrentUrl();

  if (!decoded) {
    const first = baseEnvs[0];
    return {
      environments: baseEnvs,
      activeEnvironment: first,
      screen: 'home',
      soundscape: first.soundscape || 'rain',
      durationMin: first.defaultDuration || 45,
      bootToast: null,
    };
  }

  const existingById = decoded.id ? baseEnvs.find((e) => e.id === decoded.id) : undefined;
  const existing = existingById || baseEnvs.find((e) => e.name.toLowerCase() === decoded.name.toLowerCase());

  let target: Environment;
  let nextEnvs = baseEnvs;
  if (existing) {
    target = existing;
  } else {
    const trig = decoded.trigger || 'qr';
    target = {
      id: decoded.id || `nook-${Date.now().toString(36)}`,
      name: decoded.name,
      icon: decoded.icon || 'book',
      trigger: trig,
      hasQr: trig === 'qr' || trig === 'both',
      hasNfc: trig === 'nfc' || trig === 'both',
      triggerAction: decoded.triggerAction,
      defaultDuration: decoded.defaultDuration,
      flipToFocus: true,
      biblioMode: true,
      audio8D: true,
      soundscape: decoded.soundscape,
      quickNotes: true,
    };
    nextEnvs = [...baseEnvs, target];
  }

  return {
    environments: nextEnvs,
    activeEnvironment: target,
    screen: decoded.triggerAction === 'instant' ? 'state-b' : 'state-a',
    soundscape: decoded.soundscape || target.soundscape || 'rain',
    durationMin: decoded.defaultDuration || target.defaultDuration || 45,
    bootToast: `Instancia activada: ${target.name}`,
  };
}

export const App: React.FC = () => {
  const [bootState] = useState(resolveInitialBootState);
  const [currentScreen, setCurrentScreen] = useState<Screen>(bootState.screen);
  const [themeFamily, setThemeFamily] = useState<ThemeFamily>(() => loadFromStorage('themeFamily', 'nook'));
  const [colorMode, setColorMode] = useState<ColorMode>(() => loadFromStorage('colorMode', 'light'));
  const [theme, setTheme] = useState<Theme>(() =>
    resolveTheme(loadFromStorage('themeFamily', 'nook'), loadFromStorage('colorMode', 'light'))
  );
  const [daltonismType, setDaltonismType] = useState<DaltonismType>(() => loadFromStorage('daltonismType', 'none'));
  const [audioFreeMode, setAudioFreeMode] = useState<boolean>(() => loadFromStorage('audioFreeMode', false));
  const [environments, setEnvironments] = useState<Environment[]>(bootState.environments);
  const [quickNotes, setQuickNotes] = useState<QuickNote[]>(() => loadFromStorage('quickNotes', DEFAULT_NOTES));

  const [activeEnvironment, setActiveEnvironment] = useState<Environment>(bootState.activeEnvironment);
  const [editingEnvironment, setEditingEnvironment] = useState<Environment | null>(null);
  const [activeSoundscape, setActiveSoundscape] = useState<Soundscape>(bootState.soundscape);
  const [sessionDurationMin, setSessionDurationMin] = useState<number>(bootState.durationMin);
  const [isFaceDown, setIsFaceDown] = useState<boolean>(false);
  const [remoteMobileFaceDown, setRemoteMobileFaceDown] = useState<boolean>(false);
  const [visualAlert, setVisualAlert] = useState<VisualAlertState | null>(null);
  const [showQrScanner, setShowQrScanner] = useState<boolean>(false);
  const [showDeviceLink, setShowDeviceLink] = useState<boolean>(false);
  const [showCommandPalette, setShowCommandPalette] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(bootState.bootToast);
  const [triggerEnv, setTriggerEnv] = useState<Environment | null>(null);

  // Persist user data locally on the device
  useEffect(() => saveToStorage('themeFamily', themeFamily), [themeFamily]);
  useEffect(() => saveToStorage('colorMode', colorMode), [colorMode]);
  useEffect(() => saveToStorage('daltonismType', daltonismType), [daltonismType]);
  useEffect(() => saveToStorage('audioFreeMode', audioFreeMode), [audioFreeMode]);
  useEffect(() => saveToStorage('environments', environments), [environments]);
  useEffect(() => saveToStorage('quickNotes', quickNotes), [quickNotes]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage(null), 3000);
  }, []);

  // Build snapshot & receive sync packets for real Mobile <-> PC pairing
  const getCurrentSnapshot = useCallback(
    (): SyncedStatePacket => ({
      type: 'sync-state',
      environments,
      quickNotes,
      activeEnvId: activeEnvironment.id,
      soundscape: activeSoundscape,
      sessionDurationMin,
      inSession: currentScreen === 'state-b',
      mobileFaceDown: isFaceDown,
    }),
    [environments, quickNotes, activeEnvironment.id, activeSoundscape, sessionDurationMin, currentScreen, isFaceDown]
  );

  const handleReceiveRemoteState = useCallback(
    (packet: SyncedStatePacket) => {
      if (Array.isArray(packet.environments) && packet.environments.length > 0) {
        setEnvironments(packet.environments);
        const matched = packet.environments.find((e) => e.id === packet.activeEnvId);
        if (matched) setActiveEnvironment(matched);
      }
      if (Array.isArray(packet.quickNotes)) {
        setQuickNotes(packet.quickNotes);
      }
      setActiveSoundscape(packet.soundscape);
      setSessionDurationMin(packet.sessionDurationMin);
      setRemoteMobileFaceDown(packet.mobileFaceDown);

      if (packet.inSession) {
        setCurrentScreen((curr) => (curr === 'state-d' ? curr : 'state-b'));
      } else {
        setCurrentScreen((curr) => (curr === 'state-b' ? 'home' : curr));
      }
    },
    []
  );

  const deviceLink = useDeviceLink({
    onReceiveState: handleReceiveRemoteState,
    getCurrentSnapshot,
  });

  const { isConnected: isDeviceLinked, sendPacket: sendSyncPacket } = deviceLink;

  // Push local changes to the linked device automatically when connected
  useEffect(() => {
    if (!isDeviceLinked) return;
    sendSyncPacket(getCurrentSnapshot());
  }, [isDeviceLinked, sendSyncPacket, getCurrentSnapshot]);

  const effectiveRemoteFaceDown = isDeviceLinked && remoteMobileFaceDown;

  const handleColorModeChange = (newMode: ColorMode) => {
    setColorMode(newMode);
    setTheme(resolveTheme(themeFamily, newMode));
  };

  const handleThemeFamilyChange = (newFamily: ThemeFamily) => {
    setThemeFamily(newFamily);
    setTheme(resolveTheme(newFamily, colorMode));
  };

  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme);
    setThemeFamily(getThemeFamily(newTheme));
    setColorMode(getThemeMode(newTheme));
  };

  useEffect(() => {
    if (colorMode !== 'system') return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => setTheme(resolveTheme(themeFamily, 'system'));
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [colorMode, themeFamily]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-daltonism', daltonismType);
  }, [daltonismType]);

  // Clean deep-link query params from URL bar and auto-dismiss boot toast
  useEffect(() => {
    if (window.location.search.includes('nook_env=')) {
      try {
        const cleanUrl = `${window.location.origin}${window.location.pathname}`;
        window.history.replaceState({}, document.title, cleanUrl);
      } catch {
        // ignore history errors
      }
    }
    if (!bootState.bootToast) return;
    const t = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(t);
  }, [bootState.bootToast]);

  // Real phone orientation listener for Flip-to-Focus with hysteresis (130°-155°), calm mode without penalties
  const stateRef = useRef({ isFaceDown, currentScreen, flipEnabled: activeEnvironment.flipToFocus });
  useEffect(() => {
    stateRef.current = { isFaceDown, currentScreen, flipEnabled: activeEnvironment.flipToFocus };
  }, [isFaceDown, currentScreen, activeEnvironment.flipToFocus]);

  useEffect(() => {
    const onOrientation = (ev: DeviceOrientationEvent) => {
      if (typeof ev.beta !== 'number') return;
      const { isFaceDown: faceDown, currentScreen: screen, flipEnabled } = stateRef.current;
      if (!flipEnabled || screen !== 'state-b') return;
      const absBeta = Math.abs(ev.beta);
      if (!faceDown && absBeta >= 155) {
        setIsFaceDown(true);
        triggerHaptic('medium');
      } else if (faceDown && absBeta < 130) {
        setIsFaceDown(false);
        triggerHaptic('light');
      }
    };
    window.addEventListener('deviceorientation', onOrientation);
    return () => window.removeEventListener('deviceorientation', onOrientation);
  }, []);

  // 8D Audio manager reacting to session states & Audio-Free Mode
  useEffect(() => {
    if (currentScreen === 'state-b' && !audioFreeMode && activeEnvironment.audio8D) {
      audio8D.play(activeSoundscape);
    } else {
      audio8D.pause();
    }
  }, [currentScreen, activeSoundscape, audioFreeMode, activeEnvironment.audio8D]);

  const handleTriggerVisualAlert = (title: string, subtitle: string) => {
    triggerHaptic('warning');
    setIsFaceDown(false);
    setVisualAlert({ title, subtitle });
  };

  const handleEnvironmentScanned = (decoded: DecodedQrEnvironment) => {
    const existingById = decoded.id ? environments.find((e) => e.id === decoded.id) : undefined;
    const existing = existingById || environments.find((e) => e.name.toLowerCase() === decoded.name.toLowerCase());

    let target: Environment;
    if (existing) {
      target = existing;
    } else {
      const trig = decoded.trigger || 'qr';
      target = {
        id: decoded.id || `nook-${Date.now().toString(36)}`,
        name: decoded.name,
        icon: decoded.icon || 'book',
        trigger: trig,
        hasQr: trig === 'qr' || trig === 'both',
        hasNfc: trig === 'nfc' || trig === 'both',
        triggerAction: decoded.triggerAction,
        defaultDuration: decoded.defaultDuration,
        flipToFocus: true,
        biblioMode: true,
        audio8D: true,
        soundscape: decoded.soundscape,
        quickNotes: true,
      };
      setEnvironments((prev) => [...prev, target]);
    }

    setActiveEnvironment(target);
    setActiveSoundscape(target.soundscape || 'rain');
    setSessionDurationMin(target.defaultDuration || 45);
    showToast(`Instancia activada: ${target.name}`);

    if (decoded.triggerAction === 'instant') {
      setCurrentScreen('state-b');
    } else {
      setCurrentScreen('state-a');
    }
  };

  const handleToggleFaceDown = () => {
    const nextState = !isFaceDown;
    setIsFaceDown(nextState);
    triggerHaptic('light');
  };

  const handleNextSoundscape = useCallback(() => {
    const next = audio8D.nextSoundscape();
    setActiveSoundscape(next);
    triggerHaptic('light');
    showToast(`Sonido 8D: ${audio8D.getSoundscapeName(next)}`);
  }, [showToast]);

  // Global keyboard shortcuts & Ctrl+K Command Palette (for PC / external keyboard)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCommandPalette((prev) => !prev);
        return;
      }

      if (e.key === 'Escape') {
        if (showCommandPalette) setShowCommandPalette(false);
        else if (showDeviceLink) setShowDeviceLink(false);
        else if (showQrScanner) setShowQrScanner(false);
        return;
      }

      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || showCommandPalette || showDeviceLink || showQrScanner) {
        return;
      }

      const key = e.key.toLowerCase();
      if (key === 'm') {
        setAudioFreeMode((prev) => {
          const next = !prev;
          if (!next) setVisualAlert(null);
          showToast(next ? 'Modo Sin Sonido activado' : 'Modo Sin Sonido desactivado');
          return next;
        });
      } else if (key === 's' && currentScreen === 'state-b') {
        handleNextSoundscape();
      } else if (key === 'n') {
        setCurrentScreen('state-d');
      } else if (key === 'e') {
        setEditingEnvironment(null);
        setCurrentScreen('new-env');
      } else if (key === 'l') {
        setShowDeviceLink(true);
      } else if (key === 'h') {
        setIsFaceDown(false);
        setCurrentScreen('home');
      } else if (key === '1' || key === '2' || key === '3') {
        const idx = parseInt(key, 10) - 1;
        const env = environments[idx];
        if (env && currentScreen === 'home') {
          setActiveEnvironment(env);
          setActiveSoundscape(env.soundscape || 'rain');
          setSessionDurationMin(env.defaultDuration || 45);
          setCurrentScreen('state-b');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentScreen, environments, handleNextSoundscape, showCommandPalette, showDeviceLink, showQrScanner, showToast]);

  const commands: CommandItem[] = [
    ...environments.slice(0, 3).map((env, idx) => ({
      id: `start-${env.id}`,
      label: `Iniciar sesión: ${env.name} (${env.defaultDuration} min)`,
      category: 'Sesión',
      shortcut: `${idx + 1}`,
      icon: 'play' as const,
      action: () => {
        setActiveEnvironment(env);
        setActiveSoundscape(env.soundscape || 'rain');
        setSessionDurationMin(env.defaultDuration || 45);
        setCurrentScreen('state-b');
      },
    })),
    {
      id: 'new-env',
      label: 'Crear nueva instancia (QR / NFC)',
      category: 'Entornos',
      shortcut: 'E',
      icon: 'play',
      action: () => {
        setEditingEnvironment(null);
        setCurrentScreen('new-env');
      },
    },
    {
      id: 'quick-note',
      label: 'Abrir nota rápida',
      category: 'Notas',
      shortcut: 'N',
      icon: 'note',
      action: () => setCurrentScreen('state-d'),
    },
    {
      id: 'toggle-audio-free',
      label: audioFreeMode ? 'Desactivar Modo Sin Sonido' : 'Activar Modo Sin Sonido',
      category: 'Accesibilidad',
      shortcut: 'M',
      icon: 'audio',
      action: () => {
        const next = !audioFreeMode;
        setAudioFreeMode(next);
        if (!next) setVisualAlert(null);
        showToast(next ? 'Modo Sin Sonido activado' : 'Modo Sin Sonido desactivado');
      },
    },
    {
      id: 'device-link',
      label: isDeviceLinked ? 'Gestionar móvil vinculado' : 'Vincular móvil con código de 6 dígitos',
      category: 'Dispositivos',
      shortcut: 'L',
      icon: 'settings',
      action: () => setShowDeviceLink(true),
    },
    {
      id: 'next-sound',
      label: 'Cambiar paisaje sonoro 8D',
      category: 'Audio',
      shortcut: 'S',
      icon: 'audio',
      action: handleNextSoundscape,
    },
    {
      id: 'toggle-theme',
      label: getThemeMode(theme) === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro',
      category: 'Apariencia',
      shortcut: 'T',
      icon: 'theme',
      action: () => handleColorModeChange(getThemeMode(theme) === 'dark' ? 'light' : 'dark'),
    },
    {
      id: 'open-settings',
      label: 'Abrir Ajustes y Test de Ishihara',
      category: 'Navegación',
      shortcut: ',',
      icon: 'settings',
      action: () => setCurrentScreen('settings'),
    },
    {
      id: 'go-home',
      label: 'Ir a Inicio',
      category: 'Navegación',
      shortcut: 'H',
      icon: 'home',
      action: () => {
        setIsFaceDown(false);
        setCurrentScreen('home');
      },
    },
  ];

  const handleSaveRealVoiceNote = (spokenText: string) => {
    const clean = spokenText.trim();
    if (!clean) return;
    const newNote: QuickNote = {
      id: `voice-${Date.now()}`,
      type: 'voice',
      title: clean.length > 38 ? `${clean.slice(0, 38)}...` : clean,
      transcript: clean,
      duration: 'Voz',
      environment: activeEnvironment.name,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setQuickNotes((prev) => [newNote, ...prev]);
    showToast('Nota de voz guardada y transcrita');
  };

  const currentTriggerTarget = triggerEnv || editingEnvironment || activeEnvironment;

  return (
    <MobileShell
      isFaceDown={isFaceDown}
      onPickUp={handleToggleFaceDown}
      daltonismType={daltonismType}
      theme={theme}
      audioFreeMode={audioFreeMode}
      visualAlert={visualAlert}
      onDismissVisualAlert={() => setVisualAlert(null)}
    >
      {/* Floating Toast */}
      {toastMessage && (
        <div
          style={{
            position: 'absolute',
            bottom: 'calc(env(safe-area-inset-bottom, 0px) + 84px)',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 10000,
            padding: '9px 16px',
            borderRadius: '20px',
            backgroundColor: '#1E242B',
            color: '#E6E4DD',
            fontSize: '12px',
            fontWeight: 700,
            boxShadow: '0 8px 24px rgba(0,0,0,0.35)',
            border: '1px solid rgba(104, 176, 160, 0.4)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            pointerEvents: 'none',
            maxWidth: '90%',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
          className="animate-fade-in"
        >
          <span style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: '#68B0A0', flexShrink: 0 }} />
          <span>{toastMessage}</span>
        </div>
      )}

      {currentScreen === 'home' && (
        <HomeScreen
          environments={environments}
          quickNotes={quickNotes}
          onOpenEnvironment={(env) => {
            setActiveEnvironment(env);
            setActiveSoundscape(env.soundscape || 'rain');
            setSessionDurationMin(env.defaultDuration || 45);
            setCurrentScreen('state-a');
          }}
          onEditEnvironment={(env) => {
            setEditingEnvironment(env);
            setCurrentScreen('new-env');
          }}
          onOpenEnvTrigger={(env, mode) => {
            setTriggerEnv(env);
            setActiveEnvironment(env);
            setCurrentScreen(mode);
          }}
          onNewEnvironment={() => {
            setEditingEnvironment(null);
            setCurrentScreen('new-env');
          }}
          onNavigateSettings={() => setCurrentScreen('settings')}
          onScanPhysicalTag={() => setShowQrScanner(true)}
          onDeleteNote={(id) => {
            setQuickNotes((prev) => prev.filter((n) => n.id !== id));
            showToast('Nota archivada');
          }}
          onNavigateHome={() => setCurrentScreen('home')}
          audioFreeMode={audioFreeMode}
          isDeviceLinked={deviceLink.isConnected}
          onOpenDeviceLink={() => setShowDeviceLink(true)}
          onOpenCommandPalette={() => setShowCommandPalette(true)}
        />
      )}

      {currentScreen === 'settings' && (
        <SettingsScreen
          currentTheme={theme}
          themeFamily={themeFamily}
          colorMode={colorMode}
          daltonismType={daltonismType}
          audioFreeMode={audioFreeMode}
          isDeviceLinked={deviceLink.isConnected}
          onOpenDeviceLink={() => setShowDeviceLink(true)}
          onThemeChange={handleThemeChange}
          onColorModeChange={handleColorModeChange}
          onThemeFamilyChange={handleThemeFamilyChange}
          onDaltonismChange={(newDaltonism) => {
            setDaltonismType(newDaltonism);
            showToast(newDaltonism === 'none' ? 'Perfil visual: Default' : `Perfil visual: ${newDaltonism}`);
          }}
          onAudioFreeModeChange={(enabled) => {
            setAudioFreeMode(enabled);
            if (!enabled) setVisualAlert(null);
            showToast(enabled ? 'Modo Sin Sonido activado' : 'Modo Sin Sonido desactivado');
          }}
          onBack={() => setCurrentScreen('home')}
        />
      )}

      {currentScreen === 'new-env' && (
        <NewEnvironmentScreen
          existingEnv={editingEnvironment}
          canDelete={environments.length > 1}
          onDelete={(id) => {
            setEnvironments((prev) => {
              const filtered = prev.filter((e) => e.id !== id);
              if (activeEnvironment.id === id && filtered[0]) {
                setActiveEnvironment(filtered[0]);
              }
              return filtered;
            });
            setEditingEnvironment(null);
            showToast('Instancia eliminada');
            setCurrentScreen('home');
          }}
          onSave={(savedEnv, nextStep = 'home') => {
            setEnvironments((prev) => {
              const exists = prev.some((e) => e.id === savedEnv.id);
              return exists ? prev.map((e) => (e.id === savedEnv.id ? savedEnv : e)) : [...prev, savedEnv];
            });
            setActiveEnvironment(savedEnv);
            setTriggerEnv(savedEnv);
            setEditingEnvironment(savedEnv);

            const { hasQr, hasNfc } = getEnvTriggers(savedEnv);
            if (nextStep === 'qr') {
              showToast(
                hasQr && hasNfc
                  ? `QR y NFC únicos listos para "${savedEnv.name}"`
                  : `QR único generado para "${savedEnv.name}"`
              );
              setCurrentScreen('qr');
            } else if (nextStep === 'nfc') {
              showToast(`Listo para grabar NFC de "${savedEnv.name}"`);
              setCurrentScreen('nfc');
            } else {
              showToast(`Instancia "${savedEnv.name}" guardada`);
              setCurrentScreen('home');
            }
          }}
          onCancel={() => setCurrentScreen('home')}
          onNavigateHome={() => setCurrentScreen('home')}
        />
      )}

      {currentScreen === 'qr' && (
        <QrScreen
          environment={currentTriggerTarget}
          onSwitchToNfc={() => setCurrentScreen('nfc')}
          onUpdateAction={(action) => {
            const target = currentTriggerTarget;
            const updated: Environment = { ...target, triggerAction: action };
            setEnvironments((prev) => prev.map((e) => (e.id === target.id ? updated : e)));
            setTriggerEnv(updated);
            if (editingEnvironment?.id === target.id) setEditingEnvironment(updated);
            if (activeEnvironment.id === target.id) setActiveEnvironment(updated);
          }}
          onBack={() => setCurrentScreen('home')}
          onNavigateHome={() => setCurrentScreen('home')}
        />
      )}

      {currentScreen === 'nfc' && (
        <NfcScreen
          environment={currentTriggerTarget}
          onSwitchToQr={() => setCurrentScreen('qr')}
          onUpdateAction={(action) => {
            const target = currentTriggerTarget;
            const updated: Environment = { ...target, triggerAction: action };
            setEnvironments((prev) => prev.map((e) => (e.id === target.id ? updated : e)));
            setTriggerEnv(updated);
            if (editingEnvironment?.id === target.id) setEditingEnvironment(updated);
            if (activeEnvironment.id === target.id) setActiveEnvironment(updated);
          }}
          onBack={() => setCurrentScreen('home')}
          onNavigateHome={() => setCurrentScreen('home')}
        />
      )}

      {currentScreen === 'state-a' && (
        <StateAPreviewScreen
          environment={activeEnvironment}
          onBack={() => setCurrentScreen('home')}
          onEdit={() => {
            setEditingEnvironment(activeEnvironment);
            setCurrentScreen('new-env');
          }}
          onStartSession={(duration, tools) => {
            setSessionDurationMin(duration || activeEnvironment.defaultDuration || 45);
            setActiveSoundscape(tools.soundscape);
            setCurrentScreen('state-b');
          }}
          onNavigateHome={() => setCurrentScreen('home')}
        />
      )}

      {currentScreen === 'state-b' && (
        <StateBActiveScreen
          environment={activeEnvironment}
          totalSeconds={(sessionDurationMin || activeEnvironment.defaultDuration || 45) * 60}
          soundscape={activeSoundscape}
          audioFreeMode={audioFreeMode}
          isDeviceLinked={isDeviceLinked}
          remoteMobileFaceDown={effectiveRemoteFaceDown}
          onOpenDeviceLink={() => setShowDeviceLink(true)}
          onTriggerVisualAlert={handleTriggerVisualAlert}
          onExitSession={() => {
            setIsFaceDown(false);
            showToast('Sesión finalizada');
            setCurrentScreen('home');
          }}
          onFaceDownToggle={handleToggleFaceDown}
          onChangeSoundscape={handleNextSoundscape}
          onSaveVoiceNote={handleSaveRealVoiceNote}
          onOpenQuickNoteManual={() => setCurrentScreen('state-d')}
          onNavigateHome={() => {
            setIsFaceDown(false);
            setCurrentScreen('home');
          }}
        />
      )}

      {currentScreen === 'state-d' && (
        <StateDQuickNoteScreen
          environmentName={activeEnvironment.name}
          onSaveNote={(noteText) => {
            const newNote: QuickNote = {
              id: `note-${Date.now()}`,
              type: 'text',
              text: noteText,
              transcript: noteText,
              environment: activeEnvironment.name,
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            };
            setQuickNotes((prev) => [newNote, ...prev]);
            showToast('Nota guardada');
            setCurrentScreen('state-b');
          }}
          onCancel={() => setCurrentScreen('state-b')}
        />
      )}

      {/* Real Camera QR + Web NFC Scanner Modal */}
      <QrScannerModal
        isOpen={showQrScanner}
        onClose={() => setShowQrScanner(false)}
        onEnvironmentScanned={handleEnvironmentScanned}
      />

      {/* Real Mobile <-> PC Pairing Modal via 6-digit code */}
      <DeviceLinkModal
        isOpen={showDeviceLink}
        onClose={() => setShowDeviceLink(false)}
        deviceCode={deviceLink.deviceCode}
        role={deviceLink.role}
        status={deviceLink.status}
        connectedCode={deviceLink.connectedCode}
        errorMsg={deviceLink.errorMsg}
        onStartHosting={() => deviceLink.startHosting()}
        onConnectWithCode={(code) => deviceLink.connectWithCode(code)}
        onRegenerateCode={() => deviceLink.regenerateCode()}
        onDisconnect={() => {
          deviceLink.disconnect();
          showToast('Dispositivos desvinculados');
        }}
      />

      {/* Keyboard Command Palette (Ctrl+K on Desktop/Tablet) */}
      <CommandPaletteModal
        isOpen={showCommandPalette}
        onClose={() => setShowCommandPalette(false)}
        commands={commands}
        isDark={getThemeMode(theme) === 'dark'}
        onQuickCreateNote={(text) => {
          const newNote: QuickNote = {
            id: `note-${Date.now()}`,
            type: 'text',
            text,
            transcript: text,
            environment: activeEnvironment.name,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };
          setQuickNotes((prev) => [newNote, ...prev]);
          showToast('Nota rápida guardada');
        }}
      />
    </MobileShell>
  );
};

export default App;
