import io
import json
import uuid

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from backend.app.api.v1.auth import get_current_user
from backend.app.database.session import get_db
from backend.app.models.phase4 import MLRun
from backend.app.models.project import Project
from backend.app.models.user import User

router = APIRouter(prefix="/ml", tags=["Applied ML"])


@router.post("/segment")
async def segment_customers(
    file: UploadFile = File(...),
    project_id: str = Form(...),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")
    if not (file.filename or "").lower().endswith(".csv"):
        raise HTTPException(status_code=415, detail="Upload a CSV dataset.")
    contents = await file.read(10 * 1024 * 1024 + 1)
    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Dataset must be 10 MB or less.")
    try:
        import numpy as np
        import pandas as pd
        from sklearn.cluster import KMeans
        from sklearn.impute import SimpleImputer
        from sklearn.metrics import silhouette_score
        from sklearn.preprocessing import StandardScaler
        frame = pd.read_csv(io.BytesIO(contents))
    except ImportError as error:
        raise HTTPException(status_code=503, detail="ML dependencies are unavailable. Install backend/requirements.txt.") from error
    except Exception as error:
        raise HTTPException(status_code=422, detail="The CSV file could not be read.") from error

    if len(frame) < 3:
        raise HTTPException(status_code=422, detail="Provide at least three customer rows for segmentation.")
    numeric = frame.select_dtypes(include=["number"]).replace([np.inf, -np.inf], np.nan)
    # Exclude likely row IDs from distance calculations by default.
    numeric = numeric[[column for column in numeric.columns if not str(column).strip().lower() in {"id", "customer_id", "user_id", "row_id"}]]
    numeric = numeric.dropna(axis=1, how="all")
    if numeric.shape[1] < 2:
        raise HTTPException(status_code=422, detail="Include at least two numeric customer features (for example, spend and order frequency).")
    if numeric.shape[1] > 30:
        raise HTTPException(status_code=422, detail="Choose a dataset with at most 30 numeric features for this segmentation tool.")

    imputer = SimpleImputer(strategy="median")
    values = imputer.fit_transform(numeric)
    scaler = StandardScaler()
    scaled = scaler.fit_transform(values)
    max_k = min(6, len(frame) - 1)
    candidates = []
    for k in range(2, max_k + 1):
        model = KMeans(n_clusters=k, n_init=10, random_state=42)
        labels = model.fit_predict(scaled)
        if len(set(labels)) < 2 or len(set(labels)) >= len(frame):
            continue
        candidates.append((float(silhouette_score(scaled, labels)), k, model, labels))
    if not candidates:
        raise HTTPException(status_code=422, detail="The uploaded rows do not form separable customer groups. Add more varied customer data.")
    score, selected_k, model, labels = max(candidates, key=lambda item: item[0])
    centers = scaler.inverse_transform(model.cluster_centers_)
    groups = []
    for cluster_id in range(selected_k):
        members = [index for index, label in enumerate(labels) if int(label) == cluster_id]
        groups.append({
            "cluster": cluster_id,
            "customer_count": len(members),
            "share_percent": round(len(members) / len(frame) * 100, 1),
            "feature_means": {column: round(float(value), 3) for column, value in zip(numeric.columns, centers[cluster_id])},
        })
    result = {
        "algorithm": "KMeans with median imputation and StandardScaler",
        "selected_cluster_count": selected_k,
        "silhouette_score": round(score, 4),
        "candidate_scores": [{"clusters": k, "silhouette_score": round(candidate_score, 4)} for candidate_score, k, _, _ in candidates],
        "rows_used": len(frame),
        "features_used": list(numeric.columns),
        "groups": groups,
        "limitations": "Exploratory clustering only. Cluster labels have no inherent meaning; interpret against domain knowledge and validate with customers. No held-out prediction accuracy is implied.",
    }
    run = MLRun(id=str(uuid.uuid4()), project_id=project_id, task_type="customer_segmentation", dataset_name=(file.filename or "dataset.csv")[:255], feature_columns=json.dumps(list(numeric.columns)), metrics=json.dumps(result))
    db.add(run)
    db.commit()
    return {"run_id": run.id, **result}


@router.get("/runs/{project_id}")
def get_ml_runs(project_id: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    project = db.query(Project).filter(Project.id == project_id, Project.user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")
    runs = db.query(MLRun).filter(MLRun.project_id == project_id).order_by(MLRun.created_at.desc()).limit(20).all()
    return [{"id": run.id, "task_type": run.task_type, "dataset_name": run.dataset_name, "created_at": run.created_at.isoformat(), "result": json.loads(run.metrics)} for run in runs]
