import { Response } from 'express';
import { Role } from '@prisma/client';
import { AuthRequest } from '../types';
import { sendSuccess } from '../utils/response';
import * as authService from '../services/auth.service';

export const login = async (req: AuthRequest, res: Response) => {
  const result = await authService.loginUser(req.body);
  sendSuccess(res, result, 'Login successful');
};

export const register = async (req: AuthRequest, res: Response) => {
  const result = await authService.registerUser(req.body);
  sendSuccess(res, result, 'Registration successful', 201);
};

export const createUser = async (req: AuthRequest, res: Response) => {
  const user = await authService.createManagedUser(req.body, req.user!.id);
  sendSuccess(res, user, 'User created successfully', 201);
};

export const logout = async (_req: AuthRequest, res: Response) => {
  sendSuccess(res, { loggedOut: true }, 'Logged out successfully');
};

export const getMe = async (req: AuthRequest, res: Response) => {
  const user = await authService.getUserProfile(req.user!.id);
  sendSuccess(res, user);
};

export const listUsers = async (req: AuthRequest, res: Response) => {
  const role = req.query.role as Role | undefined;
  const users = await authService.listOperatorsAndUsers(role);
  sendSuccess(res, users);
};

export const updateUserStatus = async (req: AuthRequest, res: Response) => {
  const { isActive } = req.body;
  const user = await authService.toggleUserActiveStatus(req.params.id, Boolean(isActive));
  sendSuccess(res, user, 'User status updated');
};
