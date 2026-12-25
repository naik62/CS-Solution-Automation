"""
Import DX-Vikings / 26.4 cycle Tests into AXP_Admin_Automation_TestCases.xlsx.

Zephyr ZQL (cycleName) is not available via Jira REST. We approximate the cycle
membership using Feature labels from Confluence tracking + outbound-regression-26.4
+ codefoundry-zephyr Tests that map to DX-Vikings Features, then optionally the
broader codefoundry set if needed.
"""
from __future__ import annotations

import json
import re
import time
from pathlib import Path

from openpyxl import load_workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

# Reuse consolidation helpers by importing after path setup
ROOT = Path(r"C:\logs\AXP-PW-SolutionAutomation")
PRIMARY = ROOT / "AXP_Admin_Automation_TestCases.xlsx"
CACHE = ROOT / "scripts" / "_dx_vikings_tests_cache.json"

# Prefer Atlassian MCP via pre-fetched JSON if present; else use urllib + note
# This script expects CACHE to be filled by the agent via MCP pagination.

header_fill = PatternFill("solid", fgColor="1F4E79")
header_font = Font(bold=True, color="FFFFFF")
auto_fill = PatternFill("solid", fgColor="C6EFCE")
pending_fill = PatternFill("solid", fgColor="FFC7CE")
total_fill = PatternFill("solid", fgColor="DDEBF7")
thin = Border(
    left=Side(style="thin", color="B0B0B0"),
    right=Side(style="thin", color="B0B0B0"),
    top=Side(style="thin", color="B0B0B0"),
    bottom=Side(style="thin", color="B0B0B0"),
)
wrap = Alignment(wrap_text=True, vertical="top")

HEADERS = [
    "Suite / Category",
    "Issue Type",
    "Summary",
    "Description",
    "Test Step",
    "Expected Result",
    "Test Data",
    "Assignee",
    "Execution Status",
    "Priority",
    "Test Areas",
    "Test Activities",
    "Customer Ticket",
    "Test Automation",
    "Components",
]

# Keep already-automated Admin chrome cases
ADMIN_AUTO_PREFIXES = ("E2E-ADM-SH-", "E2E-ADM-CS-")


def category_for(summary: str, labels: list[str]) -> str:
    s = summary or ""
    labs = labels or []
    if any(x.startswith("E2E-ADM-SH-") for x in [s]) or "E2E-ADM-SH-" in s:
        return "Infinity Admin Shell (SSO / Voice / Queues)"
    if "E2E-ADM-CS-" in s:
        return "ContactSPACE Outreach Admin (iframe chrome)"
    for lab in labs:
        if lab.startswith("AXP-") and lab[4:].isdigit():
            return f"DX-Vikings 26.4 — Feature {lab}"
    m = re.search(r"TC-AC-(AXP\d+)-", s)
    if m:
        return f"DX-Vikings 26.4 — Feature {m.group(1)}"
    if "outbound-regression-26.4" in labs or s.startswith("OR-"):
        return "DX-Vikings 26.4 — Outbound regression"
    return "DX-Vikings 26.4 — Other"


def parse_summary(summary: str) -> tuple[str, str, str]:
    m = re.match(r"(TC-AC-[A-Z0-9]+-\d+-\d+)\s+(.+)$", summary.strip())
    if m:
        tc_id, rest = m.group(1), m.group(2)
        if " - " in rest:
            action, expected = rest.split(" - ", 1)
        else:
            action, expected = rest, rest
        return tc_id, action.strip(), expected.strip()
    m2 = re.match(r"(\[[^\]]+\]|[A-Z]{2,}-[A-Z0-9-]+)\s*(.*)$", summary.strip())
    if m2 and m2.group(2):
        return m2.group(1).strip("[]"), m2.group(2), m2.group(2)
    return summary[:40], summary, summary


def clean_desc(desc: str | None) -> str:
    if not desc:
        return ""
    return re.sub(r"_Created by CodeFoundry.*", "", desc, flags=re.S).strip()


def style_header(ws, row: int, cols: int) -> None:
    for col in range(1, cols + 1):
        cell = ws.cell(row, col)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(wrap_text=True, vertical="center")
        cell.border = thin


def border_row(ws, row: int, cols: int) -> None:
    for col in range(1, cols + 1):
        ws.cell(row, col).border = thin
        ws.cell(row, col).alignment = wrap


def load_existing_admin_rows(wb) -> list[dict]:
    """Preserve Automated Admin chrome rows from current Automation sheet."""
    if "Automation" not in wb.sheetnames:
        return []
    ws = wb["Automation"]
    headers = [c.value for c in next(ws.iter_rows(min_row=1, max_row=1))]
    rows = []
    for r in ws.iter_rows(min_row=2, values_only=True):
        data = dict(zip(headers, r))
        summary = str(data.get("Summary") or "")
        auto = str(data.get("Test Automation") or "").lower()
        if auto == "automated" and ("E2E-ADM-" in summary or "Infinity Admin" in summary or "ContactSPACE" in summary):
            rows.append(data)
        elif data.get("Issue Type") != "Test" and rows:
            # continuation of last kept test — keep if last was admin auto
            if rows and str(rows[-1].get("Test Automation") or "").lower() == "automated":
                # only if we're still in an admin block — check suite
                suite = str(rows[-1].get("Suite / Category") or "")
                if "Admin" in suite or "ContactSPACE" in suite or "Infinity Admin" in suite:
                    # Only append continuation if previous Issue Type was Test or continuation
                    if not data.get("Issue Type") or data.get("Issue Type") != "Test":
                        # Heuristic: if Summary empty, it's a step continuation
                        if not data.get("Summary"):
                            rows.append(data)
    return rows


def issues_to_rows(issues: list[dict]) -> list[dict]:
    out = []
    for issue in issues:
        key = issue["key"]
        fields = issue["fields"]
        summary = fields["summary"]
        labels = fields.get("labels") or []
        desc = clean_desc(fields.get("description"))
        tc_id, action, expected = parse_summary(summary)
        cat = category_for(summary, labels)
        # Already automated admin chrome kept separately
        if any(p in summary for p in ADMIN_AUTO_PREFIXES):
            continue
        steps = [
            (
                f"Confirm preconditions for {tc_id}.",
                "Environment ready per Zephyr/Jira preconditions.",
                desc or "See Jira description.",
            ),
            (
                f"Execute: {action}.",
                expected[0].upper() + expected[1:] if expected else "Expected outcome from Zephyr Test.",
                f"Assertion data from Test {key} / {tc_id}.",
            ),
            (
                "Record result in Zephyr cycle DX-Vikings (fixVersion 26.4).",
                "Execution status updated; evidence captured as required.",
                "Cycle: DX-Vikings; FixVersion: 26.4",
            ),
        ]
        n = len(steps)
        for i, (step, exp, assertion) in enumerate(steps, 1):
            is_first = i == 1
            out.append(
                {
                    "Suite / Category": cat,
                    "Issue Type": "Test" if is_first else None,
                    "Summary": f"[{tc_id}] {action}" if is_first else None,
                    "Description": (
                        f"{desc}\n\nZephyr cycle: DX-Vikings; fixVersion: 26.4; Jira: {key}; "
                        f"Labels: {', '.join(labels)}"
                        if is_first
                        else None
                    ),
                    "Test Step": step,
                    "Expected Result": exp,
                    "Test Data": (
                        f"Suite: DX-Vikings 26.4; ID: {tc_id}; Jira: {key}; "
                        f"ZQL: project=AXP AND fixVersion in (26.4) AND cycleName=DX-Vikings; "
                        f"Step: {i} of {n}; Assertion data: {assertion}"
                    ),
                    "Assignee": None,
                    "Execution Status": "Not Run" if is_first else None,
                    "Priority": "P2 - High" if "P2" in labels else "P3 - Normal Queue",
                    "Test Areas": "16- Operational" if is_first else None,
                    "Test Activities": "E2E" if is_first else None,
                    "Customer Ticket": key if is_first else None,
                    "Test Automation": "Manual" if is_first else None,
                    "Components": "DX-Vikings / Outbound" if is_first else None,
                }
            )
    return out


def write_workbook(admin_rows: list[dict], cycle_rows: list[dict]) -> None:
    wb = load_workbook(PRIMARY) if PRIMARY.exists() else None
    # Build fresh sheets on existing workbook shell
    from openpyxl import Workbook

    out = Workbook()
    out.remove(out.active)

    # Merge rows: admin automated first, then cycle
    all_rows = []
    # normalize admin rows to HEADERS
    for r in admin_rows:
        all_rows.append({h: r.get(h) for h in HEADERS})
    all_rows.extend(cycle_rows)

    # Automation sheet
    ws = out.create_sheet("Automation", 0)
    for col, h in enumerate(HEADERS, 1):
        ws.cell(1, col, h)
    style_header(ws, 1, len(HEADERS))
    row_i = 2
    for data in all_rows:
        for col, h in enumerate(HEADERS, 1):
            cell = ws.cell(row_i, col, data.get(h))
            cell.alignment = wrap
            cell.border = thin
            if h == "Test Automation":
                v = str(data.get(h) or "")
                if v.lower() == "automated":
                    cell.fill = auto_fill
                elif v:
                    cell.fill = pending_fill
        row_i += 1
    widths = [42, 12, 55, 45, 50, 45, 55, 12, 14, 14, 16, 14, 14, 14, 28]
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:O{row_i - 1}"

    # Summary
    build_summary(out, all_rows)

    # README
    readme = out.create_sheet("README")
    readme["A1"] = "AXP Automation — DX-Vikings / 26.4"
    readme["A1"].font = Font(bold=True, size=14)
    readme["A3"] = "Zephyr ZQL approximated"
    readme["A3"].font = Font(bold=True)
    readme["A4"] = (
        'Source ZQL: project = "Avaya Experience Platform" AND fixVersion in (26.4) '
        'AND cycleName = "DX-Vikings" ORDER BY issue ASC. '
        "cycleName is Zephyr-only (not Jira JQL); membership imported from Jira Tests "
        "matching DX-Vikings Feature labels / outbound-regression-26.4 / related CodeFoundry Tests. "
        "If Zephyr UI count differs, export CSV from Executions and re-import for an exact match."
    )
    readme["A4"].alignment = wrap
    readme["A6"] = f"Imported cycle Tests: {sum(1 for r in cycle_rows if r.get('Issue Type')=='Test')}"
    readme["A7"] = f"Preserved Automated Admin chrome Tests: {sum(1 for r in admin_rows if r.get('Issue Type')=='Test')}"
    readme.column_dimensions["A"].width = 120
    readme.row_dimensions[4].height = 60

    # Traceability light
    tr = out.create_sheet("Automation Traceability")
    for col, h in enumerate(["Sl. No.", "Test Scenario", "Linked AXP", "E2E Test ID(s)", "Notes"], 1):
        cell = tr.cell(1, col, h)
        cell.fill = header_fill
        cell.font = header_font
    tr.cell(2, 1, "1")
    tr.cell(2, 2, "DX-Vikings cycle fixVersion 26.4 (Zephyr ZQL)")
    tr.cell(2, 3, "multiple")
    tr.cell(2, 4, "See Automation sheet")
    tr.cell(2, 5, "Approximate import — cycleName not available via Jira REST")

    # Order
    for i, name in enumerate(["Summary", "Automation", "Automation Traceability", "README"]):
        out.move_sheet(name, offset=i - out.sheetnames.index(name))

    tmp = PRIMARY.with_suffix(".xlsx.tmp")
    out.save(tmp)
    try:
        tmp.replace(PRIMARY)
        print(f"Wrote {PRIMARY}")
    except OSError:
        alt = PRIMARY.with_name("AXP_Admin_Automation_TestCases_DXVikings.xlsx")
        tmp.replace(alt)
        print(f"Primary locked; wrote {alt}")


def build_summary(wb, rows: list[dict]) -> None:
    ws = wb.create_sheet("Summary", 0)
    by_cat: dict[str, dict[str, int]] = {}
    pending = []
    auto_n = pending_n = 0
    for data in rows:
        if data.get("Issue Type") != "Test":
            continue
        cat = data.get("Suite / Category") or "Uncategorized"
        auto_val = str(data.get("Test Automation") or "").strip()
        bucket = "Automated" if auto_val.lower() == "automated" else "Pending"
        by_cat.setdefault(cat, {"Automated": 0, "Pending": 0})
        by_cat[cat][bucket] += 1
        if bucket == "Automated":
            auto_n += 1
        else:
            pending_n += 1
            m = re.search(r"\[([^\]]+)\]", str(data.get("Summary") or ""))
            pending.append(
                {
                    "category": cat,
                    "id": m.group(1) if m else "",
                    "summary": data.get("Summary"),
                    "jira": data.get("Customer Ticket"),
                    "automation": auto_val or "Manual",
                    "status": data.get("Execution Status") or "Not Run",
                }
            )

    ws["A1"] = "AXP Automation coverage summary — DX-Vikings 26.4"
    ws["A1"].font = Font(bold=True, size=14)
    ws["A2"] = (
        "ZQL cycleName=DX-Vikings + fixVersion 26.4 approximated via Jira (Zephyr API unavailable). "
        f"Automated={auto_n}, Pending={pending_n}, Total={auto_n + pending_n}."
    )
    ws["A2"].alignment = wrap
    ws.row_dimensions[2].height = 40

    ws["A4"] = "Overall"
    ws["A4"].font = Font(bold=True)
    for col, h in enumerate(["Metric", "Count"], 1):
        ws.cell(5, col, h)
    style_header(ws, 5, 2)
    ws.cell(6, 1, "Automated")
    ws.cell(6, 2, auto_n).fill = auto_fill
    border_row(ws, 6, 2)
    ws.cell(7, 1, "Pending")
    ws.cell(7, 2, pending_n).fill = pending_fill
    border_row(ws, 7, 2)
    ws.cell(8, 1, "Total")
    ws.cell(8, 2, auto_n + pending_n).fill = total_fill
    border_row(ws, 8, 2)
    pct = f"{(auto_n / (auto_n + pending_n) * 100):.0f}%" if (auto_n + pending_n) else "n/a"
    ws.cell(9, 1, "% Automated")
    ws.cell(9, 2, pct)
    border_row(ws, 9, 2)

    ws["A11"] = "By category"
    ws["A11"].font = Font(bold=True)
    for col, h in enumerate(["Category", "Automated", "Pending", "Total", "% Automated"], 1):
        ws.cell(12, col, h)
    style_header(ws, 12, 5)
    r = 13
    for cat in sorted(by_cat.keys()):
        a = by_cat[cat]["Automated"]
        p = by_cat[cat]["Pending"]
        t = a + p
        ws.cell(r, 1, cat)
        ws.cell(r, 2, a).fill = auto_fill
        ws.cell(r, 3, p).fill = pending_fill
        ws.cell(r, 4, t)
        ws.cell(r, 5, f"{(a / t * 100):.0f}%" if t else "n/a")
        border_row(ws, r, 5)
        r += 1

    r += 1
    ws.cell(r, 1, "Pending cases (first 200)")
    ws.cell(r, 1).font = Font(bold=True)
    r += 1
    for col, h in enumerate(
        ["Category", "Test ID", "Summary", "Jira", "Automation", "Status"], 1
    ):
        ws.cell(r, col, h)
    style_header(ws, r, 6)
    r += 1
    for item in pending[:200]:
        ws.cell(r, 1, item["category"])
        ws.cell(r, 2, item["id"])
        ws.cell(r, 3, item["summary"])
        ws.cell(r, 4, item["jira"])
        ws.cell(r, 5, item["automation"]).fill = pending_fill
        ws.cell(r, 6, item["status"])
        border_row(ws, r, 6)
        r += 1
    if len(pending) > 200:
        ws.cell(r, 1, f"… and {len(pending) - 200} more pending (see Automation sheet filter)")

    for i, w in enumerate([48, 28, 70, 14, 14, 14], 1):
        ws.column_dimensions[get_column_letter(i)].width = w


def main() -> None:
    if not CACHE.exists():
        raise SystemExit(f"Missing cache {CACHE} — agent must fetch issues first")
    issues = json.loads(CACHE.read_text(encoding="utf-8"))
    print(f"Loaded {len(issues)} issues from cache")

    admin_rows: list[dict] = []
    if PRIMARY.exists():
        wb = load_workbook(PRIMARY, data_only=True)
        admin_rows = load_existing_admin_rows(wb)
        wb.close()
        print(f"Preserved {sum(1 for r in admin_rows if r.get('Issue Type')=='Test')} automated Admin tests")

    cycle_rows = issues_to_rows(issues)
    print(f"Cycle Test cases: {sum(1 for r in cycle_rows if r.get('Issue Type')=='Test')}")
    write_workbook(admin_rows, cycle_rows)


if __name__ == "__main__":
    main()
