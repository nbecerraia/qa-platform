from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID
from datetime import datetime
from database import get_db
import models, schemas

router = APIRouter()

@router.get("/", response_model=List[schemas.TestRunResponse])
def list_runs(project_id: UUID = None, limit: int = 20, db: Session = Depends(get_db)):
    query = db.query(models.TestRun).order_by(models.TestRun.started_at.desc())
    if project_id:
        query = query.filter(models.TestRun.project_id == project_id)
    return query.limit(limit).all()

@router.post("/", response_model=schemas.TestRunResponse, status_code=201)
def create_run(payload: schemas.TestRunCreate, db: Session = Depends(get_db)):
    run = models.TestRun(**payload.model_dump())
    db.add(run)
    db.commit()
    db.refresh(run)
    return run

@router.get("/{run_id}", response_model=schemas.TestRunResponse)
def get_run(run_id: UUID, db: Session = Depends(get_db)):
    run = db.query(models.TestRun).filter(models.TestRun.id == run_id).first()
    if not run:
        raise HTTPException(status_code=404, detail="Test run not found")
    return run

@router.post("/{run_id}/results", response_model=schemas.TestResultResponse, status_code=201)
def add_result(run_id: UUID, payload: schemas.TestResultCreate, db: Session = Depends(get_db)):
    result = models.TestResult(**payload.model_dump())
    db.add(result)
    # Update run counters
    run = db.query(models.TestRun).filter(models.TestRun.id == run_id).first()
    if run:
        run.total_tests  += 1
        if payload.status == models.TestStatus.PASSED:  run.passed_tests  += 1
        if payload.status == models.TestStatus.FAILED:  run.failed_tests  += 1
        if payload.status == models.TestStatus.SKIPPED: run.skipped_tests += 1
        if payload.status == models.TestStatus.FLAKY:   run.flaky_tests   += 1
    db.commit()
    db.refresh(result)
    return result

@router.patch("/{run_id}/finish", response_model=schemas.TestRunResponse)
def finish_run(run_id: UUID, db: Session = Depends(get_db)):
    run = db.query(models.TestRun).filter(models.TestRun.id == run_id).first()
    if not run:
        raise HTTPException(status_code=404, detail="Test run not found")
    run.finished_at = datetime.utcnow()
    if run.started_at:
        run.duration_ms = int((run.finished_at - run.started_at).total_seconds() * 1000)
    db.commit()
    db.refresh(run)
    return run
