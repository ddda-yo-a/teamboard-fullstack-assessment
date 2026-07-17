const REQUIRED_ENV_KEYS = [
  'PORT',
  'MONGODB_URI',
  'JWT_SECRET',
  'JWT_EXPIRES_IN',
  'FRONTEND_URL',
  'NODE_ENV',
] as const;

type RequiredEnvKey = (typeof REQUIRED_ENV_KEYS)[number];

type ValidatedEnvironment = Record<RequiredEnvKey, string>;

const VALID_NODE_ENV_VALUES = new Set(['development', 'test', 'production']);

export function validateConfig(config: Record<string, unknown>): ValidatedEnvironment {
  const validated = REQUIRED_ENV_KEYS.reduce<Partial<ValidatedEnvironment>>((result, key) => {
    const value = config[key];

    if (typeof value !== 'string' || value.trim().length === 0) {
      throw new Error(`Missing required environment variable: ${key}`);
    }

    result[key] = value.trim();
    return result;
  }, {});

  const port = Number(validated.PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }

  if (!VALID_NODE_ENV_VALUES.has(validated.NODE_ENV as string)) {
    throw new Error('NODE_ENV must be development, test or production');
  }

  if ((validated.JWT_SECRET?.length ?? 0) < 16) {
    throw new Error('JWT_SECRET must be at least 16 characters long');
  }

  for (const url of validated.FRONTEND_URL?.split(',') ?? []) {
    try {
      new URL(url.trim());
    } catch {
      throw new Error('FRONTEND_URL must contain valid URL values');
    }
  }

  return validated as ValidatedEnvironment;
}

export function parseFrontendAllowlist(frontendUrl: string): string[] {
  return frontendUrl
    .split(',')
    .map((url) => url.trim())
    .filter((url) => url.length > 0);
}
