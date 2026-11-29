import React, { useState } from 'react';
import { ModalPortal } from '../components/ModalPortal';
import { NookIsotype } from '../assets/vectors';
import { ArrowLeft, Eye, EyeOff, ShieldCheck, X } from 'lucide-react';
import { Toggle } from '../components/Toggle';
import { triggerHaptic } from '../utils/haptics';

interface RegisterScreenProps {
  onRegister: () => void;
  onNavigateLogin: () => void;
}

export const RegisterScreen: React.FC<RegisterScreenProps> = ({ onRegister, onNavigateLogin }) => {
  const [fullName, setFullName] = useState('Faris Badr-Eddine');
  const [email, setEmail] = useState('estudiante@alu.uclm.es');
  const [password, setPassword] = useState('Password123');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [showTermsModal, setShowTermsModal] = useState(false);

  const isValidPassword = password.length >= 8 && /[a-zA-Z]/.test(password) && /\d/.test(password);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidPassword) {
      setErrorMsg('La contraseña debe tener al menos 8 caracteres, una letra y un número.');
      triggerHaptic('warning');
      return;
    }
    if (!acceptTerms) {
      setErrorMsg('Debes aceptar los términos y privacidad local.');
      triggerHaptic('warning');
      return;
    }
    triggerHaptic('success');
    onRegister();
  };

  return (
    <div
      style={{
        flex: 1,
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        position: 'relative',
      }}
      className="animate-fade-in"
    >
      <div>
        {/* Navigation Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '24px',
          }}
        >
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onNavigateLogin();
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
            aria-label="Volver al inicio de sesión"
          >
            <ArrowLeft size={18} />
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onRegister();
            }}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
            title="Ir a Home"
            aria-label="Ir a Home"
          >
            <NookIsotype />
          </button>
        </div>

        {/* Heading */}
        <div style={{ marginBottom: '28px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
            Crear cuenta
          </h1>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Configura y sincroniza tus entornos
          </p>
        </div>

        {/* Form Inputs */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Full Name */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Nombre completo
            </label>
            <div
              style={{
                width: '100%',
                height: '54px',
                backgroundColor: 'var(--surface-card)',
                borderRadius: 'var(--radius-card)',
                boxShadow: 'var(--shadow-ambient)',
                padding: '0 18px',
                display: 'flex',
                alignItems: 'center',
                border: 'var(--card-border)',
              }}
            >
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Tu nombre completo"
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  fontSize: '14px',
                  fontWeight: 500,
                  color: 'var(--text-primary)',
                  fontFamily: 'inherit',
                }}
                required
              />
            </div>
          </div>

          {/* Email */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Correo electrónico
            </label>
            <div
              style={{
                width: '100%',
                height: '54px',
                backgroundColor: 'var(--surface-card)',
                borderRadius: 'var(--radius-card)',
                boxShadow: 'var(--shadow-ambient)',
                padding: '0 18px',
                display: 'flex',
                alignItems: 'center',
                border: 'var(--card-border)',
              }}
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="estudiante@alu.uclm.es"
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  fontSize: '14px',
                  fontWeight: 500,
                  color: 'var(--text-primary)',
                  fontFamily: 'inherit',
                }}
                required
              />
            </div>
          </div>

          {/* Password */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Contraseña
            </label>
            <div
              style={{
                width: '100%',
                height: '54px',
                backgroundColor: 'var(--surface-card)',
                borderRadius: 'var(--radius-card)',
                boxShadow: 'var(--shadow-ambient)',
                padding: '0 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                border: 'var(--card-border)',
              }}
            >
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrorMsg('');
                }}
                placeholder="••••••••••••"
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  fontSize: '14px',
                  fontWeight: 500,
                  color: 'var(--text-primary)',
                  fontFamily: 'inherit',
                }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  padding: 4,
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', paddingLeft: '4px' }}>
              Mínimo 8 caracteres, una letra y un número
            </p>
          </div>

          {/* Privacy & Terms Card (Clickable to read full terms) */}
          <div
            style={{
              width: '100%',
              backgroundColor: 'var(--surface-card)',
              borderRadius: 'var(--radius-card)',
              boxShadow: 'var(--shadow-ambient)',
              padding: '16px 18px',
              border: 'var(--card-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              marginTop: '4px',
            }}
          >
            <div
              onClick={() => {
                triggerHaptic('light');
                setShowTermsModal(true);
              }}
              style={{ cursor: 'pointer', flex: 1 }}
            >
              <p style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Acepto los términos y privacidad ℹ
              </p>
              <p style={{ fontSize: '11px', color: 'var(--accent-primary)', marginTop: '2px', fontWeight: 600 }}>
                Tus notas se guardan localmente (Ver detalles)
              </p>
            </div>
            <Toggle checked={acceptTerms} onChange={setAcceptTerms} />
          </div>

          {errorMsg && (
            <div
              style={{
                padding: '10px 14px',
                backgroundColor: 'rgba(201, 74, 74, 0.1)',
                borderRadius: '12px',
                fontSize: '12px',
                color: 'var(--error-destructive)',
                fontWeight: 600,
              }}
            >
              {errorMsg}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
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
              marginTop: '8px',
            }}
          >
            Crear cuenta
          </button>
        </form>

        {/* Divider */}
        <div style={{ display: 'flex', alignItems: 'center', margin: '20px 0', gap: '12px' }}>
          <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--text-secondary)', opacity: 0.2 }} />
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>o regístrate con</span>
          <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--text-secondary)', opacity: 0.2 }} />
        </div>

        {/* Google Register */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic('success');
            onRegister();
          }}
          style={{
            width: '100%',
            height: '56px',
            backgroundColor: 'var(--surface-card)',
            color: 'var(--text-primary)',
            borderRadius: 'var(--radius-card)',
            border: 'var(--card-border)',
            boxShadow: 'var(--shadow-ambient)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            fontSize: '15px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          Registrarse con Google
        </button>
      </div>

      {/* Footer link */}
      <div style={{ textAlign: 'center', marginTop: '24px' }}>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
          ¿Ya tienes cuenta?{' '}
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onNavigateLogin();
            }}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--accent-primary)',
              fontWeight: 700,
              fontSize: '14px',
              cursor: 'pointer',
            }}
          >
            Inicia sesión
          </button>
        </p>
      </div>

      {/* Terms and Privacy Modal */}
      {showTermsModal && (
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
          onClick={() => setShowTermsModal(false)}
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
                <ShieldCheck size={20} color="var(--accent-primary)" />
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Términos y Privacidad Calm Tech
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
              >
                <X size={20} />
              </button>
            </div>

            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '16px' }}>
              En <strong>nook</strong> tus notas de voz y textos se procesan y almacenan únicamente en el almacenamiento local de tu dispositivo. No subimos tus reflexiones a la nube ni rastreamos tu tiempo de uso para fines publicitarios.
            </p>

            <button
              type="button"
              onClick={() => {
                setAcceptTerms(true);
                setShowTermsModal(false);
                triggerHaptic('success');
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
              Aceptar términos
            </button>
          </div>
        </div>
        </ModalPortal>
      )}
    </div>
  );
};

export default RegisterScreen;
