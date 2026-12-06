import { Response } from 'express';
import { InspectionStatus } from '@prisma/client';
import { AuthRequest } from '../types';
import { sendSuccess } from '../utils/response';
import * as inspectionService from '../services/inspection.service';

export const submitInspection = async (req: AuthRequest, res: Response) => {
  const result = await inspectionService.submitInspection(req.user!.id, req.body);
  sendSuccess(res, result, 'Inspection submitted', 201);
};

export const listInspections = async (req: AuthRequest, res: Response) => {
  const { status, equipmentId, operatorId } = req.query;
  const inspections = await inspectionService.listInspections({
    status: status as InspectionStatus | undefined,
    equipmentId: equipmentId as string | undefined,
    operatorId: operatorId as string | undefined,
  });
  sendSuccess(res, inspections);
};

export const getInspectionById = async (req: AuthRequest, res: Response) => {
  const inspection = await inspectionService.getInspectionById(req.params.id);
  sendSuccess(res, inspection);
};

export const getInspectionsByOperator = async (req: AuthRequest, res: Response) => {
  const inspections = await inspectionService.getInspectionsByOperator(req.params.operatorId);
  sendSuccess(res, inspections);
};

export const getInspectionsByEquipment = async (req: AuthRequest, res: Response) => {
  const inspections = await inspectionService.getInspectionsByEquipment(req.params.equipmentId);
  sendSuccess(res, inspections);
};
