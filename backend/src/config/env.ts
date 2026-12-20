import dotenv from 'dotenv';
dotenv.config();

const NODE_ENV = process.env.NODE_ENV || 'development';

function getJwtSecret(name: string, localFallback: string): string {
  const secret = process.env[name]?.trim();
  if (NODE_ENV === 'production' && (!secret || secret.length < 32 || secret === localFallback)) {
    throw new Error(`${name} must be a unique value of at least 32 characters in production.`);
  }
  return secret || localFallback;
}

const JWT_SECRET = getJwtSecret('JWT_SECRET', 'local-development-only-access-secret');
const JWT_REFRESH_SECRET = getJwtSecret('JWT_REFRESH_SECRET', 'local-development-only-refresh-secret');

if (NODE_ENV === 'production' && JWT_SECRET === JWT_REFRESH_SECRET) {
  throw new Error('JWT_SECRET and JWT_REFRESH_SECRET must be different in production.');
}

export const env = {
  NODE_ENV,
  PORT: parseInt(process.env.PORT || '3000', 10),
  DATABASE_URL: process.env.DATABASE_URL || '',
  JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  JWT_REFRESH_SECRET,
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',
  ACCESS_PASS_DURATION_HOURS: parseInt(process.env.ACCESS_PASS_DURATION_HOURS || '8', 10),
};
