import React, { useState } from 'react';
import { ModalPortal } from '../components/ModalPortal';
import { NookIsotype } from '../assets/vectors';
import {
  X,
  BookOpen,
  Laptop,
  Headphones,
  Building2,
  Coffee,
  QrCode,
  Radio,
  FlaskConical,
  GraduationCap,
  Library,
  Trees,
  Minus,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  deriveTriggerType,
  getEnvTriggers,
  type Environment,
  type Soundscape,
} from '../types';
import { Toggle } from '../components/Toggle';
import { triggerHaptic } from '../utils/haptics';
import { generateInstanceId } from '../utils/qrPayload';

interface NewEnvironmentScreenProps {
  onSave: (env: Environment, nextStep?: 'home' | 'qr' | 'nfc') => void;
  onDelete?: (id: string) => void;
  canDelete?: boolean;
  onCancel: () => void;
  onNavigateHome?: () => void;
  existingEnv?: Environment | null;
}

export const NewEnvironmentScreen: React.FC<NewEnvironmentScreenProps> = ({
  onSave,
  onDelete,
  canDelete = false,
  onCancel,
  onNavigateHome,
  existingEnv,
}) => {
  const initialTriggers = existingEnv ? getEnvTriggers(existingEnv) : { hasQr: true, hasNfc: false };

  const [instanceId] = useState<string>(() => (existingEnv ? existingEnv.id : generateInstanceId()));
  const [name, setName] = useState(existingEnv ? existingEnv.name : '');
  const [selectedIcon, setSelectedIcon] = useState(existingEnv ? existingEnv.icon : 'building');
  const [defaultDuration, setDefaultDuration] = useState<number>(existingEnv ? existingEnv.defaultDuration : 45);
  const [hasQr, setHasQr] = useState<boolean>(initialTriggers.hasQr);
  const [hasNfc, setHasNfc] = useState<boolean>(initialTriggers.hasNfc);
  const [triggerAction, setTriggerAction] = useState<'instant' | 'preview'>(
    existingEnv ? existingEnv.triggerAction : 'instant'
  );
  const [flipToFocus, setFlipToFocus] = useState(existingEnv ? existingEnv.flipToFocus : true);
  const [biblioMode, setBiblioMode] = useState(existingEnv ? existingEnv.biblioMode : true);
  const [audio8D, setAudio8D] = useState(existingEnv ? existingEnv.audio8D : true);
  const [soundscape, setSoundscape] = useState<Soundscape>(existingEnv ? existingEnv.soundscape : 'rain');
  const [quickNotes, setQuickNotes] = useState(existingEnv ? existingEnv.quickNotes : true);
  const [showIconModal, setShowIconModal] = useState(false);

  const iconOptions = [
    { id: 'building', label: 'Facultad', icon: Building2 },
    { id: 'book', label: 'Biblioteca', icon: BookOpen },
    { id: 'laptop', label: 'Escritorio', icon: Laptop },
    { id: 'headphones', label: 'Audio', icon: Headphones },
    { id: 'coffee', label: 'Café', icon: Coffee },
    { id: 'lab', label: 'Laboratorio', icon: FlaskConical },
    { id: 'aula', label: 'Aula Magna', icon: GraduationCap },
    { id: 'library', label: 'Archivo', icon: Library },
    { id: 'nature', label: 'Jardín', icon: Trees },
  ];

  const buildEnvironment = (): Environment => ({
    id: instanceId,
    name: name.trim() || 'Mi espacio de estudio',
    icon: selectedIcon,
    trigger: deriveTriggerType(hasQr, hasNfc),
    hasQr,
    hasNfc,
    triggerAction,
    defaultDuration,
    flipToFocus,
    biblioMode,
    audio8D,
    soundscape,
    quickNotes,
  });

  const handleSave = (overrideNextStep?: 'home' | 'qr' | 'nfc') => {
    triggerHaptic('success');
    const env = buildEnvironment();
    const defaultNext = hasQr ? 'qr' : hasNfc ? 'nfc' : 'home';
    onSave(env, overrideNextStep ?? defaultNext);
  };

  const CurrentIconComp = iconOptions.find((i) => i.id === selectedIcon)?.icon || Building2;

  const primaryCtaLabel =
    hasQr && hasNfc
      ? 'Guardar y configurar QR + NFC'
      : hasQr
      ? 'Guardar y generar QR único'
      : hasNfc
      ? 'Guardar y grabar etiqueta NFC'
      : 'Guardar instancia';

  return (
    <div
      style={{
        flex: 1,
        padding: '16px 20px 24px 20px',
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
            marginBottom: '18px',
          }}
        >
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onCancel();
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
            aria-label="Cerrar y volver"
            title="Cerrar y volver"
          >
            <X size={18} />
          </button>
          <h1 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--text-primary)' }}>
            {existingEnv ? 'Editar instancia' : 'Nueva instancia'}
          </h1>
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              if (onNavigateHome) onNavigateHome();
              else onCancel();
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

        {/* Space Identity */}
        <div style={{ marginBottom: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Identidad del espacio
            </p>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setShowIconModal(true);
              }}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--accent-primary)',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Más iconos ▾
            </button>
          </div>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div
              onClick={() => {
                triggerHaptic('light');
                setShowIconModal(true);
              }}
              style={{
                width: 74,
                height: 74,
                borderRadius: 'var(--radius-card)',
                backgroundColor: 'var(--surface-card)',
                boxShadow: 'var(--shadow-ambient)',
                border: 'var(--card-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--accent-primary)',
                flexShrink: 0,
                cursor: 'pointer',
              }}
              title="Cambiar icono del entorno"
            >
              <CurrentIconComp size={34} strokeWidth={2.2} />
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Mesa biblioteca, Escritorio..."
                style={{
                  width: '100%',
                  height: '42px',
                  backgroundColor: 'var(--surface-card)',
                  borderRadius: '14px',
                  border: 'var(--card-border)',
                  boxShadow: 'var(--shadow-ambient)',
                  padding: '0 14px',
                  fontSize: '14px',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  outline: 'none',
                  fontFamily: 'inherit',
                }}
              />
              <div style={{ display: 'flex', gap: '6px' }}>
                {iconOptions.slice(0, 5).map((item) => {
                  const Icon = item.icon;
                  const isSelected = selectedIcon === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        setSelectedIcon(item.id);
                      }}
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 10,
                        backgroundColor: isSelected ? 'var(--accent-primary)' : 'var(--surface-card)',
                        color: isSelected ? 'var(--bg-main)' : 'var(--text-secondary)',
                        border: 'var(--card-border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: 'var(--shadow-ambient)',
                      }}
                      title={item.label}
                    >
                      <Icon size={16} />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Duration Selector */}
        <div
          style={{
            backgroundColor: 'var(--surface-card)',
            borderRadius: 'var(--radius-card)',
            boxShadow: 'var(--shadow-ambient)',
            border: 'var(--card-border)',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '18px',
          }}
        >
          <div>
            <h4 style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Duración del bloque
            </h4>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Se guardará en el QR y/o NFC de esta instancia
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setDefaultDuration((d) => Math.max(5, d - 5));
              }}
              aria-label="Restar 5 minutos"
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                backgroundColor: 'var(--surface-secondary)',
                color: 'var(--accent-primary)',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <Minus size={15} />
            </button>
            <span
              style={{
                fontSize: '15px',
                fontWeight: 800,
                color: 'var(--text-primary)',
                minWidth: '54px',
                textAlign: 'center',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {defaultDuration} min
            </span>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setDefaultDuration((d) => Math.min(180, d + 5));
              }}
              aria-label="Sumar 5 minutos"
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                backgroundColor: 'var(--surface-secondary)',
                color: 'var(--accent-primary)',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <Plus size={15} />
            </button>
          </div>
        </div>

        {/* Physical Triggers: Independent toggles so a space can have QR, NFC, BOTH, or neither */}
        <div style={{ marginBottom: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Disparadores físicos (uno o ambos)
            </p>
            <span style={{ fontSize: '10.5px', fontWeight: 700, color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
              ID: {instanceId.slice(-8)}
            </span>
          </div>
          <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '10px' }}>
            Un mismo espacio puede tener tanto su código QR único como su etiqueta NFC vinculada.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', width: '100%' }}>
            {/* Toggle Card: QR */}
            <div
              onClick={() => {
                triggerHaptic('light');
                setHasQr((v) => !v);
              }}
              style={{
                backgroundColor: 'var(--surface-card)',
                borderRadius: '20px',
                boxShadow: 'var(--shadow-ambient)',
                border: hasQr ? '2px solid var(--accent-primary)' : 'var(--card-border)',
                padding: '13px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '108px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 10,
                    backgroundColor: hasQr ? 'var(--accent-primary)' : 'var(--surface-secondary)',
                    color: hasQr ? 'var(--bg-main)' : 'var(--accent-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <QrCode size={18} />
                </div>
                <Toggle checked={hasQr} onChange={setHasQr} />
              </div>
              <div>
                <h4 style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Código QR
                </h4>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  {hasQr ? 'Activo · QR único' : 'Desactivado'}
                </p>
              </div>
            </div>

            {/* Toggle Card: NFC */}
            <div
              onClick={() => {
                triggerHaptic('light');
                setHasNfc((v) => !v);
              }}
              style={{
                backgroundColor: 'var(--surface-card)',
                borderRadius: '20px',
                boxShadow: 'var(--shadow-ambient)',
                border: hasNfc ? '2px solid var(--accent-primary)' : 'var(--card-border)',
                padding: '13px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '108px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 10,
                    backgroundColor: hasNfc ? 'var(--accent-primary)' : 'var(--surface-secondary)',
                    color: hasNfc ? 'var(--bg-main)' : 'var(--accent-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Radio size={18} />
                </div>
                <Toggle checked={hasNfc} onChange={setHasNfc} />
              </div>
              <div>
                <h4 style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Etiqueta NFC
                </h4>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  {hasNfc ? 'Activa · Pegatina NFC' : 'Desactivada'}
                </p>
              </div>
            </div>
          </div>

          {/* Action when QR or NFC is enabled */}
          {(hasQr || hasNfc) && (
            <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
              {(
                [
                  { id: 'instant', label: 'Iniciar sesión al instante' },
                  { id: 'preview', label: 'Abrir vista previa' },
                ] as const
              ).map((act) => {
                const active = triggerAction === act.id;
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic('light');
                      setTriggerAction(act.id);
                    }}
                    style={{
                      flex: 1,
                      padding: '8px 10px',
                      borderRadius: '12px',
                      border: active ? '1.5px solid var(--accent-primary)' : 'var(--card-border)',
                      backgroundColor: active ? 'var(--surface-secondary)' : 'var(--surface-card)',
                      color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    {act.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Default Tools */}
        <div style={{ marginBottom: '12px' }}>
          <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '10px' }}>
            Herramientas predeterminadas
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap-grid)' }}>
            <div style={{ display: 'flex', gap: 'var(--gap-grid)', width: '100%' }}>
              <div
                onClick={() => {
                  triggerHaptic('light');
                  setFlipToFocus(!flipToFocus);
                }}
                style={{
                  flex: 1,
                  backgroundColor: 'var(--surface-card)',
                  borderRadius: 'var(--radius-card)',
                  boxShadow: 'var(--shadow-ambient)',
                  border: 'var(--card-border)',
                  padding: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: '106px',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Toggle checked={flipToFocus} onChange={setFlipToFocus} />
                </div>
                <div>
                  <h4 style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    Flip-to-Focus
                  </h4>
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    Móvil boca abajo
                  </p>
                </div>
              </div>

              <div
                onClick={() => {
                  triggerHaptic('light');
                  setBiblioMode(!biblioMode);
                }}
                style={{
                  flex: 1,
                  backgroundColor: 'var(--surface-card)',
                  borderRadius: 'var(--radius-card)',
                  boxShadow: 'var(--shadow-ambient)',
                  border: 'var(--card-border)',
                  padding: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: '106px',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Toggle checked={biblioMode} onChange={setBiblioMode} />
                </div>
                <div>
                  <h4 style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    Modo Biblio
                  </h4>
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    Avisos hápticos
                  </p>
                </div>
              </div>
            </div>

            <div
              style={{
                width: '100%',
                backgroundColor: 'var(--surface-card)',
                borderRadius: 'var(--radius-card)',
                boxShadow: 'var(--shadow-ambient)',
                border: 'var(--card-border)',
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Aislamiento Audio 8D
                </h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                  <select
                    value={soundscape}
                    onChange={(e) => setSoundscape(e.target.value as Soundscape)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--accent-primary)',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      outline: 'none',
                      fontFamily: 'inherit',
                    }}
                  >
                    <option value="rain">Paisaje: Lluvia suave</option>
                    <option value="whitenoise">Paisaje: Ruido blanco</option>
                    <option value="forest">Paisaje: Bosque binaural</option>
                    <option value="cafe">Paisaje: Cafetería</option>
                  </select>
                </div>
              </div>
              <Toggle checked={audio8D} onChange={setAudio8D} />
            </div>

            <div
              style={{
                width: '100%',
                backgroundColor: 'var(--surface-card)',
                borderRadius: 'var(--radius-card)',
                boxShadow: 'var(--shadow-ambient)',
                border: 'var(--card-border)',
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Notas rápidas (Voz y texto)
                </h4>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Dictado o teclado durante la sesión
                </p>
              </div>
              <Toggle checked={quickNotes} onChange={setQuickNotes} />
            </div>
          </div>
        </div>
      </div>

      {/* Save & Optional Delete */}
      <div style={{ paddingTop: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <button
          type="button"
          onClick={() => handleSave()}
          style={{
            width: '100%',
            height: '54px',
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
          {primaryCtaLabel}
        </button>

        {(hasQr || hasNfc) && (
          <button
            type="button"
            onClick={() => handleSave('home')}
            style={{
              width: '100%',
              height: '42px',
              backgroundColor: 'transparent',
              color: 'var(--text-secondary)',
              borderRadius: '14px',
              border: 'none',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Guardar e ir directo a Inicio
          </button>
        )}

        {existingEnv && canDelete && onDelete && (
          <button
            type="button"
            onClick={() => {
              triggerHaptic('warning');
              onDelete(existingEnv.id);
            }}
            style={{
              width: '100%',
              height: '44px',
              backgroundColor: 'rgba(201, 74, 74, 0.1)',
              color: 'var(--error-destructive)',
              borderRadius: '16px',
              border: 'none',
              fontSize: '13px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
            }}
          >
            <Trash2 size={15} />
            <span>Eliminar esta instancia</span>
          </button>
        )}
      </div>

      {/* Icon Picker Modal */}
      {showIconModal && (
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
            onClick={() => setShowIconModal(false)}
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
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Elegir icono del entorno
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIconModal(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
                >
                  <X size={20} />
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '8px' }}>
                {iconOptions.map((item) => {
                  const Icon = item.icon;
                  const isSelected = selectedIcon === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        setSelectedIcon(item.id);
                        setShowIconModal(false);
                      }}
                      style={{
                        height: '74px',
                        borderRadius: '16px',
                        backgroundColor: isSelected ? 'var(--accent-primary)' : 'var(--surface-secondary)',
                        color: isSelected ? 'var(--bg-main)' : 'var(--text-primary)',
                        border: 'none',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        cursor: 'pointer',
                      }}
                    >
                      <Icon size={22} />
                      <span style={{ fontSize: '11px', fontWeight: 700 }}>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  );
};

export default NewEnvironmentScreen;
