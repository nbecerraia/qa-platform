"""
SQLAlchemy Models — QA Dashboard
ISO/IEC 25010: Mantenibilidad, Trazabilidad
"""

from sqlalchemy import Column, String, Integer, Float, DateTime, ForeignKey, Text, Enum, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.dialects.postgresql import UUID
from database import Base
from datetime import datetime
import uuid
import enum

class TestStatus(str, enum.Enum):
    PASSED    = "passed"
    FAILED    = "failed"
    SKIPPED   = "skipped"
    FLAKY     = "flaky"
    PENDING   = "pending"

class WCAGLevel(str, enum.Enum):
    A   = "A"
    AA  = "AA"
    AAA = "AAA"

class Priority(str, enum.Enum):
    LOW    = "low"
    MEDIUM = "medium"
    HIGH   = "high"
    CRITICAL = "critical"

class Project(Base):
    __tablename__ = "projects"
    id          = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name        = Column(String(200), nullable=False, index=True)
    description = Column(Text)
    base_url    = Column(String(500))
    created_at  = Column(DateTime, default=datetime.utcnow)
    updated_at  = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    is_active   = Column(Boolean, default=True)
    test_suites = relationship("TestSuite", back_populates="project", cascade="all, delete-orphan")

class TestSuite(Base):
    __tablename__ = "test_suites"
    id          = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id  = Column(UUID(as_uuid=True), ForeignKey("projects.id"), nullable=False)
    name        = Column(String(200), nullable=False)
    description = Column(Text)
    quadrant    = Column(String(10))     # Q1, Q2, Q3, Q4 — Agile Testing Quadrants
    technology  = Column(String(100))    # Playwright, Jest, k6, etc.
    created_at  = Column(DateTime, default=datetime.utcnow)
    project     = relationship("Project", back_populates="test_suites")
    test_cases  = relationship("TestCase", back_populates="suite", cascade="all, delete-orphan")

class TestCase(Base):
    __tablename__ = "test_cases"
    id            = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    suite_id      = Column(UUID(as_uuid=True), ForeignKey("test_suites.id"), nullable=False)
    name          = Column(String(500), nullable=False)
    gherkin_text  = Column(Text)             # Given/When/Then
    priority      = Column(Enum(Priority), default=Priority.MEDIUM)
    is_automated  = Column(Boolean, default=False)
    created_at    = Column(DateTime, default=datetime.utcnow)
    suite         = relationship("TestSuite", back_populates="test_cases")
    results       = relationship("TestResult", back_populates="test_case", cascade="all, delete-orphan")

class TestRun(Base):
    __tablename__ = "test_runs"
    id              = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id      = Column(UUID(as_uuid=True), ForeignKey("projects.id"), nullable=False)
    name            = Column(String(200))
    environment     = Column(String(50))    # dev, staging, production
    browser         = Column(String(50))    # chromium, firefox, webkit
    triggered_by    = Column(String(100))   # github-actions, manual, schedule
    started_at      = Column(DateTime, default=datetime.utcnow)
    finished_at     = Column(DateTime, nullable=True)
    duration_ms     = Column(Integer, nullable=True)
    total_tests     = Column(Integer, default=0)
    passed_tests    = Column(Integer, default=0)
    failed_tests    = Column(Integer, default=0)
    skipped_tests   = Column(Integer, default=0)
    flaky_tests     = Column(Integer, default=0)
    results         = relationship("TestResult", back_populates="run", cascade="all, delete-orphan")

class TestResult(Base):
    __tablename__ = "test_results"
    id              = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    run_id          = Column(UUID(as_uuid=True), ForeignKey("test_runs.id"), nullable=False)
    test_case_id    = Column(UUID(as_uuid=True), ForeignKey("test_cases.id"), nullable=False)
    status          = Column(Enum(TestStatus), nullable=False)
    duration_ms     = Column(Integer, default=0)
    error_message   = Column(Text, nullable=True)
    screenshot_path = Column(String(500), nullable=True)
    trace_path      = Column(String(500), nullable=True)
    retry_count     = Column(Integer, default=0)
    executed_at     = Column(DateTime, default=datetime.utcnow)
    run             = relationship("TestRun",  back_populates="results")
    test_case       = relationship("TestCase", back_populates="results")

class AccessibilityReport(Base):
    __tablename__ = "accessibility_reports"
    id              = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    project_id      = Column(UUID(as_uuid=True), ForeignKey("projects.id"), nullable=False)
    page_url        = Column(String(500), nullable=False)
    wcag_level      = Column(Enum(WCAGLevel), default=WCAGLevel.AA)
    violations_count= Column(Integer, default=0)
    passes_count    = Column(Integer, default=0)
    report_json     = Column(Text)            # Full axe-core JSON result
    created_at      = Column(DateTime, default=datetime.utcnow)
