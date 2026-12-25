"""Build a Summary sheet: automated vs pending by category."""
from __future__ import annotations

import re
from collections import defaultdict
from pathlib import Path

from openpyxl import load_workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

CANDIDATES = [
    Path(r"C:\logs\AXP-PW-SolutionAutomation\AXP_Admin_Automation_TestCases_with_91541.xlsx"),
    Path(r"C:\logs\AXP-PW-SolutionAutomation\AXP_Admin_Automation_TestCases.xlsx"),
]

CASE_SHEETS = ("Admin Shell & ContactSPACE", "AXP-91541 Sub-Tenancy")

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


def style_header_row(ws, row: int, cols: int) -> None:
    for col in range(1, cols + 1):
        cell = ws.cell(row, col)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(wrap_text=True, vertical="center")
        cell.border = thin


def apply_border(ws, row: int, cols: int) -> None:
    for col in range(1, cols + 1):
        ws.cell(row, col).border = thin
        ws.cell(row, col).alignment = wrap


def category_for(sheet: str, summary: str) -> str:
    if sheet == "Admin Shell & ContactSPACE":
        if "Infinity Admin Shell" in (summary or "") or "E2E-ADM-SH-" in (summary or ""):
            return "Infinity Admin Shell (SSO / Voice / Queues)"
        if "ContactSPACE" in (summary or "") or "E2E-ADM-CS-" in (summary or ""):
            return "ContactSPACE Outreach Admin (iframe chrome)"
        # titles like [E2E-ADM-SH-01] Infinity Admin Shell — ...
        m = re.search(r"\[(E2E-ADM-(?:SH|CS)-\d+)\]\s*([^—\-]+)", summary or "")
        if m:
            if "SH" in m.group(1):
                return "Infinity Admin Shell (SSO / Voice / Queues)"
            return "ContactSPACE Outreach Admin (iframe chrome)"
        return "Admin chrome (other)"
    if sheet == "AXP-91541 Sub-Tenancy":
        # Group by AC band from TC id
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


def collect(path: Path):
    wb = load_workbook(path, data_only=True)
    by_cat = defaultdict(lambda: {"Automated": 0, "Pending": 0, "ids_auto": [], "ids_pending": []})
    by_sheet = defaultdict(lambda: {"Automated": 0, "Pending": 0})
    pending_rows = []

    for sheet in CASE_SHEETS:
        if sheet not in wb.sheetnames:
            continue
        ws = wb[sheet]
        headers = [c.value for c in next(ws.iter_rows(min_row=1, max_row=1))]
        i_type = headers.index("Issue Type")
        i_sum = headers.index("Summary")
        i_auto = headers.index("Test Automation")
        i_status = headers.index("Execution Status") if "Execution Status" in headers else None
        i_ticket = headers.index("Customer Ticket") if "Customer Ticket" in headers else None

        for r in ws.iter_rows(min_row=2, values_only=True):
            if r[i_type] != "Test":
                continue
            summary = r[i_sum] or ""
            auto_val = (r[i_auto] or "").strip()
            status = (r[i_status] or "") if i_status is not None else ""
            ticket = (r[i_ticket] or "") if i_ticket is not None else ""
            # extract id
            m = re.search(r"\[([^\]]+)\]", summary)
            tc_id = m.group(1) if m else summary[:40]
            cat = category_for(sheet, summary)
            bucket = "Automated" if auto_val.lower() == "automated" else "Pending"
            by_cat[cat][bucket] += 1
            by_sheet[sheet][bucket] += 1
            if bucket == "Automated":
                by_cat[cat]["ids_auto"].append(tc_id)
            else:
                by_cat[cat]["ids_pending"].append(tc_id)
                pending_rows.append(
                    {
                        "category": cat,
                        "sheet": sheet,
                        "id": tc_id,
                        "summary": summary,
                        "jira": ticket,
                        "automation": auto_val or "Manual",
                        "status": status or "Not Run",
                    }
                )
    wb.close()
    return by_cat, by_sheet, pending_rows


def write_summary(path: Path) -> Path:
    by_cat, by_sheet, pending_rows = collect(path)
    wb = load_workbook(path)
    if "Summary" in wb.sheetnames:
        del wb["Summary"]
    ws = wb.create_sheet("Summary", 0)

    ws["A1"] = "AXP Automation coverage summary"
    ws["A1"].font = Font(bold=True, size=14)
    ws["A2"] = (
        "Categories from Admin chrome suite + Zephyr folder AXP-91541. "
        "Automated = Playwright covered; Pending = not yet automated (Manual / Not Run)."
    )
    ws["A2"].alignment = wrap

    # --- By suite/sheet ---
    ws["A4"] = "By suite (sheet)"
    ws["A4"].font = Font(bold=True, size=12)
    sheet_headers = ["Suite / Sheet", "Automated", "Pending", "Total", "% Automated"]
    for col, h in enumerate(sheet_headers, 1):
        ws.cell(5, col, h)
    style_header_row(ws, 5, len(sheet_headers))

    r = 6
    tot_a = tot_p = 0
    for sheet in CASE_SHEETS:
        if sheet not in by_sheet:
            continue
        a = by_sheet[sheet]["Automated"]
        p = by_sheet[sheet]["Pending"]
        tot_a += a
        tot_p += p
        total = a + p
        pct = f"{(a / total * 100):.0f}%" if total else "n/a"
        ws.cell(r, 1, sheet)
        ws.cell(r, 2, a).fill = auto_fill
        ws.cell(r, 3, p).fill = pending_fill
        ws.cell(r, 4, total)
        ws.cell(r, 5, pct)
        apply_border(ws, r, 5)
        r += 1

    ws.cell(r, 1, "TOTAL")
    ws.cell(r, 1).font = Font(bold=True)
    ws.cell(r, 2, tot_a).fill = auto_fill
    ws.cell(r, 3, tot_p).fill = pending_fill
    ws.cell(r, 4, tot_a + tot_p).fill = total_fill
    pct = f"{(tot_a / (tot_a + tot_p) * 100):.0f}%" if (tot_a + tot_p) else "n/a"
    ws.cell(r, 5, pct).fill = total_fill
    apply_border(ws, r, 5)
    for col in range(1, 6):
        ws.cell(r, col).font = Font(bold=True)
    r += 2

    # --- By category ---
    ws.cell(r, 1, "By category")
    ws.cell(r, 1).font = Font(bold=True, size=12)
    r += 1
    cat_headers = ["Category", "Automated", "Pending", "Total", "% Automated", "Pending IDs (sample)"]
    for col, h in enumerate(cat_headers, 1):
        ws.cell(r, col, h)
    style_header_row(ws, r, len(cat_headers))
    r += 1

    # stable order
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

    for cat in cats:
        a = by_cat[cat]["Automated"]
        p = by_cat[cat]["Pending"]
        total = a + p
        pct = f"{(a / total * 100):.0f}%" if total else "n/a"
        pending_ids = by_cat[cat]["ids_pending"]
        sample = ", ".join(pending_ids[:8])
        if len(pending_ids) > 8:
            sample += f" … (+{len(pending_ids) - 8} more)"
        ws.cell(r, 1, cat)
        ws.cell(r, 2, a).fill = auto_fill
        ws.cell(r, 3, p).fill = pending_fill
        ws.cell(r, 4, total)
        ws.cell(r, 5, pct)
        ws.cell(r, 6, sample if p else "—")
        apply_border(ws, r, 6)
        r += 1

    r += 1
    ws.cell(r, 1, "Pending cases (detail)")
    ws.cell(r, 1).font = Font(bold=True, size=12)
    r += 1
    pend_headers = ["Category", "Sheet", "Test ID", "Summary", "Jira / Feature", "Automation", "Execution Status"]
    for col, h in enumerate(pend_headers, 1):
        ws.cell(r, col, h)
    style_header_row(ws, r, len(pend_headers))
    r += 1

    for item in pending_rows:
        ws.cell(r, 1, item["category"])
        ws.cell(r, 2, item["sheet"])
        ws.cell(r, 3, item["id"])
        ws.cell(r, 4, item["summary"])
        ws.cell(r, 5, item["jira"])
        ws.cell(r, 6, item["automation"]).fill = pending_fill
        ws.cell(r, 7, item["status"])
        apply_border(ws, r, 7)
        r += 1

    if not pending_rows:
        ws.cell(r, 1, "No pending cases — all listed suites are Automated.")
        r += 1

    widths = [48, 28, 28, 70, 18, 14, 16]
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = "A6"
    ws.row_dimensions[2].height = 36

    # README pointer
    if "README" in wb.sheetnames:
        readme = wb["README"]
        readme["A23"] = "Summary sheet"
        readme["A23"].font = Font(bold=True)
        readme["A24"] = (
            "See sheet 'Summary' for automated vs pending counts by suite and category."
        )

    tmp = path.with_suffix(".xlsx.tmp")
    wb.save(tmp)
    try:
        tmp.replace(path)
        saved = path
    except OSError:
        alt = path.with_name(path.stem + "_summary.xlsx")
        tmp.replace(alt)
        saved = alt
        print(f"Locked {path.name}; wrote {alt.name}")
    print(f"Summary written to {saved}")
    print(f"Automated={tot_a} Pending={tot_p} Total={tot_a + tot_p}")
    return saved


def main() -> None:
    # Prefer the workbook that already has AXP-91541
    for p in CANDIDATES:
        if not p.exists():
            continue
        wb = load_workbook(p, read_only=True)
        has_91541 = "AXP-91541 Sub-Tenancy" in wb.sheetnames
        wb.close()
        if has_91541:
            write_summary(p)
            # also try sync to primary name
            primary = CANDIDATES[1]
            if p != primary:
                try:
                    from shutil import copy2

                    copy2(p, primary)
                    print(f"Synced copy to {primary.name}")
                except OSError as e:
                    print(f"Could not sync to primary ({e})")
            return
    # fallback first existing
    for p in CANDIDATES:
        if p.exists():
            write_summary(p)
            return
    raise SystemExit("No automation workbook found")


if __name__ == "__main__":
    main()
