from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID
from database import get_db
import models, schemas

router = APIRouter()

@router.get("/", response_model=List[schemas.TestSuiteResponse])
def list_suites(project_id: UUID = None, db: Session = Depends(get_db)):
    query = db.query(models.TestSuite)
    if project_id:
        query = query.filter(models.TestSuite.project_id == project_id)
    return query.all()

@router.post("/", response_model=schemas.TestSuiteResponse, status_code=201)
def create_suite(payload: schemas.TestSuiteCreate, db: Session = Depends(get_db)):
    suite = models.TestSuite(**payload.model_dump())
    db.add(suite)
    db.commit()
    db.refresh(suite)
    return suite

@router.get("/{suite_id}/test-cases", response_model=List[schemas.TestCaseResponse])
def get_test_cases(suite_id: UUID, db: Session = Depends(get_db)):
    return db.query(models.TestCase).filter(models.TestCase.suite_id == suite_id).all()

@router.post("/test-cases", response_model=schemas.TestCaseResponse, status_code=201)
def create_test_case(payload: schemas.TestCaseCreate, db: Session = Depends(get_db)):
    tc = models.TestCase(**payload.model_dump())
    db.add(tc)
    db.commit()
    db.refresh(tc)
    return tc
