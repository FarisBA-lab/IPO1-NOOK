import React from 'react';
import { triggerHaptic } from '../utils/haptics';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel?: string;
  disabled?: boolean;
}

export const Toggle: React.FC<ToggleProps> = ({
  checked,
  onChange,
  ariaLabel = 'Interruptor de herramienta',
  disabled = false,
}) => {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    triggerHaptic('light');
    onChange(!checked);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={handleClick}
      style={{
        width: 64,
        height: 30,
        borderRadius: 15,
        backgroundColor: checked ? 'var(--accent-primary)' : 'var(--surface-secondary)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 4px',
        border: 'none',
        cursor: disabled ? 'not-allowed' : 'pointer',
        position: 'relative',
        transition: 'background-color 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
        outline: 'none',
        flexShrink: 0,
      }}
    >
      {/* Explicit ON / OFF text for color-blind accessibility */}
      {checked ? (
        <span
          style={{
            position: 'absolute',
            left: 10,
            fontSize: 10,
            fontWeight: 800,
            color: 'var(--bg-main)',
            letterSpacing: '0.04em',
            pointerEvents: 'none',
          }}
        >
          ON
        </span>
      ) : (
        <span
          style={{
            position: 'absolute',
            right: 10,
            fontSize: 10,
            fontWeight: 800,
            color: 'var(--text-secondary)',
            letterSpacing: '0.04em',
            pointerEvents: 'none',
          }}
        >
          OFF
        </span>
      )}

      {/* Switch knob */}
      <div
        style={{
          width: 22,
          height: 22,
          borderRadius: 11,
          backgroundColor: checked ? 'var(--bg-main)' : 'var(--text-secondary)',
          transform: checked ? 'translateX(34px)' : 'translateX(0px)',
          transition: 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.2s ease',
          boxShadow: '0 2px 6px rgba(0,0,0,0.18)',
        }}
      />
    </button>
  );
};
