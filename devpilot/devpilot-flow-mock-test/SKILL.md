---
name: devpilot-flow-mock-test
argument-hint: "[--serve] [flow to mock]"
description: Mock every outside dependency of one flow (APIs, database, auth, queues, time, AI calls) and test the whole flow end to end against the mocks, one test per scenario, including errors and timeouts. --serve runs the app on the mocks for manual clicking. Use for "mock the flow", "test X end to end without the real services", or "fake the backend".
---

# Mock the Flow

Test one flow from its entry point to every end state without real outside services, so every scenario, including the failures that are hard to cause for real, runs fast and the same way every time.

## 1. Pick the flow and scenarios

- Flow: the argument (a feature, entry point, file, or ticket), else `.devpilot/<branch>/flow.md`, else ask.
- Scenarios: `.devpilot/<branch>/test-scenarios.md`. If it is missing, list the key ones first (happy path, each error the flow handles, timeouts, empty data) in the same table format as **devpilot-flow-testcase-list**.

## 2. Map the boundaries

Trace the flow from the entry point and list every place it leaves the code under test. Read only the code on the path.

| # | Boundary | Kind | Where it is called | Mock with |
| --- | --- | --- | --- | --- |
| 1 | Payments API | HTTP | `api/pay.ts:30` | msw handler |
| 2 | Orders table | Database | `db/orders.ts:12` | test database / in-memory repo |
| 3 | `Date.now()` | Time | `jobs/expire.ts:8` | fake timers |

Kinds to look for: HTTP and SDK calls, database, cache, queues and jobs, auth and sessions, email or SMS, files and storage, AI model calls, time, random values and ids, environment and feature flags.

Mock only these boundaries. Keep the flow's own code real; mocking it would test nothing.

## 3. Reuse the project's tools

Find how the project already mocks (test setup files, `__mocks__`, fixtures, msw, nock, `jest.mock`/`vi.mock`, pytest fixtures, httptest, testcontainers, a local emulator). Use those. Add a new library only if nothing there fits, and ask before adding it.

## 4. Build the mocks

- **One fixture per scenario**: the data each boundary returns (realistic shapes copied from the real types, schemas, or API docs; never invented fields).
- **Failure modes**: for each boundary the scenarios need, mock the error response, a timeout or slow reply, empty data, and a partial failure.
- **Deterministic**: freeze the clock, seed random values and ids, and reset every mock between tests.
- **Strict**: an unexpected outside call fails the test (for example msw `onUnhandledRequest: "error"`), so a missed boundary shows up instead of hitting a real service.
- Put mocks and fixtures where the project keeps test helpers, named after the flow.

## 5. Write the flow tests

One test per scenario. Each one:

1. Sets up the scenario's fixtures.
2. Starts the flow at its real entry point (route, handler, command, or UI action).
3. Checks the end state: the response or screen, the data saved, and the outside calls made (with what, and how many times; none for a failure that should stop early).

## 6. Run

Run only the new flow tests and the tests for the touched modules. Show only failures and a count. If a test fails because the flow has a real bug, keep the test, mark it, and do not change the flow's code unless the user asks.

## 7. `--serve` (optional)

Start the app locally with the same mocks (a mock server, an msw browser worker, or an env flag the project already has), so the user can click through each scenario. Print how to switch scenarios (for example a query param or env var) and how to stop it. Never point the mocks at, or send data to, a real service.

## 8. Output

Save `.devpilot/<branch>/mock-test.md` with the commit at the top, the boundary table, and this table, and show it:

| # | Scenario | Mocked | Expected | Result | Note |
| --- | --- | --- | --- | --- | --- |
| 1 | Pay with a valid card | Payments 200 | Order paid, one charge | ✅ | — |
| 2 | Bank times out | Payments timeout | Order failed, Retry shown | ❌ | Order stays pending: real bug at `jobs/sync.ts:88` |
| 3 | Double-click Pay | Payments 200 ×2 | Only one charge | ✅ | — |

- Result: ✅ pass, ❌ fail (real bug), ⚠️ could not mock (why).
- Each cell is a short, plain phrase with no line breaks.

End with `✅ n · ❌ n · ⚠️ n`, the files added, and the next step: `devpilot-change-review-fix` or `devpilot-flow-review-gaps` for ❌ items.
