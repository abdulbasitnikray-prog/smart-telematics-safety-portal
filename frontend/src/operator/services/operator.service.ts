import { api } from '../../shared/services/api';
import {
  AccessPass,
  AnswerType,
  Equipment,
  Inspection,
  MaintenancePriority,
  MaintenanceReport,
} from '../../shared/types';
import { InspectionSubmissionResult } from '../types';

export const operatorService = {
  async getEquipmentByCode(code: string): Promise<Equipment> {
    const res = await api.get<{ success: boolean; data: Equipment }>(
      `/equipment/code/${encodeURIComponent(code.trim().toUpperCase())}`
    );
    return res.data.data;
  },

  async getEquipmentById(id: string): Promise<Equipment> {
    const res = await api.get<{ success: boolean; data: Equipment }>(`/equipment/${id}`);
    return res.data.data;
  },

  async listEquipment(): Promise<Equipment[]> {
    const res = await api.get<{ success: boolean; data: Equipment[] }>('/equipment');
    return res.data.data;
  },

  async submitInspection(payload: {
    equipmentId: string;
    checklistId: string;
    responses: Array<{ checklistItemId: string; answer: AnswerType; remarks?: string }>;
    notes?: string;
  }): Promise<InspectionSubmissionResult> {
    const res = await api.post<{ success: boolean; data: InspectionSubmissionResult }>(
      '/inspections',
      payload
    );
    return res.data.data;
  },

  async getOperatorInspections(operatorId: string): Promise<Inspection[]> {
    const res = await api.get<{ success: boolean; data: Inspection[] }>(
      `/inspections/operator/${operatorId}`
    );
    return res.data.data;
  },

  async getInspectionById(id: string): Promise<Inspection> {
    const res = await api.get<{ success: boolean; data: Inspection }>(`/inspections/${id}`);
    return res.data.data;
  },

  async getOperatorAccessPasses(operatorId: string): Promise<AccessPass[]> {
    const res = await api.get<{ success: boolean; data: AccessPass[] }>(
      `/access-passes?operatorId=${operatorId}`
    );
    return res.data.data;
  },

  async getAccessPassById(id: string): Promise<AccessPass> {
    const res = await api.get<{ success: boolean; data: AccessPass }>(`/access-passes/${id}`);
    return res.data.data;
  },

  async reportProblem(payload: {
    equipmentId: string;
    title: string;
    description: string;
    priority: MaintenancePriority;
  }): Promise<MaintenanceReport> {
    const res = await api.post<{ success: boolean; data: MaintenanceReport }>(
      '/maintenance',
      payload
    );
    return res.data.data;
  },
};
