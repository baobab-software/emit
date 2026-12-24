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

This is a provisional setup for the current foundation, not a production installation guide. A clean-clone build and deployment are release gates in [#45](https://github.com/baobab-software/emit/issues/45) and [#46](https://github.com/baobab-software/emit/issues/46).

Prerequisites: Node.js 24, Yarn (the repository contains a Yarn lockfile), Docker and Docker Compose.

```bash
git clone https://github.com/baobab-software/emit.git
cd emit

cp .env.example .env
cp infrastructure/dev/.env.example infrastructure/dev/.env

yarn install
yarn docker:dev:up
```

Configure the root `.env` to match the development database credentials and ports. The current Redis module expects a URL; add it explicitly until the examples are aligned:

```dotenv
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://emit:emit@localhost:5432/emit
REDIS_URL=redis://localhost:6379
```

The database URL is illustrative; match the values in your local infrastructure environment file. Do not use example credentials outside local development.

The current Prisma configuration uses a nonstandard filename. Until [#45](https://github.com/baobab-software/emit/issues/45) is resolved, explicitly pass the configuration path:

```bash
yarn prisma generate --config prisma7.config.ts
yarn prisma migrate dev --config prisma7.config.ts
yarn start:dev
```

Do not run demo seeding in production. Bootstrap and credential hygiene are tracked in [#47](https://github.com/baobab-software/emit/issues/47).

### Health checks

| Endpoint | Purpose |
| --- | --- |
| `GET /health` | PostgreSQL and Redis dependency health |
| `GET /health/ready` | Dependency readiness |
| `GET /health/live` | Application liveness |

```bash
curl http://localhost:3000/health/ready
```

### Development commands

| Command | Purpose |
| --- | --- |
| `yarn build` | Compile application |
| `yarn test` | Unit tests |
| `yarn test:e2e` | End-to-end tests; requires configured dependencies |
| `yarn test:cov` | Test coverage |
| `yarn lint` | Lint with automatic fixes |
| `yarn docker:dev:down` | Stop development infrastructure |

Existing tests are scaffold-level; meaningful integration tests and non-mutating CI checks are tracked in [#48](https://github.com/baobab-software/emit/issues/48). Swagger is planned, not currently advertised as available.

## Repository structure

```text
emit/
├── infrastructure/     # Development and production Compose files
├── prisma/             # Schema, migrations and seeders
├── scripts/            # Deployment-related placeholders
├── src/
│   ├── database/       # Prisma and Redis integration
│   └── health/         # Health endpoints and indicators
├── test/               # End-to-end test scaffold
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

Development happens through GitHub issues and pull requests. Start with the [roadmap](https://github.com/baobab-software/emit/issues/36), discuss proposed changes before large refactors, and include tests and documentation for behavioral changes.

Contribution and licensing policies are being established in [#44](https://github.com/baobab-software/emit/issues/44). Until a license is adopted, public repository visibility does not grant general permission to reuse the source.

## Security

Do not include credentials, recipient data, notification payloads or exploitable security details in public issues. Use GitHub's private vulnerability reporting if enabled, or contact a maintainer privately for a secure reporting channel. A formal security policy is planned as part of the foundation release.

## License

No open-source license has been adopted yet. Apache-2.0 is proposed in [#44](https://github.com/baobab-software/emit/issues/44), subject to maintainer approval. The current package metadata is `UNLICENSED`.

---

Maintained by [Baobab Software](https://github.com/baobab-software).
