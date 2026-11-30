import { useState, useRef, useEffect, useCallback } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

export function useQRScanner(onDetected: (code: string) => void) {
  const [isScanning, setIsScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const elementId = 'operator-qr-reader';

  const stopScanner = useCallback(async () => {
    if (scannerRef.current) {
      try {
        if (scannerRef.current.isScanning) {
          await scannerRef.current.stop();
        }
        scannerRef.current.clear();
      } catch {
        // Ignore cleanup errors
      }
      scannerRef.current = null;
    }
    setIsScanning(false);
  }, []);

  const startScanner = useCallback(async () => {
    setCameraError(null);
    try {
      const html5QrCode = new Html5Qrcode(elementId);
      scannerRef.current = html5QrCode;
      setIsScanning(true);

      await html5QrCode.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText) => {
          stopScanner();
          onDetected(decodedText);
        },
        () => {
          // Ignore per-frame scan misses
        }
      );
    } catch (err) {
      setIsScanning(false);
      const msg = err instanceof Error ? err.message : 'Unable to access camera';
      setCameraError(
        `Camera permission denied or unavailable (${msg}). Please use manual equipment code entry below.`
      );
    }
  }, [onDetected, stopScanner]);

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, [stopScanner]);

  return {
    elementId,
    isScanning,
    cameraError,
    startScanner,
    stopScanner,
  };
}
