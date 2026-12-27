# Copyright (c) 2026 Krish Sangani.
# Project: DailySarvam
# Original Repository: https://github.com/krishsangani8628/DailySarvam_DS
# See the root LICENSE file for applicable terms.
"""DAG cycle check and schedule conflict verification for execution plans."""

from ...core.errors import ConflictError


def validate_acyclic_dependencies(edges: list[tuple[str, str]]) -> None:
    adj: dict[str, list[str]] = {}
    for src, dst in edges:
        adj.setdefault(src, []).append(dst)

    visiting: set[str] = set()
    visited: set[str] = set()

    def dfs(node: str) -> None:
        if node in visited:
            return
        if node in visiting:
            raise ConflictError("DEPENDENCY_CYCLE", f"Execution plan contains a cycle involving '{node}'.")
        visiting.add(node)
        for nxt in adj.get(node, []):
            dfs(nxt)
        visiting.remove(node)
        visited.add(node)

    for node in list(adj.keys()):
        dfs(node)

