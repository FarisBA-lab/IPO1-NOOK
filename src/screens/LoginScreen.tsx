import React, { useState } from 'react';
import { NookLogo } from '../assets/vectors';
import { ModalPortal } from '../components/ModalPortal';
import { Eye, EyeOff, X, Mail, CheckCircle2 } from 'lucide-react';
import { triggerHaptic } from '../utils/haptics';

interface LoginScreenProps {
  onLogin: () => void;
  onNavigateRegister: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, onNavigateRegister }) => {
  const [email, setEmail] = useState('estudiante@alu.uclm.es');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('estudiante@alu.uclm.es');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic('success');
    onLogin();
  };

  const handleSendRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic('success');
    setForgotSent(true);
    setTimeout(() => {
      setForgotSent(false);
      setShowForgotModal(false);
    }, 2200);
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
        {/* Brand Header (Clickable logo navigates to Home) */}
        <div style={{ marginTop: '28px', marginBottom: '36px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onLogin();
            }}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
            title="Ir directo a Home"
            aria-label="Ir directo a Home"
          >
            <NookLogo height={42} />
          </button>
          <p
            style={{
              marginTop: '14px',
              fontSize: '14px',
              fontWeight: 500,
              color: 'var(--text-secondary)',
              textAlign: 'center',
            }}
          >
            Tu espacio físico libre de distracciones
          </p>
        </div>

        {/* Form Inputs */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Email field */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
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

          {/* Password field */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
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
                onChange={(e) => setPassword(e.target.value)}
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
                aria-label="Alternar visibilidad"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Forgot password */}
          <div style={{ textAlign: 'right', marginTop: '-4px' }}>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                setShowForgotModal(true);
              }}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--accent-primary)',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              ¿Has olvidado tu contraseña?
            </button>
          </div>

          {/* Submit button */}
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
            Iniciar sesión
          </button>
        </form>

        {/* Divider */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            margin: '28px 0',
            gap: '12px',
          }}
        >
          <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--text-secondary)', opacity: 0.2 }} />
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>o continúa con</span>
          <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--text-secondary)', opacity: 0.2 }} />
        </div>

        {/* Google Login button */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic('success');
            onLogin();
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
          Continuar con Google
        </button>
      </div>

      {/* Register footer link */}
      <div style={{ textAlign: 'center', marginTop: '32px', marginBottom: '8px' }}>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
          ¿No tienes cuenta?{' '}
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onNavigateRegister();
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
            Regístrate
          </button>
        </p>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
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
          onClick={() => setShowForgotModal(false)}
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
                <Mail size={18} color="var(--accent-primary)" />
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Recuperar Contraseña
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
              >
                <X size={20} />
              </button>
            </div>

            {forgotSent ? (
              <div style={{ padding: '24px 0', textAlign: 'center' }}>
                <CheckCircle2 size={42} color="var(--accent-primary)" style={{ margin: '0 auto 12px auto' }} />
                <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Enlace enviado con éxito
                </h4>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  Revisa tu bandeja de entrada en <strong>{forgotEmail}</strong>
                </p>
              </div>
            ) : (
              <form onSubmit={handleSendRecovery}>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '16px' }}>
                  Introduce tu correo institucional UCLM y te enviaremos un enlace de recuperación sin almacenar claves externas.
                </p>

                <div
                  style={{
                    width: '100%',
                    height: '52px',
                    backgroundColor: 'var(--surface-secondary)',
                    borderRadius: '14px',
                    padding: '0 16px',
                    display: 'flex',
                    alignItems: 'center',
                    marginBottom: '16px',
                  }}
                >
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="estudiante@alu.uclm.es"
                    required
                    style={{
                      width: '100%',
                      background: 'transparent',
                      border: 'none',
                      outline: 'none',
                      fontSize: '14px',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      fontFamily: 'inherit',
                    }}
                  />
                </div>

                <button
                  type="submit"
                  style={{
                    width: '100%',
                    height: '48px',
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--bg-main)',
                    borderRadius: '14px',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '14px',
                    cursor: 'pointer',
                  }}
                >
                  Enviar enlace de acceso
                </button>
              </form>
            )}
          </div>
        </div>
        </ModalPortal>
      )}
    </div>
  );
};

export default LoginScreen;
