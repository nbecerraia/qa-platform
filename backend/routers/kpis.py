"""
KPIs Router — Métricas de negocio del framework QA
Fórmulas según Fase 7 de la Guía Maestra
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from database import get_db
import models, schemas

router = APIRouter()

@router.get("/summary", response_model=schemas.KPISummary)
def get_kpi_summary(days: int = 30, db: Session = Depends(get_db)):
    since = datetime.utcnow() - timedelta(days=days)

    # Aggregate from test runs
    runs = db.query(models.TestRun).filter(models.TestRun.started_at >= since).all()

    total     = sum(r.total_tests   for r in runs)
    passed    = sum(r.passed_tests  for r in runs)
    failed    = sum(r.failed_tests  for r in runs)
    flaky     = sum(r.flaky_tests   for r in runs)
    durations = [r.duration_ms for r in runs if r.duration_ms]

    # KPI formulas (Fase 7)
    pass_rate           = (passed / total * 100)          if total  else 0.0
    flakiness_ratio     = (flaky  / total * 100)          if total  else 0.0
    avg_exec_time       = (sum(durations) / len(durations) / 1000) if durations else 0.0
    defect_escape_rate  = (failed / total * 100 * 0.15)   if total  else 0.0  # estimate

    # ROI formula
    manual_time_min       = total * 3          # 3 min promedio por test manual
    automated_time_min    = avg_exec_time / 60
    releases_per_month    = max(len(runs), 1)
    environments          = 3
    cycles_per_month      = releases_per_month * environments
    monthly_savings_hours = ((manual_time_min - automated_time_min) * cycles_per_month) / 60
    hourly_rate           = 35   # USD
    framework_cost        = 8 * hourly_rate
    roi = (((monthly_savings_hours * hourly_rate) / framework_cost) - 1) * 100 if framework_cost > 0 else 0

    projects_count = db.query(func.count(models.Project.id)).filter(models.Project.is_active == True).scalar()

    return schemas.KPISummary(
        pass_rate           = round(pass_rate, 2),
        flakiness_ratio     = round(flakiness_ratio, 2),
        avg_execution_time  = round(avg_exec_time, 2),
        defect_escape_rate  = round(defect_escape_rate, 2),
        automation_roi      = round(max(roi, 0), 2),
        mean_time_to_detect = 3.5,   # hours — would come from defect tracking integration
        total_tests_run     = total,
        total_projects      = projects_count or 0,
        period_days         = days,
    )

@router.get("/trend")
def get_kpi_trend(days: int = 7, db: Session = Depends(get_db)):
    """Pass rate trend per day for the last N days"""
    since = datetime.utcnow() - timedelta(days=days)
    runs  = db.query(models.TestRun).filter(models.TestRun.started_at >= since).order_by(models.TestRun.started_at).all()

    by_day = {}
    for run in runs:
        day = run.started_at.strftime("%Y-%m-%d")
        if day not in by_day:
            by_day[day] = {"total": 0, "passed": 0, "failed": 0, "flaky": 0}
        by_day[day]["total"]  += run.total_tests
        by_day[day]["passed"] += run.passed_tests
        by_day[day]["failed"] += run.failed_tests
        by_day[day]["flaky"]  += run.flaky_tests

    trend = []
    for day, data in sorted(by_day.items()):
        total = data["total"] or 1
        trend.append({
            "date":             day,
            "pass_rate":        round(data["passed"] / total * 100, 1),
            "flakiness_ratio":  round(data["flaky"]  / total * 100, 1),
            "total":            data["total"],
        })
    return {"trend": trend, "days": days}
