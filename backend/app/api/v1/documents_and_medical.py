# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Documents, Document AI async jobs, and Medical report comparison (Section 6.8 & 7.9).

Strict clinical safety boundary:
- Never diagnoses, prescribes, modifies medication, or triages emergencies as AI.
- Compares ONLY like-for-like tests with compatible units; incompatible units are flagged.
"""

from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ...config import Settings, get_settings
from ...core.errors import BlockedIntegrationError
from ...core.permissions import ActorContext, assert_workspace_access
from ...db.models.documents import (
    DoctorQuestion,
    Document,
    DocumentJob,
    MedicalObservation,
    MedicalReport,
    MedicalReportComparison,
)
from ...dependencies import db_session_dep, require_actor

docs_router = APIRouter(prefix="/documents", tags=["documents"])
medical_router = APIRouter(prefix="/medical", tags=["medical"])


class DocumentUploadMetaIn(BaseModel):
    filename: str = Field(min_length=1, max_length=240)
    mime_type: str = "application/pdf"
    document_type: str = "medical_report"
    is_sensitive_medical: bool = False


class ObservationIn(BaseModel):
    page_number: int = Field(default=1, ge=1)
    raw_label: str
    normalized_test_code: str | None = None
    observed_date: str
    numeric_value: float | None = None
    raw_value: str
    unit: str = ""
    reference_range: str = ""


class MedicalReportCreateIn(BaseModel):
    document_id: str
    patient_label: str = "Self"
    lab_name: str | None = None
    report_date: str
    observations: list[ObservationIn] = Field(default_factory=list)


class CompareReportsIn(BaseModel):
    report_ids: list[str] = Field(min_length=2)


@docs_router.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_document_metadata(
    body: DocumentUploadMetaIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    doc = Document(
        workspace_id=actor.workspace_id,
        owner_actor_id=actor.actor_id,
        filename=body.filename,
        mime_type=body.mime_type,
        document_type=body.document_type,
        storage_object_key=f"private/{actor.workspace_id}/{body.filename}",
        is_sensitive_medical=body.is_sensitive_medical,
    )
    session.add(doc)
    await session.commit()
    return {"document_id": doc.id, "storage_object_key": doc.storage_object_key}


@docs_router.post("/{document_id}/extract")
async def start_document_extract(
    document_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    doc = (await session.execute(select(Document).where(Document.id == document_id))).scalar_one_or_none()
    if doc is None:
        raise HTTPException(status_code=404, detail="DOCUMENT_NOT_FOUND")
    assert_workspace_access(actor, doc.workspace_id)
    job = DocumentJob(
        workspace_id=actor.workspace_id,
        document_id=doc.id,
        job_kind="extract",
        status="QUEUED",
    )
    session.add(job)
    await session.commit()
    return {"job_id": job.id, "document_id": doc.id, "status": job.status}


@docs_router.get("/{document_id}/status")
async def document_status(
    document_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    doc = (await session.execute(select(Document).where(Document.id == document_id))).scalar_one_or_none()
    if doc is None:
        raise HTTPException(status_code=404, detail="DOCUMENT_NOT_FOUND")
    assert_workspace_access(actor, doc.workspace_id)
    jobs = (await session.execute(select(DocumentJob).where(DocumentJob.document_id == doc.id))).scalars().all()
    return {"document_id": doc.id, "jobs": [{"id": j.id, "kind": j.job_kind, "status": j.status} for j in jobs]}


@medical_router.post("/reports", status_code=status.HTTP_201_CREATED)
async def create_medical_report(
    body: MedicalReportCreateIn,
    actor: ActorContext = Depends(require_actor),
    settings: Settings = Depends(get_settings),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    if not settings.ENABLE_MEDICAL_MODULE:
        raise BlockedIntegrationError("medical_module", "Medical module disabled")
    doc = (await session.execute(select(Document).where(Document.id == body.document_id))).scalar_one_or_none()
    if doc is None:
        raise HTTPException(status_code=404, detail="DOCUMENT_NOT_FOUND")
    assert_workspace_access(actor, doc.workspace_id)

    rep = MedicalReport(
        workspace_id=actor.workspace_id,
        document_id=doc.id,
        patient_label=body.patient_label,
        lab_name=body.lab_name,
        report_date=body.report_date,
    )
    session.add(rep)
    await session.flush()

    for obs in body.observations:
        session.add(
            MedicalObservation(
                workspace_id=actor.workspace_id,
                medical_report_id=rep.id,
                source_document_id=doc.id,
                page_number=obs.page_number,
                raw_label=obs.raw_label,
                normalized_test_code=(obs.normalized_test_code or obs.raw_label).strip().upper(),
                observed_date=obs.observed_date,
                numeric_value=obs.numeric_value,
                raw_value=obs.raw_value,
                unit=obs.unit.strip(),
                reference_range=obs.reference_range,
            )
        )
    await session.commit()
    return {"report_id": rep.id, "observations_count": len(body.observations)}


@medical_router.post("/reports/compare")
async def compare_medical_reports(
    body: CompareReportsIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    reps = (
        await session.execute(
            select(MedicalReport).where(
                MedicalReport.id.in_(body.report_ids),
                MedicalReport.workspace_id == actor.workspace_id,
            )
        )
    ).scalars().all()
    if len(reps) < 2:
        raise HTTPException(status_code=404, detail="REPORTS_NOT_FOUND")

    obs_rows = (
        await session.execute(
            select(MedicalObservation)
            .where(MedicalObservation.medical_report_id.in_([r.id for r in reps]))
            .order_by(MedicalObservation.observed_date)
        )
    ).scalars().all()

    by_code: dict[str, list[MedicalObservation]] = {}
    for o in obs_rows:
        code = o.normalized_test_code or o.raw_label.upper()
        by_code.setdefault(code, []).append(o)

    comparisons: list[dict[str, Any]] = []
    incompatible_flags: list[dict[str, Any]] = []
    questions: list[str] = []

    for code, entries in by_code.items():
        if len(entries) < 2:
            continue
        units = {e.unit.lower() for e in entries}
        if len(units) > 1:
            incompatible_flags.append({
                "test_code": code,
                "reason": "INCOMPATIBLE_UNITS",
                "units_seen": sorted(units),
                "source_pages": [e.page_number for e in entries],
            })
            questions.append(
                f"For {code}, two different units were used ({', '.join(sorted(units))}); could you help compare them accurately?"
            )
            continue

        first, last = entries[0], entries[-1]
        delta = (
            round(last.numeric_value - first.numeric_value, 3)
            if first.numeric_value is not None and last.numeric_value is not None
            else None
        )
        comparisons.append({
            "test_code": code,
            "unit": first.unit,
            "timeline": [
                {
                    "date": e.observed_date,
                    "value": e.raw_value,
                    "reference_range": e.reference_range,
                    "source_document_id": e.source_document_id,
                    "page": e.page_number,
                }
                for e in entries
            ],
            "delta": delta,
        })
        if delta is not None and delta != 0:
            questions.append(
                f"My {code} changed from {first.raw_value} ({first.observed_date}) to {last.raw_value} ({last.observed_date}); what does this trend mean for my next step?"
            )

    explanation = (
        "Facts extracted from uploaded reports with source page provenance. "
        "This comparison does not provide a medical diagnosis or treatment advice; please review with a qualified clinician."
    )
    comp = MedicalReportComparison(
        workspace_id=actor.workspace_id,
        report_ids_json=[r.id for r in reps],
        comparisons_json=comparisons,
        incompatible_flags_json=incompatible_flags,
        plain_explanation=explanation,
    )
    session.add(comp)
    await session.flush()
    for q_text in questions:
        session.add(DoctorQuestion(workspace_id=actor.workspace_id, comparison_id=comp.id, question_text=q_text))
    await session.commit()

    return {
        "comparison_id": comp.id,
        "comparisons": comparisons,
        "incompatible_flags": incompatible_flags,
        "doctor_questions": questions,
        "disclaimer": explanation,
    }


@medical_router.get("/history")
async def medical_history(
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> list[dict[str, Any]]:
    reps = (
        await session.execute(select(MedicalReport).where(MedicalReport.workspace_id == actor.workspace_id))
    ).scalars().all()
    return [{"id": r.id, "patient_label": r.patient_label, "report_date": r.report_date} for r in reps]

