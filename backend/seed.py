"""
Seed script — datos de demostración para el QA Dashboard
Ejecutar: python seed.py
"""

import sys, os
sys.path.insert(0, os.path.dirname(__file__))

from database import SessionLocal, engine, Base
import models
from datetime import datetime, timedelta
import random
import uuid

Base.metadata.create_all(bind=engine)
db = SessionLocal()

print("🌱 Seeding QA Dashboard...")

# ─── Projects ────────────────────────────────────────────
projects_data = [
    {"name": "E-Commerce Platform", "description": "Portal de compras B2C — React + Node.js", "base_url": "https://shop.demo.com"},
    {"name": "CRM Enterprise",      "description": "Sistema de gestión de clientes",           "base_url": "https://crm.demo.com"},
    {"name": "Mobile Banking App",  "description": "Aplicación bancaria React Native",         "base_url": "https://bank.demo.com"},
]
projects = []
for pd in projects_data:
    p = models.Project(**pd)
    db.add(p)
    projects.append(p)
db.flush()

# ─── Test Suites ─────────────────────────────────────────
suites_data = [
    {"name": "Auth E2E Suite",        "quadrant": "Q2", "technology": "Playwright"},
    {"name": "Checkout Hybrid Tests", "quadrant": "Q2", "technology": "Playwright + API"},
    {"name": "Accessibility WCAG",    "quadrant": "Q4", "technology": "axe-core + Playwright"},
    {"name": "Performance Baseline",  "quadrant": "Q4", "technology": "k6"},
    {"name": "Unit Tests Core",       "quadrant": "Q1", "technology": "Jest / Vitest"},
]
suites = []
for sd in suites_data:
    s = models.TestSuite(project_id=projects[0].id, **sd)
    db.add(s)
    suites.append(s)
db.flush()

# ─── Test Cases ──────────────────────────────────────────
test_cases_data = [
    {"name": "Login exitoso con email y contraseña válidos",           "is_automated": True,  "priority": models.Priority.HIGH,
     "gherkin_text": "Given el usuario navega a /login\nWhen ingresa credenciales válidas\nThen es redirigido al dashboard"},
    {"name": "Login fallido con contraseña incorrecta",                "is_automated": True,  "priority": models.Priority.HIGH},
    {"name": "Checkout completo con tarjeta Visa",                     "is_automated": True,  "priority": models.Priority.CRITICAL},
    {"name": "Formulario de registro — validación de campos",          "is_automated": True,  "priority": models.Priority.MEDIUM},
    {"name": "Dashboard — carga de datos de pedidos via API",          "is_automated": True,  "priority": models.Priority.HIGH},
    {"name": "Accesibilidad WCAG AA — página de login",                "is_automated": True,  "priority": models.Priority.HIGH},
    {"name": "Accesibilidad WCAG AA — formulario de checkout",         "is_automated": True,  "priority": models.Priority.MEDIUM},
    {"name": "Búsqueda de productos — paginación",                     "is_automated": True,  "priority": models.Priority.MEDIUM},
    {"name": "Gestión de carrito — agregar/eliminar productos",        "is_automated": True,  "priority": models.Priority.HIGH},
    {"name": "Recuperación de contraseña — flujo completo",            "is_automated": False, "priority": models.Priority.LOW},
]
test_cases = []
for tc_data in test_cases_data:
    tc = models.TestCase(suite_id=suites[0].id, **tc_data)
    db.add(tc)
    test_cases.append(tc)
db.flush()

# ─── Test Runs (últimos 14 días) ─────────────────────────
statuses = [models.TestStatus.PASSED, models.TestStatus.FAILED, models.TestStatus.FLAKY, models.TestStatus.SKIPPED]
weights  = [0.82, 0.10, 0.04, 0.04]

for day_offset in range(14):
    for browser in ["chromium", "firefox"]:
        run = models.TestRun(
            project_id   = projects[0].id,
            name         = f"CI Run #{day_offset + 1} — {browser}",
            environment  = "staging",
            browser      = browser,
            triggered_by = "github-actions",
            started_at   = datetime.utcnow() - timedelta(days=day_offset),
        )
        db.add(run)
        db.flush()

        passed = failed = skipped = flaky = 0
        for tc in test_cases:
            chosen = random.choices(statuses, weights=weights)[0]
            result = models.TestResult(
                run_id       = run.id,
                test_case_id = tc.id,
                status       = chosen,
                duration_ms  = random.randint(800, 12000),
                retry_count  = 1 if chosen == models.TestStatus.FLAKY else 0,
            )
            db.add(result)
            if chosen == models.TestStatus.PASSED:  passed  += 1
            if chosen == models.TestStatus.FAILED:  failed  += 1
            if chosen == models.TestStatus.SKIPPED: skipped += 1
            if chosen == models.TestStatus.FLAKY:   flaky   += 1

        total = len(test_cases)
        run.total_tests   = total
        run.passed_tests  = passed
        run.failed_tests  = failed
        run.skipped_tests = skipped
        run.flaky_tests   = flaky
        run.finished_at   = run.started_at + timedelta(seconds=random.randint(60, 480))
        run.duration_ms   = random.randint(60000, 480000)

# ─── Accessibility Reports ───────────────────────────────
pages = ["/login", "/register", "/dashboard", "/checkout", "/products"]
for page in pages:
    v = random.randint(0, 8)
    p = random.randint(30, 80)
    ar = models.AccessibilityReport(
        project_id       = projects[0].id,
        page_url         = f"https://shop.demo.com{page}",
        wcag_level       = models.WCAGLevel.AA,
        violations_count = v,
        passes_count     = p,
    )
    db.add(ar)

db.commit()
db.close()
print("✅ Seed completado exitosamente.")
print("   - 3 proyectos")
print("   - 5 suites de prueba")
print("   - 10 casos de prueba")
print("   - 28 ejecuciones (14 días × 2 navegadores)")
print("   - 5 reportes de accesibilidad")
