"""Add AXP-91541 Zephyr folder scenarios to AXP_Admin_Automation_TestCases.xlsx."""
from __future__ import annotations

import json
import re
from pathlib import Path

from openpyxl import load_workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

AUTO_PATH = Path(r"C:\logs\AXP-PW-SolutionAutomation\AXP_Admin_Automation_TestCases.xlsx")
JSON_PATH = Path(
    r"C:\Users\naik62\.cursor\projects\c-logs-AXP-PW-SolutionAutomation\agent-tools\391adf1d-5153-405e-b3e2-a05dd1cb6af0.txt"
)
SHEET_NAME = "AXP-91541 Sub-Tenancy"

HEADERS = [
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

header_fill = PatternFill("solid", fgColor="1F4E79")
header_font = Font(bold=True, color="FFFFFF")
thin = Border(
    left=Side(style="thin", color="B0B0B0"),
    right=Side(style="thin", color="B0B0B0"),
    top=Side(style="thin", color="B0B0B0"),
    bottom=Side(style="thin", color="B0B0B0"),
)
wrap = Alignment(wrap_text=True, vertical="top")


def clean_description(desc: str | None) -> str:
    if not desc:
        return ""
    text = re.sub(r"_Created by CodeFoundry.*", "", desc, flags=re.S).strip()
    return text


def parse_summary(summary: str) -> tuple[str, str, str]:
    """Return (tc_id, action, expected_clause)."""
    m = re.match(r"(TC-AC-AXP91541-\d+-\d+)\s+(.+)$", summary.strip())
    if not m:
        return "", summary, ""
    tc_id, rest = m.group(1), m.group(2)
    if " - " in rest:
        action, expected = rest.split(" - ", 1)
    else:
        action, expected = rest, rest
    return tc_id, action.strip(), expected.strip()


def ac_from_labels(labels: list[str] | None) -> str:
    for lab in labels or []:
        if lab.startswith("AC-AXP91541-"):
            return lab
    return ""


def main() -> None:
    raw = json.loads(JSON_PATH.read_text(encoding="utf-8"))
    data = raw.get("data", raw)
    issues = data.get("issues") or []
    # sort by TC id in summary
    def sort_key(issue: dict) -> tuple:
        summary = issue["fields"]["summary"]
        tc_id, _, _ = parse_summary(summary)
        nums = re.findall(r"\d+", tc_id)
        return tuple(int(n) for n in nums) if nums else (9999,)

    issues = sorted(issues, key=sort_key)

    wb = load_workbook(AUTO_PATH)
    if SHEET_NAME in wb.sheetnames:
        del wb[SHEET_NAME]
    # place after Admin Shell sheet if present
    if "Admin Shell & ContactSPACE" in wb.sheetnames:
        idx = wb.sheetnames.index("Admin Shell & ContactSPACE") + 1
    else:
        idx = len(wb.sheetnames)
    ws = wb.create_sheet(SHEET_NAME, idx)

    for col, h in enumerate(HEADERS, 1):
        cell = ws.cell(1, col, h)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(wrap_text=True, vertical="center")
        cell.border = thin

    row = 2
    for issue in issues:
        key = issue["key"]
        fields = issue["fields"]
        summary = fields["summary"]
        tc_id, action, expected_clause = parse_summary(summary)
        preconds = clean_description(fields.get("description"))
        labels = fields.get("labels") or []
        ac = ac_from_labels(labels)
        priority_label = "P2 - High" if "P2" in labels else "P2 - High"
        is_regression = "REGRESSION" in labels

        steps = [
            (
                f"Confirm preconditions for {tc_id}.",
                "Lab ready with required dual-sub-tenant setup for this scenario.",
                preconds or "See Zephyr/Jira description.",
            ),
            (
                f"As the signed-in sub-tenant actor: {action}.",
                expected_clause[0].upper() + expected_clause[1:]
                if expected_clause
                else "Isolation holds for the owning sub-tenant.",
                f"Assertion data: neighboring sub-tenant must not see/modify/receive owning-party data; "
                f"owning party retains scoped visibility. Source: {key}.",
            ),
            (
                "Switch to (or remain as) the neighboring sub-tenant and attempt visibility/access of the owning party's outbound artifact where applicable.",
                "Neighboring sub-tenant cannot view, select, modify, or receive the owning party's data/effects.",
                "Assertion data: no cross-tenant row/picker/value/leak; authorization failure or empty picker as applicable.",
            ),
        ]

        n = len(steps)
        for i, (step, expected, assertion) in enumerate(steps, 1):
            is_first = i == 1
            test_data = (
                f"Suite: AXP-91541 Sub-Tenancy; ID: {tc_id}; Jira: {key}; "
                f"AC: {ac or 'n/a'}; Feature: AXP-91541; Cycle: DX-Vikings; FixVersion: 26.4; "
                f"Folder: AXP-91541 - Avaya - Validation of Sub-Tenancy for Outbound Components; "
                f"Step: {i} of {n}; Assertion data: {assertion}; "
                f"Labels: {', '.join(labels)}"
            )
            values = [
                "Test" if is_first else None,
                f"[{tc_id}] {action}" if is_first else None,
                (
                    f"{preconds}\n\nMaps Feature AXP-91541 / {ac}. Zephyr Test {key}. "
                    f"{'Regression. ' if is_regression else ''}"
                    f"Source: Zephyr cycle DX-Vikings folder AXP-91541."
                    if is_first
                    else None
                ),
                step,
                expected,
                test_data,
                None,
                "Not Run" if is_first else None,
                priority_label if is_first else None,
                "16- Operational" if is_first else None,
                "E2E" if is_first else None,
                "AXP-91541" if is_first else None,
                "Manual" if is_first else None,  # not yet automated in Playwright
                "Outbound Call Manager / Sub-Tenancy" if is_first else None,
            ]
            for col, val in enumerate(values, 1):
                cell = ws.cell(row, col, val)
                cell.alignment = wrap
                cell.border = thin
            row += 1

    widths = [12, 55, 50, 50, 45, 60, 12, 14, 14, 16, 14, 14, 14, 28]
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:N{row - 1}"

    # Update README
    if "README" in wb.sheetnames:
        readme = wb["README"]
        # find next empty-ish area
        readme["A19"] = "AXP-91541 Sub-Tenancy (Zephyr DX-Vikings)"
        readme["A19"].font = Font(bold=True)
        readme["A20"] = (
            f"Sheet '{SHEET_NAME}': {len(issues)} Zephyr Tests from folder "
            "'AXP-91541 - Avaya - Validation of Sub-Tenancy for Outbound Components' "
            "(fixVersion 26.4, cycle DX-Vikings). Status Not Run / Manual until automated."
        )
        readme["A21"] = "https://avaya.atlassian.net/browse/AXP-91541"

    # Append automation traceability rows
    if "Automation Traceability" in wb.sheetnames:
        tr = wb["Automation Traceability"]
        next_row = tr.max_row + 1
        sl = next_row - 1  # header is row 1
        tr.cell(next_row, 1, str(sl))
        tr.cell(next_row, 2, "Sub-tenancy outbound isolation (Zephyr folder AXP-91541)")
        tr.cell(next_row, 3, "AXP-91541")
        tr.cell(
            next_row,
            4,
            "TC-AC-AXP91541-01-01 .. 50-01 (see sheet AXP-91541 Sub-Tenancy)",
        )
        tr.cell(
            next_row,
            5,
            f"{len(issues)} Zephyr Tests imported; dual-sub-tenant preconditions; Manual until Playwright",
        )

    tmp_path = AUTO_PATH.with_suffix(".xlsx.tmp")
    wb.save(tmp_path)
    try:
        tmp_path.replace(AUTO_PATH)
        saved = AUTO_PATH
    except OSError:
        alt = AUTO_PATH.with_name(AUTO_PATH.stem + "_with_91541.xlsx")
        tmp_path.replace(alt)
        saved = alt
        print(f"Could not overwrite locked {AUTO_PATH.name}; wrote {alt.name} instead.")
    print(f"Updated {saved}")
    print(f"Sheet '{SHEET_NAME}': {len(issues)} tests, {row - 2} step rows")
    print("Sheets:", wb.sheetnames)


if __name__ == "__main__":
    main()
