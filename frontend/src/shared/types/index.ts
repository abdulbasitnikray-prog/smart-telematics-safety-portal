export type Role = 'ADMIN' | 'SUPERVISOR' | 'OPERATOR';

export type EquipmentStatus = 'OPERATIONAL' | 'OUT_OF_SERVICE' | 'UNDER_MAINTENANCE';

export type InspectionStatus = 'PASSED' | 'FAILED';

export type AnswerType = 'YES' | 'NO' | 'NA';

export type AccessPassStatus = 'ACTIVE' | 'EXPIRED' | 'REVOKED';

export type MaintenancePriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type MaintenanceStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  employeeId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface ChecklistItem {
  id: string;
  checklistId: string;
  question: string;
  isCritical: boolean;
  orderIndex: number;
  isRequired: boolean;
}

export interface Checklist {
  id: string;
  name: string;
  description?: string | null;
  equipmentCategory: string;
  isActive: boolean;
  items?: ChecklistItem[];
  _count?: {
    items?: number;
    equipment?: number;
    inspections?: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Equipment {
  id: string;
  name: string;
  code: string;
  category: string;
  location: string;
  manufacturer: string;
  model: string;
  serialNumber: string;
  status: EquipmentStatus;
  checklistId?: string | null;
  checklist?: Checklist | null;
  imageUrl?: string | null;
  description?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface InspectionResponse {
  id: string;
  inspectionId: string;
  checklistItemId: string;
  answer: AnswerType;
  remarks?: string | null;
  checklistItem?: ChecklistItem;
}

export interface AccessPass {
  id: string;
  inspectionId: string;
  equipmentId: string;
  operatorId: string;
  passCode: string;
  status: AccessPassStatus;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
  equipment?: Equipment;
  operator?: Pick<User, 'id' | 'name' | 'email' | 'employeeId'>;
  inspection?: Inspection;
}

export interface Inspection {
  id: string;
  equipmentId: string;
  operatorId: string;
  checklistId: string;
  status: InspectionStatus;
  startedAt: string;
  completedAt?: string | null;
  notes?: string | null;
  equipment?: Equipment;
  operator?: Pick<User, 'id' | 'name' | 'email' | 'employeeId'>;
  checklist?: Checklist;
  responses?: InspectionResponse[];
  accessPass?: AccessPass | null;
}

export interface MaintenanceReport {
  id: string;
  equipmentId: string;
  reportedById: string;
  title: string;
  description: string;
  priority: MaintenancePriority;
  status: MaintenanceStatus;
  resolvedById?: string | null;
  resolvedAt?: string | null;
  resolution?: string | null;
  createdAt: string;
  updatedAt: string;
  equipment?: Equipment;
  reportedBy?: Pick<User, 'id' | 'name' | 'email' | 'employeeId'>;
  resolvedBy?: Pick<User, 'id' | 'name' | 'email' | 'employeeId'> | null;
}

export interface DashboardStats {
  totalEquipment: number;
  operationalEquipment: number;
  outOfServiceEquipment: number;
  underMaintenanceEquipment: number;
  totalOperators: number;
  todayInspections: number;
  totalInspections: number;
  passedInspections: number;
  failedInspections: number;
  activeAccessPasses: number;
  pendingMaintenanceReports: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
  };
}
