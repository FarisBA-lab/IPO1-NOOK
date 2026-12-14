import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Play,
  FileText,
  Settings,
  Sun,
  Moon,
  VolumeX,
  Home,
  CornerDownLeft,
  X,
} from 'lucide-react';
import { ModalPortal } from './ModalPortal';
import { triggerHaptic } from '../utils/haptics';

export interface CommandItem {
  id: string;
  label: string;
  category: string;
  shortcut: string;
  icon: 'play' | 'note' | 'settings' | 'theme' | 'audio' | 'home';
  action: () => void;
}

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  commands: CommandItem[];
  onQuickCreateNote: (text: string) => void;
  isDark: boolean;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  commands,
  onQuickCreateNote,
  isDark,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  const handleClose = () => {
    setQuery('');
    setSelectedIndex(0);
    onClose();
  };

  if (!isOpen) return null;

  const trimmed = query.trim();
  const isNoteCommand = /^nota[:\s]+(.+)$/i.test(trimmed);
  const notePayload = isNoteCommand ? trimmed.replace(/^nota[:\s]+/i, '').trim() : '';

  const filtered = trimmed
    ? commands.filter(
        (c) =>
          c.label.toLowerCase().includes(trimmed.toLowerCase()) ||
          c.category.toLowerCase().includes(trimmed.toLowerCase()) ||
          c.shortcut.toLowerCase().includes(trimmed.toLowerCase())
      )
    : commands;

  const runSelection = (idx: number) => {
    triggerHaptic('medium');
    if (isNoteCommand && notePayload) {
      onQuickCreateNote(notePayload);
      handleClose();
      return;
    }
    const chosen = filtered[idx];
    if (chosen) {
      chosen.action();
      handleClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      handleClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      runSelection(selectedIndex);
    }
  };

  const renderIcon = (kind: CommandItem['icon']) => {
    switch (kind) {
      case 'play':
        return <Play size={14} />;
      case 'note':
        return <FileText size={14} />;
      case 'settings':
        return <Settings size={14} />;
      case 'theme':
        return isDark ? <Sun size={14} /> : <Moon size={14} />;
      case 'audio':
        return <VolumeX size={14} />;
      case 'home':
        return <Home size={14} />;
    }
  };

  return (
    <ModalPortal>
      <div
        className="modal-backdrop-full animate-fade-in"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          padding: '54px 16px 16px 16px',
        }}
        onClick={handleClose}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          onKeyDown={handleKeyDown}
          style={{
            width: '100%',
            maxWidth: '460px',
            margin: '0 auto',
            backgroundColor: 'var(--surface-card)',
            borderRadius: '18px',
            border: 'var(--card-border)',
            boxShadow: '0 18px 44px rgba(0,0,0,0.32)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Search / Command input */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '12px 14px',
              borderBottom: '1px solid rgba(120, 120, 120, 0.14)',
            }}
          >
            <Search size={16} color="var(--text-secondary)" style={{ flexShrink: 0 }} />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIndex(0);
              }}
              placeholder="Escribe un comando o «nota: ...»"
              aria-label="Paleta de comandos rápidos"
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                backgroundColor: 'transparent',
                color: 'var(--text-primary)',
                fontSize: '13.5px',
                fontWeight: 600,
              }}
            />
            <button
              type="button"
              onClick={handleClose}
              aria-label="Cerrar paleta de comandos"
              style={{
                width: 26,
                height: 26,
                borderRadius: '8px',
                border: 'none',
                backgroundColor: 'var(--surface-secondary)',
                color: 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={14} />
            </button>
          </div>

          {/* Direct quick note creation row when typing "nota: ..." */}
          {isNoteCommand && notePayload ? (
            <div style={{ padding: '8px' }}>
              <button
                type="button"
                onClick={() => runSelection(0)}
                style={{
                  width: '100%',
                  padding: '11px 12px',
                  borderRadius: '12px',
                  border: 'none',
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--bg-main)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  textAlign: 'left',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                  <FileText size={15} style={{ flexShrink: 0 }} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      Guardar nota: «{notePayload}»
                    </div>
                    <div style={{ fontSize: '10.5px', opacity: 0.85 }}>
                      Pulsa Intro para añadirla a Inicio sin tocar el ratón
                    </div>
                  </div>
                </div>
                <CornerDownLeft size={14} style={{ flexShrink: 0 }} />
              </button>
            </div>
          ) : (
            <div
              style={{
                maxHeight: '290px',
                overflowY: 'auto',
                padding: '6px',
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
              }}
            >
              {filtered.length === 0 ? (
                <div style={{ padding: '18px 12px', textAlign: 'center', fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Sin coincidencias. Prueba «biblioteca», «ajustes» o «nota: repasar Tema 4».
                </div>
              ) : (
                filtered.map((cmd, idx) => {
                  const active = idx === selectedIndex;
                  return (
                    <button
                      key={cmd.id}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => runSelection(idx)}
                      style={{
                        width: '100%',
                        padding: '9px 10px',
                        borderRadius: '10px',
                        border: 'none',
                        backgroundColor: active ? 'var(--surface-secondary)' : 'transparent',
                        color: 'var(--text-primary)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        textAlign: 'left',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                        <span
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: '8px',
                            backgroundColor: active ? 'var(--accent-primary)' : 'var(--surface-secondary)',
                            color: active ? 'var(--bg-main)' : 'var(--accent-primary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          {renderIcon(cmd.icon)}
                        </span>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                            {cmd.label}
                          </div>
                          <div style={{ fontSize: '10.5px', color: 'var(--text-secondary)' }}>
                            {cmd.category}
                          </div>
                        </div>
                      </div>
                      <kbd
                        style={{
                          padding: '3px 7px',
                          borderRadius: '6px',
                          backgroundColor: 'var(--bg-main)',
                          border: '1px solid rgba(120, 120, 120, 0.22)',
                          color: 'var(--text-secondary)',
                          fontSize: '10px',
                          fontWeight: 700,
                          fontFamily: 'inherit',
                          flexShrink: 0,
                        }}
                      >
                        {cmd.shortcut}
                      </kbd>
                    </button>
                  );
                })
              )}
            </div>
          )}

          {/* Footer keyboard navigation hint */}
          <div
            style={{
              padding: '8px 14px',
              borderTop: '1px solid rgba(120, 120, 120, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '10.5px',
              color: 'var(--text-secondary)',
            }}
          >
            <span>↑↓ navegar · Intro ejecutar</span>
            <span>Esc cerrar</span>
          </div>
        </div>
      </div>
    </ModalPortal>
  );
};
