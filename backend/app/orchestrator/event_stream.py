import asyncio
import json
from datetime import datetime
from typing import Dict, List, Any

class EventStreamManager:
    """
    Manages in-memory pub-sub event queues for active Server-Sent Events (SSE) connections.
    """
    def __init__(self):
        # analysis_id -> list of asyncio.Queue
        self._listeners: Dict[str, List[asyncio.Queue]] = {}
        # analysis_id -> list of historical event dicts
        self._history: Dict[str, List[Dict[str, Any]]] = {}

    def subscribe(self, analysis_id: str) -> asyncio.Queue:
        queue = asyncio.Queue()
        if analysis_id not in self._listeners:
            self._listeners[analysis_id] = []
        self._listeners[analysis_id].append(queue)
        
        # Replay historical events for reconnecting clients
        if analysis_id in self._history:
            for ev in self._history[analysis_id]:
                queue.put_nowait(ev)
                
        return queue

    def unsubscribe(self, analysis_id: str, queue: asyncio.Queue):
        if analysis_id in self._listeners:
            if queue in self._listeners[analysis_id]:
                self._listeners[analysis_id].remove(queue)
            if not self._listeners[analysis_id]:
                del self._listeners[analysis_id]

    async def emit(
        self,
        analysis_id: str,
        agent_name: str,
        status: str,
        progress: int,
        message: str
    ):
        event = {
            "analysis_id": analysis_id,
            "agent_name": agent_name,
            "status": status,
            "progress": progress,
            "message": message,
            "timestamp": datetime.utcnow().isoformat()
        }

        # Store in history
        if analysis_id not in self._history:
            self._history[analysis_id] = []
        self._history[analysis_id].append(event)

        # Broadcast to active SSE queues
        if analysis_id in self._listeners:
            for q in list(self._listeners[analysis_id]):
                try:
                    q.put_nowait(event)
                except Exception:
                    pass

event_manager = EventStreamManager()
