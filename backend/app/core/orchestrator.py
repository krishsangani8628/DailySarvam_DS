# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""Central action orchestrator: coordinates plan, approval gates, outbox, and evidence."""

from typing import Any

from sqlalchemy.ext.asyncio import AsyncSession

from ..db.models.execution import ActionApproval, ActionEvent, ActionPlan, ActionRequest, ActionStep
from .action_router import route_intent
from .observability import new_id
from .outbox import enqueue_outbox_event
from .risk_policy import RiskClass, requires_explicit_approval


async def create_action_request_plan(
    session: AsyncSession,
    *,
    workspace_id: str,
    intent: str,
    input_payload: dict[str, Any],
    action_type: str = "prepare_action_plan",
    intake_item_id: str | None = None,
    conversation_id: str | None = None,
) -> ActionRequest:
    routed = route_intent(intent, action_type)
    risk = routed["risk_class"]
    needs_approval = requires_explicit_approval(RiskClass(risk))
    req = ActionRequest(
        workspace_id=workspace_id,
        conversation_id=conversation_id,
        intake_item_id=intake_item_id,
        intent=routed["intent"],
        risk_class=risk,
        status="WAITING_APPROVAL" if needs_approval else "PREPARING",
        input_json=input_payload,
        correlation_id=new_id("cor"),
    )
    session.add(req)
    await session.flush()

    session.add(
        ActionPlan(
            workspace_id=workspace_id,
            action_request_id=req.id,
            steps_json=[{"step": 1, "module": routed["module"], "action": action_type}],
        )
    )
    session.add(
        ActionStep(
            workspace_id=workspace_id,
            action_request_id=req.id,
            step_order=1,
            adapter_name=routed["module"],
            status="WAITING_APPROVAL" if needs_approval else "READY",
            input_json=input_payload,
        )
    )
    if needs_approval:
        session.add(
            ActionApproval(
                workspace_id=workspace_id,
                action_request_id=req.id,
                risk_class=risk,
                scope=f"action:{req.id}:{action_type}",
                summary=f"Approval required for {routed['intent']} ({risk})",
                status="PENDING",
            )
        )
    else:
        await enqueue_outbox_event(
            session,
            workspace_id=workspace_id,
            event_type="action.ready",
            aggregate_type="action_request",
            aggregate_id=req.id,
            payload={"module": routed["module"], "intent": routed["intent"]},
        )

    session.add(
        ActionEvent(
            workspace_id=workspace_id,
            action_request_id=req.id,
            event_type="CREATED",
            payload_json={"risk_class": risk, "module": routed["module"]},
        )
    )
    await session.commit()
    return req
