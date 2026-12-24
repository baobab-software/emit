# Changelog

## Unreleased

### Added

- NestJS and TypeScript server foundation with PostgreSQL and Redis integrations.
- Initial Prisma schema and migration for users, projects, and API keys.
- Liveness and readiness endpoints, plus Docker Compose definitions for PostgreSQL and Redis.
- Contribution and conduct policies, private vulnerability reporting guidance, and GitHub templates.

### Changed

- Pin Node and Yarn for development, validate runtime configuration at startup, and include Prisma Client generation in build and test commands.
- Document a clean development bootstrap and verify the health endpoints against PostgreSQL and Redis.

The v0.1.0 foundation is under development. See the [pre-release checklist](docs/release-v0.1.0.md) for outstanding gates.
