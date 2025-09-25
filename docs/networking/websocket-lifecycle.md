# WebSocket Lifecycle

- Connection policy: auto-connect on app start; exponential backoff with jitter; max retry window.
- Channels/events: document all message types used by builder, results, monitoring.
- Heartbeats/pings: server ping interval, client timeout thresholds.
- Error handling: surface connection status (badge), toasts, and silent retries.
- Debounce/high-frequency: throttle UI updates where needed; buffer bursts.
- Offline mode: pause streaming, replay buffered events on reconnect.

