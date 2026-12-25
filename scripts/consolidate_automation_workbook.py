"""Consolidate into one Automation cases sheet + single workbook file."""
from __future__ import annotations

import re
from pathlib import Path
from shutil import copy2

from openpyxl import Workbook, load_workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

ROOT = Path(r"C:\logs\AXP-PW-SolutionAutomation")
SRC_CANDIDATES = [
    ROOT / "AXP_Admin_Automation_TestCases_with_91541.xlsx",
    ROOT / "AXP_Admin_Automation_TestCases.xlsx",
]
PRIMARY = ROOT / "AXP_Admin_Automation_TestCases.xlsx"
DUP = ROOT / "AXP_Admin_Automation_TestCases_with_91541.xlsx"

CASE_SHEETS = ("Admin Shell & ContactSPACE", "AXP-91541 Sub-Tenancy")
AUTOMATION_SHEET = "Automation"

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

BASE_HEADERS = [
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
HEADERS = ["Suite / Category", *BASE_HEADERS]


def category_for(sheet: str, summary: str) -> str:
    if sheet == "Admin Shell & ContactSPACE":
        if "E2E-ADM-SH-" in (summary or "") or "Infinity Admin Shell" in (summary or ""):
            return "Infinity Admin Shell (SSO / Voice / Queues)"
        if "E2E-ADM-CS-" in (summary or "") or "ContactSPACE" in (summary or ""):
            return "ContactSPACE Outreach Admin (iframe chrome)"
        return "Admin chrome (other)"
    if sheet == "AXP-91541 Sub-Tenancy":
        m = re.search(r"TC-AC-AXP91541-(\d+)-", summary or "")
        if m:
            n = int(m.group(1))
            if 1 <= n <= 17:
                return "AXP-91541 — Core isolation / campaign lifecycle (AC 01–17)"
            if 18 <= n <= 27:
                return "AXP-91541 — Preview / Predictive / Agentless (AC 18–27)"
            if 28 <= n <= 40:
                return "AXP-91541 — Reporting / dialer / DNC / CID (AC 28–40)"
            if 41 <= n <= 50:
                return "AXP-91541 — Admin UI isolation (Audit/KPI/Data/Users) (AC 41–50)"
        return "AXP-91541 — Other"
    return sheet


def pick_source() -> Path:
    for p in SRC_CANDIDATES:
        if not p.exists():
            continue
        wb = load_workbook(p, read_only=True)
        names = wb.sheetnames
        wb.close()
        if "AXP-91541 Sub-Tenancy" in names or AUTOMATION_SHEET in names:
            return p
    for p in SRC_CANDIDATES:
        if p.exists():
            return p
    raise SystemExit("No source workbook found")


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


def collect_case_rows(src: Path) -> list[dict]:
    wb = load_workbook(src, data_only=True)
    rows_out: list[dict] = []

    # Already consolidated?
    if AUTOMATION_SHEET in wb.sheetnames and "Admin Shell & ContactSPACE" not in wb.sheetnames:
        ws = wb[AUTOMATION_SHEET]
        headers = [c.value for c in next(ws.iter_rows(min_row=1, max_row=1))]
        for r in ws.iter_rows(min_row=2, values_only=True):
            if not any(r):
                continue
            rows_out.append(dict(zip(headers, r)))
        wb.close()
        return rows_out

    for sheet in CASE_SHEETS:
        if sheet not in wb.sheetnames:
            continue
        ws = wb[sheet]
        headers = [c.value for c in next(ws.iter_rows(min_row=1, max_row=1))]
        # carry forward suite category on continuation rows
        last_summary = ""
        last_cat = sheet
        for r in ws.iter_rows(min_row=2, values_only=True):
            if not any(r):
                continue
            data = dict(zip(headers, r))
            if data.get("Issue Type") == "Test" and data.get("Summary"):
                last_summary = data["Summary"]
                last_cat = category_for(sheet, last_summary)
            data["Suite / Category"] = last_cat
            data["_source_sheet"] = sheet
            rows_out.append(data)
    wb.close()
    return rows_out


def write_automation_sheet(wb: Workbook, rows: list[dict]) -> None:
    if AUTOMATION_SHEET in wb.sheetnames:
        del wb[AUTOMATION_SHEET]
    # place after Summary if present else first
    idx = 1 if "Summary" in wb.sheetnames else 0
    if "README" in wb.sheetnames:
        idx = wb.sheetnames.index("README") + 1
    if "Summary" in wb.sheetnames:
        idx = wb.sheetnames.index("Summary") + 1
    ws = wb.create_sheet(AUTOMATION_SHEET, idx)

    for col, h in enumerate(HEADERS, 1):
        ws.cell(1, col, h)
    style_header(ws, 1, len(HEADERS))

    out_row = 2
    for data in rows:
        values = [data.get(h) for h in HEADERS]
        for col, val in enumerate(values, 1):
            cell = ws.cell(out_row, col, val)
            cell.alignment = wrap
            cell.border = thin
            if HEADERS[col - 1] == "Test Automation":
                if str(val or "").lower() == "automated":
                    cell.fill = auto_fill
                elif val:
                    cell.fill = pending_fill
        out_row += 1

    widths = [42, 12, 55, 45, 50, 45, 55, 12, 14, 14, 16, 14, 14, 14, 28]
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:O{out_row - 1}"


def rebuild_summary(wb: Workbook, rows: list[dict]) -> None:
    if "Summary" in wb.sheetnames:
        del wb["Summary"]
    ws = wb.create_sheet("Summary", 0)

    # Aggregate only Issue Type == Test rows
    by_cat: dict[str, dict[str, int]] = {}
    pending_detail = []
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
            tc_id = m.group(1) if m else str(data.get("Summary") or "")[:40]
            pending_detail.append(
                {
                    "category": cat,
                    "id": tc_id,
                    "summary": data.get("Summary"),
                    "jira": data.get("Customer Ticket"),
                    "automation": auto_val or "Manual",
                    "status": data.get("Execution Status") or "Not Run",
                }
            )

    ws["A1"] = "AXP Automation coverage summary"
    ws["A1"].font = Font(bold=True, size=14)
    ws["A2"] = (
        "Single sheet: Automation. Automated = Playwright covered; Pending = Manual / not yet automated."
    )
    ws["A2"].alignment = wrap

    ws["A4"] = "Overall"
    ws["A4"].font = Font(bold=True, size=12)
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
    ws.cell(8, 1).font = Font(bold=True)
    ws.cell(8, 2, auto_n + pending_n).fill = total_fill
    ws.cell(8, 2).font = Font(bold=True)
    border_row(ws, 8, 2)
    pct = f"{(auto_n / (auto_n + pending_n) * 100):.0f}%" if (auto_n + pending_n) else "n/a"
    ws.cell(9, 1, "% Automated")
    ws.cell(9, 2, pct)
    border_row(ws, 9, 2)

    ws["A11"] = "By category"
    ws["A11"].font = Font(bold=True, size=12)
    cat_headers = ["Category", "Automated", "Pending", "Total", "% Automated"]
    for col, h in enumerate(cat_headers, 1):
        ws.cell(12, col, h)
    style_header(ws, 12, len(cat_headers))

    order = [
        "Infinity Admin Shell (SSO / Voice / Queues)",
        "ContactSPACE Outreach Admin (iframe chrome)",
        "Admin chrome (other)",
        "AXP-91541 — Core isolation / campaign lifecycle (AC 01–17)",
        "AXP-91541 — Preview / Predictive / Agentless (AC 18–27)",
        "AXP-91541 — Reporting / dialer / DNC / CID (AC 28–40)",
        "AXP-91541 — Admin UI isolation (Audit/KPI/Data/Users) (AC 41–50)",
        "AXP-91541 — Other",
    ]
    cats = [c for c in order if c in by_cat] + [c for c in by_cat if c not in order]
    r = 13
    for cat in cats:
        a = by_cat[cat]["Automated"]
        p = by_cat[cat]["Pending"]
        total = a + p
        pct_c = f"{(a / total * 100):.0f}%" if total else "n/a"
        ws.cell(r, 1, cat)
        ws.cell(r, 2, a).fill = auto_fill
        ws.cell(r, 3, p).fill = pending_fill
        ws.cell(r, 4, total)
        ws.cell(r, 5, pct_c)
        border_row(ws, r, 5)
        r += 1

    r += 1
    ws.cell(r, 1, "Pending cases (detail)")
    ws.cell(r, 1).font = Font(bold=True, size=12)
    r += 1
    pend_headers = ["Category", "Test ID", "Summary", "Jira / Feature", "Automation", "Execution Status"]
    for col, h in enumerate(pend_headers, 1):
        ws.cell(r, col, h)
    style_header(ws, r, len(pend_headers))
    r += 1
    for item in pending_detail:
        ws.cell(r, 1, item["category"])
        ws.cell(r, 2, item["id"])
        ws.cell(r, 3, item["summary"])
        ws.cell(r, 4, item["jira"])
        ws.cell(r, 5, item["automation"]).fill = pending_fill
        ws.cell(r, 6, item["status"])
        border_row(ws, r, 6)
        r += 1

    for i, w in enumerate([48, 28, 70, 18, 14, 16], 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = "A13"
    ws.row_dimensions[2].height = 36


def main() -> None:
    src = pick_source()
    print(f"Source: {src.name}")
    rows = collect_case_rows(src)
    print(f"Collected {len(rows)} data rows (incl. step continuation rows)")

    src_wb = load_workbook(src)
    # Keep README + Traceability content
    out = Workbook()
    # remove default
    out.remove(out.active)

    # README
    if "README" in src_wb.sheetnames:
        readme_src = src_wb["README"]
        readme = out.create_sheet("README")
        for row in readme_src.iter_rows():
            for cell in row:
                readme.cell(cell.row, cell.column, cell.value)
                if cell.has_style:
                    readme.cell(cell.row, cell.column).font = Font(
                        bold=cell.font.bold if cell.font else False,
                        size=cell.font.size if cell.font and cell.font.size else 11,
                    )
        readme["A3"] = "Purpose"
        readme["A3"].font = Font(bold=True)
        readme["A4"] = (
            "Single automation workbook for AXP Admin / ContactSPACE Playwright coverage "
            "and Zephyr AXP-91541 sub-tenancy scenarios. Manual Preview/Predictive E2E stays in "
            "Preview_Predictive_Outbound_E2E_TestCases_Zephyr.xlsx."
        )
        readme["A26"] = "Sheets"
        readme["A26"].font = Font(bold=True)
        readme["A27"] = "Summary — automated vs pending counts by category"
        readme["A28"] = "Automation — all test cases (Admin chrome + AXP-91541) in one sheet"
        readme["A29"] = "Automation Traceability — Feature / E2E ID mapping"
        readme.column_dimensions["A"].width = 120
    else:
        readme = out.create_sheet("README")
        readme["A1"] = "AXP Admin Playwright Automation — Test Cases"

    # Traceability
    if "Automation Traceability" in src_wb.sheetnames:
        tr_src = src_wb["Automation Traceability"]
        tr = out.create_sheet("Automation Traceability")
        for row in tr_src.iter_rows():
            for cell in row:
                new = tr.cell(cell.row, cell.column, cell.value)
                new.border = thin
                if cell.row == 1:
                    new.fill = header_fill
                    new.font = header_font
        for i, w in enumerate([10, 55, 14, 55, 55], 1):
            tr.column_dimensions[get_column_letter(i)].width = w

    src_wb.close()

    write_automation_sheet(out, rows)
    rebuild_summary(out, rows)

    # Desired order: Summary, Automation, Automation Traceability, README
    order = ["Summary", AUTOMATION_SHEET, "Automation Traceability", "README"]
    for i, name in enumerate(order):
        if name in out.sheetnames:
            out.move_sheet(name, offset=i - out.sheetnames.index(name))

    tmp = PRIMARY.with_suffix(".xlsx.tmp")
    out.save(tmp)
    try:
        tmp.replace(PRIMARY)
        print(f"Wrote {PRIMARY}")
    except OSError:
        alt = PRIMARY.with_name("AXP_Admin_Automation_TestCases_CONSOLIDATED.xlsx")
        tmp.replace(alt)
        print(f"Primary locked; wrote {alt}")
        return

    # Remove duplicate sidecar if present and different from primary
    if DUP.exists() and DUP.resolve() != PRIMARY.resolve():
        try:
            DUP.unlink()
            print(f"Removed duplicate {DUP.name}")
        except OSError as e:
            print(f"Could not remove duplicate ({e})")

    wb = load_workbook(PRIMARY, read_only=True)
    print("Final sheets:", wb.sheetnames)
    tests = sum(
        1
        for r in wb[AUTOMATION_SHEET].iter_rows(min_row=2, max_col=2, values_only=True)
        if r[1] == "Test"
    )
    print(f"Automation sheet Test rows: {tests}")
    wb.close()


if __name__ == "__main__":
    main()
