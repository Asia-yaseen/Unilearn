# Implementation Plan: UniLearn University LMS

**Branch**: `001-university-lms` | **Date**: 2026-11-01 | **Spec**: [spec.md](./spec.md)

## Summary

Build a modular university LMS as a pnpm monorepo. React provides role-specific web workflows;
NestJS exposes validated REST contracts and coordinates domain modules; PostgreSQL persists
academic, assessment, communication, and audit data through transactional boundaries.

## Technical Context

**Language/Version**: TypeScript 5.x, Node.js LTS

**Primary Dependencies**: React.js, NestJS, PostgreSQL, Prisma, TanStack Query, React Router,
Zod/class-validator, pnpm, Jest, Testing Library, Playwright

**Storage**: PostgreSQL 16 with transactional migrations; object storage for resource and
submission files

**Testing**: Jest unit/integration tests, Testing Library component tests, Playwright end-to-end
tests, API contract tests, and PostgreSQL-backed integration tests

**Target Platform**: Modern desktop and mobile browsers; containerized Linux services

**Project Type**: Responsive web application in a pnpm monorepo

**Performance Goals**: P95 page interaction feedback under 2 seconds; course lists and progress
summaries under 1 second for standard faculty workloads

**Constraints**: Role isolation, auditability, concurrent grade corrections, no sensitive content
in logs, accessible responsive UI

**Scale/Scope**: University-wide academic model, three roles, approximately 20 core persisted
tables, large course and department cohorts

## Constitution Check

Passed at design entry:
- User-centered workflows and accessibility are represented in each portal.
- Backend domain modules remain independently testable.
- Test-first and contract verification are required in the validation strategy.
- Cross-module persistence uses transaction boundaries and migrations.
- Role authorization, privacy-sensitive data, audit events, and non-sensitive diagnostics are
  explicit design requirements.

Post-design re-check: Passed after the 20-table model, REST contracts, and validation guide were
defined. No unresolved clarification remains.

## Project Structure

### Documentation (this feature)

```text
specs/001-university-lms/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── rest-api.md
└── checklists/
    └── requirements.md
```

### Source Code (repository root)

```text
apps/
├── web/
│   ├── src/
│   │   ├── app/
│   │   ├── features/
│   │   ├── layouts/
│   │   └── services/
│   └── tests/
└── api/
    ├── src/
    │   ├── common/
    │   ├── modules/
    │   │   ├── auth/
    │   │   ├── academics/
    │   │   ├── resources/
    │   │   ├── assessments/
    │   │   ├── records/
    │   │   └── messaging/
    │   └── database/
    └── test/
packages/
├── contracts/
└── shared/
```

**Structure Decision**: Use a pnpm monorepo with separate React and NestJS applications. NestJS
modules map to business capabilities and shared contracts prevent frontend/backend drift. No
application source is created by this planning phase.

## Complexity Tracking

No constitution violations require tracking.
