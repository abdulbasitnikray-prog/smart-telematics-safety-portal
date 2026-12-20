import React, { useRef } from 'react';
import { Camera, CameraOff, ImageUp } from 'lucide-react';
import { Button } from '../../shared/components/Button';
import { useQRScanner } from '../hooks/useQRScanner';

interface QRScannerProps {
  onScanSuccess: (code: string) => void;
}

export const QRScanner: React.FC<QRScannerProps> = ({ onScanSuccess }) => {
  const {
    elementId,
    fileElementId,
    isScanning,
    cameraError,
    startScanner,
    stopScanner,
    scanImageFile,
  } = useQRScanner(onScanSuccess);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      scanImageFile(file);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 p-3">
        <div className="relative min-h-[240px] w-full overflow-hidden rounded-xl bg-slate-950">
          <div id={elementId} className="min-h-[240px] w-full" />
          {!isScanning && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-slate-400">
              <Camera className="mx-auto mb-2 h-10 w-10 text-slate-500" />
              <div>
                <p className="text-sm font-medium text-slate-300">Camera Ready</p>
                <p className="mt-1 text-xs text-slate-500">
                  Tap "Start Camera Scan" or upload a QR code image
                </p>
              </div>
            </div>
          )}
        </div>
        <div id={fileElementId} className="hidden" />
      </div>

      {cameraError && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
          {cameraError}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        data-testid="qr-file-input"
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {!isScanning ? (
          <Button
            type="button"
            variant="success"
            size="lg"
            className="w-full"
            leftIcon={<Camera className="h-5 w-5" />}
            onClick={startScanner}
          >
            Start Camera Scan
          </Button>
        ) : (
          <Button
            type="button"
            variant="danger"
            size="lg"
            className="w-full"
            leftIcon={<CameraOff className="h-5 w-5" />}
            onClick={stopScanner}
          >
            Stop Camera
          </Button>
        )}

        <Button
          type="button"
          variant="secondary"
          size="lg"
          className="w-full"
          leftIcon={<ImageUp className="h-5 w-5" />}
          onClick={() => fileInputRef.current?.click()}
        >
          Scan QR Image
        </Button>
      </div>
    </div>
  );
};
