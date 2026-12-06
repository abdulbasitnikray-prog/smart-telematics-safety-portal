import { useState, useEffect, useCallback } from 'react';
import { adminService } from '../services/admin.service';
import { DashboardStats, Inspection } from '../../shared/types';
import {
  CommonProblemItem,
  EquipmentStatusDistItem,
  InspectionTrendItem,
} from '../types';
import { getErrorMessage } from '../../shared/services/api';

export function useDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statusDist, setStatusDist] = useState<EquipmentStatusDistItem[]>([]);
  const [trends, setTrends] = useState<InspectionTrendItem[]>([]);
  const [problems, setProblems] = useState<CommonProblemItem[]>([]);
  const [recentInspections, setRecentInspections] = useState<Inspection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, dist, t, p, insp] = await Promise.all([
        adminService.getDashboardStats(),
        adminService.getEquipmentStatusDist(),
        adminService.getInspectionTrends(7),
        adminService.getCommonProblems(),
        adminService.listInspections(),
      ]);
      setStats(s);
      setStatusDist(dist);
      setTrends(t);
      setProblems(p);
      setRecentInspections(insp.slice(0, 6));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { stats, statusDist, trends, problems, recentInspections, loading, error, refresh };
}
