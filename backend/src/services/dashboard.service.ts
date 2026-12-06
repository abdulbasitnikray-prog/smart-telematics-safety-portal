import { prisma } from '../config/database';

export const getDashboardStats = async () => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [
    totalEquipment,
    operationalEquipment,
    outOfServiceEquipment,
    underMaintenanceEquipment,
    totalOperators,
    todayInspections,
    totalInspections,
    passedInspections,
    failedInspections,
    activeAccessPasses,
    pendingMaintenanceReports,
  ] = await Promise.all([
    prisma.equipment.count(),
    prisma.equipment.count({ where: { status: 'OPERATIONAL' } }),
    prisma.equipment.count({ where: { status: 'OUT_OF_SERVICE' } }),
    prisma.equipment.count({ where: { status: 'UNDER_MAINTENANCE' } }),
    prisma.user.count({ where: { role: 'OPERATOR' } }),
    prisma.inspection.count({ where: { startedAt: { gte: startOfToday } } }),
    prisma.inspection.count(),
    prisma.inspection.count({ where: { status: 'PASSED' } }),
    prisma.inspection.count({ where: { status: 'FAILED' } }),
    prisma.accessPass.count({
      where: { status: 'ACTIVE', expiresAt: { gt: new Date() } },
    }),
    prisma.maintenanceReport.count({
      where: { status: { in: ['OPEN', 'IN_PROGRESS'] } },
    }),
  ]);

  return {
    totalEquipment,
    operationalEquipment,
    outOfServiceEquipment,
    underMaintenanceEquipment,
    totalOperators,
    todayInspections,
    totalInspections,
    passedInspections,
    failedInspections,
    activeAccessPasses,
    pendingMaintenanceReports,
  };
};

export const getEquipmentStatusDistribution = async () => {
  const groups = await prisma.equipment.groupBy({
    by: ['status'],
    _count: { status: true },
  });

  return groups.map((g) => ({
    status: g.status,
    count: g._count.status,
  }));
};

export const getInspectionTrends = async (days = 7) => {
  const since = new Date();
  since.setDate(since.getDate() - days);
  since.setHours(0, 0, 0, 0);

  const inspections = await prisma.inspection.findMany({
    where: { startedAt: { gte: since } },
    select: { status: true, startedAt: true },
    orderBy: { startedAt: 'asc' },
  });

  const trendMap = new Map<string, { date: string; passed: number; failed: number }>();

  for (let i = 0; i <= days; i++) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    trendMap.set(key, { date: key, passed: 0, failed: 0 });
  }

  for (const insp of inspections) {
    const key = insp.startedAt.toISOString().slice(0, 10);
    const entry = trendMap.get(key) || { date: key, passed: 0, failed: 0 };
    if (insp.status === 'PASSED') entry.passed += 1;
    else entry.failed += 1;
    trendMap.set(key, entry);
  }

  return Array.from(trendMap.values());
};

export const getCommonEquipmentProblems = async () => {
  const reports = await prisma.maintenanceReport.findMany({
    include: {
      equipment: { select: { category: true } },
    },
  });

  const categoryCounts = new Map<string, number>();
  for (const r of reports) {
    const cat = r.equipment.category;
    categoryCounts.set(cat, (categoryCounts.get(cat) || 0) + 1);
  }

  return Array.from(categoryCounts.entries()).map(([category, count]) => ({
    category,
    count,
  }));
};
