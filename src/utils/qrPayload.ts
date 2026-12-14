import type { Environment, Soundscape, TriggerType } from '../types';

export function generateInstanceId(): string {
  const timePart = Date.now().toString(36);
  const randPart = Math.random().toString(36).slice(2, 6);
  return `nook-${timePart}-${randPart}`;
}

export function encodeEnvironmentQrPayload(
  env: Pick<Environment, 'id' | 'name' | 'defaultDuration' | 'soundscape' | 'triggerAction' | 'icon'> & {
    trigger?: TriggerType;
  }
): string {
  const params = new URLSearchParams({
    nook_env: '1',
    id: env.id,
    name: env.name,
    min: String(env.defaultDuration || 45),
    sound: env.soundscape || 'rain',
    action: env.triggerAction || 'instant',
    icon: env.icon || 'book',
  });

  if (env.trigger && env.trigger !== 'none') {
    params.set('trigger', env.trigger);
  }

  if (
    typeof window !== 'undefined' &&
    window.location &&
    (window.location.protocol === 'http:' || window.location.protocol === 'https:')
  ) {
    return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
  }

  return `nook://env?${params.toString()}`;
}

export interface DecodedQrEnvironment {
  id?: string;
  name: string;
  defaultDuration: number;
  soundscape: Soundscape;
  triggerAction: 'instant' | 'preview';
  trigger?: TriggerType;
  icon: string;
}

const VALID_SOUNDS: Soundscape[] = ['rain', 'whitenoise', 'forest', 'cafe'];

export function decodeEnvironmentQrPayload(raw: string): DecodedQrEnvironment | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    if (trimmed.startsWith('nook://') || trimmed.includes('nook_env=') || trimmed.includes('name=')) {
      const normalized = trimmed.startsWith('nook://')
        ? trimmed.replace('nook://', 'https://nook.app/')
        : trimmed;
      const url = new URL(normalized);
      const name = url.searchParams.get('name');
      if (!name) return null;
      const minRaw = parseInt(url.searchParams.get('min') || '45', 10);
      const duration = Number.isFinite(minRaw) ? Math.min(180, Math.max(5, minRaw)) : 45;
      const soundRaw = url.searchParams.get('sound') as Soundscape;
      const soundscape: Soundscape = VALID_SOUNDS.includes(soundRaw) ? soundRaw : 'rain';
      const actionRaw = url.searchParams.get('action');
      const triggerAction: 'instant' | 'preview' = actionRaw === 'preview' ? 'preview' : 'instant';
      const triggerRaw = url.searchParams.get('trigger');
      const trigger: TriggerType =
        triggerRaw === 'both'
          ? 'both'
          : triggerRaw === 'nfc'
          ? 'nfc'
          : triggerRaw === 'none'
          ? 'none'
          : 'qr';
      const icon = url.searchParams.get('icon') || 'book';
      const id = url.searchParams.get('id') || undefined;
      return { id, name, defaultDuration: duration, soundscape, triggerAction, trigger, icon };
    }
  } catch {
    // Not a structured URL
  }

  return null;
}

export function decodeEnvironmentFromCurrentUrl(): DecodedQrEnvironment | null {
  if (typeof window === 'undefined' || !window.location?.search) return null;
  if (!window.location.search.includes('nook_env=')) return null;
  return decodeEnvironmentQrPayload(window.location.href);
}
