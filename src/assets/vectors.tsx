import React from 'react';

// Official nook logo with genuine transparent cutout holes via SVG mask
export const NookLogo: React.FC<{ className?: string; height?: number }> = ({ className = '', height = 36 }) => {
  const width = height * (142.83 / 43.2);
  const maskId = React.useId();
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 142.83 43.2005"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: 'block', color: 'var(--text-primary)' }}
    >
      <defs>
        <mask id={maskId}>
          {/* White capsule base */}
          <path
            d="M90.99 9.45H55.89C46.6448 9.45 39.15 16.9448 39.15 26.19C39.15 35.4352 46.6448 42.93 55.89 42.93H90.99C100.235 42.93 107.73 35.4352 107.73 26.19C107.73 16.9448 100.235 9.45 90.99 9.45Z"
            fill="white"
          />
          {/* Black cutout circles to create true transparent holes */}
          <path
            d="M56.43 34.83C61.2017 34.83 65.07 30.9617 65.07 26.19C65.07 21.4183 61.2017 17.55 56.43 17.55C51.6583 17.55 47.79 21.4183 47.79 26.19C47.79 30.9617 51.6583 34.83 56.43 34.83Z"
            fill="black"
          />
          <path
            d="M90.45 34.83C95.2217 34.83 99.09 30.9617 99.09 26.19C99.09 21.4183 95.2217 17.55 90.45 17.55C85.6783 17.55 81.81 21.4183 81.81 26.19C81.81 30.9617 85.6783 34.83 90.45 34.83Z"
            fill="black"
          />
        </mask>
      </defs>

      <g id="Group">
        <g id="letters_n_k">
          <path
            d="M4.59 38.61V23.76C4.59 20.7524 5.78475 17.8681 7.91141 15.7414C10.0381 13.6147 12.9224 12.42 15.93 12.42C18.9376 12.42 21.8219 13.6147 23.9486 15.7414C26.0753 17.8681 27.27 20.7524 27.27 23.76V38.61"
            strokeWidth="8.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            stroke="currentColor"
          />
          <path
            d="M119.34 4.59V38.61"
            strokeWidth="8.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            stroke="currentColor"
          />
          <path
            d="M138.24 15.93L122.04 27.81L138.24 38.61"
            strokeWidth="8.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            stroke="currentColor"
          />
        </g>
        {/* Central switch capsule masked with transparent cutout holes */}
        <path
          d="M90.99 9.45H55.89C46.6448 9.45 39.15 16.9448 39.15 26.19C39.15 35.4352 46.6448 42.93 55.89 42.93H90.99C100.235 42.93 107.73 35.4352 107.73 26.19C107.73 16.9448 100.235 9.45 90.99 9.45Z"
          fill="currentColor"
          mask={`url(#${maskId})`}
        />
      </g>
    </svg>
  );
};

// Official nook isotype: 44 x 24 px capsule with genuine transparent cutout circles
export const NookIsotype: React.FC<{ className?: string }> = ({ className = '' }) => {
  const maskId = React.useId();
  return (
    <svg
      width="44"
      height="24"
      viewBox="0 0 44 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ display: 'block', color: 'var(--text-primary)' }}
    >
      <defs>
        <mask id={maskId}>
          <rect width="44" height="24" rx="12" fill="white" />
          <circle cx="15" cy="12" r="5" fill="black" />
          <circle cx="29" cy="12" r="5" fill="black" />
        </mask>
      </defs>
      <rect width="44" height="24" rx="12" fill="currentColor" mask={`url(#${maskId})`} />
    </svg>
  );
};

// Flip-to-Focus Illustration
export const FlipToFocusIllustration: React.FC<{ className?: string; isAlert?: boolean }> = ({
  className = '',
  isAlert = false,
}) => {
  const strokeColor = isAlert ? 'var(--alert-warning)' : 'var(--accent-primary)';
  const surfaceColor = isAlert ? 'rgba(217, 130, 43, 0.12)' : 'var(--surface-secondary)';

  return (
    <svg
      width="160"
      height="100"
      viewBox="0 0 160 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Table surface line */}
      <line x1="16" y1="84" x2="144" y2="84" stroke="var(--text-secondary)" strokeWidth="2.5" strokeLinecap="round" opacity="0.4" />
      
      {/* Tilting phone body */}
      <g transform="rotate(-22 80 50)">
        <rect
          x="44"
          y="20"
          width="72"
          height="44"
          rx="8"
          fill={surfaceColor}
          stroke={strokeColor}
          strokeWidth="2.5"
        />
        {/* Screen face */}
        <rect x="49" y="24" width="56" height="36" rx="4" fill="none" stroke={strokeColor} strokeWidth="1.2" opacity="0.7" />
        {/* Speaker / camera notch */}
        <circle cx="47" cy="42" r="1.5" fill={strokeColor} />
      </g>
      
      {/* Rotation action arrow */}
      <path
        d="M 112 36 A 34 34 0 0 1 126 72"
        fill="none"
        stroke={strokeColor}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="4 3"
      />
      <polygon points="121,72 129,75 127,65" fill={strokeColor} />

      {/* Gentle vibration / placement waves */}
      <path d="M 38 88 Q 50 82 62 88" stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
      <path d="M 98 88 Q 110 82 122 88" stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
    </svg>
  );
};

// NFC Waves Illustration
export const NfcWavesIllustration: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <svg width="84" height="84" viewBox="0 0 84 84" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <circle cx="42" cy="42" r="38" fill="var(--surface-secondary)" />
      {/* Wave rings */}
      <path
        d="M26 42A16 16 0 0 1 58 42"
        stroke="var(--accent-primary)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M20 42A22 22 0 0 1 64 42"
        stroke="var(--accent-primary)"
        strokeWidth="3.5"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M14 42A28 28 0 0 1 70 42"
        stroke="var(--accent-primary)"
        strokeWidth="3.5"
        strokeLinecap="round"
        opacity="0.4"
      />
      {/* Contact card tag icon */}
      <rect x="34" y="44" width="16" height="12" rx="2.5" fill="var(--accent-primary)" />
      <circle cx="42" cy="50" r="2" fill="var(--surface-card)" />
    </svg>
  );
};

// QR Code with nook isotype in center (Always high-contrast light bg for optical scanning)
export const QrCodeVector: React.FC<{ className?: string; size?: number }> = ({ className = '', size = 160 }) => {
  return (
    <div
      style={{
        width: size,
        height: size,
        backgroundColor: '#FAF9F5',
        borderRadius: 18,
        padding: 12,
        boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
      }}
      className={className}
    >
      <svg width={size - 24} height={size - 24} viewBox="0 0 140 140" fill="none">
        {/* Corner finder patterns */}
        {/* Top-Left */}
        <rect x="0" y="0" width="40" height="40" rx="6" fill="#121816" />
        <rect x="8" y="8" width="24" height="24" rx="4" fill="#FAF9F5" />
        <rect x="14" y="14" width="12" height="12" rx="2" fill="#121816" />

        {/* Top-Right */}
        <rect x="100" y="0" width="40" height="40" rx="6" fill="#121816" />
        <rect x="108" y="8" width="24" height="24" rx="4" fill="#FAF9F5" />
        <rect x="114" y="14" width="12" height="12" rx="2" fill="#121816" />

        {/* Bottom-Left */}
        <rect x="0" y="100" width="40" height="40" rx="6" fill="#121816" />
        <rect x="8" y="108" width="24" height="24" rx="4" fill="#FAF9F5" />
        <rect x="14" y="114" width="12" height="12" rx="2" fill="#121816" />

        {/* Dense stylized data dots */}
        <rect x="48" y="4" width="8" height="8" rx="2" fill="#121816" />
        <rect x="64" y="4" width="8" height="8" rx="2" fill="#121816" />
        <rect x="80" y="4" width="8" height="8" rx="2" fill="#121816" />
        <rect x="48" y="20" width="8" height="8" rx="2" fill="#121816" />
        <rect x="72" y="20" width="8" height="8" rx="2" fill="#121816" />
        <rect x="48" y="36" width="8" height="8" rx="2" fill="#121816" />
        <rect x="80" y="36" width="8" height="8" rx="2" fill="#121816" />
        <rect x="4" y="48" width="8" height="8" rx="2" fill="#121816" />
        <rect x="20" y="48" width="8" height="8" rx="2" fill="#121816" />
        <rect x="36" y="48" width="8" height="8" rx="2" fill="#121816" />
        <rect x="104" y="48" width="8" height="8" rx="2" fill="#121816" />
        <rect x="120" y="48" width="8" height="8" rx="2" fill="#121816" />
        <rect x="4" y="64" width="8" height="8" rx="2" fill="#121816" />
        <rect x="28" y="64" width="8" height="8" rx="2" fill="#121816" />
        <rect x="108" y="64" width="8" height="8" rx="2" fill="#121816" />
        <rect x="124" y="64" width="8" height="8" rx="2" fill="#121816" />
        <rect x="4" y="80" width="8" height="8" rx="2" fill="#121816" />
        <rect x="20" y="80" width="8" height="8" rx="2" fill="#121816" />
        <rect x="36" y="80" width="8" height="8" rx="2" fill="#121816" />
        <rect x="48" y="96" width="8" height="8" rx="2" fill="#121816" />
        <rect x="64" y="96" width="8" height="8" rx="2" fill="#121816" />
        <rect x="80" y="96" width="8" height="8" rx="2" fill="#121816" />
        <rect x="56" y="112" width="8" height="8" rx="2" fill="#121816" />
        <rect x="72" y="112" width="8" height="8" rx="2" fill="#121816" />
        <rect x="48" y="128" width="8" height="8" rx="2" fill="#121816" />
        <rect x="80" y="128" width="8" height="8" rx="2" fill="#121816" />
        <rect x="104" y="96" width="8" height="8" rx="2" fill="#121816" />
        <rect x="120" y="112" width="8" height="8" rx="2" fill="#121816" />
        <rect x="104" y="128" width="8" height="8" rx="2" fill="#121816" />
        <rect x="128" y="128" width="8" height="8" rx="2" fill="#121816" />

        {/* Center cutout with badge */}
        <rect x="46" y="46" width="48" height="48" rx="10" fill="#FAF9F5" />
        <rect x="50" y="58" width="40" height="24" rx="12" fill="#121816" />
        <circle cx="61" cy="70" r="4.5" fill="#FAF9F5" />
        <circle cx="79" cy="70" r="4.5" fill="#FAF9F5" />
      </svg>
    </div>
  );
};
