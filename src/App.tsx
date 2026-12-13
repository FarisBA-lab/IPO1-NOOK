import React, { useState, useEffect } from 'react';
import type { Screen, Theme, ThemeFamily, ColorMode, Environment, QuickNote, Soundscape, DaltonismType, DeviceViewport } from './types';
import { PhoneContainer, type VisualAlertState } from './components/PhoneContainer';
import { HardwareSimulator } from './components/HardwareSimulator';
import { CommandPaletteModal, type CommandItem } from './components/CommandPaletteModal';
import { LoginScreen } from './screens/LoginScreen';
import { RegisterScreen } from './screens/RegisterScreen';
import { HomeScreen } from './screens/HomeScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { NewEnvironmentScreen } from './screens/NewEnvironmentScreen';
import { QrScreen } from './screens/QrScreen';
import { NfcScreen } from './screens/NfcScreen';
import { StateAPreviewScreen } from './screens/StateAPreviewScreen';
import { StateBActiveScreen } from './screens/StateBActiveScreen';
import { StateCAlertScreen } from './screens/StateCAlertScreen';
import { StateDQuickNoteScreen } from './screens/StateDQuickNoteScreen';
import { audio8D } from './utils/audio8d';
import { triggerHaptic } from './utils/haptics';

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

export const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [themeFamily, setThemeFamily] = useState<ThemeFamily>('nook');
  const [colorMode, setColorMode] = useState<ColorMode>('light');
  const [theme, setTheme] = useState<Theme>('light');
  const [daltonismType, setDaltonismType] = useState<DaltonismType>('none');
  const [deviceViewport, setDeviceViewport] = useState<DeviceViewport>('mobile');
  const [phoneSynced, setPhoneSynced] = useState<boolean>(true);
  const [audioFreeMode, setAudioFreeMode] = useState<boolean>(false);
  const [visualAlert, setVisualAlert] = useState<VisualAlertState | null>(null);
  const [showCommandPalette, setShowCommandPalette] = useState<boolean>(false);
  const [showBezel, setShowBezel] = useState<boolean>(true);
  const [isFaceDown, setIsFaceDown] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Handle color mode changes (Claro / Oscuro / Sistema)
  const handleColorModeChange = (newMode: ColorMode) => {
    setColorMode(newMode);
    setTheme(resolveTheme(themeFamily, newMode));
  };

  // Handle theme family changes (Nook, Cristal, Roble, Niebla, Sepia)
  const handleThemeFamilyChange = (newFamily: ThemeFamily) => {
    setThemeFamily(newFamily);
    setTheme(resolveTheme(newFamily, colorMode));
  };

  // Direct theme change (backward compatibility)
  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme);
    setThemeFamily(getThemeFamily(newTheme));
    setColorMode(getThemeMode(newTheme));
  };

  // Listen for OS system theme changes if colorMode === 'system'
  useEffect(() => {
    if (colorMode !== 'system') return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      setTheme(resolveTheme(themeFamily, 'system'));
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [colorMode, themeFamily]);

  // Initial environments from Figma Page 2
  const [environments, setEnvironments] = useState<Environment[]>([
    {
      id: '1',
      name: 'Biblioteca General',
      icon: 'book',
      trigger: 'nfc',
      triggerAction: 'instant',
      defaultDuration: 45,
      flipToFocus: true,
      biblioMode: true,
      audio8D: true,
      soundscape: 'rain',
      quickNotes: true,
    },
    {
      id: '2',
      name: 'Escritorio Casa',
      icon: 'laptop',
      trigger: 'qr',
      triggerAction: 'preview',
      defaultDuration: 50,
      flipToFocus: true,
      biblioMode: false,
      audio8D: true,
      soundscape: 'whitenoise',
      quickNotes: true,
    },
    {
      id: '3',
      name: 'Sala de Estudio ESIIAB',
      icon: 'building',
      trigger: 'nfc',
      triggerAction: 'instant',
      defaultDuration: 45,
      flipToFocus: true,
      biblioMode: true,
      audio8D: true,
      soundscape: 'forest',
      quickNotes: true,
    },
  ]);

  const [activeEnvironment, setActiveEnvironment] = useState<Environment>(environments[0]);
  const [editingEnvironment, setEditingEnvironment] = useState<Environment | null>(null);
  const [activeSoundscape, setActiveSoundscape] = useState<Soundscape>('rain');

  // Initial recent notes from Figma Page 2 (with written transcripts for Reto 7 Audio-Free Mode)
  const [quickNotes, setQuickNotes] = useState<QuickNote[]>([
    {
      id: 'note-1',
      type: 'voice',
      title: 'Repasar tema de leyes de la Gestalt',
      transcript: 'Repasar proximidad, semejanza y cierre del Tema 2 antes del parcial del jueves.',
      duration: '0:09 s',
      environment: 'Biblioteca General',
      timestamp: 'Hoy',
    },
    {
      id: 'note-2',
      type: 'voice',
      title: 'Imprimir pegatina QR para escritorio',
      transcript: 'Colocar el código QR junto al flexo de casa para entrar directo a estudiar.',
      duration: '0:14 s',
      environment: 'Escritorio Habitación',
      timestamp: 'Hoy',
    },
  ]);

  // Update data-theme and data-daltonism attributes on root container
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-daltonism', daltonismType);
  }, [daltonismType]);

  // Toast feedback helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Reto 7: Disparo de aviso visual de alta visibilidad (destello perimetral + tarjeta)
  const triggerVisualMilestoneAlert = () => {
    triggerHaptic('warning');
    setVisualAlert({
      title: 'Mitad de sesión alcanzada (50 %)',
      subtitle: `${activeEnvironment.name} · Quedan ${Math.round(activeEnvironment.defaultDuration / 2)} min · Aviso visual sin sonido`,
    });
  };

  // Reto 2: Atajos globales de teclado activos solo en Tablet y Ordenador (10 comandos reales)
  useEffect(() => {
    const supportsKeyboard = deviceViewport === 'tablet' || deviceViewport === 'desktop';
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA';

      if (supportsKeyboard && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCommandPalette((prev) => !prev);
        return;
      }

      if (isTyping) return;

      if (e.key === 'Escape') {
        if (visualAlert) {
          setVisualAlert(null);
        } else if (showCommandPalette) {
          setShowCommandPalette(false);
        } else if (currentScreen === 'settings' || currentScreen === 'state-a' || currentScreen === 'new-env') {
          setCurrentScreen('home');
        }
        return;
      }

      if (!supportsKeyboard || showCommandPalette) return;

      const k = e.key.toLowerCase();
      if (e.key === '/') {
        e.preventDefault();
        setShowCommandPalette(true);
      } else if (k === '1') {
        setActiveEnvironment(environments[0]);
        setActiveSoundscape(environments[0].soundscape || 'rain');
        setCurrentScreen('state-b');
        showToast('Atajo [1]: Sesión iniciada en Biblioteca General');
      } else if (k === '2') {
        const env = environments[1] || environments[0];
        setActiveEnvironment(env);
        setActiveSoundscape(env.soundscape || 'whitenoise');
        setCurrentScreen('state-b');
        showToast(`Atajo [2]: Sesión iniciada en ${env.name}`);
      } else if (k === '3') {
        const env = environments[2] || environments[0];
        setActiveEnvironment(env);
        setActiveSoundscape(env.soundscape || 'forest');
        setCurrentScreen('state-b');
        showToast(`Atajo [3]: Sesión iniciada en ${env.name}`);
      } else if (k === 'n') {
        e.preventDefault();
        setCurrentScreen('state-d');
      } else if (k === 's') {
        const next = audio8D.nextSoundscape();
        setActiveSoundscape(next);
        showToast(`Atajo [S]: ${audio8D.getSoundscapeName(next)}`);
      } else if (k === 'm') {
        setAudioFreeMode((prev) => {
          const next = !prev;
          if (!next) setVisualAlert(null);
          showToast(next ? 'Atajo [M]: Modo Sin Sonido ON' : 'Atajo [M]: Modo Sin Sonido OFF');
          return next;
        });
      } else if (k === 't') {
        const nextMode = getThemeMode(theme) === 'dark' ? 'light' : 'dark';
        setColorMode(nextMode);
        setTheme(resolveTheme(themeFamily, nextMode));
        showToast(`Atajo [T]: Modo ${nextMode === 'dark' ? 'Oscuro' : 'Claro'}`);
      } else if (k === 'f' && deviceViewport === 'desktop') {
        setPhoneSynced((prev) => {
          const next = !prev;
          if (!next) setIsFaceDown(false);
          showToast(next ? 'Atajo [F]: Móvil vinculado (Flip-to-Focus, QR y NFC)' : 'Atajo [F]: Modo independiente en Ordenador');
          return next;
        });
      } else if (e.key === ',') {
        e.preventDefault();
        setCurrentScreen('settings');
      } else if (e.key === '+' && currentScreen === 'home') {
        setEditingEnvironment(null);
        setCurrentScreen('new-env');
      } else if (e.key === ' ' && currentScreen === 'home') {
        e.preventDefault();
        setActiveEnvironment(environments[0]);
        setActiveSoundscape(environments[0].soundscape || 'rain');
        setCurrentScreen('state-b');
        showToast('Atajo [Espacio]: Sesión iniciada');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentScreen, showCommandPalette, visualAlert, deviceViewport, environments, theme, themeFamily]);

  // 8D Audio manager reacting to session states & Reto 7 Audio-Free Mode
  useEffect(() => {
    if (currentScreen === 'state-b' && !audioFreeMode) {
      audio8D.play(activeSoundscape);
    } else {
      audio8D.pause();
    }
  }, [currentScreen, activeSoundscape, audioFreeMode]);

  // Handle hardware actions
  const handleSimulateNfcTap = () => {
    const targetEnv = environments[0];
    setActiveEnvironment(targetEnv);
    setActiveSoundscape(targetEnv.soundscape || 'rain');
    triggerHaptic('success');
    showToast(`NFC detectado: "${targetEnv.name}"`);

    if (targetEnv.triggerAction === 'instant') {
      setCurrentScreen('state-b');
    } else {
      setCurrentScreen('state-a');
    }
  };

  const handleSimulateQrScan = () => {
    const targetEnv = environments[1] || environments[0];
    setActiveEnvironment(targetEnv);
    setActiveSoundscape(targetEnv.soundscape || 'whitenoise');
    triggerHaptic('success');
    showToast(`QR escaneado: "${targetEnv.name}"`);

    if (targetEnv.triggerAction === 'instant') {
      setCurrentScreen('state-b');
    } else {
      setCurrentScreen('state-a');
    }
  };

  const handleSimulateVolPlusDouble = () => {
    const next = audio8D.nextSoundscape();
    setActiveSoundscape(next);
    triggerHaptic('light');
    showToast(`2× Vol + : ${audio8D.getSoundscapeName(next)}`);
  };

  const handleSimulateVolMinusHold = () => {
    triggerHaptic('success');
    const newNote: QuickNote = {
      id: `voice-${Date.now()}`,
      type: 'voice',
      title: `Nota grabada con Vol − (${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`,
      duration: '0:07 s',
      environment: activeEnvironment.name,
      timestamp: 'Ahora',
    };
    setQuickNotes((prev) => [newNote, ...prev]);
    showToast('🎙️ Nota de voz: Levantamiento permitido sin penalización');
  };

  const handleToggleFaceDown = () => {
    const nextState = !isFaceDown;
    setIsFaceDown(nextState);
    triggerHaptic('medium');

    // If phone is in active session and picked up from face-down after grace period -> Trigger Estado C!
    if (!nextState && currentScreen === 'state-b') {
      setCurrentScreen('state-c');
    } else if (nextState && currentScreen === 'state-c') {
      // If phone is put back face-down during Estado C -> return to Estado B!
      setCurrentScreen('state-b');
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100vw',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        backgroundColor: '#0A0E0D',
        position: 'relative',
      }}
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            top: 24,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 10000,
            padding: '10px 20px',
            borderRadius: '24px',
            backgroundColor: '#1E242B',
            color: '#E6E4DD',
            fontSize: '13px',
            fontWeight: 700,
            boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
            border: '1px solid rgba(104, 176, 160, 0.4)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            pointerEvents: 'none',
          }}
          className="animate-fade-in"
        >
          <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#68B0A0' }} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Responsive Screen Container (Compact 320px / Mobile 402px / Tablet 760px) */}
      <PhoneContainer
        showBezel={showBezel}
        isFaceDown={deviceViewport === 'desktop' ? false : isFaceDown}
        onPickUp={handleToggleFaceDown}
        activeScreen={currentScreen}
        daltonismType={daltonismType}
        theme={theme}
        deviceViewport={deviceViewport}
        phoneSynced={phoneSynced}
        onTogglePhoneSync={() => {
          setPhoneSynced((prev) => {
            const next = !prev;
            if (!next) setIsFaceDown(false);
            showToast(next ? 'Móvil vinculado: funciones móviles (Flip-to-Focus, QR y NFC) activas' : 'Modo independiente en Ordenador');
            return next;
          });
        }}
        audioFreeMode={audioFreeMode}
        visualAlert={visualAlert}
        onDismissVisualAlert={() => setVisualAlert(null)}
      >
        {currentScreen === 'login' && (
          <LoginScreen
            onLogin={() => setCurrentScreen('home')}
            onNavigateRegister={() => setCurrentScreen('register')}
          />
        )}

        {currentScreen === 'register' && (
          <RegisterScreen
            onRegister={() => setCurrentScreen('home')}
            onNavigateLogin={() => setCurrentScreen('login')}
          />
        )}

        {currentScreen === 'home' && (
          <HomeScreen
            environments={environments}
            quickNotes={quickNotes}
            onOpenEnvironment={(env) => {
              setActiveEnvironment(env);
              setActiveSoundscape(env.soundscape || 'rain');
              setCurrentScreen('state-a');
            }}
            onEditEnvironment={(env) => {
              setEditingEnvironment(env);
              setCurrentScreen('new-env');
            }}
            onNewEnvironment={() => {
              setEditingEnvironment(null);
              setCurrentScreen('new-env');
            }}
            onNavigateSettings={() => setCurrentScreen('settings')}
            onScanPhysicalTag={handleSimulateNfcTap}
            onDeleteNote={(id) => {
              setQuickNotes((prev) => prev.filter((n) => n.id !== id));
              showToast('Nota archivada');
            }}
            onNavigateHome={() => setCurrentScreen('home')}
            audioFreeMode={audioFreeMode}
            deviceViewport={deviceViewport}
            phoneSynced={phoneSynced}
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
            deviceViewport={deviceViewport}
            onThemeChange={handleThemeChange}
            onColorModeChange={handleColorModeChange}
            onThemeFamilyChange={handleThemeFamilyChange}
            onDaltonismChange={(newDaltonism) => {
              setDaltonismType(newDaltonism);
              showToast(
                newDaltonism === 'none'
                  ? 'Perfil visual: Default'
                  : `Perfil visual: Adaptado a ${newDaltonism}`
              );
            }}
            onAudioFreeModeChange={(enabled) => {
              setAudioFreeMode(enabled);
              if (!enabled) setVisualAlert(null);
              showToast(enabled ? 'Modo Sin Sonido activado (Transcripciones + destello visual)' : 'Modo Sin Sonido desactivado');
            }}
            onOpenCommandPalette={() => setShowCommandPalette(true)}
            onBack={() => setCurrentScreen('home')}
            onLogout={() => setCurrentScreen('login')}
          />
        )}

        {currentScreen === 'new-env' && (
          <NewEnvironmentScreen
            existingEnv={editingEnvironment}
            onSave={(newEnv) => {
              if (editingEnvironment) {
                setEnvironments((prev) => prev.map((e) => (e.id === newEnv.id ? newEnv : e)));
                showToast(`Entorno "${newEnv.name}" actualizado`);
              } else {
                setEnvironments((prev) => [...prev, newEnv]);
                showToast(`Nuevo entorno "${newEnv.name}" creado`);
              }
              setCurrentScreen('home');
            }}
            onCancel={() => setCurrentScreen('home')}
            onNavigateQr={() => setCurrentScreen('qr')}
            onNavigateNfc={() => setCurrentScreen('nfc')}
            onNavigateHome={() => setCurrentScreen('home')}
          />
        )}

        {currentScreen === 'qr' && (
          <QrScreen
            environmentName={editingEnvironment ? editingEnvironment.name : 'Sala de Estudio ESIIAB'}
            onBack={() => setCurrentScreen('new-env')}
            onNavigateHome={() => setCurrentScreen('home')}
          />
        )}

        {currentScreen === 'nfc' && (
          <NfcScreen
            onBack={() => setCurrentScreen('new-env')}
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
            onStartSession={(_duration, tools) => {
              setActiveSoundscape(tools.soundscape);
              setCurrentScreen('state-b');
            }}
            onNavigateHome={() => setCurrentScreen('home')}
          />
        )}

        {currentScreen === 'state-b' && (
          <StateBActiveScreen
            environment={activeEnvironment}
            initialSeconds={2600}
            totalSeconds={activeEnvironment.defaultDuration * 60 || 2700}
            soundscape={activeSoundscape}
            audioFreeMode={audioFreeMode}
            deviceViewport={deviceViewport}
            phoneSynced={phoneSynced}
            isPhoneFaceDown={isFaceDown}
            onTogglePhoneSync={() => {
              setPhoneSynced((prev) => {
                const next = !prev;
                if (!next) setIsFaceDown(false);
                showToast(next ? 'Móvil vinculado: funciones móviles activas' : 'Modo independiente en Ordenador');
                return next;
              });
            }}
            onTriggerVisualMilestone={triggerVisualMilestoneAlert}
            onOpenCommandPalette={() => setShowCommandPalette(true)}
            onExitSession={() => {
              showToast('Sesión finalizada con éxito');
              setCurrentScreen('home');
            }}
            onPhoneLifted={() => setCurrentScreen('state-c')}
            onFaceDownToggle={handleToggleFaceDown}
            onChangeSoundscape={handleSimulateVolPlusDouble}
            onRecordVoiceNote={handleSimulateVolMinusHold}
            onOpenQuickNoteManual={() => {
              showToast('Modo notas: Levantamiento permitido sin penalización');
              setCurrentScreen('state-d');
            }}
            onNavigateHome={() => setCurrentScreen('home')}
          />
        )}

        {currentScreen === 'state-c' && (
          <StateCAlertScreen
            onReturnToSession={() => setCurrentScreen('state-b')}
            onOpenQuickNote={() => {
              showToast('Modo notas: Levantamiento permitido sin penalización');
              setCurrentScreen('state-d');
            }}
            onTerminateSession={() => {
              showToast('Sesión cancelada');
              setCurrentScreen('home');
            }}
            onNavigateHome={() => setCurrentScreen('home')}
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
                environment: activeEnvironment.name,
                timestamp: 'Ahora',
              };
              setQuickNotes((prev) => [newNote, ...prev]);
              showToast('Nota de texto guardada sin penalización');
              // Return to active session
              setCurrentScreen('state-b');
            }}
            onCancel={() => setCurrentScreen('state-b')}
          />
        )}

        {/* Reto 2: Paleta de comandos rápidos por teclado (Ctrl+K) */}
        <CommandPaletteModal
          isOpen={showCommandPalette}
          onClose={() => setShowCommandPalette(false)}
          isDark={getThemeMode(theme) === 'dark'}
          onQuickCreateNote={(noteText) => {
            const newNote: QuickNote = {
              id: `note-${Date.now()}`,
              type: 'text',
              text: noteText,
              environment: activeEnvironment.name,
              timestamp: 'Ahora',
            };
            setQuickNotes((prev) => [newNote, ...prev]);
            showToast(`Nota guardada por comando: «${noteText}»`);
          }}
          commands={[
            {
              id: 'start-biblio',
              label: 'Iniciar Biblioteca General (45 min)',
              category: 'Entorno rápido',
              shortcut: '1',
              icon: 'play',
              action: () => {
                setActiveEnvironment(environments[0]);
                setActiveSoundscape(environments[0].soundscape || 'rain');
                setCurrentScreen('state-b');
                showToast('Sesión iniciada: Biblioteca General');
              },
            },
            {
              id: 'start-casa',
              label: 'Iniciar Escritorio Casa (50 min)',
              category: 'Entorno rápido',
              shortcut: '2',
              icon: 'play',
              action: () => {
                const env = environments[1] || environments[0];
                setActiveEnvironment(env);
                setActiveSoundscape(env.soundscape || 'whitenoise');
                setCurrentScreen('state-b');
                showToast(`Sesión iniciada: ${env.name}`);
              },
            },
            {
              id: 'start-esiiab',
              label: 'Iniciar Sala de Estudio ESIIAB (45 min)',
              category: 'Entorno rápido',
              shortcut: '3',
              icon: 'play',
              action: () => {
                const env = environments[2] || environments[0];
                setActiveEnvironment(env);
                setActiveSoundscape(env.soundscape || 'forest');
                setCurrentScreen('state-b');
                showToast(`Sesión iniciada: ${env.name}`);
              },
            },
            {
              id: 'new-note',
              label: 'Escribir nota rápida de texto',
              category: 'Anotación sin penalización',
              shortcut: 'N',
              icon: 'note',
              action: () => setCurrentScreen('state-d'),
            },
            {
              id: 'next-sound',
              label: 'Cambiar paisaje de Audio 8D',
              category: 'Control de ambiente',
              shortcut: 'S',
              icon: 'audio',
              action: () => handleSimulateVolPlusDouble(),
            },
            {
              id: 'toggle-audio-free',
              label: audioFreeMode ? 'Desactivar Modo Sin Sonido' : 'Activar Modo Sin Sonido (Reto 7)',
              category: 'Accesibilidad auditiva',
              shortcut: 'M',
              icon: 'audio',
              action: () => {
                const next = !audioFreeMode;
                setAudioFreeMode(next);
                if (!next) setVisualAlert(null);
                showToast(next ? 'Modo Sin Sonido ON' : 'Modo Sin Sonido OFF');
              },
            },
            {
              id: 'toggle-theme',
              label: getThemeMode(theme) === 'dark' ? 'Cambiar a modo Claro' : 'Cambiar a modo Oscuro',
              category: 'Aspecto visual',
              shortcut: 'T',
              icon: 'theme',
              action: () => {
                const nextMode = getThemeMode(theme) === 'dark' ? 'light' : 'dark';
                handleColorModeChange(nextMode);
                showToast(`Modo ${nextMode === 'dark' ? 'Oscuro' : 'Claro'} activado`);
              },
            },
            {
              id: 'toggle-phone-sync',
              label: phoneSynced ? 'Desvincular móvil (Solo ordenador)' : 'Vincular móvil (Funciones móviles)',
              category: 'Flip-to-Focus, QR y NFC en PC',
              shortcut: 'F',
              icon: 'home',
              action: () => {
                setPhoneSynced((prev) => {
                  const next = !prev;
                  if (!next) setIsFaceDown(false);
                  showToast(next ? 'Móvil vinculado (Flip-to-Focus, QR y NFC)' : 'Modo independiente en Ordenador');
                  return next;
                });
              },
            },
            {
              id: 'open-settings',
              label: 'Abrir Ajustes',
              category: 'Navegación rápida',
              shortcut: ',',
              icon: 'settings',
              action: () => setCurrentScreen('settings'),
            },
            {
              id: 'go-home',
              label: 'Volver a Inicio / Cerrar',
              category: 'Navegación rápida',
              shortcut: 'Esc',
              icon: 'home',
              action: () => setCurrentScreen('home'),
            },
          ] as CommandItem[]}
        />

      </PhoneContainer>

      {/* Floating Hardware & Sensory Simulator Dock */}
      <HardwareSimulator
        currentTheme={theme}
        themeFamily={themeFamily}
        colorMode={colorMode}
        daltonismType={daltonismType}
        deviceViewport={deviceViewport}
        audioFreeMode={audioFreeMode}
        onThemeChange={handleThemeChange}
        onColorModeChange={handleColorModeChange}
        onThemeFamilyChange={handleThemeFamilyChange}
        onDaltonismChange={setDaltonismType}
        onDeviceViewportChange={(vp) => {
          setDeviceViewport(vp);
          if (vp === 'compact' || vp === 'mobile') {
            setShowCommandPalette(false);
          }
          if (vp === 'desktop') {
            setIsFaceDown(false);
          }
          showToast(
            vp === 'compact'
              ? 'Pantalla compacta (320×640 px)'
              : vp === 'tablet'
              ? 'Modo Tablet 2 columnas (760×600 px · Ctrl+K activo)'
              : vp === 'desktop'
              ? 'Modo Ordenador / Monitor secundario (940×620 px · Ctrl+K activo)'
              : 'Modo Smartphone estándar (402×874 px)'
          );
        }}
        onAudioFreeModeChange={(enabled) => {
          setAudioFreeMode(enabled);
          if (!enabled) setVisualAlert(null);
          showToast(enabled ? 'Modo Sin Sonido ON: transcripciones y destello visual' : 'Modo Sin Sonido OFF');
        }}
        onTriggerVisualAlert={triggerVisualMilestoneAlert}
        onOpenCommandPalette={() => {
          if (deviceViewport === 'compact' || deviceViewport === 'mobile') {
            setDeviceViewport('desktop');
            setIsFaceDown(false);
            showToast('Cambiado a Ordenador (940×620 px) para usar comandos Ctrl+K');
          }
          setShowCommandPalette(true);
        }}
        showBezel={showBezel}
        onToggleBezel={() => setShowBezel(!showBezel)}
        isFaceDown={isFaceDown}
        onToggleFaceDown={handleToggleFaceDown}
        onSimulateNfcTap={handleSimulateNfcTap}
        onSimulateQrScan={handleSimulateQrScan}
        onSimulateVolPlusDouble={handleSimulateVolPlusDouble}
        onSimulateVolMinusHold={handleSimulateVolMinusHold}
      />
    </div>
  );
};

export default App;
