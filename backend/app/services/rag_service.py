import json
import math
import re
import uuid
from typing import Any

from sqlalchemy.orm import Session

from backend.app.models.phase4 import KnowledgeChunk
from backend.app.services.gemini_service import gemini_service


def split_document(text: str, chunk_size: int = 1200, overlap: int = 180) -> list[tuple[int | None, str]]:
    """Split extracted document text into bounded, page-aware passages."""
    pieces: list[tuple[int | None, str]] = []
    page = None
    current: list[str] = []
    for line in text.splitlines():
        marker = re.fullmatch(r"\[Page (\d+)\]", line.strip())
        if marker:
            if current:
                pieces.extend(_window_text("\n".join(current), page, chunk_size, overlap))
                current = []
            page = int(marker.group(1))
        else:
            current.append(line)
    if current:
        pieces.extend(_window_text("\n".join(current), page, chunk_size, overlap))
    return pieces


def _window_text(text: str, page: int | None, size: int, overlap: int) -> list[tuple[int | None, str]]:
    normalized = re.sub(r"\s+", " ", text).strip()
    if not normalized:
        return []
    chunks = []
    start = 0
    while start < len(normalized):
        end = min(start + size, len(normalized))
        if end < len(normalized):
            boundary = normalized.rfind(" ", start + size // 2, end)
            if boundary > start:
                end = boundary
        chunk = normalized[start:end].strip()
        if chunk:
            chunks.append((page, chunk))
        if end >= len(normalized):
            break
        start = max(end - overlap, start + 1)
    return chunks


def index_document(db: Session, project_id: str, document_id: str, text: str) -> int:
    passages = split_document(text)
    if not passages:
        return 0
    vectors = gemini_service.embed_texts([content for _, content in passages])
    if len(vectors) != len(passages) or any(not vector for vector in vectors):
        raise ValueError("Gemini did not return an embedding for every document chunk.")
    for index, ((page, content), vector) in enumerate(zip(passages, vectors)):
        db.add(KnowledgeChunk(
            id=str(uuid.uuid4()),
            document_id=document_id,
            project_id=project_id,
            chunk_index=index,
            page_number=page,
            content=content,
            embedding=json.dumps(vector),
        ))
    db.commit()
    return len(passages)


def retrieve(db: Session, project_id: str, query: str, limit: int = 5) -> list[dict[str, Any]]:
    query_vector = gemini_service.embed_texts([query])[0]
    chunks = db.query(KnowledgeChunk).filter(KnowledgeChunk.project_id == project_id).all()
    ranked = []
    query_norm = math.sqrt(sum(value * value for value in query_vector)) or 1.0
    for chunk in chunks:
        try:
            vector = json.loads(chunk.embedding)
            if len(vector) != len(query_vector):
                continue
            denominator = query_norm * (math.sqrt(sum(value * value for value in vector)) or 1.0)
            score = sum(a * b for a, b in zip(query_vector, vector)) / denominator
        except (TypeError, ValueError, json.JSONDecodeError):
            continue
        ranked.append((score, chunk))
    ranked.sort(key=lambda item: item[0], reverse=True)
    return [
        {
            "chunk_id": chunk.id,
            "document_id": chunk.document_id,
            "title": chunk.document.filename if chunk.document else "Project document",
            "page_number": chunk.page_number,
            "content": chunk.content,
            "relevance": round(score, 4),
        }
        for score, chunk in ranked[:limit]
    ]
