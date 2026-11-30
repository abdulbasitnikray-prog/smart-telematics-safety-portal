import React from 'react';
import { Camera, CameraOff } from 'lucide-react';
import { Button } from '../../shared/components/Button';
import { useQRScanner } from '../hooks/useQRScanner';

interface QRScannerProps {
  onScanSuccess: (code: string) => void;
}

export const QRScanner: React.FC<QRScannerProps> = ({ onScanSuccess }) => {
  const { elementId, isScanning, cameraError, startScanner, stopScanner } =
    useQRScanner(onScanSuccess);

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 p-3">
        <div
          id={elementId}
          className="flex min-h-[240px] w-full items-center justify-center overflow-hidden rounded-xl bg-slate-950"
        >
          {!isScanning && (
            <div className="p-6 text-center text-slate-400">
              <Camera className="mx-auto mb-2 h-10 w-10 text-slate-500" />
              <p className="text-sm font-medium text-slate-300">Camera Ready</p>
              <p className="mt-1 text-xs text-slate-500">
                Tap "Start Camera Scan" to scan a machine QR label
              </p>
            </div>
          )}
        </div>
      </div>

      {cameraError && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
          {cameraError}
        </div>
      )}

      <div className="flex gap-3">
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
      </div>
    </div>
  );
};
