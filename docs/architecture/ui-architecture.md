# UI Architecture

This document outlines Angular UI architecture aligned with the legacy React app’s patterns and the project’s modular rule system.

- State: use feature stores/services with RxJS; prefer smart/container components feeding dumb/presentational components.
- Querying: central API services with typed DTOs and Zod validation at boundaries.
- Real-time: WebSocket service (RxJS Subjects) with reconnect, backoff, and channel routing.
- Routing: feature-first structure; route  drives breadcrumbs and titles.
- Error boundaries: use route/component-level error handlers and UX fallbacks.
- Accessibility: WCAG 2.1 AA, focus management, ARIA roles.
- Performance: OnPush, trackBy, virtualization, memoized selectors.

