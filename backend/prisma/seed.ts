import { PrismaClient, Role, EquipmentStatus, InspectionStatus, AnswerType, AccessPassStatus, MaintenancePriority, MaintenanceStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Clear existing data
  await prisma.auditLog.deleteMany();
  await prisma.maintenanceReport.deleteMany();
  await prisma.accessPass.deleteMany();
  await prisma.inspectionResponse.deleteMany();
  await prisma.inspection.deleteMany();
  await prisma.checklistItem.deleteMany();
  await prisma.equipment.deleteMany();
  await prisma.checklist.deleteMany();
  await prisma.user.deleteMany();

  console.log('✅ Cleared existing data');

  // Create Users
  const hashedAdminPass = await bcrypt.hash('Admin@123', 10);
  const hashedSuperPass = await bcrypt.hash('Supervisor@123', 10);
  const hashedOpPass = await bcrypt.hash('Operator@123', 10);

  const admin = await prisma.user.create({
    data: {
      id: uuidv4(),
      name: 'System Administrator',
      email: 'admin@telematics.com',
      password: hashedAdminPass,
      role: Role.ADMIN,
      employeeId: 'EMP-001',
    },
  });

  const supervisor = await prisma.user.create({
    data: {
      id: uuidv4(),
      name: 'Ahmed Khan',
      email: 'supervisor@telematics.com',
      password: hashedSuperPass,
      role: Role.SUPERVISOR,
      employeeId: 'EMP-002',
    },
  });

  const op1 = await prisma.user.create({
    data: {
      id: uuidv4(),
      name: 'Muhammad Ali',
      email: 'operator1@telematics.com',
      password: hashedOpPass,
      role: Role.OPERATOR,
      employeeId: 'EMP-003',
    },
  });

  const op2 = await prisma.user.create({
    data: {
      id: uuidv4(),
      name: 'Sara Hussain',
      email: 'operator2@telematics.com',
      password: hashedOpPass,
      role: Role.OPERATOR,
      employeeId: 'EMP-004',
    },
  });

  const op3 = await prisma.user.create({
    data: {
      id: uuidv4(),
      name: 'Bilal Ahmed',
      email: 'operator3@telematics.com',
      password: hashedOpPass,
      role: Role.OPERATOR,
      employeeId: 'EMP-005',
    },
  });

  console.log('✅ Created users');

  // Create Checklists
  const cncChecklist = await prisma.checklist.create({
    data: {
      name: 'CNC Machine Pre-Operation Checklist',
      description: 'Standard safety checklist for CNC milling machines before operation',
      equipmentCategory: 'CNC',
      isActive: true,
      items: {
        create: [
          { question: 'Is the emergency stop button functional?', isCritical: true, orderIndex: 1, isRequired: true },
          { question: 'Are all guards and covers properly installed?', isCritical: true, orderIndex: 2, isRequired: true },
          { question: 'Is the spindle area free from obstructions?', isCritical: true, orderIndex: 3, isRequired: true },
          { question: 'Is the coolant level adequate?', isCritical: false, orderIndex: 4, isRequired: true },
          { question: 'Are the tool holders properly secured?', isCritical: true, orderIndex: 5, isRequired: true },
          { question: 'Is the workpiece properly clamped?', isCritical: true, orderIndex: 6, isRequired: true },
          { question: 'Is the control panel display functioning normally?', isCritical: false, orderIndex: 7, isRequired: true },
          { question: 'Are the axis limit switches tested?', isCritical: false, orderIndex: 8, isRequired: false },
        ],
      },
    },
  });

  const hydraulicChecklist = await prisma.checklist.create({
    data: {
      name: 'Hydraulic Press Safety Checklist',
      description: 'Pre-operation checklist for hydraulic press equipment',
      equipmentCategory: 'HYDRAULIC',
      isActive: true,
      items: {
        create: [
          { question: 'Is hydraulic fluid level within acceptable range?', isCritical: true, orderIndex: 1, isRequired: true },
          { question: 'Are hydraulic hoses free from leaks or damage?', isCritical: true, orderIndex: 2, isRequired: true },
          { question: 'Is the pressure gauge reading within normal range?', isCritical: true, orderIndex: 3, isRequired: true },
          { question: 'Are safety interlocks functional?', isCritical: true, orderIndex: 4, isRequired: true },
          { question: 'Is the work area clear of personnel?', isCritical: true, orderIndex: 5, isRequired: true },
          { question: 'Are all safety guards in place?', isCritical: true, orderIndex: 6, isRequired: true },
        ],
      },
    },
  });

  const forkLiftChecklist = await prisma.checklist.create({
    data: {
      name: 'Forklift Pre-Operation Inspection',
      description: 'Daily inspection checklist for industrial forklift',
      equipmentCategory: 'FORKLIFT',
      isActive: true,
      items: {
        create: [
          { question: 'Is the fuel/battery level adequate?', isCritical: true, orderIndex: 1, isRequired: true },
          { question: 'Are the tires properly inflated and undamaged?', isCritical: true, orderIndex: 2, isRequired: true },
          { question: 'Are the forks free from cracks or bends?', isCritical: true, orderIndex: 3, isRequired: true },
          { question: 'Is the mast operating smoothly?', isCritical: true, orderIndex: 4, isRequired: true },
          { question: 'Are the lights and horn functioning?', isCritical: false, orderIndex: 5, isRequired: true },
          { question: 'Is the seatbelt functional?', isCritical: true, orderIndex: 6, isRequired: true },
          { question: 'Are the brakes working properly?', isCritical: true, orderIndex: 7, isRequired: true },
          { question: 'Is the overhead guard intact?', isCritical: true, orderIndex: 8, isRequired: true },
        ],
      },
    },
  });

  const weldingChecklist = await prisma.checklist.create({
    data: {
      name: 'Welding Station Safety Checklist',
      description: 'Pre-operation safety checklist for welding stations',
      equipmentCategory: 'WELDING',
      isActive: true,
      items: {
        create: [
          { question: 'Is personal protective equipment (PPE) available and in good condition?', isCritical: true, orderIndex: 1, isRequired: true },
          { question: 'Is the welding area properly ventilated?', isCritical: true, orderIndex: 2, isRequired: true },
          { question: 'Are gas cylinders properly secured?', isCritical: true, orderIndex: 3, isRequired: true },
          { question: 'Is the electrode holder in good condition?', isCritical: true, orderIndex: 4, isRequired: true },
          { question: 'Is the fire extinguisher accessible?', isCritical: true, orderIndex: 5, isRequired: true },
          { question: 'Are flammable materials cleared from the work area?', isCritical: true, orderIndex: 6, isRequired: true },
        ],
      },
    },
  });

  const generalChecklist = await prisma.checklist.create({
    data: {
      name: 'General Equipment Safety Checklist',
      description: 'General pre-operation safety checklist for industrial equipment',
      equipmentCategory: 'GENERAL',
      isActive: true,
      items: {
        create: [
          { question: 'Is the power supply stable and within specifications?', isCritical: true, orderIndex: 1, isRequired: true },
          { question: 'Are all safety guards in place?', isCritical: true, orderIndex: 2, isRequired: true },
          { question: 'Is the emergency stop accessible?', isCritical: true, orderIndex: 3, isRequired: true },
          { question: 'Is the work area clean and free from hazards?', isCritical: false, orderIndex: 4, isRequired: true },
          { question: 'Have pre-operation sounds/vibrations been checked?', isCritical: false, orderIndex: 5, isRequired: false },
        ],
      },
    },
  });

  console.log('✅ Created checklists');

  // Create Equipment
  const cnc = await prisma.equipment.create({
    data: {
      name: 'CNC Milling Machine',
      code: 'CNC-001',
      category: 'CNC',
      location: 'Workshop A - Bay 1',
      manufacturer: 'Haas Automation',
      model: 'VF-2SS',
      serialNumber: 'HAAS-VF2SS-2023-001',
      status: EquipmentStatus.OPERATIONAL,
      description: 'High-precision CNC vertical machining center for complex part manufacturing',
      checklistId: cncChecklist.id,
    },
  });

  const hydraulicPress = await prisma.equipment.create({
    data: {
      name: 'Hydraulic Press',
      code: 'HP-002',
      category: 'HYDRAULIC',
      location: 'Workshop A - Bay 3',
      manufacturer: 'Greenerd Press',
      model: 'HP-25',
      serialNumber: 'GREENERD-HP25-2022-002',
      status: EquipmentStatus.OPERATIONAL,
      description: '25-ton hydraulic press for metal forming and stamping operations',
      checklistId: hydraulicChecklist.id,
    },
  });

  const forklift = await prisma.equipment.create({
    data: {
      name: 'Industrial Forklift',
      code: 'FL-003',
      category: 'FORKLIFT',
      location: 'Warehouse B',
      manufacturer: 'Toyota Material Handling',
      model: '8FGU25',
      serialNumber: 'TOYOTA-8FGU25-2021-003',
      status: EquipmentStatus.OUT_OF_SERVICE,
      description: '2.5-ton capacity LPG forklift for material handling in warehouse',
      checklistId: forkLiftChecklist.id,
    },
  });

  const weldingStation = await prisma.equipment.create({
    data: {
      name: 'Welding Station',
      code: 'WS-004',
      category: 'WELDING',
      location: 'Workshop B - Section 2',
      manufacturer: 'Lincoln Electric',
      model: 'Power Wave S350',
      serialNumber: 'LINCOLN-PWS350-2023-004',
      status: EquipmentStatus.OPERATIONAL,
      description: 'Multi-process welding station with MIG, TIG, and stick welding capabilities',
      checklistId: weldingChecklist.id,
    },
  });

  const conveyorBelt = await prisma.equipment.create({
    data: {
      name: 'Conveyor Belt System',
      code: 'CB-005',
      category: 'GENERAL',
      location: 'Production Floor - Line 1',
      manufacturer: 'Hytrol Conveyor',
      model: 'Model E',
      serialNumber: 'HYTROL-ME-2020-005',
      status: EquipmentStatus.UNDER_MAINTENANCE,
      description: 'Heavy-duty conveyor belt system for production line material transport',
      checklistId: generalChecklist.id,
    },
  });

  const boiler = await prisma.equipment.create({
    data: {
      name: 'Industrial Boiler',
      code: 'IB-006',
      category: 'GENERAL',
      location: 'Utility Room - Level 1',
      manufacturer: 'Cleaver-Brooks',
      model: 'ClearFire-H',
      serialNumber: 'CB-CFH-2022-006',
      status: EquipmentStatus.OPERATIONAL,
      description: 'High-efficiency industrial steam boiler for facility heating and process steam',
      checklistId: generalChecklist.id,
    },
  });

  const crane = await prisma.equipment.create({
    data: {
      name: 'Overhead Crane',
      code: 'OC-007',
      category: 'GENERAL',
      location: 'Workshop A - Overhead',
      manufacturer: 'Konecranes',
      model: 'CXT Ultra',
      serialNumber: 'KONECRANES-CXTU-2021-007',
      status: EquipmentStatus.OPERATIONAL,
      description: '10-ton overhead bridge crane for heavy equipment movement',
      checklistId: generalChecklist.id,
    },
  });

  console.log('✅ Created equipment');

  // Create sample inspections
  const inspection1 = await prisma.inspection.create({
    data: {
      equipmentId: cnc.id,
      operatorId: op1.id,
      checklistId: cncChecklist.id,
      status: InspectionStatus.PASSED,
      startedAt: new Date(Date.now() - 86400000),
      completedAt: new Date(Date.now() - 86300000),
      notes: 'All checks passed. Machine running smoothly.',
    },
  });

  // Create inspection responses for inspection1
  const cncItems = await prisma.checklistItem.findMany({ where: { checklistId: cncChecklist.id } });
  for (const item of cncItems) {
    await prisma.inspectionResponse.create({
      data: {
        inspectionId: inspection1.id,
        checklistItemId: item.id,
        answer: AnswerType.YES,
        remarks: null,
      },
    });
  }

  // Create access pass for inspection1
  await prisma.accessPass.create({
    data: {
      inspectionId: inspection1.id,
      equipmentId: cnc.id,
      operatorId: op1.id,
      passCode: 'PASS-CNC001-' + Date.now(),
      status: AccessPassStatus.ACTIVE,
      expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000),
    },
  });

  const inspection2 = await prisma.inspection.create({
    data: {
      equipmentId: hydraulicPress.id,
      operatorId: op2.id,
      checklistId: hydraulicChecklist.id,
      status: InspectionStatus.FAILED,
      startedAt: new Date(Date.now() - 43200000),
      completedAt: new Date(Date.now() - 43100000),
      notes: 'Hydraulic fluid level was below minimum. Reported for maintenance.',
    },
  });

  const hydraulicItems = await prisma.checklistItem.findMany({ where: { checklistId: hydraulicChecklist.id } });
  const hydraulicAnswers = [AnswerType.YES, AnswerType.NO, AnswerType.YES, AnswerType.YES, AnswerType.YES, AnswerType.YES];
  for (let i = 0; i < hydraulicItems.length; i++) {
    await prisma.inspectionResponse.create({
      data: {
        inspectionId: inspection2.id,
        checklistItemId: hydraulicItems[i].id,
        answer: hydraulicAnswers[i] || AnswerType.YES,
        remarks: hydraulicAnswers[i] === AnswerType.NO ? 'Level below minimum threshold' : null,
      },
    });
  }

  const inspection3 = await prisma.inspection.create({
    data: {
      equipmentId: weldingStation.id,
      operatorId: op3.id,
      checklistId: weldingChecklist.id,
      status: InspectionStatus.PASSED,
      startedAt: new Date(Date.now() - 3600000),
      completedAt: new Date(Date.now() - 3500000),
      notes: 'All safety checks completed successfully.',
    },
  });

  const weldingItems = await prisma.checklistItem.findMany({ where: { checklistId: weldingChecklist.id } });
  for (const item of weldingItems) {
    await prisma.inspectionResponse.create({
      data: {
        inspectionId: inspection3.id,
        checklistItemId: item.id,
        answer: AnswerType.YES,
        remarks: null,
      },
    });
  }

  await prisma.accessPass.create({
    data: {
      inspectionId: inspection3.id,
      equipmentId: weldingStation.id,
      operatorId: op3.id,
      passCode: 'PASS-WS004-' + (Date.now() + 1),
      status: AccessPassStatus.ACTIVE,
      expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000),
    },
  });

  console.log('✅ Created inspections and access passes');

  // Create maintenance reports
  await prisma.maintenanceReport.create({
    data: {
      equipmentId: forklift.id,
      reportedById: op1.id,
      title: 'Fork damage - left tine bent',
      description: 'Left tine of the fork appears bent. Noticed during pre-operation inspection. Equipment should not be used until repaired.',
      priority: MaintenancePriority.HIGH,
      status: MaintenanceStatus.IN_PROGRESS,
    },
  });

  await prisma.maintenanceReport.create({
    data: {
      equipmentId: conveyorBelt.id,
      reportedById: op2.id,
      title: 'Belt tracking issue - veering left',
      description: 'Conveyor belt consistently tracking to the left side. Requires alignment adjustment.',
      priority: MaintenancePriority.MEDIUM,
      status: MaintenanceStatus.OPEN,
    },
  });

  await prisma.maintenanceReport.create({
    data: {
      equipmentId: hydraulicPress.id,
      reportedById: op2.id,
      title: 'Low hydraulic fluid level detected',
      description: 'Hydraulic fluid level was found to be below minimum during inspection. Potential leak. Needs immediate inspection.',
      priority: MaintenancePriority.CRITICAL,
      status: MaintenanceStatus.OPEN,
    },
  });

  console.log('✅ Created maintenance reports');

  // Create some audit logs
  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      action: 'CREATE',
      entityType: 'Equipment',
      entityId: cnc.id,
      details: { message: 'Created CNC Milling Machine equipment' },
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: op1.id,
      action: 'INSPECTION',
      entityType: 'Inspection',
      entityId: inspection1.id,
      details: { message: 'Completed pre-operation inspection for CNC-001', result: 'PASSED' },
    },
  });

  console.log('✅ Created audit logs');
  console.log('');
  console.log('🎉 Database seeding completed successfully!');
  console.log('');
  console.log('Demo Credentials:');
  console.log('  Admin:      admin@telematics.com / Admin@123');
  console.log('  Supervisor: supervisor@telematics.com / Supervisor@123');
  console.log('  Operator 1: operator1@telematics.com / Operator@123');
  console.log('  Operator 2: operator2@telematics.com / Operator@123');
  console.log('  Operator 3: operator3@telematics.com / Operator@123');

  // Suppress unused variable warnings
  void supervisor;
  void boiler;
  void crane;
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
