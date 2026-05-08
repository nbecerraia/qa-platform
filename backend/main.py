"""
QA Automation Dashboard — FastAPI Backend
ISTQB Expert Level · ISO/IEC 25010 · WCAG 2.1 AA
"""

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
from datetime import datetime
import uuid
import os

from database import engine, Base, get_db
from routers import projects, test_suites, test_runs, kpis, accessibility
import models

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: create tables
    Base.metadata.create_all(bind=engine)
    yield

app = FastAPI(
    title="QA Automation Dashboard API",
    description="Sistema de gestión de automatización QA — ISTQB Expert Level",
    version="2025.1.0",
    lifespan=lifespan
)

# CORS — allow frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(projects.router,      prefix="/api/v1/projects",      tags=["Projects"])
app.include_router(test_suites.router,   prefix="/api/v1/test-suites",   tags=["Test Suites"])
app.include_router(test_runs.router,     prefix="/api/v1/test-runs",     tags=["Test Runs"])
app.include_router(kpis.router,          prefix="/api/v1/kpis",          tags=["KPIs"])
app.include_router(accessibility.router, prefix="/api/v1/accessibility", tags=["Accessibility"])

@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "ok", "timestamp": datetime.utcnow().isoformat(), "version": "2025.1.0"}

@app.get("/", tags=["Root"])
def root():
    return {"message": "QA Automation Dashboard API", "docs": "/docs"}
