import { api } from '../../shared/services/api';
import {
  AccessPass,
  Checklist,
  DashboardStats,
  Equipment,
  EquipmentStatus,
  Inspection,
  MaintenancePriority,
  MaintenanceReport,
  MaintenanceStatus,
  Role,
  User,
} from '../../shared/types';
import {
  CommonProblemItem,
  EquipmentStatusDistItem,
  InspectionTrendItem,
} from '../types';

export const adminService = {
  async getDashboardStats(): Promise<DashboardStats> {
    const res = await api.get<{ success: boolean; data: DashboardStats }>('/dashboard/stats');
    return res.data.data;
  },

  async getEquipmentStatusDist(): Promise<EquipmentStatusDistItem[]> {
    const res = await api.get<{ success: boolean; data: EquipmentStatusDistItem[] }>(
      '/dashboard/equipment-status'
    );
    return res.data.data;
  },

  async getInspectionTrends(days = 7): Promise<InspectionTrendItem[]> {
    const res = await api.get<{ success: boolean; data: InspectionTrendItem[] }>(
      `/dashboard/inspection-trends?days=${days}`
    );
    return res.data.data;
  },

  async getCommonProblems(): Promise<CommonProblemItem[]> {
    const res = await api.get<{ success: boolean; data: CommonProblemItem[] }>(
      '/dashboard/common-problems'
    );
    return res.data.data;
  },

  async listEquipment(params?: { status?: string; search?: string }): Promise<Equipment[]> {
    const query = new URLSearchParams();
    if (params?.status) query.set('status', params.status);
    if (params?.search) query.set('search', params.search);
    const qs = query.toString() ? `?${query.toString()}` : '';
    const res = await api.get<{ success: boolean; data: Equipment[] }>(`/equipment${qs}`);
    return res.data.data;
  },

  async getEquipmentById(id: string): Promise<Equipment> {
    const res = await api.get<{ success: boolean; data: Equipment }>(`/equipment/${id}`);
    return res.data.data;
  },

  async createEquipment(payload: {
    name: string;
    code: string;
    category: string;
    location: string;
    manufacturer: string;
    model: string;
    serialNumber: string;
    checklistId?: string;
    description?: string;
  }): Promise<Equipment> {
    const res = await api.post<{ success: boolean; data: Equipment }>('/equipment', payload);
    return res.data.data;
  },

  async updateEquipment(id: string, payload: Partial<Equipment>): Promise<Equipment> {
    const res = await api.put<{ success: boolean; data: Equipment }>(`/equipment/${id}`, payload);
    return res.data.data;
  },

  async updateEquipmentStatus(id: string, status: EquipmentStatus, reason?: string): Promise<Equipment> {
    const res = await api.put<{ success: boolean; data: Equipment }>(`/equipment/${id}/status`, {
      status,
      reason,
    });
    return res.data.data;
  },

  async deleteEquipment(id: string): Promise<void> {
    await api.delete(`/equipment/${id}`);
  },

  async listChecklists(): Promise<Checklist[]> {
    const res = await api.get<{ success: boolean; data: Checklist[] }>('/checklists');
    return res.data.data;
  },

  async createChecklist(payload: {
    name: string;
    description?: string;
    equipmentCategory: string;
    items: Array<{
      question: string;
      isCritical: boolean;
      orderIndex: number;
      isRequired: boolean;
    }>;
  }): Promise<Checklist> {
    const res = await api.post<{ success: boolean; data: Checklist }>('/checklists', payload);
    return res.data.data;
  },

  async deleteChecklist(id: string): Promise<void> {
    await api.delete(`/checklists/${id}`);
  },

  async listInspections(status?: string): Promise<Inspection[]> {
    const qs = status ? `?status=${status}` : '';
    const res = await api.get<{ success: boolean; data: Inspection[] }>(`/inspections${qs}`);
    return res.data.data;
  },

  async listAccessPasses(status?: string): Promise<AccessPass[]> {
    const qs = status ? `?status=${status}` : '';
    const res = await api.get<{ success: boolean; data: AccessPass[] }>(`/access-passes${qs}`);
    return res.data.data;
  },

  async revokeAccessPass(id: string): Promise<AccessPass> {
    const res = await api.put<{ success: boolean; data: AccessPass }>(`/access-passes/${id}/revoke`);
    return res.data.data;
  },

  async listMaintenanceReports(status?: string): Promise<MaintenanceReport[]> {
    const qs = status ? `?status=${status}` : '';
    const res = await api.get<{ success: boolean; data: MaintenanceReport[] }>(`/maintenance${qs}`);
    return res.data.data;
  },

  async updateMaintenanceReport(
    id: string,
    payload: { status?: MaintenanceStatus; priority?: MaintenancePriority; resolution?: string }
  ): Promise<MaintenanceReport> {
    const res = await api.put<{ success: boolean; data: MaintenanceReport }>(
      `/maintenance/${id}`,
      payload
    );
    return res.data.data;
  },

  async listUsers(role?: string): Promise<(User & { _count?: { inspections: number; accessPasses: number } })[]> {
    const qs = role ? `?role=${role}` : '';
    const res = await api.get<{
      success: boolean;
      data: (User & { _count?: { inspections: number; accessPasses: number } })[];
    }>(`/auth/users${qs}`);
    return res.data.data;
  },

  async createUser(payload: {
    name: string;
    email: string;
    password: string;
    employeeId: string;
    role: Role;
  }): Promise<User> {
    const res = await api.post<{ success: boolean; data: User }>('/auth/users', payload);
    return res.data.data;
  },

  async updateUserStatus(id: string, isActive: boolean): Promise<User> {
    const res = await api.put<{ success: boolean; data: User }>(`/auth/users/${id}/status`, {
      isActive,
    });
    return res.data.data;
  },
};
