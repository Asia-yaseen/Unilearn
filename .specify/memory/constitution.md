# UniLearn Constitution

<!--
Sync Impact Report:
- Version change: template scaffold -> 1.0.0
- Modified principles: none; all principles initialized from the resolved template
- Added sections: Technology and Delivery Constraints; Development Workflow
- Removed sections: none
- Follow-up TODOs: RATIFICATION_DATE
-->

## Core Principles

### I. User-Centered Learning
UniLearn features MUST serve a clearly identified learner or instructor need and preserve
accessible, understandable workflows. Product changes MUST be tested against representative
learner tasks, and accessibility regressions MUST block release. This ties every delivery to
measurable educational value rather than novelty alone.

### II. Modular and Maintainable Design
Implementations MUST use clear module boundaries, stable interfaces, and the smallest design
that satisfies the requirement. Reusable domain and platform behavior MUST remain independently
testable, documented, and free of unrelated application concerns. Complexity MUST be justified
when a simpler approach cannot meet a demonstrated requirement.

### III. Test-First Delivery (NON-NEGOTIABLE)
Behavior changes MUST begin with a reproducible failing test that expresses the expected
contract. The test MUST pass before the implementation is considered complete, and critical
learning, authentication, data-integrity, and integration flows MUST have automated coverage.
This prevents regressions in the features learners depend on.

### IV. Integration and Contract Verification
Changes crossing module, service, storage, or external-system boundaries MUST verify their
contracts with integration tests. Shared schemas, persistence formats, APIs, and user-visible
workflows MUST remain compatible with documented expectations or include a staged migration.

### V. Reliability, Privacy, and Observability
UniLearn MUST protect personal and learning data through least-privilege access, secure defaults,
input validation, and explicit retention decisions. Production-relevant failures MUST emit
structured, non-sensitive diagnostics sufficient to diagnose the cause without exposing user
data. Backward-compatible data or interface changes MUST preserve prior behavior and document
migration requirements.

## Technology and Delivery Constraints
Technology choices MUST support maintainability, automated verification, and reproducible local
and deployed environments. Secrets MUST never be committed or logged. Dependencies MUST be
reviewed for necessity, support status, license compatibility, and security exposure before
adoption. The build, test, lint, and migration commands for each repository MUST be documented
and executable from the repository root.

## Development Workflow
Every change MUST identify its user or technical outcome, preserve scope, and include focused
verification evidence. Pull requests and reviews MUST verify the constitution principles,
applicable tests, accessibility, privacy, dependency impact, migration needs, and rollback
strategy. Reviewers MUST reject changes that bypass a required quality gate or introduce
unjustified complexity. Specifications MUST precede implementation unless the change is
documentation-only, and plans MUST account for constitution compliance before work begins.

## Governance
This constitution supersedes repository conventions and conflicting implementation practices.
Amendments require a documented proposal, recorded approval, version update, migration plan for
affected workflows, and synchronization of dependent guidance. The maintainers MUST review
compliance before release and whenever an amendment is proposed. Any exception MUST name the
principle, rationale, owner, scope, expiration, and mitigation.

Version changes follow semantic versioning: MAJOR for incompatible governance or principle
removal or redefinition; MINOR for a new principle or materially expanded section; PATCH for
clarifications or non-semantic refinements.

**Version**: 1.0.0 | **Ratified**: TODO(RATIFICATION_DATE): confirm the original adoption date | **Last Amended**: 2026-11-01
