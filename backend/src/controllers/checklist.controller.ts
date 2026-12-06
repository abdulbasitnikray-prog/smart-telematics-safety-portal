import { Response } from 'express';
import { AuthRequest } from '../types';
import { sendSuccess } from '../utils/response';
import * as checklistService from '../services/checklist.service';

export const createChecklist = async (req: AuthRequest, res: Response) => {
  const checklist = await checklistService.createChecklist(req.body);
  sendSuccess(res, checklist, 'Checklist created successfully', 201);
};

export const listChecklists = async (_req: AuthRequest, res: Response) => {
  const checklists = await checklistService.listChecklists();
  sendSuccess(res, checklists);
};

export const getChecklistById = async (req: AuthRequest, res: Response) => {
  const checklist = await checklistService.getChecklistById(req.params.id);
  sendSuccess(res, checklist);
};

export const updateChecklist = async (req: AuthRequest, res: Response) => {
  const checklist = await checklistService.updateChecklist(req.params.id, req.body);
  sendSuccess(res, checklist, 'Checklist updated successfully');
};

export const addChecklistItem = async (req: AuthRequest, res: Response) => {
  const item = await checklistService.addChecklistItem(req.params.id, req.body);
  sendSuccess(res, item, 'Checklist item added', 201);
};

export const deleteChecklist = async (req: AuthRequest, res: Response) => {
  const result = await checklistService.deleteChecklist(req.params.id);
  sendSuccess(res, result, 'Checklist deleted successfully');
};
