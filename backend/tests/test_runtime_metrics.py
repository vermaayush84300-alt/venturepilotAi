import unittest

from backend.app.services.runtime_metrics import RuntimeMetrics


class RuntimeMetricsTests(unittest.TestCase):
    def test_tracks_request_latency_and_server_errors(self):
        metrics = RuntimeMetrics()
        metrics.observe_request("GET", "/api/v1/health", 200, 0.01)
        metrics.observe_request("POST", "/api/v1/research", 503, 0.03)
        snapshot = metrics.snapshot()
        self.assertEqual(snapshot["requests"], 2)
        self.assertEqual(snapshot["server_errors"], 1)
        self.assertEqual(snapshot["routes"]["POST /api/v1/research"]["errors"], 1)
        self.assertGreater(snapshot["average_response_ms"], 0)


if __name__ == "__main__":
    unittest.main()
