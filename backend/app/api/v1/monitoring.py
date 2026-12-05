from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.app.api.v1.auth import get_current_user
from backend.app.core.config import settings
from backend.app.database.session import get_db
from backend.app.models.analysis import AgentRun
from backend.app.models.user import User
from backend.app.services.runtime_metrics import runtime_metrics

router = APIRouter(prefix="/monitoring", tags=["Monitoring"])


@router.get("/metrics")
def get_runtime_metrics(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    snapshot = runtime_metrics.snapshot()
    # Return a bounded operational summary without exposing inputs, outputs, or user content.
    statuses = db.query(AgentRun.status).all()
    agents = {"waiting": 0, "running": 0, "completed": 0, "failed": 0}
    for (status,) in statuses:
        agents[status] = agents.get(status, 0) + 1
    snapshot["agent_runs"] = agents
    snapshot["gemini_api_key_configured"] = bool(settings.GEMINI_API_KEY.strip())
    snapshot["limitation"] = "Per-process counters only. Gemini token usage and API cost are not reported because provider usage metadata is not persisted yet."
    return snapshot
