from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID
from database import get_db
import models, schemas

router = APIRouter()

@router.get("/", response_model=List[schemas.AccessibilityReportResponse])
def list_reports(project_id: UUID = None, limit: int = 20, db: Session = Depends(get_db)):
    query = db.query(models.AccessibilityReport).order_by(models.AccessibilityReport.created_at.desc())
    if project_id:
        query = query.filter(models.AccessibilityReport.project_id == project_id)
    return query.limit(limit).all()

@router.post("/", response_model=schemas.AccessibilityReportResponse, status_code=201)
def create_report(payload: schemas.AccessibilityReportCreate, db: Session = Depends(get_db)):
    report = models.AccessibilityReport(**payload.model_dump())
    db.add(report)
    db.commit()
    db.refresh(report)
    return report

@router.get("/summary")
def get_accessibility_summary(db: Session = Depends(get_db)):
    from sqlalchemy import func
    total_reports    = db.query(func.count(models.AccessibilityReport.id)).scalar()
    total_violations = db.query(func.sum(models.AccessibilityReport.violations_count)).scalar() or 0
    total_passes     = db.query(func.sum(models.AccessibilityReport.passes_count)).scalar() or 0
    aa_compliance    = 0
    if total_passes + total_violations > 0:
        aa_compliance = round(total_passes / (total_passes + total_violations) * 100, 1)
    return {
        "total_reports":    total_reports or 0,
        "total_violations": int(total_violations),
        "total_passes":     int(total_passes),
        "aa_compliance_pct": aa_compliance,
    }
