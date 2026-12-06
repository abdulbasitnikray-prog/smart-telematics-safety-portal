import { v4 as uuidv4 } from 'uuid';

export const generatePassCode = (equipmentCode: string): string => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = uuidv4().split('-')[0].toUpperCase();
  return `PASS-${equipmentCode}-${timestamp}-${random}`;
};

export const getPassExpiry = (durationHours = 8): Date => {
  const expiry = new Date();
  expiry.setHours(expiry.getHours() + durationHours);
  return expiry;
};
