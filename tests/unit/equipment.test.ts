import { describe, it, expect } from 'vitest';
import { createEquipmentSchema, updateStatusSchema } from '../../backend/src/validators/equipment';

describe('Equipment Validators (Unit)', () => {
  it('validates valid equipment payload and uppercases code', () => {
    const res = createEquipmentSchema.safeParse({
      name: 'CNC Lathe',
      code: 'cnc-101',
      category: 'Machining',
      location: 'Bay A',
      manufacturer: 'Haas',
      model: 'ST-20',
      serialNumber: 'SN-998877',
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.code).toBe('CNC-101');
    }
  });

  it('rejects invalid equipment status', () => {
    const res = updateStatusSchema.safeParse({ status: 'BROKEN' });
    expect(res.success).toBe(false);
  });
});
