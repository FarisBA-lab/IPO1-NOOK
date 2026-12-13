export type Screen =
  | 'login'
  | 'register'
  | 'home'
  | 'settings'
  | 'new-env'
  | 'qr'
  | 'nfc'
  | 'state-a'
  | 'state-b'
  | 'state-c'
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
export type DeviceViewport = 'compact' | 'mobile' | 'tablet';
export type AmbientZone = 'night' | 'indoor' | 'sunlight';
export type SocialContext = 'private' | 'library';

export type Soundscape = 'rain' | 'whitenoise' | 'forest' | 'cafe';

export interface QuickNote {
  id: string;
  type: 'voice' | 'text';
  title?: string;
  text?: string;
  duration?: string;
  environment: string;
  timestamp: string;
}

export interface Environment {
  id: string;
  name: string;
  icon: string;
  trigger: 'nfc' | 'qr';
  triggerAction: 'instant' | 'preview';
  defaultDuration: number; // in minutes
  flipToFocus: boolean;
  biblioMode: boolean;
  audio8D: boolean;
  soundscape: Soundscape;
  quickNotes: boolean;
}
