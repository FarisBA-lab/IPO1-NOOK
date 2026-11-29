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
} from 'lucide-react';
import type { Environment, Soundscape } from '../types';
import { Toggle } from '../components/Toggle';
import { triggerHaptic } from '../utils/haptics';

interface NewEnvironmentScreenProps {
  onSave: (env: Environment) => void;
  onCancel: () => void;
  onNavigateQr: () => void;
  onNavigateNfc: () => void;
  onNavigateHome?: () => void;
  existingEnv?: Environment | null;
}

export const NewEnvironmentScreen: React.FC<NewEnvironmentScreenProps> = ({
  onSave,
  onCancel,
  onNavigateQr,
  onNavigateNfc,
  onNavigateHome,
  existingEnv,
}) => {
  const [name, setName] = useState(existingEnv ? existingEnv.name : 'Sala de Estudio ESIIAB');
  const [selectedIcon, setSelectedIcon] = useState(existingEnv ? existingEnv.icon : 'building');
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

  const handleSave = () => {
    triggerHaptic('success');
    const newEnv: Environment = {
      id: existingEnv ? existingEnv.id : Date.now().toString(),
      name: name.trim() || 'Nuevo Espacio',
      icon: selectedIcon,
      trigger: existingEnv ? existingEnv.trigger : 'nfc',
      triggerAction: existingEnv ? existingEnv.triggerAction : 'instant',
      defaultDuration: existingEnv ? existingEnv.defaultDuration : 45,
      flipToFocus,
      biblioMode,
      audio8D,
      soundscape,
      quickNotes,
    };
    onSave(newEnv);
  };

  const CurrentIconComp = iconOptions.find((i) => i.id === selectedIcon)?.icon || Building2;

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
            marginBottom: '20px',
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
            {existingEnv ? 'Editar entorno' : 'Nuevo entorno'}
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
        <div style={{ marginBottom: '20px' }}>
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
            {/* Square box 74x74 px (Clickable to open icon picker) */}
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

            {/* Name Input & Icon Row */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nombre del entorno"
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
              {/* Quick icon buttons */}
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

        {/* Default Tools in Mixed Mosaic */}
        <div style={{ marginBottom: '20px' }}>
          <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '10px' }}>
            Herramientas predeterminadas
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap-grid)' }}>
            {/* Row of 2 Squares (171 px each) */}
            <div style={{ display: 'flex', gap: 'var(--gap-grid)', width: '100%' }}>
              {/* Square 1: Flip-to-Focus */}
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
                  minHeight: '120px',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Toggle checked={flipToFocus} onChange={setFlipToFocus} />
                </div>
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    Flip-to-Focus
                  </h4>
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    Móvil boca abajo
                  </p>
                </div>
              </div>

              {/* Square 2: Modo Biblio */}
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
                  minHeight: '120px',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Toggle checked={biblioMode} onChange={setBiblioMode} />
                </div>
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    Modo Biblio
                  </h4>
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    Avisos hápticos
                  </p>
                </div>
              </div>
            </div>

            {/* Panoramic 1: Aislamiento Audio 8D (354 px) */}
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
                    <option value="rain">Paisaje: Lluvia suave ▾</option>
                    <option value="whitenoise">Paisaje: Ruido blanco ▾</option>
                    <option value="forest">Paisaje: Bosque binaural ▾</option>
                    <option value="cafe">Paisaje: Cafetería ▾</option>
                  </select>
                </div>
              </div>
              <Toggle checked={audio8D} onChange={setAudio8D} />
            </div>

            {/* Panoramic 2: Notas rápidas (Voz y texto) (354 px) */}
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
                  Vol − por voz · Teclado al levantar
                </p>
              </div>
              <Toggle checked={quickNotes} onChange={setQuickNotes} />
            </div>
          </div>
        </div>

        {/* Physical Trigger Link (2 Parallel Squares 171 px) */}
        <div>
          <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '10px' }}>
            Vincular disparador físico
          </p>
          <div style={{ display: 'flex', gap: 'var(--gap-grid)', width: '100%' }}>
            {/* Square Left: QR Code */}
            <div
              onClick={() => {
                triggerHaptic('light');
                onNavigateQr();
              }}
              style={{
                flex: 1,
                backgroundColor: 'var(--surface-card)',
                borderRadius: 'var(--radius-card)',
                boxShadow: 'var(--shadow-ambient)',
                border: 'var(--card-border)',
                padding: '14px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '100px',
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  backgroundColor: 'var(--surface-secondary)',
                  color: 'var(--accent-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <QrCode size={18} />
              </div>
              <div>
                <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Código QR
                </h4>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Generar e imprimir
                </p>
              </div>
            </div>

            {/* Square Right: NFC Tag */}
            <div
              onClick={() => {
                triggerHaptic('light');
                onNavigateNfc();
              }}
              style={{
                flex: 1,
                backgroundColor: 'var(--surface-card)',
                borderRadius: 'var(--radius-card)',
                boxShadow: 'var(--shadow-ambient)',
                border: 'var(--card-border)',
                padding: '14px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '100px',
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  backgroundColor: 'var(--surface-secondary)',
                  color: 'var(--accent-primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Radio size={18} />
              </div>
              <div>
                <h4 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Etiqueta NFC
                </h4>
                <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                  Enlazar pegatina
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div style={{ paddingTop: '16px' }}>
        <button
          type="button"
          onClick={handleSave}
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
          Guardar entorno
        </button>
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

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '20px' }}>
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
