"""Split automated scenarios into their own sheet; leave pending on Automation."""
from __future__ import annotations

from pathlib import Path
from copy import copy

from openpyxl import load_workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

PRIMARY = Path(r"C:\logs\AXP-PW-SolutionAutomation\AXP_Admin_Automation_TestCases.xlsx")
ALT = Path(r"C:\logs\AXP-PW-SolutionAutomation\AXP_Admin_Automation_TestCases_SPLIT.xlsx")

header_fill = PatternFill("solid", fgColor="1F4E79")
header_font = Font(bold=True, color="FFFFFF")
auto_fill = PatternFill("solid", fgColor="C6EFCE")
pending_fill = PatternFill("solid", fgColor="FFC7CE")
thin = Border(
    left=Side(style="thin", color="B0B0B0"),
    right=Side(style="thin", color="B0B0B0"),
    top=Side(style="thin", color="B0B0B0"),
    bottom=Side(style="thin", color="B0B0B0"),
)
wrap = Alignment(wrap_text=True, vertical="top")


def style_header(ws):
    for cell in ws[1]:
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = wrap
        cell.border = thin


def copy_row_values(src_row, dest_ws, dest_row, n_cols):
    for c in range(1, n_cols + 1):
        dest_ws.cell(dest_row, c, src_row[c - 1].value)


def apply_row_style(ws, row, n_cols, fill=None):
    for c in range(1, n_cols + 1):
        cell = ws.cell(row, c)
        cell.alignment = wrap
        cell.border = thin
        if fill is not None and c == 1:
            # light tint on category only looks odd; tint automation col if present
            pass
        if fill is not None:
            cell.fill = fill


def group_blocks(ws):
    """Return list of blocks: each is list of 1-based row numbers (Test + following steps)."""
    headers = [c.value for c in ws[1]]
    type_i = headers.index("Issue Type") + 1
    blocks = []
    current = None
    for r in range(2, ws.max_row + 1):
        itype = ws.cell(r, type_i).value
        if itype == "Test":
            if current:
                blocks.append(current)
            current = [r]
        else:
            if current is None:
                # orphan step — start a block
                current = [r]
            else:
                current.append(r)
    if current:
        blocks.append(current)
    return blocks, headers


def is_automated_block(ws, rows, headers):
    auto_i = headers.index("Test Automation") + 1
    type_i = headers.index("Issue Type") + 1
    for r in rows:
        if ws.cell(r, type_i).value == "Test":
            return str(ws.cell(r, auto_i).value or "").strip().lower() == "automated"
    # if no Test header, check any row
    return any(str(ws.cell(r, auto_i).value or "").strip().lower() == "automated" for r in rows)


def write_sheet(wb, title, headers, blocks, src_ws, fill):
    if title in wb.sheetnames:
        del wb[title]
    ws = wb.create_sheet(title)
    n = len(headers)
    for c, h in enumerate(headers, 1):
        ws.cell(1, c, h)
    style_header(ws)
    out = 2
    test_count = 0
    for block in blocks:
        # detect test
        type_i = headers.index("Issue Type") + 1
        if any(src_ws.cell(r, type_i).value == "Test" for r in block):
            test_count += 1
        for r in block:
            for c in range(1, n + 1):
                cell = ws.cell(out, c, src_ws.cell(r, c).value)
                cell.alignment = wrap
                cell.border = thin
            # tint Test Automation column
            auto_i = headers.index("Test Automation") + 1
            if fill and src_ws.cell(r, type_i).value == "Test":
                ws.cell(out, auto_i).fill = fill
            out += 1
    # column widths
    widths = {
        "Suite / Category": 36,
        "Issue Type": 12,
        "Summary": 55,
        "Description": 40,
        "Test Step": 40,
        "Expected Result": 40,
        "Test Data": 36,
        "Assignee": 14,
        "Execution Status": 14,
        "Priority": 16,
        "Test Areas": 18,
        "Test Activities": 14,
        "Customer Ticket": 14,
        "Test Automation": 14,
        "Components": 22,
    }
    for c, h in enumerate(headers, 1):
        ws.column_dimensions[get_column_letter(c)].width = widths.get(h, 16)
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:{get_column_letter(n)}{max(out - 1, 1)}"
    return test_count, out - 2


def update_readme(ws, auto_n, pend_n):
    # Append/replace a short note at top if possible — rewrite key lines
    note = (
        f"Sheets: Summary | Automated ({auto_n} scenarios) | Automation / Pending ({pend_n} scenarios) | "
        "Automation Traceability | README. Automated scenarios live ONLY on the Automated sheet."
    )
    # find a cell mentioning Automation sheet or write row 1 note
    # Keep existing content; add/update a dedicated note row if we find 'Sheets' or write at end
    found = False
    for r in range(1, (ws.max_row or 1) + 1):
        v = ws.cell(r, 1).value
        if v and "Automated scenarios live" in str(v):
            ws.cell(r, 1, note)
            found = True
            break
        if v and str(v).startswith("Sheets:"):
            ws.cell(r, 1, note)
            found = True
            break
    if not found:
        r = (ws.max_row or 0) + 2
        ws.cell(r, 1, note)


def main():
    try:
        wb = load_workbook(PRIMARY)
        out_path = PRIMARY
    except PermissionError:
        wb = load_workbook(PRIMARY)
        out_path = ALT

    src = wb["Automation"]
    blocks, headers = group_blocks(src)
    auto_blocks = [b for b in blocks if is_automated_block(src, b, headers)]
    pend_blocks = [b for b in blocks if not is_automated_block(src, b, headers)]

    auto_n, auto_rows = write_sheet(wb, "Automated", headers, auto_blocks, src, auto_fill)
    pend_n, pend_rows = write_sheet(wb, "Automation", headers, pend_blocks, src, pending_fill)

    # Move Automated sheet to sit after Summary
    # Desired order: Summary, Automated, Automation, Automation Traceability, README
    order = ["Summary", "Automated", "Automation", "Automation Traceability", "README"]
    for i, name in enumerate(order):
        if name in wb.sheetnames:
            wb.move_sheet(name, offset=i - wb.sheetnames.index(name))

    if "README" in wb.sheetnames:
        update_readme(wb["README"], auto_n, pend_n)

    # Light note on Summary if present
    if "Summary" in wb.sheetnames:
        sm = wb["Summary"]
        # Add a one-line pointer near top if not present
        pointer = "Automated scenarios are on sheet Automated; pending remain on Automation."
        has = False
        for r in range(1, min(8, (sm.max_row or 1) + 1)):
            for c in range(1, min(6, (sm.max_column or 1) + 1)):
                v = sm.cell(r, c).value
                if v and "sheet Automated" in str(v):
                    has = True
        if not has:
            # insert note in a free-ish area — last used col+1 row 1
            sm.cell(1, (sm.max_column or 1) + 2, pointer)

    try:
        wb.save(out_path)
    except PermissionError:
        out_path = ALT
        wb.save(out_path)

    print(f"Saved: {out_path}")
    print(f"Automated sheet: {auto_n} scenarios ({auto_rows} rows)")
    print(f"Automation (pending) sheet: {pend_n} scenarios ({pend_rows} rows)")
    print(f"Sheet order: {wb.sheetnames}")


if __name__ == "__main__":
    main()
