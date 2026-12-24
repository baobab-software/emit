<div align="center">

# Emit

**One event. Every channel.**

Developer-first notification infrastructure, designed for self-hosting.

[![NestJS](https://img.shields.io/badge/NestJS-E0234E?logo=nestjs&logoColor=white)](https://nestjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Status](https://img.shields.io/badge/status-early%20development-orange)](https://github.com/baobab-software/emit/issues/36)

[Roadmap](https://github.com/baobab-software/emit/issues/36) · [Issues](https://github.com/baobab-software/emit/issues) · [Releases](https://github.com/baobab-software/emit/releases)

</div>

> **Development status:** Emit is currently a public, pre-release infrastructure foundation. Notification delivery, authentication, workers and SDKs are not implemented yet. It is not ready for production use. Open-source licensing is pending maintainer approval in [#44](https://github.com/baobab-software/emit/issues/44).

## What is Emit?

Emit aims to let applications publish business events without coupling application code to email, SMS, push or in-app delivery providers. It will manage routing, templates, preferences, asynchronous delivery and delivery history through one event-first API.

The design is self-hosted first: operators control their data, infrastructure and provider credentials. The core will not require a hosted account, paid entitlements or mandatory external telemetry.

## Current capabilities

| Capability | Status |
| --- | --- |
| NestJS application and TypeScript setup | Present |
| PostgreSQL and Prisma schema | Present |
| Redis connection lifecycle | Present |
| Liveness and readiness endpoints | Present |
| Local PostgreSQL and Redis Compose services | Present; hardening pending |
| Projects and API-key models | Schema only |
| Authentication and event ingestion | Planned |
| BullMQ processing and delivery tracking | Planned |
| Email, SMS, push and in-app channels | Planned |
| Dashboard, Node SDK and webhooks | Planned |

Presence indicates source implementation, not a verified production deployment. See the [foundation backlog](https://github.com/baobab-software/emit/issues/36) for reproducibility and security work.

## Intended API

The following illustrates the planned API contract; the endpoint is **not available yet**.

```http
POST /v1/events
Authorization: Bearer <EMIT_API_KEY>
Content-Type: application/json
Idempotency-Key: invoice-1024-paid
```

```json
{
  "event": "invoice.paid",
  "recipientId": "customer_123",
  "data": {
    "invoiceNumber": "INV-1024",
    "amount": 1500
  }
}
```

The intended response will acknowledge accepted work, not claim that a provider has delivered the notification.

## Target architecture

```mermaid
flowchart TD
    A[Client application] --> B[Emit REST API]
    B --> C[Authentication and validation]
    C --> D[Event and notification core]
    D --> E[(PostgreSQL and transactional outbox)]
    E --> F[Outbox relay]
    F --> G[Redis / BullMQ]
    G --> H[Delivery workers]
    H --> I[Email adapter]
    H --> J[SMS adapter]
    H --> K[Push adapter]
    H --> L[In-app channel]
    H --> E
```

This is a target design, not the current runtime topology. The existing code is a single NestJS application. The proposed API/worker separation and workspace boundaries are tracked in [#49](https://github.com/baobab-software/emit/issues/49).

### Design principles

- **Event first:** applications describe what happened; Emit determines how to notify recipients.
- **Provider agnostic:** provider SDKs stay behind channel interfaces.
- **Durable processing:** transactional outbox, bounded retries, idempotency and explicit delivery states. Processing is at least once; external exactly-once delivery is not guaranteed.
- **Secure by design:** project and environment isolation, credential protection, safe template rendering and redacted logs.
- **Self-hosted first:** PostgreSQL, Redis, independently scalable workers and opt-in telemetry.
- **Small core:** no billing platform or general workflow runtime in the active scope.

## Development setup

Use Node.js 24 (the checkout pins 24.15.0 in `.nvmrc`), Yarn 4.18.1 via Corepack, and Docker with the Compose plugin.

```bash
git clone https://github.com/baobab-software/emit.git
cd emit
# With nvm installed
nvm install
nvm use
corepack enable
yarn install --immutable

cp .env.example .env
cp infrastructure/dev/.env.example infrastructure/dev/.env
yarn docker:dev:up
yarn db:generate
yarn db:migrate
yarn start:dev
```

### Environment

The application and Prisma read the root `.env`. Shell variables take precedence. Set `NODE_ENV` to `development`, `test`, or `production`. `PORT` defaults to `3000` and accepts integers from 1 to 65535. The application requires both connection URLs:

- `DATABASE_URL` uses `postgresql://` or `postgres://` and includes a database name. For PostgreSQL over a Unix socket, use a URL such as `postgresql:///emit?host=/var/run/postgresql`.
- `REDIS_URL` uses `redis://` or `rediss://` and accepts an optional numeric database index.

The development Compose file reads its own `infrastructure/dev/.env` to configure the PostgreSQL and Redis services. The checked-in examples agree on credentials, database name, and ports. If you change the service settings, update the root URLs to match. Percent-encode reserved characters in credentials and keep actual credentials in environment files or a secret store. The example credentials are for local development.

### Health checks

| Endpoint | Purpose |
| --- | --- |
| `GET /health` | PostgreSQL and Redis dependency health |
| `GET /health/ready` | Dependency readiness |
| `GET /health/live` | Application liveness |

```bash
curl -fsS http://localhost:3000/health
curl -fsS http://localhost:3000/health/ready
curl -fsS http://localhost:3000/health/live
```

### Development commands

| Command | Purpose |
| --- | --- |
| `yarn build` | Generate Prisma Client and compile the application |
| `yarn start:prod` | Run the compiled server after building |
| `yarn typecheck` | Check TypeScript types |
| `yarn lint` / `yarn lint:fix` | Check lint or apply fixes |
| `yarn format:check` / `yarn format` | Check formatting or apply it |
| `yarn test` | Run unit tests |
| `yarn test:e2e` | Run health integration tests against configured development services |
| `yarn db:migrate` | Apply migrations in a development database |
| `yarn db:deploy` | Apply committed migrations in production or a disposable test database |
| `yarn db:seed` | Load the demo data with `NODE_ENV=development` |
| `yarn db:studio` | Inspect the configured database with Prisma Studio |
| `yarn docker:dev:down` | Stop development services and retain their volumes |

Run `db:migrate` against a local development database. Prisma may offer a reset when it detects migration drift. Decline it for any database with data you need to keep. The integration tests require PostgreSQL and Redis and use the URLs from your environment. Use a disposable development database when verifying migrations.

### Troubleshooting

- **Corepack or Yarn version mismatch** — Run `node --version` and `yarn --version` in the checkout. Switch to Node 24 and enable Corepack so it picks up the pinned Yarn release.
- **Invalid environment configuration** — Check the named variable in `.env` and in your shell. Environment errors identify the field without printing its value.
- **PostgreSQL or Redis connection failure** — Check that `yarn docker:dev:up` completed and that both URLs match the service settings. If a local port is already in use, change the corresponding published port and connection URL together.
- **Prisma cannot connect or migrate** — Check `DATABASE_URL` and verify that the configured database and credentials match the PostgreSQL service. PostgreSQL initializes its credentials when it creates its data volume.

## Repository structure

```text
emit/
├── infrastructure/     # Development and production Compose files
├── prisma/             # Schema, migrations and seeders
├── src/
│   ├── config/        # Typed environment validation
│   ├── database/       # Prisma and Redis integration
│   └── health/         # Health endpoints and indicators
├── test/               # Health integration tests
├── Dockerfile
└── package.json
```

## Planned releases

| Target | Scope |
| --- | --- |
| v0.1.0 | Open-source foundation, configuration, Docker, CI and governance |
| v0.2.0 | Identity, projects, API keys and environment isolation |
| v0.3.0 | Event ingestion, recipients, durable queue handoff and lifecycle |
| v0.4.0 | SMTP and Resend email delivery, provider credentials and callbacks |
| v0.5.0 | Templates, basic routing and preferences |
| v0.6.0 | SMS and push notifications |
| v0.7.0 | In-app notifications |
| v0.8.0 | Management dashboard |
| v0.9.0 | Node SDK, webhooks, scheduling, examples and release artifacts |
| v1.0.0 | Stable API, privacy, security, operational readiness and pilot validation |

Release numbers are planning targets, not published versions. The [development roadmap](https://github.com/baobab-software/emit/issues/36) links the implementation issues and acceptance gates. Advanced conditional routing is deferred beyond the first stable release. General workflow orchestration, additional language SDKs and SaaS billing are not committed deliverables.

## Contributing

See the [contribution guide](CONTRIBUTING.md) for development and review workflows and the [Code of Conduct](CODE_OF_CONDUCT.md) for participation expectations. Track changes in the [changelog](CHANGELOG.md) and release readiness in the [v0.1.0 checklist](docs/release-v0.1.0.md).

## Security

Use the [security policy](SECURITY.md) to report vulnerabilities privately.

## License

No open-source license has been adopted yet. Apache-2.0 is proposed in [#44](https://github.com/baobab-software/emit/issues/44), subject to maintainer approval. The current package metadata is `UNLICENSED`.

---

Maintained by [Baobab Software](https://github.com/baobab-software).
