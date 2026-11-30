import { useState, useCallback } from 'react';
import { AnswerType, ChecklistItem } from '../../shared/types';
import { ChecklistAnswerState } from '../types';

export function useChecklist(items: ChecklistItem[] = []) {
  const [answers, setAnswers] = useState<Record<string, ChecklistAnswerState>>({});

  const setAnswer = useCallback((checklistItemId: string, answer: AnswerType) => {
    setAnswers((prev) => ({
      ...prev,
      [checklistItemId]: {
        checklistItemId,
        answer,
        remarks: prev[checklistItemId]?.remarks || '',
      },
    }));
  }, []);

  const setRemarks = useCallback((checklistItemId: string, remarks: string) => {
    setAnswers((prev) => ({
      ...prev,
      [checklistItemId]: {
        checklistItemId,
        answer: prev[checklistItemId]?.answer || null,
        remarks,
      },
    }));
  }, []);

  const validateAll = useCallback((): string | null => {
    for (const item of items) {
      const current = answers[item.id];
      if (item.isRequired && (!current || !current.answer)) {
        return `Please answer question #${item.orderIndex}: "${item.question}"`;
      }
    }
    return null;
  }, [items, answers]);

  const toPayload = useCallback(() => {
    return Object.values(answers)
      .filter((a): a is { checklistItemId: string; answer: AnswerType; remarks: string } => a.answer !== null)
      .map((a) => ({
        checklistItemId: a.checklistItemId,
        answer: a.answer,
        remarks: a.remarks.trim() || undefined,
      }));
  }, [answers]);

  return {
    answers,
    setAnswer,
    setRemarks,
    validateAll,
    toPayload,
  };
}
