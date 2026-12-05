import asyncio
import json
import re
from typing import Type, TypeVar

from google import genai
from google.genai import errors, types
from pydantic import BaseModel, ValidationError

from backend.app.core.config import settings

T = TypeVar("T", bound=BaseModel)


class MissingApiKeyException(Exception):
    pass


class GeminiAPIException(Exception):
    def __init__(self, message: str, kind: str, status_code: int = 502):
        super().__init__(message)
        self.kind = kind
        self.status_code = status_code


class GeminiService:
    @staticmethod
    def is_configured() -> bool:
        return bool(settings.GEMINI_API_KEY and settings.GEMINI_API_KEY.strip())

    @staticmethod
    def _client(timeout_seconds: float | None = None) -> genai.Client:
        if not GeminiService.is_configured():
            raise MissingApiKeyException("Gemini API key is not configured.")
        timeout = timeout_seconds or settings.AI_TIMEOUT_SECONDS
        return genai.Client(
            api_key=settings.GEMINI_API_KEY.strip(),
            http_options=types.HttpOptions(timeout=int(timeout * 1000)),
        )

    @staticmethod
    def generate_text(prompt: str) -> str:
        with GeminiService._client() as client:
            try:
                response = client.models.generate_content(
                    model=settings.GEMINI_MODEL or "gemini-3.8-flash",
                    contents=prompt,
                )
            except errors.APIError as error:
                raise GeminiService._map_api_error(error) from error
            except Exception as error:
                raise GeminiAPIException("Gemini could not be reached. Please try again.", "network") from error
        if not response.text:
            raise GeminiAPIException("Gemini returned an empty response. Please try again.", "empty_response")
        return response.text.strip()

    @staticmethod
    def embed_texts(texts: list[str]) -> list[list[float]]:
        """Embed a batch of short text passages using the official Gemini SDK."""
        if not texts:
            return []
        with GeminiService._client() as client:
            try:
                response = client.models.embed_content(
                    model="gemini-embedding-001",
                    contents=texts,
                )
            except errors.APIError as error:
                raise GeminiService._map_api_error(error) from error
        return [list(item.values or []) for item in (response.embeddings or [])]

    @staticmethod
    async def generate_text_async(
        prompt: str | list,
        system_instruction: str,
        model: str | None = None,
        retries: int | None = None,
        timeout_seconds: float | None = None,
        max_output_tokens: int | None = None,
    ) -> str:
        if not GeminiService.is_configured():
            raise MissingApiKeyException("Gemini API key is not configured.")

        selected_model = model or settings.GEMINI_MODEL or "gemini-3.8-flash"
        if selected_model not in settings.ALLOWED_GEMINI_MODELS:
            raise ValueError("The selected Gemini model is not supported by this application.")

        max_retries = settings.MAX_RETRIES if retries is None else retries
        request_timeout = timeout_seconds or settings.AI_TIMEOUT_SECONDS
        last_error: Exception | None = None
        for attempt in range(max_retries + 1):
            sdk_client = GeminiService._client(timeout_seconds=request_timeout)
            client = sdk_client.aio
            try:
                response = await asyncio.wait_for(
                    client.models.generate_content(
                        model=selected_model,
                        contents=prompt,
                        config=types.GenerateContentConfig(
                            system_instruction=system_instruction,
                            temperature=0.4,
                            max_output_tokens=max_output_tokens,
                        ),
                    ),
                    timeout=float(request_timeout),
                )
                if not response.text:
                    raise GeminiAPIException("Gemini returned an empty response. Please try again.", "empty_response")
                return response.text.strip()
            except asyncio.TimeoutError as error:
                # Retrying a timed-out generation can double the wait while
                # the original provider request may still be processing.
                raise GeminiAPIException("Gemini timed out. Please try again.", "timeout", 504) from error
            except errors.APIError as error:
                mapped = GeminiService._map_api_error(error)
                last_error = mapped
                if mapped.kind not in {"unavailable", "network"} or attempt >= max_retries:
                    raise mapped from error
            except GeminiAPIException as error:
                last_error = error
                if attempt >= max_retries:
                    raise
            except Exception as error:
                last_error = GeminiAPIException("Gemini could not be reached. Please try again.", "network")
                if attempt >= max_retries:
                    raise last_error from error
            finally:
                await client.aclose()
                sdk_client.close()
            await asyncio.sleep(min(2 ** attempt, 6))

        raise last_error or GeminiAPIException("Gemini request failed.", "unavailable")

    @staticmethod
    def _map_api_error(error: errors.APIError) -> GeminiAPIException:
        code = getattr(error, "code", None)
        message = str(getattr(error, "message", "") or "Gemini request failed.")
        lowered_message = message.lower()
        numeric_code = code if isinstance(code, int) else int(code) if str(code).isdigit() else None
        if code in (401, 403) or (
            "api key" in lowered_message
            and any(marker in lowered_message for marker in ("invalid", "not valid", "not found"))
        ):
            return GeminiAPIException("Gemini rejected the configured API key.", "invalid_key", 401)
        if numeric_code == 429 or any(marker in lowered_message for marker in ("resource_exhausted", "quota exceeded", "rate limit")):
            return GeminiAPIException("Gemini quota or rate limit reached. Check your AI Studio quota.", "quota", 429)
        if (numeric_code is not None and numeric_code >= 500) or any(
            marker in lowered_message for marker in ("unavailable", "overloaded", "temporarily unavailable", "internal error")
        ):
            return GeminiAPIException("Gemini is temporarily unavailable. Please try again.", "unavailable", 503)
        return GeminiAPIException(message, "request_error", 400)

    @staticmethod
    async def generate_structured(
        prompt: str | list,
        response_model: Type[T],
        system_instruction: str = "You are an expert startup strategist and venture capitalist. Respond only with valid JSON matching the requested schema.",
        retries: int = 0,
    ) -> T:
        if not GeminiService.is_configured():
            raise MissingApiKeyException("Gemini API key is not configured.")

        last_error: Exception | None = None
        for attempt in range(retries + 1):
            sdk_client = GeminiService._client()
            client = sdk_client.aio
            try:
                response = await asyncio.wait_for(
                    client.models.generate_content(
                        model=settings.GEMINI_MODEL or "gemini-3.8-flash",
                        contents=prompt,
                        config=types.GenerateContentConfig(
                            system_instruction=system_instruction,
                            temperature=0.4,
                            response_mime_type="application/json",
                        ),
                    ),
                    timeout=float(settings.AI_TIMEOUT_SECONDS),
                )
                if not response.text:
                    raise ValueError("Gemini returned an empty structured response.")
                clean_json = GeminiService._extract_json(response.text)
                return response_model.model_validate(json.loads(clean_json))
            except asyncio.TimeoutError as error:
                last_error = GeminiAPIException("Gemini timed out. Please try again.", "timeout", 504)
                if attempt >= retries:
                    raise last_error from error
            except errors.APIError as error:
                mapped = GeminiService._map_api_error(error)
                last_error = mapped
                if mapped.kind not in {"quota", "unavailable", "network"} or attempt >= retries:
                    raise mapped from error
            except (json.JSONDecodeError, ValidationError, ValueError) as error:
                last_error = error
                if attempt >= retries:
                    raise ValueError(f"Gemini did not return the expected structured response: {error}") from error
            except Exception as error:
                last_error = error
                if attempt >= retries:
                    raise GeminiAPIException("Gemini could not be reached. Please try again.", "network") from error
            finally:
                await client.aclose()
                sdk_client.close()
            await asyncio.sleep(min(2 ** attempt, 6))

        raise ValueError(f"Failed to generate structured AI response: {last_error}")

    @staticmethod
    def _extract_json(text: str) -> str:
        text = text.strip()
        if "```" in text:
            match = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", text)
            if match:
                return match.group(1).strip()
        start = text.find("{")
        end = text.rfind("}")
        if start != -1 and end > start:
            return text[start : end + 1]
        return text


gemini_service = GeminiService()
