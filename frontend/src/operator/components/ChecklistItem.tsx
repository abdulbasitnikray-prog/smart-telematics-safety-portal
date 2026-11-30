import React from 'react';
import { AlertOctagon, CheckCircle2, XCircle, MinusCircle } from 'lucide-react';
import { AnswerType, ChecklistItem as ChecklistItemType } from '../../shared/types';

interface ChecklistItemProps {
  item: ChecklistItemType;
  answer: AnswerType | null;
  remarks: string;
  onAnswerChange: (answer: AnswerType) => void;
  onRemarksChange: (remarks: string) => void;
}

export const ChecklistItem: React.FC<ChecklistItemProps> = ({
  item,
  answer,
  remarks,
  onAnswerChange,
  onRemarksChange,
}) => {
  return (
    <div
      className={`rounded-xl border p-4 transition ${
        item.isCritical
          ? 'border-amber-500/40 bg-slate-800/90'
          : 'border-slate-700/80 bg-slate-800/70'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Check #{item.orderIndex}
        </span>
        <div className="flex items-center gap-1.5">
          {item.isCritical && (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-2.5 py-0.5 text-xs font-semibold text-red-400 ring-1 ring-red-500/30">
              <AlertOctagon className="h-3 w-3" />
              CRITICAL
            </span>
          )}
          {item.isRequired && (
            <span className="rounded-full bg-slate-700 px-2 py-0.5 text-[11px] font-medium text-slate-300">
              Required
            </span>
          )}
        </div>
      </div>

      <p className="mt-2 text-base font-medium leading-snug text-white">{item.question}</p>

      <div className="mt-4 grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => onAnswerChange('YES')}
          className={`operator-touch-btn flex items-center justify-center gap-1.5 rounded-xl border text-sm font-semibold transition ${
            answer === 'YES'
              ? 'border-emerald-400 bg-emerald-600 text-white shadow-lg shadow-emerald-900/40'
              : 'border-slate-600 bg-slate-900/70 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          YES
        </button>

        <button
          type="button"
          onClick={() => onAnswerChange('NO')}
          className={`operator-touch-btn flex items-center justify-center gap-1.5 rounded-xl border text-sm font-semibold transition ${
            answer === 'NO'
              ? 'border-red-400 bg-red-600 text-white shadow-lg shadow-red-900/40'
              : 'border-slate-600 bg-slate-900/70 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <XCircle className="h-4 w-4" />
          NO
        </button>

        <button
          type="button"
          onClick={() => onAnswerChange('NA')}
          className={`operator-touch-btn flex items-center justify-center gap-1.5 rounded-xl border text-sm font-semibold transition ${
            answer === 'NA'
              ? 'border-slate-400 bg-slate-600 text-white'
              : 'border-slate-600 bg-slate-900/70 text-slate-300 hover:bg-slate-700'
          }`}
        >
          <MinusCircle className="h-4 w-4" />
          N/A
        </button>
      </div>

      <input
        type="text"
        value={remarks}
        onChange={(e) => onRemarksChange(e.target.value)}
        placeholder={answer === 'NO' ? 'Describe the issue (recommended)...' : 'Optional remarks...'}
        className="mt-3 w-full rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:border-blue-500 focus:outline-none"
      />
    </div>
  );
};
