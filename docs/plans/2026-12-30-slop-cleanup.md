# SLOP Cleanup and Behavior Preservation Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Remove dead, duplicated, and placeholder code while preserving intended user-visible behavior and fixing defects uncovered by the audit.

**Architecture:** Keep the existing Expo Router structure and public runtime APIs used by active screens. Delete unreferenced legacy modules and disabled UI scaffolding only after verifying route, import, barrel, config, and dynamic-loading reachability. Extract shared parsing/formatting helpers where the same behavior is implemented in multiple live paths.

**Tech Stack:** Expo Router, React Native, TypeScript, Jest, Zod, Supabase, GitHub pull requests.

---

## Baseline behavior recorded before code edits

- TypeScript currently passes with `./node_modules/.bin/tsc --noEmit --incremental`.
- Jest currently runs 29 suites with 27 passing and 2 failing. The failures are the auth-schema fixture drift and the missing React Native Gesture Handler mock.
- Recipe creation currently renders micron-based grind input only. Grinder components are mounted as null stubs and have no visible behavior.
- Event cards and event detail screens display the same 12-hour time formatting.
- Timer formatting and water calculations are active behavior and must remain equivalent for valid inputs.
- Profile comments and legacy recipe/grinder catalogs are not runtime behavior because they have no live callers.
- Update notifications are intended to download and apply an update when the user chooses the immediate action. The current code downloads without applying.
- Selecting the `other` dripper filter is intended to filter recipes to that category.
- Secure-session clearing is intended to report failures instead of silently claiming success.

Baseline logs were captured in `/tmp/coffimer-baseline-tsc.log` and `/tmp/coffimer-baseline-jest.log`.

## Task 1: Remove dead and duplicated code

**Files:** dead legacy modules, disabled grinder components, notification debug toolbar, profile comments/styles, timer formatter exports, no-op wrappers, duplicate event formatter, unused hook returns, and unused imports.

- Confirm each deletion has no in-repo caller, route, config reference, dynamic load, or barrel requirement.
- Delete disabled grinder implementation and route wiring while retaining the active micron input and persisted recipe fields needed by current APIs.
- Delete `lib/recipes.ts` and `lib/grinders.ts` after the repository-wide reference scan.
- Remove debug-only notification toolbar and its isolated support test.
- Replace wrapper callbacks with direct callbacks or omit optional callbacks.
- Keep one shared event time formatter and preserve its current output.
- Remove only formatter exports with no tracked consumers.

## Task 2: Repair runtime defects

**Files:** update hooks, timer screens/hooks, water calculations, recipe filtering, secure storage, bean analysis, roastery API, and recipe creation mapping.

- Ensure update progress intervals are cleared on success and failure.
- Apply an update after the immediate download action completes.
- Guard timer-screen hooks before dereferencing an unavailable recipe.
- Share water parsing and guard zero totals.
- Preserve the `other` filter condition.
- Propagate secure-storage deletion failures.
- Preserve bean-analysis error fallback parsing.
- Distinguish a missing featured roastery row from transport or permission errors.
- Preserve grinder fields through recipe-save mapping if the data exists.
- Stabilize the timer interval effect without changing elapsed-time behavior.
- Correct the unused equal-timestamp classification state in timer formatters.

## Task 3: Repair tests and add regression coverage

**Files:** auth fixtures, Jest setup, and focused tests for changed utilities and behaviors.

- Add required `referralSource` and `termsAgreed` fields to valid auth fixtures.
- Mock `react-native-gesture-handler` in Jest setup.
- Replace the tautological sign-up branch with an assertion that the back action exists and works.
- Add regression coverage for the `other` filter, zero-water calculations, water normalization, timer null guards, update application, and secure-storage failure propagation where existing test seams permit.

## Task 4: Verify behavior preservation

Run the following after each batch and at the end.

```bash
./node_modules/.bin/tsc --noEmit --incremental
./node_modules/.bin/jest --runInBand --passWithNoTests
./node_modules/.bin/eslint app components contexts hooks lib services utils src supabase --no-error-on-unmatched-pattern
```

Compare the final results with the baseline. Confirm that the active micron-only recipe flow, event time formatting, timer display, profile settings, update flow, and recipe filters retain their intended behavior.

## Task 5: Commit and publish

- Review `git diff` and `git diff --check`.
- Commit with a conventional message including the cleanup rationale and verification commands.
- Push the feature branch to `origin`.
- Create a pull request with a complete behavior-preservation summary, test results, and known assumptions.

## Final verification record

- `./node_modules/.bin/tsc --noEmit --incremental` passes.
- Jest passes with 31 suites and 264 tests.
- ESLint passes for the application and library source trees.
- The Supabase Edge Function files still report resolver errors for Deno-only `npm:` and `jsr:` imports when linted from the Node environment.
- Repository-wide reference scans find no imports, route references, or dynamic loads for the deleted grinder, recipe catalog, notification debug, or timer helper modules.
- The micron-only recipe flow, event time formatting, timer formatting, water normalization, auth validation, and update action paths have focused regression coverage.
