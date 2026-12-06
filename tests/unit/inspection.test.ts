import { describe, it, expect } from 'vitest';
import { generatePassCode, getPassExpiry } from '../../backend/src/utils/accessPass';
import { submitInspectionSchema } from '../../backend/src/validators/inspection';

describe('Inspection & AccessPass Utilities (Unit)', () => {
  it('generates unique pass codes prefixed with PASS-<CODE>', () => {
    const code1 = generatePassCode('CNC-001');
    const code2 = generatePassCode('CNC-001');
    expect(code1).toMatch(/^PASS-CNC-001-/);
    expect(code1).not.toBe(code2);
  });

  it('computes future pass expiration timestamp', () => {
    const before = Date.now();
    const expiry = getPassExpiry(8);
    expect(expiry.getTime()).toBeGreaterThan(before + 7.5 * 3600 * 1000);
  });

  it('validates inspection submission schema', () => {
    const bad = submitInspectionSchema.safeParse({
      equipmentId: 'not-a-uuid',
      checklistId: 'not-a-uuid',
      responses: [],
    });
    expect(bad.success).toBe(false);
  });
});
