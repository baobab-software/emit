import { ChildProcess, spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { resolve } from 'node:path';
import request from 'supertest';

const entryPoint = resolve(__dirname, '../dist/src/main.js');

describe('Health endpoints with PostgreSQL and Redis', () => {
  let server: ChildProcess;
  let baseUrl: string;

  beforeAll(async () => {
    const listener = createServer().listen(0, '127.0.0.1');
    await once(listener, 'listening');
    const { port } = listener.address() as { port: number };
    await new Promise<void>((done) => listener.close(() => done()));

    baseUrl = `http://127.0.0.1:${port}`;
    const child = spawn(process.execPath, [entryPoint], {
      env: { ...process.env, PORT: String(port) },
    });
    server = child;

    await new Promise<void>((done, reject) => {
      const timeout = setTimeout(
        () => reject(new Error('Emit did not start within 15 seconds')),
        15_000,
      );
      child.once('error', (error) => {
        clearTimeout(timeout);
        reject(error);
      });
      child.once('exit', (code) => {
        clearTimeout(timeout);
        reject(new Error(`Emit exited during startup (code ${String(code)})`));
      });

      let logs = '';
      child.stdout.on('data', (chunk: Buffer) => {
        logs += chunk.toString();
        if (logs.includes(`Emit API running on port ${port}`)) {
          clearTimeout(timeout);
          done();
        }
      });
      child.stderr.resume();
    });
  }, 20_000);

  afterAll(async () => {
    if (server && server.exitCode === null && server.signalCode === null) {
      const closed = once(server, 'close');
      server.kill('SIGTERM');
      await closed;
    }
  });

  it.each(['/health', '/health/ready'])(
    '%s reports both dependencies up',
    async (path) => {
      const { text } = await request(baseUrl).get(path).expect(200);
      expect(JSON.parse(text)).toMatchObject({
        status: 'ok',
        error: {},
        details: {
          prisma: { status: 'up', type: 'postgresql' },
          redis: { status: 'up', type: 'redis' },
        },
      });
    },
  );

  it('/health/live reports process liveness', async () => {
    const { text } = await request(baseUrl).get('/health/live').expect(200);
    const { status, timestamp } = JSON.parse(text) as {
      status: string;
      timestamp: string;
    };
    expect(status).toBe('ok');
    expect(new Date(timestamp).toISOString()).toBe(timestamp);
  });
});

describe('Startup configuration', () => {
  it.each([
    {
      name: 'missing database URL',
      env: { NODE_ENV: 'test', REDIS_URL: 'redis://localhost:6379' },
      variable: 'DATABASE_URL',
    },
    {
      name: 'invalid Redis URL',
      env: {
        NODE_ENV: 'test',
        DATABASE_URL: 'postgres://localhost:5432/emit',
        REDIS_URL: 'http://user:private-password@localhost:6379',
      },
      variable: 'REDIS_URL',
    },
  ])('rejects a $name without exposing credentials', ({ env, variable }) => {
    const result = spawnSync(process.execPath, [entryPoint], {
      cwd: __dirname,
      env: { ...env, NO_COLOR: '1' },
      encoding: 'utf8',
      timeout: 5_000,
    });

    expect(result.error).toBeUndefined();
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(
      `Invalid environment configuration. ${variable}`,
    );
    expect(result.stderr + result.stdout).not.toContain('private-password');
  });
});
