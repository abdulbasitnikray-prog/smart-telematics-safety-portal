import { useState, useRef, useEffect, useCallback } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

export function useQRScanner(onDetected: (code: string) => void) {
  const [isScanning, setIsScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const elementId = 'operator-qr-reader';
  const fileElementId = 'operator-qr-file-reader';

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
        `Camera permission denied or unavailable (${msg}). Use "Scan QR Image" or manual equipment code entry below.`
      );
    }
  }, [onDetected, stopScanner]);

  const scanImageFile = useCallback(
    async (file: File) => {
      setCameraError(null);
      await stopScanner();
      const fileScanner = new Html5Qrcode(fileElementId);
      try {
        const decodedText = await fileScanner.scanFile(file, false);
        onDetected(decodedText);
      } catch {
        setCameraError('Could not detect a valid QR code in the selected image.');
      } finally {
        try {
          fileScanner.clear();
        } catch {
          // Ignore cleanup errors
        }
      }
    },
    [onDetected, stopScanner]
  );

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, [stopScanner]);

  return {
    elementId,
    fileElementId,
    isScanning,
    cameraError,
    startScanner,
    stopScanner,
    scanImageFile,
  };
}
