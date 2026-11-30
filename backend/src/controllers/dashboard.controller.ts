import { Response } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess } from '../utils/response';
import * as dashboardService from '../services/dashboard.service';

export const getStats = async (_req: AuthRequest, res: Response) => {
  const stats = await dashboardService.getDashboardStats();
  sendSuccess(res, stats);
};

export const getEquipmentStatus = async (_req: AuthRequest, res: Response) => {
  const data = await dashboardService.getEquipmentStatusDistribution();
  sendSuccess(res, data);
};

export const getInspectionTrends = async (req: AuthRequest, res: Response) => {
  const days = req.query.days ? parseInt(String(req.query.days), 10) : 7;
  const data = await dashboardService.getInspectionTrends(days);
  sendSuccess(res, data);
};

export const getCommonProblems = async (_req: AuthRequest, res: Response) => {
  const data = await dashboardService.getCommonEquipmentProblems();
  sendSuccess(res, data);
};
