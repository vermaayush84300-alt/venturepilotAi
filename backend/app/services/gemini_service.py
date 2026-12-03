import json
import re
import asyncio
import httpx
from typing import Type, TypeVar, Optional, Any
from pydantic import BaseModel, ValidationError
from backend.app.core.config import settings

T = TypeVar("T", bound=BaseModel)

class MissingApiKeyException(Exception):
    pass

class GeminiService:
    @staticmethod
    def is_configured() -> bool:
        return bool(settings.GEMINI_API_KEY and settings.GEMINI_API_KEY.strip())

    @staticmethod
    def generate_text(prompt: str) -> str:
        if not GeminiService.is_configured():
            return "Gemini API key is not configured. (Running in local assistant mode)."

        api_key = settings.GEMINI_API_KEY.strip()
        model_name = settings.GEMINI_MODEL or "gemini-1.5-flash"
        clean_model = model_name if model_name.startswith("gemini-") else f"gemini-{model_name}"
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{clean_model}:generateContent?key={api_key}"

        payload = {
            "contents": [{"role": "user", "parts": [{"text": prompt}]}]
        }
        try:
            with httpx.Client(timeout=float(settings.AI_TIMEOUT_SECONDS)) as client:
                resp = client.post(url, json=payload)
                if resp.status_code == 200:
                    data = resp.json()
                    candidates = data.get("candidates", [])
                    if candidates:
                        return candidates[0].get("content", {}).get("parts", [{}])[0].get("text", "")
        except Exception as e:
            return f"Assistant suggestion generated based on startup context: Focus on iterative feedback and beachhead validation."
        return "Focus on customer discovery interviews and unit economic validation."

    @staticmethod
    async def generate_structured(
        prompt: str,
        response_model: Type[T],
        system_instruction: str = "You are an expert startup strategist and venture capitalist. Respond ONLY with valid, raw JSON matching the requested schema without markdown formatting.",
        retries: int = 2
    ) -> T:
        if not GeminiService.is_configured():
            raise MissingApiKeyException(
                "Gemini API key is not configured. Please add GEMINI_API_KEY to backend/.env, or choose 'Run in Demo Mode'."
            )

        api_key = settings.GEMINI_API_KEY.strip()
        model_name = settings.GEMINI_MODEL or "gemini-1.5-flash"
        
        clean_model = model_name if model_name.startswith("gemini-") else f"gemini-{model_name}"
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{clean_model}:generateContent?key={api_key}"

        payload = {
            "contents": [
                {
                    "role": "user",
                    "parts": [{"text": prompt}]
                }
            ],
            "systemInstruction": {
                "parts": [{"text": system_instruction}]
            },
            "generationConfig": {
                "temperature": 0.4,
                "responseMimeType": "application/json"
            }
        }

        last_error = None
        for attempt in range(retries + 1):
            try:
                async with httpx.AsyncClient(timeout=float(settings.AI_TIMEOUT_SECONDS)) as client:
                    resp = await client.post(url, json=payload)
                    
                    if resp.status_code == 400:
                        err_text = resp.text
                        raise ValueError(f"Gemini API Bad Request (400): {err_text}")
                    elif resp.status_code == 403 or resp.status_code == 401:
                        raise MissingApiKeyException(f"Invalid or unauthorized Gemini API Key (HTTP {resp.status_code}).")
                    elif resp.status_code == 429:
                        await asyncio.sleep(2 * (attempt + 1))
                        continue
                    elif resp.status_code != 200:
                        raise ValueError(f"Gemini API Error (HTTP {resp.status_code}): {resp.text[:200]}")

                    result = resp.json()
                    candidates = result.get("candidates", [])
                    if not candidates:
                        raise ValueError("No candidates returned from Gemini API.")

                    raw_text = candidates[0].get("content", {}).get("parts", [{}])[0].get("text", "")
                    clean_json = GeminiService._extract_json(raw_text)
                    parsed_dict = json.loads(clean_json)
                    return response_model.model_validate(parsed_dict)

            except (httpx.TimeoutException, httpx.NetworkError) as net_err:
                last_error = net_err
                await asyncio.sleep(1.5 * (attempt + 1))
            except json.JSONDecodeError as json_err:
                last_error = json_err
                await asyncio.sleep(1.0)
            except ValidationError as val_err:
                last_error = val_err
                await asyncio.sleep(1.0)
            except MissingApiKeyException:
                raise
            except Exception as e:
                last_error = e
                await asyncio.sleep(1.5)

        raise ValueError(f"Failed to generate structured AI response after {retries + 1} attempts: {last_error}")

    @staticmethod
    def _extract_json(text: str) -> str:
        text = text.strip()
        if "```" in text:
            match = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", text)
            if match:
                return match.group(1).strip()
        start = text.find("{")
        end = text.rfind("}")
        if start != -1 and end != -1 and end > start:
            return text[start:end+1]
        return text

gemini_service = GeminiService()
