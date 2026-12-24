export class DependencyConnectionError extends Error {
  constructor(service: 'PostgreSQL' | 'Redis') {
    const variable = service === 'PostgreSQL' ? 'DATABASE_URL' : 'REDIS_URL';
    super(
      `Unable to connect to ${service}. Check ${variable} and service availability.`,
    );
  }
}
