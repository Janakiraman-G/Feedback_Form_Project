import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment variables from .env file at workspace root or backend root
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config(); // Fallback to local config

export const config = {
  PORT: process.env.PORT ? parseInt(process.env.PORT, 10) : 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  JWT_SECRET: process.env.JWT_SECRET || 'super_secret_jwt_token_key_12345',
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'admin@kaufeedback.com',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'admin123',
};
