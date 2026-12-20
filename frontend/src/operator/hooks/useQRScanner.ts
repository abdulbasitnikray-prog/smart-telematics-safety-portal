import { useState, useRef, useEffect, useCallback } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

function getCameraErrorText(error: unknown): string {
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message;
  return 'Unknown camera error';
}

const cameraHelp =
  'Check site camera permission and open the page directly in Safari or Chrome over HTTPS. You can also use Scan QR Image or manual entry.';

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
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setCameraError(`Camera scanning requires HTTPS and browser camera support. ${cameraHelp}`);
      return;
    }

    const config = { fps: 10, qrbox: { width: 240, height: 240 } };

    try {
      const html5QrCode = new Html5Qrcode(elementId);
      scannerRef.current = html5QrCode;
      setIsScanning(true);
      const onSuccess = (decodedText: string) => {
        void stopScanner();
        onDetected(decodedText);
      };

      try {
        await html5QrCode.start(
          { facingMode: 'environment' },
          {
            ...config,
            videoConstraints: { facingMode: { ideal: 'environment' } },
          },
          onSuccess,
          () => {
            // Ignore per-frame scan misses
          },
        );
        return;
      } catch (preferredCameraError) {
        const preferredErrorText = getCameraErrorText(preferredCameraError);
        if (/permission|denied|not allowed|notallowed/i.test(preferredErrorText)) {
          await stopScanner();
          setCameraError(`Camera access was denied (${preferredErrorText}). ${cameraHelp}`);
          return;
        }

        try {
          const cameras = await Html5Qrcode.getCameras();
          const camera = cameras.find(({ label }) => /back|rear|environment/i.test(label)) || cameras[0];
          if (!camera) throw new Error('No cameras were found on this device.');
          await html5QrCode.start(camera.id, config, onSuccess, () => {});
        } catch (fallbackError) {
          await stopScanner();
          setCameraError(
            `Could not start the camera (${preferredErrorText}; fallback: ${getCameraErrorText(fallbackError)}). ${cameraHelp}`,
          );
        }
      }
    } catch (error) {
      await stopScanner();
      setCameraError(`Could not start the camera (${getCameraErrorText(error)}). ${cameraHelp}`);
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
    [onDetected, stopScanner],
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
