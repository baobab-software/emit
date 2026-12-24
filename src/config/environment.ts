export const nodeEnvironments = ['development', 'test', 'production'] as const;
type NodeEnvironment = (typeof nodeEnvironments)[number];

export interface Environment {
  NODE_ENV: NodeEnvironment;
  PORT: number;
  DATABASE_URL: string;
  REDIS_URL: string;
}

export class EnvironmentError extends Error {
  constructor(variable: keyof Environment, requirement: string) {
    super(`Invalid environment configuration. ${variable} ${requirement}.`);
  }
}

export function validateEnvironment(
  input: Record<string, unknown>,
): Environment {
  const nodeEnv = nodeEnvironments.find((value) => value === input.NODE_ENV);
  if (!nodeEnv) {
    throw new EnvironmentError(
      'NODE_ENV',
      'must be development, test, or production',
    );
  }

  const port = input.PORT ?? '3000';
  if (
    typeof port !== 'string' ||
    !/^\d{1,5}$/.test(port) ||
    Number(port) < 1 ||
    Number(port) > 65535
  ) {
    throw new EnvironmentError('PORT', 'must be an integer from 1 to 65535');
  }

  return {
    NODE_ENV: nodeEnv,
    PORT: Number(port),
    DATABASE_URL: validateConnectionUrl(input.DATABASE_URL, 'DATABASE_URL'),
    REDIS_URL: validateConnectionUrl(input.REDIS_URL, 'REDIS_URL'),
  };
}

function validateConnectionUrl(
  value: unknown,
  variable: 'DATABASE_URL' | 'REDIS_URL',
): string {
  const isPostgres = variable === 'DATABASE_URL';
  const protocols = isPostgres
    ? ['postgresql:', 'postgres:']
    : ['redis:', 'rediss:'];

  if (
    typeof value === 'string' &&
    !/[\s#]/.test(value) &&
    /^\w+:\/\//.test(value)
  ) {
    const url = URL.parse(value);
    if (url && protocols.includes(url.protocol) && url.port !== '0') {
      const socketDirectory = url.searchParams.getAll('host').at(-1);
      const hasSocketHost = isPostgres && socketDirectory?.startsWith('/');

      try {
        // The drivers decode credentials and database names before connecting.
        decodeURIComponent(value);
        if (
          (url.hostname || hasSocketHost) &&
          (isPostgres
            ? url.pathname.length > 1
            : /^(?:\/\d*)?$/.test(url.pathname))
        ) {
          return value;
        }
      } catch {
        // Report the variable name without echoing the URL.
      }
    }
  }

  throw new EnvironmentError(
    variable,
    isPostgres
      ? 'must be a postgres:// or postgresql:// URL with a database and a hostname or Unix socket directory in the host parameter'
      : 'must be a redis:// or rediss:// URL with a host and optional numeric database',
  );
}
