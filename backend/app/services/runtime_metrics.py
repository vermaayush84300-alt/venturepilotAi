import threading
import time
from collections import defaultdict


class RuntimeMetrics:
    """Process-local request metrics; values reset whenever the backend restarts."""
    def __init__(self):
        self._lock = threading.Lock()
        self._requests = 0
        self._errors = 0
        self._durations: list[float] = []
        self._routes: dict[str, dict[str, int]] = defaultdict(lambda: {"requests": 0, "errors": 0})

    def observe_request(self, method: str, path: str, status_code: int, duration_seconds: float) -> None:
        route = f"{method} {path}"
        with self._lock:
            self._requests += 1
            self._errors += int(status_code >= 500)
            self._durations.append(duration_seconds)
            if len(self._durations) > 1000:
                self._durations = self._durations[-1000:]
            self._routes[route]["requests"] += 1
            self._routes[route]["errors"] += int(status_code >= 500)

    def snapshot(self) -> dict:
        with self._lock:
            durations = list(self._durations)
            return {
                "scope": "current backend process; resets on restart",
                "requests": self._requests,
                "server_errors": self._errors,
                "average_response_ms": round(sum(durations) / len(durations) * 1000, 1) if durations else 0,
                "p95_response_ms": round(sorted(durations)[min(len(durations) - 1, int(len(durations) * .95))] * 1000, 1) if durations else 0,
                "routes": dict(self._routes),
                "captured_at": time.time(),
            }


runtime_metrics = RuntimeMetrics()
