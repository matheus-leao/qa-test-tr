# QA Test Strategy

![QA Test](QA%20Test.png)

## Goal

Ensure the API behaves correctly end-to-end, with confidence in:

- **Workflow behavior**: the main flow and all possible status transitions
- **Pricing Rules**: rules evaluation, plus the integrity of related connections and references

## Scope

- **In scope**:
  - Flow validation and status change coverage
  - Pricing Rules validation (happy path + edge cases)
  - Integration points between entities (relationships, references, and constraints)
- **Out of scope (for now)**:
  - UI/E2E browser testing

## Approach

- **API integration tests**:
  - Exercise routes end-to-end using HTTP requests
  - Assert response codes, payload shapes, and persistence effects
- **State-transition coverage**:
  - Cover valid transitions (allowed moves)
  - Cover invalid transitions (rejected moves + error contract)
- **Pricing Rules coverage**:
  - Validate rule inputs/outputs with representative fixtures
  - Add focused tests for boundary conditions and conflicting rules
- **Mocking (when needed)**:
  - Mock external dependencies to keep tests deterministic
  - Prefer real integrations for core domain behavior when feasible

## Tooling

- **Jest**: test runner and assertions
- **Supertest**: HTTP-level API testing
- **Sinon**: mocks/stubs/spies (especially for external services)
- **Prettier**: consistent formatting

## CI/CD

- **GitHub Actions**:
  - Run the test suite on pull requests and pushes
  - Fail fast on test failures to protect mainline quality