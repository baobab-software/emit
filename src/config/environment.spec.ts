import { EnvironmentError, validateEnvironment } from './environment';

const validEnv = {
  NODE_ENV: 'development',
  DATABASE_URL: 'postgresql://emit:password@localhost:5432/emit',
  REDIS_URL: 'redis://localhost:6379',
};

describe('validateEnvironment', () => {
  it('parses PORT and preserves encoded connection credentials', () => {
    const databaseUrl = 'postgres://emit:p%40ss%23word@localhost:5432/emit';
    const redisUrl = 'rediss://default:p%40ss@[::1]:6380/2';

    expect(
      validateEnvironment({
        NODE_ENV: 'production',
        PORT: '4001',
        DATABASE_URL: databaseUrl,
        REDIS_URL: redisUrl,
      }),
    ).toEqual({
      NODE_ENV: 'production',
      PORT: 4001,
      DATABASE_URL: databaseUrl,
      REDIS_URL: redisUrl,
    });
  });

  it.each([
    'postgresql:///emit?host=/var/run/postgresql',
    'postgres:///emit?host=%2Fvar%2Frun%2Fpostgresql',
  ])('preserves PostgreSQL socket URLs (%s)', (databaseUrl) => {
    expect(
      validateEnvironment({ ...validEnv, DATABASE_URL: databaseUrl })
        .DATABASE_URL,
    ).toBe(databaseUrl);
  });

  it('uses the default HTTP port when PORT is absent', () => {
    expect(validateEnvironment(validEnv).PORT).toBe(3000);
  });

  it.each([
    ['NODE_ENV', undefined],
    ['NODE_ENV', 'staging'],
    ['PORT', ''],
    ['PORT', '3e3'],
    ['PORT', '0'],
    ['PORT', '65536'],
    ['PORT', '3000.5'],
    ['DATABASE_URL', undefined],
    ['DATABASE_URL', 'postgresql://localhost/'],
    ['DATABASE_URL', 'postgresql:///emit'],
    ['DATABASE_URL', 'postgresql:///emit?host=relative/socket'],
    ['DATABASE_URL', 'postgresql:///emit?host=/tmp&host='],
    ['DATABASE_URL', 'postgresql:///?host=/tmp'],
    ['DATABASE_URL', 'postgresql://user:private-password%@localhost/emit'],
    ['REDIS_URL', undefined],
    ['REDIS_URL', 'http://localhost:6379'],
    ['REDIS_URL', 'redis:///2?host=/tmp'],
    ['REDIS_URL', 'redis://localhost/invalid'],
    ['REDIS_URL', 'redis://localhost:0'],
  ])('rejects invalid %s without displaying its value', (variable, value) => {
    const validate = () =>
      validateEnvironment({ ...validEnv, [variable]: value });

    expect(validate).toThrow(EnvironmentError);
    expect(validate).toThrow(`Invalid environment configuration. ${variable}`);
    if (typeof value === 'string' && value.includes('://')) {
      expect(validate).not.toThrow(value);
    }
  });
});
