# API Clients and Validation

- DTOs: strict TypeScript interfaces for all requests/responses.
- Validation: use Zod (or Angular runtime guards) to validate server responses.
- Interceptors: auth header, timeout, retry policy, and error normalization.
- Error model: user-safe messages + dev diagnostics; retry affordances.
- Rate limiting: client-side backoff for noisy endpoints.

