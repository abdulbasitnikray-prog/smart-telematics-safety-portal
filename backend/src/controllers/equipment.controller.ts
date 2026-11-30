import { Response } from 'express';
import { EquipmentStatus } from '@prisma/client';
import { AuthRequest } from '../types';
import { sendSuccess } from '../utils/response';
import * as equipmentService from '../services/equipment.service';

export const createEquipment = async (req: AuthRequest, res: Response) => {
  const equipment = await equipmentService.createEquipment(req.body, req.user?.id);
  sendSuccess(res, equipment, 'Equipment created successfully', 201);
};

export const listEquipment = async (req: AuthRequest, res: Response) => {
  const { status, category, search } = req.query;
  const equipment = await equipmentService.listEquipment({
    status: status as EquipmentStatus | undefined,
    category: category as string | undefined,
    search: search as string | undefined,
  });
  sendSuccess(res, equipment);
};

export const getEquipmentById = async (req: AuthRequest, res: Response) => {
  const equipment = await equipmentService.getEquipmentById(req.params.id);
  sendSuccess(res, equipment);
};

export const getEquipmentByCode = async (req: AuthRequest, res: Response) => {
  const equipment = await equipmentService.getEquipmentByCode(req.params.code);
  sendSuccess(res, equipment);
};

export const updateEquipment = async (req: AuthRequest, res: Response) => {
  const equipment = await equipmentService.updateEquipment(req.params.id, req.body, req.user?.id);
  sendSuccess(res, equipment, 'Equipment updated successfully');
};

export const updateEquipmentStatus = async (req: AuthRequest, res: Response) => {
  const { status, reason } = req.body;
  const equipment = await equipmentService.updateEquipmentStatus(
    req.params.id,
    status,
    reason,
    req.user?.id,
  );
  sendSuccess(res, equipment, 'Equipment status updated');
};

export const deleteEquipment = async (req: AuthRequest, res: Response) => {
  const result = await equipmentService.deleteEquipment(req.params.id);
  sendSuccess(res, result, 'Equipment deleted successfully');
};
