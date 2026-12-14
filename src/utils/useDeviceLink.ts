import { useState, useEffect, useRef, useCallback } from 'react';
import Peer, { type DataConnection } from 'peerjs';
import type { Environment, QuickNote, Soundscape } from '../types';
import { loadFromStorage, saveToStorage } from './storage';

export type LinkRole = 'idle' | 'mobile-host' | 'pc-client';
export type LinkStatus = 'disconnected' | 'waiting' | 'connecting' | 'connected' | 'error';

export interface SyncedStatePacket {
  type: 'sync-state';
  environments: Environment[];
  quickNotes: QuickNote[];
  activeEnvId: string;
  soundscape: Soundscape;
  sessionDurationMin: number;
  inSession: boolean;
  mobileFaceDown: boolean;
}

interface BroadcastEnvelope {
  channelCode: string;
  senderId: string;
  kind: 'join' | 'ack' | 'leave' | 'packet';
  packet?: SyncedStatePacket;
}

function generateSixDigitCode(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return String(num);
}

function peerIdForCode(code: string): string {
  return `nook-sync-v1-${code.replace(/\D/g, '')}`;
}

export function formatPairingCode(code: string): string {
  const digits = code.replace(/\D/g, '').slice(0, 6);
  if (digits.length <= 3) return digits;
  return `${digits.slice(0, 3)} ${digits.slice(3)}`;
}

export interface UseDeviceLinkOptions {
  onReceiveState: (packet: SyncedStatePacket) => void;
  getCurrentSnapshot: () => SyncedStatePacket;
}

export function useDeviceLink({ onReceiveState, getCurrentSnapshot }: UseDeviceLinkOptions) {
  const [deviceCode, setDeviceCode] = useState<string>(() => {
    const saved = loadFromStorage<string>('device_pair_code', '');
    if (/^\d{6}$/.test(saved)) return saved;
    const fresh = generateSixDigitCode();
    saveToStorage('device_pair_code', fresh);
    return fresh;
  });

  const [role, setRole] = useState<LinkRole>('idle');
  const [status, setStatus] = useState<LinkStatus>('disconnected');
  const [connectedCode, setConnectedCode] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const peerRef = useRef<Peer | null>(null);
  const connRef = useRef<DataConnection | null>(null);
  const bcRef = useRef<BroadcastChannel | null>(null);
  const [senderId] = useState<string>(() => `dev-${Math.random().toString(36).slice(2, 9)}`);
  const senderIdRef = useRef<string>(senderId);
  const activeCodeRef = useRef<string | null>(null);
  const isApplyingRemoteRef = useRef<boolean>(false);

  const onReceiveRef = useRef(onReceiveState);
  const getSnapshotRef = useRef(getCurrentSnapshot);

  useEffect(() => {
    onReceiveRef.current = onReceiveState;
    getSnapshotRef.current = getCurrentSnapshot;
  }, [onReceiveState, getCurrentSnapshot]);

  const cleanupTransport = useCallback(() => {
    try {
      connRef.current?.close();
    } catch {
      // ignore
    }
    connRef.current = null;

    try {
      peerRef.current?.destroy();
    } catch {
      // ignore
    }
    peerRef.current = null;

    if (bcRef.current && activeCodeRef.current) {
      try {
        bcRef.current.postMessage({
          channelCode: activeCodeRef.current,
          senderId: senderIdRef.current,
          kind: 'leave',
        } satisfies BroadcastEnvelope);
      } catch {
        // ignore
      }
    }
    try {
      bcRef.current?.close();
    } catch {
      // ignore
    }
    bcRef.current = null;
    activeCodeRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      cleanupTransport();
    };
  }, [cleanupTransport]);

  const sendPacket = useCallback((packet: SyncedStatePacket) => {
    if (isApplyingRemoteRef.current) return;
    if (connRef.current && connRef.current.open) {
      try {
        connRef.current.send(packet);
      } catch {
        // ignore
      }
    }
    if (bcRef.current && activeCodeRef.current) {
      try {
        bcRef.current.postMessage({
          channelCode: activeCodeRef.current,
          senderId: senderIdRef.current,
          kind: 'packet',
          packet,
        } satisfies BroadcastEnvelope);
      } catch {
        // ignore
      }
    }
  }, []);

  const handleIncomingPacket = useCallback((raw: unknown) => {
    if (!raw || typeof raw !== 'object') return;
    const pkt = raw as SyncedStatePacket;
    if (pkt.type !== 'sync-state') return;
    isApplyingRemoteRef.current = true;
    try {
      onReceiveRef.current(pkt);
    } finally {
      window.setTimeout(() => {
        isApplyingRemoteRef.current = false;
      }, 60);
    }
  }, []);

  const startHosting = useCallback(
    (overrideCode?: string) => {
      const code = (overrideCode || deviceCode).replace(/\D/g, '').slice(0, 6);
      cleanupTransport();
      setErrorMsg(null);
      setRole('mobile-host');
      setStatus('waiting');
      setConnectedCode(code);
      activeCodeRef.current = code;

      // 1. Local BroadcastChannel listener (same-browser instant fallback)
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel('nook-device-link-v1');
        bcRef.current = bc;
        bc.onmessage = (ev: MessageEvent<BroadcastEnvelope>) => {
          const msg = ev.data;
          if (!msg || msg.senderId === senderIdRef.current || msg.channelCode !== code) return;
          if (msg.kind === 'join') {
            setStatus('connected');
            setErrorMsg(null);
            bc.postMessage({
              channelCode: code,
              senderId: senderIdRef.current,
              kind: 'ack',
              packet: getSnapshotRef.current(),
            } satisfies BroadcastEnvelope);
          } else if (msg.kind === 'packet' && msg.packet) {
            setStatus('connected');
            handleIncomingPacket(msg.packet);
          } else if (msg.kind === 'leave') {
            setStatus('waiting');
          }
        };
      }

      // 2. Real PeerJS WebRTC Host across phone <-> PC over network
      try {
        const peer = new Peer(peerIdForCode(code), { debug: 0 });
        peerRef.current = peer;

        peer.on('connection', (conn) => {
          connRef.current = conn;
          conn.on('open', () => {
            setStatus('connected');
            setErrorMsg(null);
            conn.send(getSnapshotRef.current());
          });
          conn.on('data', (data) => {
            handleIncomingPacket(data);
          });
          conn.on('close', () => {
            if (connRef.current === conn) {
              connRef.current = null;
              setStatus('waiting');
            }
          });
        });

        peer.on('error', (err) => {
          // If ID already taken on PeerJS cloud, keep BroadcastChannel active and inform gently
          if (err.type === 'unavailable-id') {
            setErrorMsg('Ese código estaba en uso; pulsa "Nuevo código" para generar otro.');
          }
        });
      } catch {
        // PeerJS unavailable; BroadcastChannel still works locally
      }
    },
    [cleanupTransport, deviceCode, handleIncomingPacket]
  );

  const connectWithCode = useCallback(
    (inputCode: string) => {
      const code = inputCode.replace(/\D/g, '').slice(0, 6);
      if (code.length !== 6) {
        setErrorMsg('Introduce el código de 6 dígitos que aparece en tu móvil.');
        return;
      }

      cleanupTransport();
      setErrorMsg(null);
      setRole('pc-client');
      setStatus('connecting');
      setConnectedCode(code);
      activeCodeRef.current = code;

      let connectedLocally = false;

      // 1. Try instant local BroadcastChannel first (e.g. same-browser preview/test)
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel('nook-device-link-v1');
        bcRef.current = bc;
        bc.onmessage = (ev: MessageEvent<BroadcastEnvelope>) => {
          const msg = ev.data;
          if (!msg || msg.senderId === senderIdRef.current || msg.channelCode !== code) return;
          if (msg.kind === 'ack') {
            connectedLocally = true;
            setStatus('connected');
            setErrorMsg(null);
            if (msg.packet) handleIncomingPacket(msg.packet);
          } else if (msg.kind === 'packet' && msg.packet) {
            connectedLocally = true;
            setStatus('connected');
            handleIncomingPacket(msg.packet);
          } else if (msg.kind === 'leave') {
            setStatus('disconnected');
            setRole('idle');
            setConnectedCode(null);
          }
        };
        bc.postMessage({
          channelCode: code,
          senderId: senderIdRef.current,
          kind: 'join',
        } satisfies BroadcastEnvelope);
      }

      // 2. Real PeerJS WebRTC connection to the phone across Wi-Fi / Internet
      try {
        const peer = new Peer({ debug: 0 });
        peerRef.current = peer;

        peer.on('open', () => {
          if (connectedLocally) return;
          const conn = peer.connect(peerIdForCode(code), { reliable: true });
          connRef.current = conn;

          const timeout = window.setTimeout(() => {
            if (!connectedLocally && !conn.open) {
              setStatus('error');
              setErrorMsg('No se encontró ningún móvil esperando con ese código. Abre "Vincular" en tu móvil primero.');
            }
          }, 9000);

          conn.on('open', () => {
            window.clearTimeout(timeout);
            setStatus('connected');
            setErrorMsg(null);
          });

          conn.on('data', (data) => {
            handleIncomingPacket(data);
          });

          conn.on('close', () => {
            window.clearTimeout(timeout);
            if (connRef.current === conn) {
              connRef.current = null;
              setStatus('disconnected');
              setRole('idle');
              setConnectedCode(null);
            }
          });
        });

        peer.on('error', () => {
          if (!connectedLocally) {
            setStatus('error');
            setErrorMsg('No se pudo conectar con ese código. Comprueba que tu móvil esté en "Código de este móvil".');
          }
        });
      } catch {
        if (!connectedLocally) {
          setStatus('error');
          setErrorMsg('Error al iniciar la conexión WebRTC.');
        }
      }
    },
    [cleanupTransport, handleIncomingPacket]
  );

  const regenerateCode = useCallback(() => {
    const fresh = generateSixDigitCode();
    setDeviceCode(fresh);
    saveToStorage('device_pair_code', fresh);
    if (role === 'mobile-host') {
      startHosting(fresh);
    }
  }, [role, startHosting]);

  const disconnect = useCallback(() => {
    cleanupTransport();
    setRole('idle');
    setStatus('disconnected');
    setConnectedCode(null);
    setErrorMsg(null);
  }, [cleanupTransport]);

  return {
    deviceCode,
    role,
    status,
    connectedCode,
    errorMsg,
    isConnected: status === 'connected',
    startHosting,
    connectWithCode,
    regenerateCode,
    disconnect,
    sendPacket,
  };
}
