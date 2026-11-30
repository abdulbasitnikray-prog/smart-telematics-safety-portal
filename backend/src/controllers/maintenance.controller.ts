import { Response } from 'express';
import { MaintenancePriority, MaintenanceStatus } from '@prisma/client';
import { AuthRequest } from '../types';
import { sendSuccess } from '../utils/response';
import * as maintenanceService from '../services/maintenance.service';

export const createMaintenanceReport = async (req: AuthRequest, res: Response) => {
  const report = await maintenanceService.createMaintenanceReport(req.user!.id, req.body);
  sendSuccess(res, report, 'Maintenance report submitted', 201);
};

export const listMaintenanceReports = async (req: AuthRequest, res: Response) => {
  const { status, priority, equipmentId } = req.query;
  const reports = await maintenanceService.listMaintenanceReports({
    status: status as MaintenanceStatus | undefined,
    priority: priority as MaintenancePriority | undefined,
    equipmentId: equipmentId as string | undefined,
  });
  sendSuccess(res, reports);
};

export const updateMaintenanceReport = async (req: AuthRequest, res: Response) => {
  const report = await maintenanceService.updateMaintenanceReport(
    req.params.id,
    req.user!.id,
    req.body,
  );
  sendSuccess(res, report, 'Maintenance report updated');
};
