import { prisma } from '../../backend/src/config/database';

export async function disconnectTestDb() {
  await prisma.$disconnect();
}
