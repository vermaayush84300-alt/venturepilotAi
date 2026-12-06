"""Local chat completion service backed by an Ollama instance."""

import httpx

from backend.app.core.config import settings


class LocalAIError(Exception):
    def __init__(self, message: str, status_code: int = 503):
        super().__init__(message)
        self.status_code = status_code


class LocalAIService:
    @staticmethod
    def status() -> dict[str, str | bool]:
        return {
            "configured": bool(settings.OLLAMA_BASE_URL and settings.OLLAMA_MODEL),
            "provider": "ollama",
            "model": settings.OLLAMA_MODEL,
            "base_url": settings.OLLAMA_BASE_URL,
        }

    @staticmethod
    async def generate(
        messages: list[dict[str, str]],
        max_output_tokens: int = 512,
        timeout_seconds: float | None = None,
        response_format: dict | str | None = None,
    ) -> str:
        if not settings.OLLAMA_BASE_URL:
            raise LocalAIError(
                "The local AI provider is not configured on this deployment. Set OLLAMA_BASE_URL to a reachable Ollama server."
            )
        timeout = timeout_seconds or settings.OLLAMA_TIMEOUT_SECONDS
        request_timeout = httpx.Timeout(timeout, connect=min(5.0, timeout))
        try:
            request_body = {
                "model": settings.OLLAMA_MODEL,
                "messages": messages,
                "stream": False,
                "keep_alive": "10m",
                "options": {
                    "temperature": settings.OLLAMA_TEMPERATURE,
                    "num_ctx": settings.OLLAMA_NUM_CTX,
                    "num_predict": max_output_tokens,
                },
            }
            if response_format is not None:
                request_body["format"] = response_format
            async with httpx.AsyncClient(timeout=request_timeout) as client:
                response = await client.post(
                    f"{settings.OLLAMA_BASE_URL.rstrip('/')}/api/chat",
                    json=request_body,
                )
        except httpx.ConnectError as error:
            raise LocalAIError(
                "Ollama is not running. Start Ollama on the backend computer and retry."
            ) from error
        except httpx.TimeoutException as error:
            raise LocalAIError(
                "The local AI model took too long to respond. Try a shorter prompt or a smaller Ollama model.",
                504,
            ) from error
        except httpx.HTTPError as error:
            raise LocalAIError("Could not connect to the local Ollama service.") from error

        if response.status_code == 404:
            raise LocalAIError(
                f"Ollama model '{settings.OLLAMA_MODEL}' is not installed. Run `ollama pull {settings.OLLAMA_MODEL}` and retry."
            )
        if response.is_error:
            raise LocalAIError(f"Ollama returned HTTP {response.status_code}.")
        try:
            data = response.json()
            answer = data.get("message", {}).get("content", "").strip()
        except (ValueError, AttributeError) as error:
            raise LocalAIError("Ollama returned an invalid response.") from error
        if not answer:
            raise LocalAIError("The local AI model returned an empty response. Please try again.")
        return answer


local_ai_service = LocalAIService()
