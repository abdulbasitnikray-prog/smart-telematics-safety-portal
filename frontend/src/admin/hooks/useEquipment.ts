import { useState, useEffect, useCallback } from 'react';
import { Equipment } from '../../shared/types';
import { adminService } from '../services/admin.service';
import { getErrorMessage } from '../../shared/services/api';

export function useEquipment(initialStatus = '', initialSearch = '') {
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [search, setSearch] = useState(initialSearch);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEquipment = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await adminService.listEquipment({
        status: statusFilter || undefined,
        search: search || undefined,
      });
      setEquipment(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    fetchEquipment();
  }, [fetchEquipment]);

  return {
    equipment,
    statusFilter,
    setStatusFilter,
    search,
    setSearch,
    loading,
    error,
    refresh: fetchEquipment,
  };
}
