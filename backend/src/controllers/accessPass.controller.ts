import { Response } from 'express';
import { AccessPassStatus } from '@prisma/client';
import { AuthRequest } from '../types';
import { sendSuccess } from '../utils/response';
import * as accessPassService from '../services/accessPass.service';

export const listAccessPasses = async (req: AuthRequest, res: Response) => {
  const { status, operatorId, equipmentId } = req.query;
  const passes = await accessPassService.listAccessPasses({
    status: status as AccessPassStatus | undefined,
    operatorId: operatorId as string | undefined,
    equipmentId: equipmentId as string | undefined,
  });
  sendSuccess(res, passes);
};

export const getAccessPassById = async (req: AuthRequest, res: Response) => {
  const pass = await accessPassService.getAccessPassById(req.params.id);
  sendSuccess(res, pass);
};

export const verifyAccessPass = async (req: AuthRequest, res: Response) => {
  const result = await accessPassService.verifyAccessPass(req.params.passCode);
  sendSuccess(res, result);
};

export const revokeAccessPass = async (req: AuthRequest, res: Response) => {
  const pass = await accessPassService.revokeAccessPass(req.params.id, req.user?.id);
  sendSuccess(res, pass, 'Access pass revoked');
};
