export type Screen =
  | 'home'
  | 'settings'
  | 'new-env'
  | 'qr'
  | 'nfc'
  | 'state-a'
  | 'state-b'
  | 'state-d';

export type Theme =
  | 'light'
  | 'dark'
  | 'glass-light'
  | 'glass-dark'
  | 'forest-wood'
  | 'wood-dark'
  | 'nordic-mist'
  | 'mist-dark'
  | 'sepia'
  | 'sepia-dark';

export type ThemeFamily = 'nook' | 'glass' | 'wood' | 'mist' | 'sepia';
export type ColorMode = 'light' | 'dark' | 'system';
export type DaltonismType = 'none' | 'deuteranopia' | 'protanopia' | 'tritanopia' | 'achromatopsia';

export type Soundscape = 'rain' | 'whitenoise' | 'forest' | 'cafe';
export type TriggerType = 'none' | 'qr' | 'nfc' | 'both';

export interface QuickNote {
  id: string;
  type: 'voice' | 'text';
  title?: string;
  text?: string;
  transcript?: string;
  duration?: string;
  environment: string;
  timestamp: string;
}

export interface Environment {
  id: string;
  name: string;
  icon: string;
  trigger: TriggerType;
  hasQr?: boolean;
  hasNfc?: boolean;
  triggerAction: 'instant' | 'preview';
  defaultDuration: number; // in minutes
  flipToFocus: boolean;
  biblioMode: boolean;
  audio8D: boolean;
  soundscape: Soundscape;
  quickNotes: boolean;
}

export function getEnvTriggers(env: Pick<Environment, 'trigger' | 'hasQr' | 'hasNfc'>): {
  hasQr: boolean;
  hasNfc: boolean;
} {
  const hasQr = typeof env.hasQr === 'boolean' ? env.hasQr : env.trigger === 'qr' || env.trigger === 'both';
  const hasNfc = typeof env.hasNfc === 'boolean' ? env.hasNfc : env.trigger === 'nfc' || env.trigger === 'both';
  return { hasQr, hasNfc };
}

export function deriveTriggerType(hasQr: boolean, hasNfc: boolean): TriggerType {
  if (hasQr && hasNfc) return 'both';
  if (hasQr) return 'qr';
  if (hasNfc) return 'nfc';
  return 'none';
}
