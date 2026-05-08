"""
Pydantic Schemas — Request/Response validation
"""

from pydantic import BaseModel, Field, HttpUrl
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from models import TestStatus, WCAGLevel, Priority

# ─── Project ──────────────────────────────────────────────
class ProjectCreate(BaseModel):
    name:        str        = Field(..., min_length=2, max_length=200)
    description: Optional[str] = None
    base_url:    Optional[str] = None

class ProjectResponse(BaseModel):
    id:          UUID
    name:        str
    description: Optional[str]
    base_url:    Optional[str]
    is_active:   bool
    created_at:  datetime
    class Config: from_attributes = True

# ─── Test Suite ───────────────────────────────────────────
class TestSuiteCreate(BaseModel):
    project_id:  UUID
    name:        str        = Field(..., min_length=2, max_length=200)
    description: Optional[str] = None
    quadrant:    Optional[str] = Field(None, pattern="^Q[1-4]$")
    technology:  Optional[str] = None

class TestSuiteResponse(BaseModel):
    id:          UUID
    project_id:  UUID
    name:        str
    description: Optional[str]
    quadrant:    Optional[str]
    technology:  Optional[str]
    created_at:  datetime
    class Config: from_attributes = True

# ─── Test Case ────────────────────────────────────────────
class TestCaseCreate(BaseModel):
    suite_id:     UUID
    name:         str        = Field(..., min_length=2, max_length=500)
    gherkin_text: Optional[str] = None
    priority:     Priority   = Priority.MEDIUM
    is_automated: bool       = False

class TestCaseResponse(BaseModel):
    id:           UUID
    suite_id:     UUID
    name:         str
    gherkin_text: Optional[str]
    priority:     Priority
    is_automated: bool
    created_at:   datetime
    class Config: from_attributes = True

# ─── Test Run ─────────────────────────────────────────────
class TestRunCreate(BaseModel):
    project_id:   UUID
    name:         Optional[str] = None
    environment:  str           = "staging"
    browser:      str           = "chromium"
    triggered_by: str           = "manual"

class TestRunResponse(BaseModel):
    id:            UUID
    project_id:    UUID
    name:          Optional[str]
    environment:   str
    browser:       str
    triggered_by:  str
    started_at:    datetime
    finished_at:   Optional[datetime]
    duration_ms:   Optional[int]
    total_tests:   int
    passed_tests:  int
    failed_tests:  int
    skipped_tests: int
    flaky_tests:   int
    class Config: from_attributes = True

# ─── Test Result ──────────────────────────────────────────
class TestResultCreate(BaseModel):
    run_id:          UUID
    test_case_id:    UUID
    status:          TestStatus
    duration_ms:     int           = 0
    error_message:   Optional[str] = None
    screenshot_path: Optional[str] = None
    retry_count:     int           = 0

class TestResultResponse(BaseModel):
    id:              UUID
    run_id:          UUID
    test_case_id:    UUID
    status:          TestStatus
    duration_ms:     int
    error_message:   Optional[str]
    retry_count:     int
    executed_at:     datetime
    class Config: from_attributes = True

# ─── KPI Response ─────────────────────────────────────────
class KPISummary(BaseModel):
    pass_rate:          float   # %
    flakiness_ratio:    float   # %
    avg_execution_time: float   # seconds
    defect_escape_rate: float   # %
    automation_roi:     float   # %
    mean_time_to_detect:float   # hours
    total_tests_run:    int
    total_projects:     int
    period_days:        int

# ─── Accessibility ────────────────────────────────────────
class AccessibilityReportCreate(BaseModel):
    project_id:       UUID
    page_url:         str
    wcag_level:       WCAGLevel  = WCAGLevel.AA
    violations_count: int        = 0
    passes_count:     int        = 0
    report_json:      Optional[str] = None

class AccessibilityReportResponse(BaseModel):
    id:               UUID
    project_id:       UUID
    page_url:         str
    wcag_level:       WCAGLevel
    violations_count: int
    passes_count:     int
    created_at:       datetime
    class Config: from_attributes = True
