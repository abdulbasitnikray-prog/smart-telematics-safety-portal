import { AnswerType, Equipment, Inspection, AccessPass } from '../../shared/types';

export interface ChecklistAnswerState {
  checklistItemId: string;
  answer: AnswerType | null;
  remarks: string;
}

export interface InspectionSubmissionResult {
  inspection: Inspection;
  accessPass: AccessPass | null;
  equipmentDisabled: boolean;
  failedItems: string[];
}

export interface OperatorDashboardData {
  recentInspections: Inspection[];
  activePasses: AccessPass[];
  operationalEquipment: Equipment[];
}
