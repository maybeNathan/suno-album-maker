import dotenv from 'dotenv';

dotenv.config();

export const config = {
  suno: {
    baseUrl: process.env.SUNO_BASE_URL || 'http://localhost:3000',
    cookie: process.env.SUNO_COOKIE || '',
    apiKey: process.env.SUNO_API_KEY || '',
  },
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY || '',
  },
  maxRetries: parseInt(process.env.MAX_RETRIES || '3'),
  retryDelay: parseInt(process.env.RETRY_DELAY || '5000'),
};

export function validateConfig(): string[] {
  const errors: string[] = [];

  if (!config.anthropic.apiKey) {
    errors.push('ANTHROPIC_API_KEY is required');
  }

  if (!config.suno.cookie && !config.suno.apiKey) {
    errors.push('Either SUNO_COOKIE or SUNO_API_KEY is required');
  }

  return errors;
}
