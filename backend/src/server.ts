import app from './app';
import { env } from './config/env';
import { prisma } from './config/database';

const startServer = async () => {
  try {
    await prisma.$connect();
    console.log('Connected to PostgreSQL database via Prisma');

    app.listen(env.PORT, () => {
      console.log(`Server running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
