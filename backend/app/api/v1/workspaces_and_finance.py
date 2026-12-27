# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Workspaces, Family, Business, Finance, Commitments, Followups, Learning, and Reports routes."""

from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ...core.permissions import ActorContext, assert_action_authorized, assert_workspace_access
from ...db.models.identity import Workspace
from ...db.models.operations import Followup, Report
from ...db.models.workspace_domains import (
    RFQ,
    Commitment,
    Expense,
    LearningAttempt,
    LearningGoal,
    LearningSession,
    PurchaseRequest,
    SavingsGoal,
    Supplier,
    SupplierQuote,
    Task,
)
from ...dependencies import db_session_dep, require_actor

workspaces_router = APIRouter(tags=["workspaces-family-business"])
finance_router = APIRouter(tags=["finance-commitments-learning-reports"])


class FamilyTaskIn(BaseModel):
    title: str = Field(min_length=1, max_length=240)
    assigned_member: str | None = None
    due_at: datetime | None = None


class SupplierIn(BaseModel):
    name: str = Field(min_length=1, max_length=180)
    category: str = "general"


class RfqIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    items: list[dict[str, Any]] = Field(default_factory=list)


class SupplierQuoteIn(BaseModel):
    rfq_id: str
    supplier_id: str
    line_items: list[dict[str, Any]] = Field(default_factory=list)
    total_paise: int = Field(gt=0)


class PurchaseOrderPrepareIn(BaseModel):
    supplier_quote_id: str
    total_paise: int = Field(gt=0)


class PurchaseOrderApproveIn(BaseModel):
    approved: bool = False


class ExpenseIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    category: str = "other"
    amount_paise: int = Field(gt=0)


class SavingsGoalIn(BaseModel):
    title: str
    target_paise: int = Field(gt=0)
    baseline_paise: int | None = None
    actual_paid_paise: int | None = None
    evidence_ref: str | None = None


class CommitmentIn(BaseModel):
    what: str
    promised_by: str
    owner: str
    related_entity: str | None = None
    due_at: datetime | None = None
    amount_inr: int | None = None


class LearningGoalIn(BaseModel):
    topic: str
    level: str = "beginner"
    language: str = "gu"


class LearningAnswerIn(BaseModel):
    session_id: str
    answer_text: str


class ReportCreateIn(BaseModel):
    title: str
    action_request_id: str | None = None
    batch_id: str | None = None
    summary_data: dict[str, Any] = Field(default_factory=dict)


@workspaces_router.get("/workspaces")
async def list_workspaces(
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> list[dict[str, Any]]:
    ws = (await session.execute(select(Workspace).where(Workspace.id == actor.workspace_id))).scalar_one_or_none()
    return [{"id": ws.id, "kind": ws.kind, "name": ws.name}] if ws else []


@workspaces_router.get("/family/dashboard")
async def family_dashboard(
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    tasks = (await session.execute(select(Task).where(Task.workspace_id == actor.workspace_id))).scalars().all()
    return {"workspace_id": actor.workspace_id, "tasks": [{"id": t.id, "title": t.title, "assigned_member": t.assigned_member, "status": t.status} for t in tasks]}


@workspaces_router.post("/family/tasks", status_code=status.HTTP_201_CREATED)
async def create_family_task(
    body: FamilyTaskIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    t = Task(workspace_id=actor.workspace_id, title=body.title, assigned_member=body.assigned_member, due_at=body.due_at)
    session.add(t)
    await session.commit()
    return {"task_id": t.id, "title": t.title, "status": t.status}


@workspaces_router.post("/business/suppliers", status_code=status.HTTP_201_CREATED)
async def add_supplier(
    body: SupplierIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    sup = Supplier(workspace_id=actor.workspace_id, name=body.name, category=body.category)
    session.add(sup)
    await session.commit()
    return {"supplier_id": sup.id, "name": sup.name}


@workspaces_router.post("/business/rfq", status_code=status.HTTP_201_CREATED)
async def create_rfq(
    body: RfqIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    rfq = RFQ(workspace_id=actor.workspace_id, title=body.title, items_json=body.items)
    session.add(rfq)
    await session.commit()
    return {"rfq_id": rfq.id, "status": rfq.status}


@workspaces_router.post("/business/quotes", status_code=status.HTTP_201_CREATED)
async def add_supplier_quote(
    body: SupplierQuoteIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    q = SupplierQuote(
        workspace_id=actor.workspace_id,
        rfq_id=body.rfq_id,
        supplier_id=body.supplier_id,
        line_items_json=body.line_items,
        total_paise=body.total_paise,
    )
    session.add(q)
    await session.commit()
    return {"quote_id": q.id, "total_paise": q.total_paise}


@workspaces_router.get("/business/quotes/compare")
async def compare_supplier_quotes(
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> list[dict[str, Any]]:
    rows = (
        await session.execute(
            select(SupplierQuote).where(SupplierQuote.workspace_id == actor.workspace_id).order_by(SupplierQuote.total_paise)
        )
    ).scalars().all()
    return [{"quote_id": r.id, "supplier_id": r.supplier_id, "total_paise": r.total_paise} for r in rows]


@workspaces_router.post("/business/orders/prepare", status_code=status.HTTP_201_CREATED)
async def prepare_purchase_order(
    body: PurchaseOrderPrepareIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    po = PurchaseRequest(
        workspace_id=actor.workspace_id,
        supplier_quote_id=body.supplier_quote_id,
        total_paise=body.total_paise,
        status="PREPARED",
    )
    session.add(po)
    await session.commit()
    return {"order_id": po.id, "status": po.status}


@workspaces_router.post("/business/orders/{order_id}/approve")
async def approve_purchase_order(
    order_id: str,
    body: PurchaseOrderApproveIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    po = (await session.execute(select(PurchaseRequest).where(PurchaseRequest.id == order_id))).scalar_one_or_none()
    if po is None:
        raise HTTPException(status_code=404, detail="ORDER_NOT_FOUND")
    assert_workspace_access(actor, po.workspace_id)
    assert_action_authorized(
        actor=actor,
        resource_workspace_id=po.workspace_id,
        action_type="place_purchase_order",
        approved=body.approved,
    )
    po.status = "APPROVED"
    await session.commit()
    return {"order_id": po.id, "status": po.status}


@finance_router.post("/finance/expenses", status_code=status.HTTP_201_CREATED)
async def add_expense(
    body: ExpenseIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    exp = Expense(
        workspace_id=actor.workspace_id,
        title=body.title,
        category=body.category,
        amount_paise=body.amount_paise,
        recorded_at=datetime.now(timezone.utc),
    )
    session.add(exp)
    await session.commit()
    return {"expense_id": exp.id, "amount_paise": exp.amount_paise}


@finance_router.get("/finance/expenses")
async def list_expenses(
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> list[dict[str, Any]]:
    rows = (await session.execute(select(Expense).where(Expense.workspace_id == actor.workspace_id))).scalars().all()
    return [{"id": r.id, "title": r.title, "category": r.category, "amount_paise": r.amount_paise} for r in rows]


@finance_router.post("/finance/budgets", status_code=status.HTTP_201_CREATED)
async def add_savings_or_budget(
    body: SavingsGoalIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    # Savings claim requires baseline, actual paid, and evidence ref (Section 6.11).
    verified_saved = 0
    if (
        body.baseline_paise is not None
        and body.actual_paid_paise is not None
        and body.evidence_ref
        and body.baseline_paise > body.actual_paid_paise
    ):
        verified_saved = body.baseline_paise - body.actual_paid_paise
    sg = SavingsGoal(
        workspace_id=actor.workspace_id,
        title=body.title,
        target_paise=body.target_paise,
        baseline_paise=body.baseline_paise,
        actual_paid_paise=body.actual_paid_paise,
        verified_saved_paise=verified_saved,
        evidence_ref=body.evidence_ref,
    )
    session.add(sg)
    await session.commit()
    return {"savings_goal_id": sg.id, "verified_saved_paise": sg.verified_saved_paise}


@finance_router.get("/finance/savings")
async def get_savings_summary(
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    goals = (await session.execute(select(SavingsGoal).where(SavingsGoal.workspace_id == actor.workspace_id))).scalars().all()
    return {
        "total_verified_saved_paise": sum(g.verified_saved_paise for g in goals),
        "goals": [{"id": g.id, "title": g.title, "verified_saved_paise": g.verified_saved_paise, "evidence_ref": g.evidence_ref} for g in goals],
    }


@finance_router.post("/commitments", status_code=status.HTTP_201_CREATED)
async def create_commitment(
    body: CommitmentIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    c = Commitment(
        workspace_id=actor.workspace_id,
        what=body.what,
        promised_by=body.promised_by,
        owner=body.owner,
        related_entity=body.related_entity,
        due_at=body.due_at,
        amount_inr=body.amount_inr,
    )
    session.add(c)
    await session.flush()
    if body.due_at:
        session.add(Followup(workspace_id=actor.workspace_id, commitment_id=c.id, due_at=body.due_at))
    await session.commit()
    return {"commitment_id": c.id, "status": c.status}


@finance_router.get("/commitments")
async def list_commitments(
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> list[dict[str, Any]]:
    rows = (await session.execute(select(Commitment).where(Commitment.workspace_id == actor.workspace_id))).scalars().all()
    return [{"id": r.id, "what": r.what, "promised_by": r.promised_by, "status": r.status} for r in rows]


@finance_router.get("/followups/due")
async def due_followups(
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> list[dict[str, Any]]:
    rows = (
        await session.execute(
            select(Followup).where(Followup.workspace_id == actor.workspace_id, Followup.status == "DUE")
        )
    ).scalars().all()
    return [{"id": r.id, "commitment_id": r.commitment_id, "due_at": r.due_at.isoformat(), "status": r.status} for r in rows]


@finance_router.post("/followups/{followup_id}/complete")
async def complete_followup(
    followup_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, str]:
    f = (await session.execute(select(Followup).where(Followup.id == followup_id))).scalar_one_or_none()
    if f is None:
        raise HTTPException(status_code=404, detail="FOLLOWUP_NOT_FOUND")
    assert_workspace_access(actor, f.workspace_id)
    f.status = "COMPLETED"
    await session.commit()
    return {"status": f.status}


@finance_router.post("/learning/goals", status_code=status.HTTP_201_CREATED)
async def create_learning_goal(
    body: LearningGoalIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    g = LearningGoal(workspace_id=actor.workspace_id, topic=body.topic, level=body.level, language=body.language)
    session.add(g)
    await session.flush()
    ls = LearningSession(workspace_id=actor.workspace_id, goal_id=g.id, lesson_prompt=f"Practice speaking about: {body.topic}")
    session.add(ls)
    await session.commit()
    return {"goal_id": g.id, "session_id": ls.id, "lesson_prompt": ls.lesson_prompt}


@finance_router.post("/learning/answers", status_code=status.HTTP_201_CREATED)
async def submit_learning_answer(
    body: LearningAnswerIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    ls = (await session.execute(select(LearningSession).where(LearningSession.id == body.session_id))).scalar_one_or_none()
    if ls is None:
        raise HTTPException(status_code=404, detail="LEARNING_SESSION_NOT_FOUND")
    assert_workspace_access(actor, ls.workspace_id)
    score = min(100, max(40, len(body.answer_text.split()) * 10))
    att = LearningAttempt(
        workspace_id=actor.workspace_id,
        session_id=ls.id,
        answer_text=body.answer_text,
        feedback_text="Clear attempt; practice keeping key figures explicit.",
        score=score,
    )
    session.add(att)
    await session.commit()
    return {"attempt_id": att.id, "score": score, "feedback": att.feedback_text}


@finance_router.post("/reports", status_code=status.HTTP_201_CREATED)
async def generate_report(
    body: ReportCreateIn,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    html = f"<!doctype html><html><body><h1>{body.title}</h1><pre>{body.summary_data}</pre></body></html>"
    rep = Report(
        workspace_id=actor.workspace_id,
        action_request_id=body.action_request_id,
        batch_id=body.batch_id,
        title=body.title,
        report_json=body.summary_data,
        html_content=html,
    )
    session.add(rep)
    await session.commit()
    return {"report_id": rep.id, "title": rep.title, "html": html}


@finance_router.get("/reports/{report_id}")
async def get_report(
    report_id: str,
    actor: ActorContext = Depends(require_actor),
    session: AsyncSession = Depends(db_session_dep),
) -> dict[str, Any]:
    rep = (await session.execute(select(Report).where(Report.id == report_id))).scalar_one_or_none()
    if rep is None:
        raise HTTPException(status_code=404, detail="REPORT_NOT_FOUND")
    assert_workspace_access(actor, rep.workspace_id)
    return {"report_id": rep.id, "title": rep.title, "report_json": rep.report_json, "html_content": rep.html_content}
