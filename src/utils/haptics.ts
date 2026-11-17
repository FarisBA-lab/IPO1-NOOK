// Haptic feedback service with vibration and subtle audio pulse for desktop simulation
export const triggerHaptic = (type: 'light' | 'medium' | 'success' | 'warning' = 'light') => {
  // 1. Hardware vibration if supported
  if (typeof window !== 'undefined' && 'vibrate' in navigator) {
    try {
      if (type === 'light') navigator.vibrate(35);
      else if (type === 'medium') navigator.vibrate(70);
      else if (type === 'success') navigator.vibrate([40, 60, 80]);
      else if (type === 'warning') navigator.vibrate([100, 50, 100]);
    } catch {
      // ignore
    }
  }

  // 2. Audio click pulse for desktop browser simulation
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      if (type === 'light') {
        osc.frequency.setValueAtTime(280, ctx.currentTime);
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
      } else if (type === 'warning') {
        osc.frequency.setValueAtTime(190, ctx.currentTime);
        gain.gain.setValueAtTime(0.07, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
      } else {
        osc.frequency.setValueAtTime(420, ctx.currentTime);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
      }

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    }
  } catch {
    // ignore
  }

  // 3. Dispatch DOM event for visual ripple
  window.dispatchEvent(new CustomEvent('nook-haptic-pulse', { detail: { type } }));
};
