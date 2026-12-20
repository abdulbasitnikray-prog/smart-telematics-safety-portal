import { AxiosAdapter, AxiosError, AxiosHeaders, AxiosResponse } from 'axios';
import {
  AccessPass,
  AnswerType,
  Checklist,
  ChecklistItem,
  DashboardStats,
  Equipment,
  EquipmentStatus,
  Inspection,
  MaintenancePriority,
  MaintenanceReport,
  MaintenanceStatus,
  Role,
  User,
} from '../types';

interface DemoAccount {
  user: User;
  password?: string;
  passwordHash?: string;
  passwordSalt?: string;
}

interface StoredDemoAccount {
  user: User;
  passwordHash: string;
  passwordSalt: string;
}

const demoAccountsStorageKey = 'telematics_demo_accounts';
const now = () => new Date().toISOString();
const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
const hoursFromNow = (hours: number) => new Date(Date.now() + hours * 3_600_000).toISOString();
const demoId = () => `demo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const builtInAccounts: DemoAccount[] = [
  {
    user: {
      id: 'demo-admin',
      name: 'Demo Administrator',
      email: 'admin@telematics.com',
      role: 'ADMIN',
      employeeId: 'DEMO-001',
      isActive: true,
      createdAt: daysAgo(60),
    },
    password: 'Admin@123',
  },
  {
    user: {
      id: 'demo-supervisor',
      name: 'Demo Supervisor',
      email: 'supervisor@telematics.com',
      role: 'SUPERVISOR',
      employeeId: 'DEMO-002',
      isActive: true,
      createdAt: daysAgo(50),
    },
    password: 'Supervisor@123',
  },
  ...[1, 2, 3].map((number) => ({
    user: {
      id: `demo-operator-${number}`,
      name: `Demo Operator ${number}`,
      email: `operator${number}@telematics.com`,
      role: 'OPERATOR' as const,
      employeeId: `DEMO-00${number + 2}`,
      isActive: true,
      createdAt: daysAgo(40 - number),
    },
    password: 'Operator@123',
  })),
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isStoredDemoAccount(value: unknown): value is StoredDemoAccount {
  if (!isRecord(value) || !isRecord(value.user)) return false;
  const user = value.user;
  return (
    typeof user.id === 'string' &&
    typeof user.name === 'string' &&
    typeof user.email === 'string' &&
    (user.role === 'ADMIN' || user.role === 'SUPERVISOR' || user.role === 'OPERATOR') &&
    typeof user.employeeId === 'string' &&
    typeof user.isActive === 'boolean' &&
    typeof user.createdAt === 'string' &&
    typeof value.passwordHash === 'string' &&
    typeof value.passwordSalt === 'string'
  );
}

function readStoredDemoAccounts(): StoredDemoAccount[] {
  if (typeof localStorage === 'undefined') return [];
  const rawAccounts = localStorage.getItem(demoAccountsStorageKey);
  if (!rawAccounts) return [];

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawAccounts);
  } catch {
    throw new Error("Saved demo accounts are unreadable. Clear this site's local storage and try again.");
  }

  if (!Array.isArray(parsed) || !parsed.every(isStoredDemoAccount)) {
    throw new Error("Saved demo accounts are invalid. Clear this site's local storage and try again.");
  }
  return parsed;
}

function loadDemoAccounts(): DemoAccount[] {
  return [...builtInAccounts, ...readStoredDemoAccounts()];
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array {
  return Uint8Array.from(hex.match(/.{2}/g) || [], (byte) => parseInt(byte, 16));
}

async function deriveDemoPassword(password: string, salt: Uint8Array): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const saltBuffer = new ArrayBuffer(salt.byteLength);
  new Uint8Array(saltBuffer).set(salt);
  const digest = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBuffer, iterations: 100_000, hash: 'SHA-256' },
    key,
    256,
  );
  return bytesToHex(new Uint8Array(digest));
}

async function matchesDemoPassword(account: DemoAccount, password: string): Promise<boolean> {
  if (account.password !== undefined) return account.password === password;
  if (!account.passwordHash || !account.passwordSalt) return false;

  const hash = await deriveDemoPassword(password, hexToBytes(account.passwordSalt));
  if (hash.length !== account.passwordHash.length) return false;
  let difference = 0;
  for (let index = 0; index < hash.length; index += 1) {
    difference |= hash.charCodeAt(index) ^ account.passwordHash.charCodeAt(index);
  }
  return difference === 0;
}

function validateNewDemoPassword(password: string): boolean {
  return password.length >= 12 && /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password);
}

async function storeDemoAccount(user: User, password: string): Promise<void> {
  if (typeof localStorage === 'undefined') {
    throw new Error('Creating demo accounts requires browser local storage.');
  }

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const passwordSalt = bytesToHex(salt);
  const passwordHash = await deriveDemoPassword(password, salt);
  const storedAccount = { user, passwordHash, passwordSalt };
  const storedAccounts = readStoredDemoAccounts();
  localStorage.setItem(demoAccountsStorageKey, JSON.stringify([...storedAccounts, storedAccount]));
}

function persistDemoAccountUser(account: DemoAccount): void {
  if (!account.passwordHash || !account.passwordSalt) return;
  if (typeof localStorage === 'undefined') {
    throw new Error('Updating demo accounts requires browser local storage.');
  }

  const storedAccounts = readStoredDemoAccounts();
  const index = storedAccounts.findIndex((entry) => entry.user.id === account.user.id);
  if (index < 0) throw new Error('Saved demo account was not found in local storage.');
  storedAccounts[index] = { ...storedAccounts[index], user: account.user };
  localStorage.setItem(demoAccountsStorageKey, JSON.stringify(storedAccounts));
}

const checklistItems: ChecklistItem[] = [
  {
    id: 'item-emergency-stop',
    checklistId: 'checklist-cnc',
    question: 'Is the emergency stop button functional?',
    isCritical: true,
    orderIndex: 1,
    isRequired: true,
  },
  {
    id: 'item-machine-guards',
    checklistId: 'checklist-cnc',
    question: 'Are all guards and covers properly installed?',
    isCritical: true,
    orderIndex: 2,
    isRequired: true,
  },
  {
    id: 'item-coolant',
    checklistId: 'checklist-cnc',
    question: 'Is the coolant level adequate?',
    isCritical: false,
    orderIndex: 3,
    isRequired: true,
  },
  {
    id: 'item-hydraulic-leaks',
    checklistId: 'checklist-hydraulic',
    question: 'Are hydraulic hoses free from leaks or damage?',
    isCritical: true,
    orderIndex: 1,
    isRequired: true,
  },
];

const checklists: Checklist[] = [
  {
    id: 'checklist-cnc',
    name: 'CNC Machine Pre-Operation Checklist',
    description: 'Safety checks before operating a CNC milling machine.',
    equipmentCategory: 'CNC',
    isActive: true,
    items: checklistItems.filter((item) => item.checklistId === 'checklist-cnc'),
    createdAt: daysAgo(55),
    updatedAt: daysAgo(10),
  },
  {
    id: 'checklist-hydraulic',
    name: 'Hydraulic Press Safety Checklist',
    description: 'Inspect the hydraulic system and safety interlocks.',
    equipmentCategory: 'HYDRAULIC',
    isActive: true,
    items: checklistItems.filter((item) => item.checklistId === 'checklist-hydraulic'),
    createdAt: daysAgo(45),
    updatedAt: daysAgo(8),
  },
];

const equipment: Equipment[] = [
  {
    id: 'equipment-cnc-001',
    name: 'CNC Milling Machine',
    code: 'CNC-001',
    category: 'CNC',
    location: 'Workshop A - Bay 1',
    manufacturer: 'Haas Automation',
    model: 'VF-2SS',
    serialNumber: 'DEMO-CNC-001',
    status: 'OPERATIONAL',
    checklistId: 'checklist-cnc',
    checklist: checklists[0],
    description: 'High-precision CNC machine used for sample inspections.',
    createdAt: daysAgo(90),
    updatedAt: daysAgo(1),
  },
  {
    id: 'equipment-hp-002',
    name: 'Hydraulic Press',
    code: 'HP-002',
    category: 'HYDRAULIC',
    location: 'Workshop B - Bay 2',
    manufacturer: 'Demo Industrial',
    model: 'HP-200',
    serialNumber: 'DEMO-HP-002',
    status: 'UNDER_MAINTENANCE',
    checklistId: 'checklist-hydraulic',
    checklist: checklists[1],
    description: 'Sample equipment with an open maintenance report.',
    createdAt: daysAgo(80),
    updatedAt: daysAgo(2),
  },
  {
    id: 'equipment-fl-003',
    name: 'Electric Forklift',
    code: 'FL-003',
    category: 'FORKLIFT',
    location: 'Loading Area',
    manufacturer: 'Demo Lift Co.',
    model: 'EL-30',
    serialNumber: 'DEMO-FL-003',
    status: 'OPERATIONAL',
    checklistId: 'checklist-cnc',
    checklist: checklists[0],
    description: 'Sample forklift for the operator equipment list.',
    createdAt: daysAgo(75),
    updatedAt: daysAgo(3),
  },
];

const passes: AccessPass[] = [
  {
    id: 'pass-demo-001',
    inspectionId: 'inspection-demo-001',
    equipmentId: equipment[0].id,
    operatorId: builtInAccounts[2].user.id,
    passCode: 'PASS-DEMO-001',
    status: 'ACTIVE',
    expiresAt: hoursFromNow(5),
    createdAt: daysAgo(0),
    updatedAt: daysAgo(0),
    equipment: equipment[0],
    operator: builtInAccounts[2].user,
  },
];

const inspections: Inspection[] = [
  {
    id: 'inspection-demo-001',
    equipmentId: equipment[0].id,
    operatorId: builtInAccounts[2].user.id,
    checklistId: checklists[0].id,
    status: 'PASSED',
    startedAt: daysAgo(0),
    completedAt: daysAgo(0),
    notes: 'All pre-operation checks completed.',
    equipment: equipment[0],
    operator: builtInAccounts[2].user,
    checklist: checklists[0],
    responses: checklistItems
      .filter((item) => item.checklistId === checklists[0].id)
      .map((item) => ({
        id: `${item.id}-response`,
        inspectionId: 'inspection-demo-001',
        checklistItemId: item.id,
        answer: 'YES' as AnswerType,
        checklistItem: item,
      })),
    accessPass: passes[0],
  },
  {
    id: 'inspection-demo-002',
    equipmentId: equipment[1].id,
    operatorId: builtInAccounts[3].user.id,
    checklistId: checklists[1].id,
    status: 'FAILED',
    startedAt: daysAgo(1),
    completedAt: daysAgo(1),
    notes: 'Leak found during the pre-operation inspection.',
    equipment: equipment[1],
    operator: builtInAccounts[3].user,
    checklist: checklists[1],
    responses: [
      {
        id: 'inspection-demo-002-response',
        inspectionId: 'inspection-demo-002',
        checklistItemId: 'item-hydraulic-leaks',
        answer: 'NO',
        remarks: 'Hydraulic hose leak observed.',
        checklistItem: checklistItems[3],
      },
    ],
    accessPass: null,
  },
];

const maintenanceReports: MaintenanceReport[] = [
  {
    id: 'maintenance-demo-001',
    equipmentId: equipment[1].id,
    reportedById: builtInAccounts[3].user.id,
    title: 'Hydraulic hose leak',
    description: 'A small leak was observed near the main cylinder.',
    priority: 'HIGH',
    status: 'OPEN',
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
    equipment: equipment[1],
    reportedBy: builtInAccounts[3].user,
  },
];

const equipmentStatus = ['OPERATIONAL', 'OUT_OF_SERVICE', 'UNDER_MAINTENANCE'] as const;

function success(data: unknown) {
  return { success: true, data };
}

function bodyRecord(data: unknown): Record<string, unknown> {
  if (typeof data === 'string') {
    const parsed: unknown = JSON.parse(data);
    return typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : {};
  }
  return typeof data === 'object' && data !== null ? (data as Record<string, unknown>) : {};
}

function getString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function accountForToken(config: Parameters<AxiosAdapter>[0], accounts: DemoAccount[]): DemoAccount | undefined {
  const authorization = config.headers.get('Authorization');
  if (typeof authorization !== 'string' || !authorization.startsWith('Bearer demo:')) return undefined;
  const email = decodeURIComponent(authorization.slice('Bearer demo:'.length)).toLowerCase();
  return accounts.find((account) => account.user.email === email);
}

function makeError(config: Parameters<AxiosAdapter>[0], status: number, message: string): AxiosError {
  const response: AxiosResponse = {
    data: { success: false, message },
    status,
    statusText: status === 401 ? 'Unauthorized' : 'Bad Request',
    headers: new AxiosHeaders(),
    config,
  };
  return new AxiosError(message, AxiosError.ERR_BAD_REQUEST, config, undefined, response);
}

function dashboardStats(accounts: DemoAccount[]): DashboardStats {
  const opCount = accounts.filter((account) => account.user.role === 'OPERATOR').length;
  const passed = inspections.filter((inspection) => inspection.status === 'PASSED').length;
  const failed = inspections.filter((inspection) => inspection.status === 'FAILED').length;
  return {
    totalEquipment: equipment.length,
    operationalEquipment: equipment.filter((item) => item.status === 'OPERATIONAL').length,
    outOfServiceEquipment: equipment.filter((item) => item.status === 'OUT_OF_SERVICE').length,
    underMaintenanceEquipment: equipment.filter((item) => item.status === 'UNDER_MAINTENANCE').length,
    totalOperators: opCount,
    todayInspections: inspections.filter(
      (inspection) => new Date(inspection.startedAt).toDateString() === new Date().toDateString(),
    ).length,
    totalInspections: inspections.length,
    passedInspections: passed,
    failedInspections: failed,
    activeAccessPasses: passes.filter((pass) => pass.status === 'ACTIVE').length,
    pendingMaintenanceReports: maintenanceReports.filter((report) => report.status !== 'RESOLVED').length,
  };
}

function relatedEquipment(id: string) {
  return equipment.find((item) => item.id === id);
}

export const createDemoAdapter: AxiosAdapter = async (config) => {
  const method = (config.method || 'get').toUpperCase();
  const url = new URL(config.url || '/', 'http://demo.local');
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const body = bodyRecord(config.data);
  const accounts = loadDemoAccounts();

  if (method === 'POST' && path === '/auth/login') {
    const email = getString(body.email).trim().toLowerCase();
    const password = getString(body.password);
    const account = accounts.find((entry) => entry.user.email === email && entry.user.isActive);
    if (!account || !(await matchesDemoPassword(account, password))) {
      throw makeError(config, 401, 'Invalid demo email or password.');
    }
    const payload = success({
      user: account.user,
      token: `demo:${encodeURIComponent(email)}`,
    });
    return {
      data: payload,
      status: 200,
      statusText: 'OK',
      headers: new AxiosHeaders(),
      config,
    };
  }

  if (method === 'POST' && path === '/auth/register') {
    const email = getString(body.email).trim().toLowerCase();
    const password = getString(body.password);
    const employeeId = getString(body.employeeId).trim();
    const name = getString(body.name).trim();
    const role = getString(body.role) as Role;
    if (accounts.some((entry) => entry.user.email === email)) {
      throw makeError(config, 409, 'Email already registered.');
    }
    if (accounts.some((entry) => entry.user.employeeId.toLowerCase() === employeeId.toLowerCase())) {
      throw makeError(config, 409, 'Employee ID already registered.');
    }
    if (!name || !employeeId || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw makeError(config, 400, 'Enter a valid name, email, and employee ID.');
    }
    if (!validateNewDemoPassword(password)) {
      throw makeError(config, 400, 'Password must be at least 12 characters with uppercase, lowercase, and a number.');
    }
    if (!['ADMIN', 'SUPERVISOR', 'OPERATOR'].includes(role)) {
      throw makeError(config, 400, 'Invalid demo role.');
    }
    const user: User = {
      id: demoId(),
      name,
      email,
      role,
      employeeId,
      isActive: true,
      createdAt: now(),
    };
    await storeDemoAccount(user, password);
    return {
      data: success(user),
      status: 201,
      statusText: 'Created',
      headers: new AxiosHeaders(),
      config,
    };
  }

  const account = accountForToken(config, accounts);
  if (path === '/auth/me' && method === 'GET') {
    if (!account) throw makeError(config, 401, 'Demo session expired. Please sign in again.');
    return {
      data: success(account.user),
      status: 200,
      statusText: 'OK',
      headers: new AxiosHeaders(),
      config,
    };
  }

  if (path === '/auth/logout' && method === 'POST') {
    return {
      data: success({ loggedOut: true }),
      status: 200,
      statusText: 'OK',
      headers: new AxiosHeaders(),
      config,
    };
  }

  if (!account) throw makeError(config, 401, 'Please sign in with a demo account.');

  let data: unknown;

  if (method === 'GET' && path === '/dashboard/stats') {
    data = dashboardStats(accounts);
  } else if (method === 'GET' && path === '/dashboard/equipment-status') {
    data = equipmentStatus.map((status) => ({
      status,
      count: equipment.filter((item) => item.status === status).length,
    }));
  } else if (method === 'GET' && path === '/dashboard/inspection-trends') {
    const days = Number(url.searchParams.get('days') || 7);
    data = Array.from({ length: Math.min(Math.max(days, 1), 14) }, (_, index) => {
      const date = new Date(Date.now() - (days - index - 1) * 86_400_000);
      return {
        date: date.toISOString().slice(0, 10),
        passed: index % 3 === 0 ? 2 : 1,
        failed: index % 4 === 0 ? 1 : 0,
      };
    });
  } else if (method === 'GET' && path === '/dashboard/common-problems') {
    data = [
      { category: 'Hydraulic leak', count: 4 },
      { category: 'Guarding', count: 2 },
      { category: 'Electrical', count: 1 },
    ];
  } else if (path === '/equipment' && method === 'GET') {
    const status = url.searchParams.get('status');
    const search = (url.searchParams.get('search') || '').toLowerCase();
    data = equipment.filter(
      (item) =>
        (!status || item.status === status) &&
        (!search || `${item.code} ${item.name} ${item.location}`.toLowerCase().includes(search)),
    );
  } else if (method === 'POST' && path === '/equipment') {
    const checklist = checklists.find((item) => item.id === body.checklistId);
    const created: Equipment = {
      id: demoId(),
      name: getString(body.name, 'Demo Equipment'),
      code: getString(body.code, `DEMO-${equipment.length + 1}`),
      category: getString(body.category, 'GENERAL'),
      location: getString(body.location, 'Demo Facility'),
      manufacturer: getString(body.manufacturer, 'Demo Manufacturer'),
      model: getString(body.model, 'Demo Model'),
      serialNumber: getString(body.serialNumber, demoId()),
      status: 'OPERATIONAL',
      checklistId: checklist?.id,
      checklist,
      description: getString(body.description) || null,
      createdAt: now(),
      updatedAt: now(),
    };
    equipment.push(created);
    data = created;
  } else if (path.startsWith('/equipment/code/') && method === 'GET') {
    const code = decodeURIComponent(path.slice('/equipment/code/'.length)).toUpperCase();
    data = equipment.find((item) => item.code.toUpperCase() === code);
    if (!data) throw makeError(config, 404, 'Demo equipment not found.');
  } else if (path.startsWith('/equipment/') && method === 'GET') {
    const id = path.slice('/equipment/'.length);
    const item = relatedEquipment(id);
    if (!item) throw makeError(config, 404, 'Demo equipment not found.');
    data = {
      ...item,
      inspections: inspections
        .filter((inspection) => inspection.equipmentId === id)
        .map((inspection) => ({
          id: inspection.id,
          status: inspection.status,
          startedAt: inspection.startedAt,
          operator: inspection.operator,
        })),
      maintenanceReports: maintenanceReports.filter((report) => report.equipmentId === id),
    };
  } else if (path.startsWith('/equipment/') && method === 'PUT') {
    const parts = path.split('/');
    const id = parts[2];
    const item = relatedEquipment(id);
    if (!item) throw makeError(config, 404, 'Demo equipment not found.');
    if (parts[3] === 'status') {
      const status = getString(body.status) as EquipmentStatus;
      if (!equipmentStatus.includes(status as (typeof equipmentStatus)[number])) {
        throw makeError(config, 400, 'Invalid demo equipment status.');
      }
      item.status = status;
    } else {
      item.name = getString(body.name, item.name);
      item.location = getString(body.location, item.location);
      item.description = getString(body.description, item.description || '') || null;
    }
    item.updatedAt = now();
    data = item;
  } else if (path.startsWith('/equipment/') && method === 'DELETE') {
    const id = path.slice('/equipment/'.length);
    const index = equipment.findIndex((item) => item.id === id);
    if (index >= 0) equipment.splice(index, 1);
    data = { deleted: true };
  } else if (path === '/checklists' && method === 'GET') {
    data = checklists;
  } else if (path === '/checklists' && method === 'POST') {
    const id = demoId();
    const inputItems = Array.isArray(body.items) ? body.items : [];
    const items: ChecklistItem[] = inputItems.map((value, index) => {
      const item = bodyRecord(value);
      return {
        id: demoId(),
        checklistId: id,
        question: getString(item.question, 'Demo safety question'),
        isCritical: item.isCritical === true,
        orderIndex: Number(item.orderIndex) || index + 1,
        isRequired: item.isRequired !== false,
      };
    });
    const checklist: Checklist = {
      id,
      name: getString(body.name, 'Demo Checklist'),
      description: getString(body.description) || null,
      equipmentCategory: getString(body.equipmentCategory, 'GENERAL'),
      isActive: true,
      items,
      createdAt: now(),
      updatedAt: now(),
    };
    checklists.push(checklist);
    data = checklist;
  } else if (path.startsWith('/checklists/') && method === 'DELETE') {
    const id = path.slice('/checklists/'.length);
    const index = checklists.findIndex((item) => item.id === id);
    if (index >= 0) checklists.splice(index, 1);
    data = { deleted: true };
  } else if (path === '/inspections' && method === 'GET') {
    const status = url.searchParams.get('status');
    data = inspections.filter((item) => !status || item.status === status);
  } else if (path === '/inspections' && method === 'POST') {
    const targetEquipment = relatedEquipment(getString(body.equipmentId));
    const checklist = checklists.find((item) => item.id === body.checklistId);
    if (!targetEquipment || !checklist) throw makeError(config, 404, 'Demo equipment or checklist not found.');

    const inputResponses = Array.isArray(body.responses) ? body.responses : [];
    const failedItems = inputResponses
      .map((value) => {
        const response = bodyRecord(value);
        const item = checklist.items?.find((checklistItem) => checklistItem.id === response.checklistItemId);
        return item?.isCritical && response.answer === 'NO' ? item.question : undefined;
      })
      .filter((question): question is string => !!question);
    const startedAt = now();
    const inspectionId = demoId();
    const passed = failedItems.length === 0;
    const resultPass: AccessPass | null = passed
      ? {
          id: demoId(),
          inspectionId,
          equipmentId: targetEquipment.id,
          operatorId: account.user.id,
          passCode: `PASS-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
          status: 'ACTIVE',
          expiresAt: hoursFromNow(8),
          createdAt: startedAt,
          updatedAt: startedAt,
          equipment: targetEquipment,
          operator: account.user,
        }
      : null;
    const inspection: Inspection = {
      id: inspectionId,
      equipmentId: targetEquipment.id,
      operatorId: account.user.id,
      checklistId: checklist.id,
      status: passed ? 'PASSED' : 'FAILED',
      startedAt,
      completedAt: startedAt,
      notes: getString(body.notes) || null,
      equipment: targetEquipment,
      operator: account.user,
      checklist,
      responses: inputResponses.map((value) => {
        const response = bodyRecord(value);
        const item = checklist.items?.find((checklistItem) => checklistItem.id === response.checklistItemId);
        return {
          id: demoId(),
          inspectionId,
          checklistItemId: getString(response.checklistItemId),
          answer: getString(response.answer, 'NA') as AnswerType,
          remarks: getString(response.remarks) || null,
          checklistItem: item,
        };
      }),
      accessPass: resultPass,
    };
    inspections.unshift(inspection);
    if (resultPass) passes.unshift(resultPass);
    if (!passed) targetEquipment.status = 'OUT_OF_SERVICE';
    data = {
      inspection,
      accessPass: resultPass,
      equipmentDisabled: !passed,
      failedItems,
    };
  } else if (path.startsWith('/inspections/operator/') && method === 'GET') {
    const operatorId = path.slice('/inspections/operator/'.length);
    data = inspections.filter((inspection) => inspection.operatorId === operatorId);
  } else if (path.startsWith('/inspections/') && method === 'GET') {
    const id = path.slice('/inspections/'.length);
    data = inspections.find((inspection) => inspection.id === id);
    if (!data) throw makeError(config, 404, 'Demo inspection not found.');
  } else if (path === '/access-passes' && method === 'GET') {
    const status = url.searchParams.get('status');
    const operatorId = url.searchParams.get('operatorId');
    data = passes.filter(
      (pass) => (!status || pass.status === status) && (!operatorId || pass.operatorId === operatorId),
    );
  } else if (path.startsWith('/access-passes/') && method === 'PUT') {
    const id = path.split('/')[2];
    const pass = passes.find((item) => item.id === id);
    if (!pass) throw makeError(config, 404, 'Demo access pass not found.');
    pass.status = 'REVOKED';
    pass.updatedAt = now();
    data = pass;
  } else if (path.startsWith('/access-passes/') && method === 'GET') {
    const id = path.slice('/access-passes/'.length);
    data = passes.find((pass) => pass.id === id);
    if (!data) throw makeError(config, 404, 'Demo access pass not found.');
  } else if (path === '/maintenance' && method === 'GET') {
    const status = url.searchParams.get('status');
    data = maintenanceReports.filter((report) => !status || report.status === status);
  } else if (path === '/maintenance' && method === 'POST') {
    const targetEquipment = relatedEquipment(getString(body.equipmentId));
    if (!targetEquipment) throw makeError(config, 404, 'Demo equipment not found.');
    const created: MaintenanceReport = {
      id: demoId(),
      equipmentId: targetEquipment.id,
      reportedById: account.user.id,
      title: getString(body.title, 'Demo maintenance report'),
      description: getString(body.description),
      priority: getString(body.priority, 'MEDIUM') as MaintenancePriority,
      status: 'OPEN',
      createdAt: now(),
      updatedAt: now(),
      equipment: targetEquipment,
      reportedBy: account.user,
    };
    maintenanceReports.unshift(created);
    if (created.priority === 'CRITICAL') targetEquipment.status = 'OUT_OF_SERVICE';
    data = created;
  } else if (path.startsWith('/maintenance/') && method === 'PUT') {
    const id = path.slice('/maintenance/'.length);
    const report = maintenanceReports.find((item) => item.id === id);
    if (!report) throw makeError(config, 404, 'Demo maintenance report not found.');
    const status = getString(body.status);
    if (status === 'OPEN' || status === 'IN_PROGRESS' || status === 'RESOLVED') {
      report.status = status as MaintenanceStatus;
    }
    if (typeof body.resolution === 'string') report.resolution = body.resolution;
    report.updatedAt = now();
    if (report.status === 'RESOLVED') {
      report.resolvedAt = now();
      report.resolvedById = account.user.id;
      const targetEquipment = relatedEquipment(report.equipmentId);
      if (targetEquipment) targetEquipment.status = 'OPERATIONAL';
    }
    data = report;
  } else if (path === '/auth/users' && method === 'GET') {
    const role = url.searchParams.get('role');
    data = accounts
      .filter((entry) => !role || entry.user.role === role)
      .map((entry) => ({
        ...entry.user,
        _count: {
          inspections: inspections.filter((inspection) => inspection.operatorId === entry.user.id).length,
          accessPasses: passes.filter((pass) => pass.operatorId === entry.user.id).length,
        },
      }));
  } else if (path === '/auth/users' && method === 'POST') {
    if (account.user.role !== 'ADMIN') throw makeError(config, 403, 'Only the demo admin can create users.');
    const email = getString(body.email).trim().toLowerCase();
    const password = getString(body.password);
    const employeeId = getString(body.employeeId).trim();
    const name = getString(body.name).trim();
    const role = getString(body.role) as Role;
    if (accounts.some((entry) => entry.user.email === email)) throw makeError(config, 409, 'Email already registered.');
    if (accounts.some((entry) => entry.user.employeeId.toLowerCase() === employeeId.toLowerCase())) {
      throw makeError(config, 409, 'Employee ID already registered.');
    }
    if (!['ADMIN', 'SUPERVISOR', 'OPERATOR'].includes(role)) throw makeError(config, 400, 'Invalid demo role.');
    if (!name || !employeeId || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw makeError(config, 400, 'Enter a valid name, email, and employee ID.');
    }
    if (!validateNewDemoPassword(password)) {
      throw makeError(config, 400, 'Password must be at least 12 characters with uppercase, lowercase, and a number.');
    }
    const user: User = {
      id: demoId(),
      name,
      email,
      role,
      employeeId,
      isActive: true,
      createdAt: now(),
    };
    await storeDemoAccount(user, password);
    data = user;
  } else if (path.startsWith('/auth/users/') && method === 'PUT') {
    const id = path.split('/')[3];
    const entry = accounts.find((candidate) => candidate.user.id === id);
    if (!entry) throw makeError(config, 404, 'Demo user not found.');
    entry.user.isActive = body.isActive === true;
    persistDemoAccountUser(entry);
    data = entry.user;
  } else {
    throw makeError(config, 404, `Demo API route not implemented: ${method} ${path}`);
  }

  return {
    data: success(data),
    status: 200,
    statusText: 'OK',
    headers: new AxiosHeaders(),
    config,
  };
};
