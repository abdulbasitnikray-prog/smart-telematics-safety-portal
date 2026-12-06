export interface EquipmentStatusDistItem {
  status: string;
  count: number;
}

export interface InspectionTrendItem {
  date: string;
  passed: number;
  failed: number;
}

export interface CommonProblemItem {
  category: string;
  count: number;
}
