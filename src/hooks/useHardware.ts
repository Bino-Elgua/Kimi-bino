/**
 * Hardware Integration Hooks
 * Gyroscope, Haptics, Ambient Light, Microphone, Wake Lock
 */

import { useEffect, useRef, useCallback } from 'react';
import { useOrchestraStore } from '@/store/useOrchestraStore';

// ─── Gyroscope / Device Orientation ───
export function useGyroscope() {
  const { hardware, updateGyroscope, toggleHardwareFeature } = useOrchestraStore();
  const enabled = hardware.gyroscope.enabled;

  useEffect(() => {
    if (!enabled) return;

    const handler = (e: DeviceOrientationEvent) => {
      updateGyroscope({
        alpha: e.alpha || 0,
        beta: e.beta || 0,
        gamma: e.gamma || 0,
      });
    };

    window.addEventListener('deviceorientation', handler, true);
    return () => window.removeEventListener('deviceorientation', handler, true);
  }, [enabled, updateGyroscope]);

  return {
    enabled,
    data: hardware.gyroscope,
    toggle: () => toggleHardwareFeature('gyroscope'),
  };
}

// ─── Haptics / Vibration ───
export function useHaptics() {
  const { hardware } = useOrchestraStore();
  const supported = hardware.haptics.supported;
  const enabled = hardware.haptics.enabled;

  const trigger = useCallback(
    (pattern: number | number[] = 50) => {
      if (!supported || !enabled) return;
      try {
        navigator.vibrate(pattern);
      } catch {
        // ignore
      }
    },
    [supported, enabled]
  );

  const heartbeat = useCallback(
    (intensity: 'low' | 'medium' | 'high' = 'medium') => {
      if (!supported || !enabled) return;
      const patterns = {
        low: [10, 100, 10],
        medium: [20, 80, 20, 80, 20],
        high: [30, 50, 30, 50, 30, 50, 30],
      };
      trigger(patterns[intensity]);
    },
    [trigger]
  );

  const celebrate = useCallback(() => {
    if (!supported || !enabled) return;
    trigger([50, 30, 100, 30, 50, 30, 200]);
  }, [trigger]);

  return { supported, enabled, trigger, heartbeat, celebrate };
}

// ─── Ambient Light Sensor ───
export function useAmbientLight() {
  const { hardware, updateAmbientLight, toggleHardwareFeature } = useOrchestraStore();
  const sensorRef = useRef<any>(null);

  useEffect(() => {
    if (!hardware.ambientLight.enabled) return;
    const AnyWindow = window as any;
    if ('AmbientLightSensor' in AnyWindow) {
      try {
        const sensor = new AnyWindow.AmbientLightSensor({ frequency: 1 });
        sensor.onreading = () => {
          updateAmbientLight(sensor.illuminance || 50);
        };
        sensor.onerror = () => {};
        sensor.start();
        sensorRef.current = sensor;
      } catch {
        // fallback: estimate from screen brightness or time
      }
    }
    return () => {
      if (sensorRef.current) sensorRef.current.stop();
    };
  }, [hardware.ambientLight.enabled, updateAmbientLight]);

  return {
    enabled: hardware.ambientLight.enabled,
    value: hardware.ambientLight.value,
    toggle: () => toggleHardwareFeature('ambientLight'),
  };
}

// ─── Microphone / Voice Input ───
export function useMicrophone() {
  const { hardware, updateMicrophone, toggleHardwareFeature } = useOrchestraStore();
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number>(0);

  const startListening = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      const source = ctx.createMediaStreamSource(stream);
      source.connect(analyser);
      analyserRef.current = analyser;
      updateMicrophone({ isListening: true, volume: 0 });

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const loop = () => {
        analyser.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
        updateMicrophone({ isListening: true, volume: avg / 255 });
        rafRef.current = requestAnimationFrame(loop);
      };
      loop();
    } catch {
      updateMicrophone({ isListening: false, volume: 0 });
    }
  }, [updateMicrophone]);

  const stopListening = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    updateMicrophone({ isListening: false, volume: 0 });
  }, [updateMicrophone]);

  useEffect(() => {
    return () => stopListening();
  }, [stopListening]);

  return {
    enabled: hardware.microphone.enabled,
    isListening: hardware.microphone.isListening,
    volume: hardware.microphone.volume,
    startListening,
    stopListening,
    toggle: () => toggleHardwareFeature('microphone'),
  };
}

// ─── Wake Lock ───
export function useWakeLock() {
  const { hardware, toggleHardwareFeature } = useOrchestraStore();
  const wakeLockRef = useRef<any>(null);

  useEffect(() => {
    if (!hardware.wakeLock.enabled) return;
    const AnyNav = navigator as any;
    if ('wakeLock' in AnyNav) {
      AnyNav.wakeLock
        .request('screen')
        .then((lock: any) => {
          wakeLockRef.current = lock;
          lock.addEventListener('release', () => {
            wakeLockRef.current = null;
          });
        })
        .catch(() => {});
    }
    return () => {
      if (wakeLockRef.current) wakeLockRef.current.release();
    };
  }, [hardware.wakeLock.enabled]);

  return {
    active: hardware.wakeLock.active,
    enabled: hardware.wakeLock.enabled,
    toggle: () => toggleHardwareFeature('wakeLock'),
  };
}

// ─── Online Status ───
export function useOnlineStatus() {
  const { setOnline } = useOrchestraStore();

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, [setOnline]);
}
