# Buổi 8 REST API Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Connect Letters Social Mini to JSONPlaceholder while preserving local persistence and existing feed features.

**Architecture:** Add a focused `postService` module for GET/POST API contracts. `App.jsx` owns API loading/error/sending state and merges API posts with local posts using stable `api-` IDs; `CreatePostForm.jsx` awaits submission and resets only after success.

**Tech Stack:** React 19, Vite, native `fetch`, Node built-in test runner.

**Spec:** `Buổi 8_Thuc_hanh_Letters_Social_Mini_4_0.docx` (REST API requirements extracted to the session artifact).

## Global Constraints

- GET endpoint: `https://jsonplaceholder.typicode.com/posts?_limit=5`.
- POST endpoint: `https://jsonplaceholder.typicode.com/posts` with JSON `{ title, body, userId: 1 }`.
- GET mapping must use `id: api-${item.id}`, author `Thành viên ${item.userId}`, topic `Công nghệ`, and API body as content.
- Preserve local/sample posts and all current filters, reactions, media, edit/delete, and persistence behavior.
- API failures must leave sample/local posts visible; JSONPlaceholder POST is simulated and non-persistent.

## Review Focus

- Repeated reloads must not duplicate API posts.
- Aborted initial loads must not surface an error.
- Failed POST must keep composer fields/media intact.
- API posts must remain compatible with existing `PostCard` fields.
- LocalStorage writes must not erase API posts during load or reset.

### Task 1: Add tested API service

**Files:**
- Create: `src/services/postService.js`
- Create: `tests/postService.test.js`
- Modify: `package.json`

**Interfaces:**
- Produces `getPosts(signal)` and `sendPost(post)` with exact error messages from the Buổi 8 spec.

- [ ] Write Node tests for GET mapping, non-OK GET, POST payload, and non-OK POST.
- [ ] Run `npm test` and verify the new tests fail because the service is missing.
- [ ] Implement the service with native `fetch`, response checks, and required mapping.
- [ ] Run `npm test` and verify all service tests pass.

### Task 2: Integrate GET and POST state

**Files:**
- Modify: `src/App.jsx`

**Interfaces:**
- Consumes `getPosts(signal)` and `sendPost(post)`.
- Produces asynchronous `handleAddPost`, initial API load, reload action, deduplicated merged posts, loading/error/sending state, and API/local counts.

- [ ] Add AbortController-backed initial loading and ignore `AbortError`.
- [ ] Merge API results without replacing local posts or duplicating `api-` IDs.
- [ ] Refactor `handleAddPost` to await `sendPost` before prepending a local post and rethrow failures.
- [ ] Render loading/error/sending/send-error statuses, reload control, and counts.

### Task 3: Make composer submission failure-safe

**Files:**
- Modify: `src/components/CreatePostForm.jsx`

**Interfaces:**
- Awaits `onAddPost(payload)` and resets/closes only after it resolves.

- [ ] Convert submit handler to async with submission state.
- [ ] Keep form values/media on rejection and show an accessible error.
- [ ] Preserve existing validation, success message, and media cleanup on success.

### Task 4: Verify build and regression surface

**Files:**
- Modify: `src/index.css` only if status UI needs styling.

- [ ] Run `npm test`, `npm run lint`, and `npm run build`.
- [ ] Inspect diff for accidental feature regressions and verify no duplicate API IDs in implementation.
- [ ] Commit as `feat: connect Letters Social to REST API` after checks pass.
