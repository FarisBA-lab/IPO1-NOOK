import React, { useState, useEffect } from 'react';
import type { Screen, Theme, ThemeFamily, ColorMode, Environment, QuickNote, Soundscape, DaltonismType, DeviceViewport, AmbientZone, SocialContext } from './types';
import { PhoneContainer } from './components/PhoneContainer';
import { HardwareSimulator } from './components/HardwareSimulator';
import { VoiceAssistantModal } from './components/VoiceAssistantModal';
import { TangibleDialModal } from './components/TangibleDialModal';
import type { ParsedVoiceCommand } from './utils/voiceEngine';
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
  const [ambientLux, setAmbientLux] = useState<number>(220);
  const [ambientAutoEnabled, setAmbientAutoEnabled] = useState<boolean>(false);
  const [socialContext, setSocialContext] = useState<SocialContext>('private');
  const [showVoiceModal, setShowVoiceModal] = useState<boolean>(false);
  const [showDialModal, setShowDialModal] = useState<boolean>(false);
  const [showBezel, setShowBezel] = useState<boolean>(true);
  const [isFaceDown, setIsFaceDown] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const ambientZone: AmbientZone = ambientLux < 40 ? 'night' : ambientLux > 600 ? 'sunlight' : 'indoor';

  // Reto 15: Real AmbientLightSensor API + Simulated Lux auto-adaptation
  useEffect(() => {
    if (!ambientAutoEnabled) return;
    if (ambientZone === 'night') {
      setColorMode('dark');
      setTheme(resolveTheme(themeFamily, 'dark'));
    } else {
      setColorMode('light');
      setTheme(resolveTheme(themeFamily, 'light'));
    }
  }, [ambientAutoEnabled, ambientZone, themeFamily]);

  useEffect(() => {
    if (!ambientAutoEnabled) return;
    const SensorCtor = (window as unknown as Record<string, new () => { illuminance: number; onreading: () => void; start: () => void; stop: () => void }>).AmbientLightSensor;
    if (!SensorCtor) return;
    try {
      const sensor = new SensorCtor();
      sensor.onreading = () => {
        if (typeof sensor.illuminance === 'number') {
          setAmbientLux(Math.min(1000, Math.round(sensor.illuminance)));
        }
      };
      sensor.start();
      return () => sensor.stop();
    } catch {
      // Sensor permission unavailable; slider simulation active
    }
  }, [ambientAutoEnabled]);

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

  // Initial recent notes from Figma Page 2
  const [quickNotes, setQuickNotes] = useState<QuickNote[]>([
    {
      id: 'note-1',
      type: 'voice',
      title: 'Repasar tema de leyes de la Gestalt',
      duration: '0:09 s',
      environment: 'Biblioteca General',
      timestamp: 'Hoy',
    },
    {
      id: 'note-2',
      type: 'voice',
      title: 'Imprimir pegatina QR para escritorio',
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

  // 8D Audio manager reacting to session states
  useEffect(() => {
    if (currentScreen === 'state-b') {
      audio8D.play(activeSoundscape);
    } else if (currentScreen === 'state-c' || currentScreen === 'state-d') {
      audio8D.pause();
    } else {
      audio8D.pause();
    }
  }, [currentScreen, activeSoundscape]);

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
        isFaceDown={isFaceDown}
        onPickUp={handleToggleFaceDown}
        activeScreen={currentScreen}
        daltonismType={daltonismType}
        theme={theme}
        deviceViewport={deviceViewport}
        ambientZone={ambientZone}
        ambientLux={ambientLux}
        ambientAutoEnabled={ambientAutoEnabled}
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
            onOpenVoiceAssistant={() => setShowVoiceModal(true)}
            onOpenTangibleDial={() => setShowDialModal(true)}
          />
        )}

        {currentScreen === 'settings' && (
          <SettingsScreen
            currentTheme={theme}
            themeFamily={themeFamily}
            colorMode={colorMode}
            daltonismType={daltonismType}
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
        {/* Reto 12: Acceso por Voz (STT + TTS) Modal */}
        <VoiceAssistantModal
          isOpen={showVoiceModal}
          onClose={() => setShowVoiceModal(false)}
          socialContext={socialContext}
          onSocialContextChange={setSocialContext}
          onExecuteCommand={(cmd: ParsedVoiceCommand) => {
            if (cmd.intent === 'quick_note' && cmd.noteText) {
              const newNote: QuickNote = {
                id: `note-${Date.now()}`,
                type: 'voice',
                title: cmd.noteText,
                duration: 'STT Voz',
                environment: activeEnvironment.name,
                timestamp: 'Ahora',
              };
              setQuickNotes((prev) => [newNote, ...prev]);
              showToast(`Nota por voz guardada: «${cmd.noteText}»`);
            } else if (cmd.intent === 'start_session') {
              const found = environments.find((e) => e.name === cmd.environmentHint) || environments[0];
              const updatedEnv = { ...found, defaultDuration: cmd.durationMinutes || found.defaultDuration };
              setActiveEnvironment(updatedEnv);
              setActiveSoundscape(updatedEnv.soundscape || 'rain');
              setCurrentScreen('state-b');
              showToast(`Sesión iniciada por voz: ${updatedEnv.name} (${updatedEnv.defaultDuration} min)`);
            } else if (cmd.intent === 'next_sound') {
              handleSimulateVolPlusDouble();
            } else if (cmd.intent === 'toggle_theme' && cmd.themeTarget) {
              handleColorModeChange(cmd.themeTarget);
              showToast(`Tema cambiado por voz a ${cmd.themeTarget === 'dark' ? 'Oscuro' : 'Claro'}`);
            } else if (cmd.intent === 'pause_or_stop') {
              setCurrentScreen('home');
              showToast('Sesión finalizada por voz sin penalizaciones');
            }
          }}
        />

        {/* Reto 5: Interacción Tangible — Dial Físico E-Ink Modal */}
        <TangibleDialModal
          isOpen={showDialModal}
          onClose={() => setShowDialModal(false)}
          activeEnvironment={activeEnvironment}
          onStartFromDial={(mins) => {
            const updatedEnv = { ...activeEnvironment, defaultDuration: mins };
            setActiveEnvironment(updatedEnv);
            setCurrentScreen('state-b');
            showToast(`Dial E-Ink sincronizado: ${mins} min en ${updatedEnv.name}`);
          }}
          onQuickNoteFromDial={(text) => {
            const newNote: QuickNote = {
              id: `note-${Date.now()}`,
              type: 'voice',
              title: text,
              duration: 'Dial TUI',
              environment: activeEnvironment.name,
              timestamp: 'Ahora',
            };
            setQuickNotes((prev) => [newNote, ...prev]);
            showToast('Nota táctil silenciosa guardada desde el Dial E-Ink');
          }}
        />
      </PhoneContainer>

      {/* Floating Hardware & Sensory Simulator Dock */}
      <HardwareSimulator
        currentTheme={theme}
        themeFamily={themeFamily}
        colorMode={colorMode}
        daltonismType={daltonismType}
        deviceViewport={deviceViewport}
        ambientLux={ambientLux}
        ambientAutoEnabled={ambientAutoEnabled}
        onThemeChange={handleThemeChange}
        onColorModeChange={handleColorModeChange}
        onThemeFamilyChange={handleThemeFamilyChange}
        onDaltonismChange={setDaltonismType}
        onDeviceViewportChange={(vp) => {
          setDeviceViewport(vp);
          showToast(
            vp === 'compact'
              ? 'Pantalla compacta (320×640 px)'
              : vp === 'tablet'
              ? 'Modo Tablet 2 columnas (760×600 px)'
              : 'Modo Smartphone estándar (402×874 px)'
          );
        }}
        onAmbientLuxChange={(lux) => {
          setAmbientLux(lux);
          if (!ambientAutoEnabled) setAmbientAutoEnabled(true);
        }}
        onToggleAmbientAuto={() => {
          setAmbientAutoEnabled((prev) => {
            const next = !prev;
            showToast(next ? `Sensor de luz ambiental AUTO (${ambientLux} lx)` : 'Sensor de luz ambiental en manual');
            return next;
          });
        }}
        onOpenVoiceAssistant={() => setShowVoiceModal(true)}
        onOpenTangibleDial={() => setShowDialModal(true)}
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
