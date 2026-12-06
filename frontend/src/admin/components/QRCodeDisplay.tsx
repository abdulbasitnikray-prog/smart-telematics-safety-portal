import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Printer, Download } from 'lucide-react';
import { Equipment } from '../../shared/types';
import { Button } from '../../shared/components/Button';

interface QRCodeDisplayProps {
  equipment: Equipment;
}

export const QRCodeDisplay: React.FC<QRCodeDisplayProps> = ({ equipment }) => {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    QRCode.toDataURL(equipment.code, { width: 260, margin: 2 })
      .then(setDataUrl)
      .catch(() => {});
  }, [equipment.code]);

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `QR-${equipment.code}.png`;
    link.click();
  };

  return (
    <div className="flex flex-col items-center rounded-2xl border border-slate-700 bg-white p-6 text-slate-900 shadow-xl">
      <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
        Safety Compliance Label
      </p>
      <h3 className="mt-1 text-lg font-bold text-slate-900">{equipment.name}</h3>
      <p className="text-xs text-slate-600">{equipment.location}</p>

      {dataUrl && (
        <img src={dataUrl} alt={`QR for ${equipment.code}`} className="my-4 h-52 w-52" />
      )}

      <div className="rounded-lg bg-slate-900 px-4 py-1.5 font-mono text-sm font-bold text-white">
        {equipment.code}
      </div>
      <p className="mt-2 text-center text-[11px] text-slate-500">
        Scan before operation via Operator Safety Portal
      </p>

      <div className="no-print mt-5 flex gap-3">
        <Button variant="primary" size="sm" leftIcon={<Printer className="h-4 w-4" />} onClick={() => window.print()}>
          Print Label
        </Button>
        <Button variant="secondary" size="sm" leftIcon={<Download className="h-4 w-4" />} onClick={handleDownload}>
          Download PNG
        </Button>
      </div>
    </div>
  );
};
