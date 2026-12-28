# Phase 0 Research

## Decision: Monorepo and REST Contracts

**Decision:** Use a pnpm workspace with separate React and NestJS applications and shared TypeScript
contracts.

**Rationale:** The separation supports independent deployment and testing while shared contracts
reduce integration drift between role-based UI flows and APIs.

**Alternatives considered:** Single repository with duplicate frontend/backend contracts was
rejected because it creates avoidable integration failure; a multi-repository setup was rejected
because it adds coordination overhead for an initial university release.

## Decision: Modular NestJS Backend

**Decision:** Organize NestJS by authentication, academics, resources, assessments, records, and
messaging modules, with authorization and audit capabilities shared across modules.

**Rationale:** Business module boundaries match independent LMS capabilities while cross-cutting
concerns remain consistent.

**Alternatives considered:** A layered structure was rejected because it obscures domain
ownership; microservices were rejected because the scale does not justify distributed transactions.

## Decision: PostgreSQL and Transactional Workflows

**Decision:** Use PostgreSQL with migrations and database transactions for enrollment changes,
submissions, quiz attempts, attendance, grade publication, and message delivery.

**Rationale:** PostgreSQL supports referential integrity, uniqueness constraints, locking, and
transactional rollback under concurrent academic activity.

**Alternatives considered:** Separate document stores or application-only locking were rejected
because core records need strong consistency and referential integrity.

## Decision: Object Storage References

**Decision:** Store resource and submission bytes in object storage and persist controlled
metadata and an opaque storage key in PostgreSQL.

**Rationale:** Large binary files do not belong in relational rows; metadata remains transactional
and access is mediated by the API.

**Alternatives considered:** Database byte storage was rejected due to backup and query costs.

## Decision: Role and Course Authorization

**Decision:** Combine global roles with course teacher and enrollment relationships. Every data
query derives authorization from the signed-in user and course membership.

**Rationale:** Global roles alone cannot distinguish teachers and students assigned to different
courses.

**Alternatives considered:** Role-only authorization was rejected because it permits cross-course
access; separate user models per role were rejected because shared identity and audit invariants
would be duplicated.

## Decision: Result Correction History

**Decision:** Keep current published results and append correction details through audit events,
with transactions ensuring consistency.

**Rationale:** Published records need both fast current-state reads and reconstructable changes.

**Alternatives considered:** Mutable result rows alone lose accountability.
