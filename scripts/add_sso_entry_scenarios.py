"""Append E2E-ADM-SH-09/10 SSO entry scenarios to Automated sheet; bump Summary."""
from pathlib import Path
from openpyxl import load_workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

PRIMARY = Path(r"C:\logs\AXP-PW-SolutionAutomation\AXP_Admin_Automation_TestCases.xlsx")
ALT = Path(r"C:\logs\AXP-PW-SolutionAutomation\AXP_Admin_Automation_TestCases_SSO.xlsx")

header_fill = PatternFill("solid", fgColor="1F4E79")
header_font = Font(bold=True, color="FFFFFF")
auto_fill = PatternFill("solid", fgColor="C6EFCE")
thin = Border(
    left=Side(style="thin", color="B0B0B0"),
    right=Side(style="thin", color="B0B0B0"),
    top=Side(style="thin", color="B0B0B0"),
    bottom=Side(style="thin", color="B0B0B0"),
)
wrap = Alignment(wrap_text=True, vertical="top")

CASES = [
    {
        "id": "E2E-ADM-SH-09",
        "summary": "[E2E-ADM-SH-09] Infinity Admin Shell — Outbound Campaigns link — SSO integration verification",
        "description": "Plan scenario 1.3. Click Outbound Campaigns text/nav link; verify SSO into ContactSPACE Outreach Admin embed without re-login. AXP-11434 / Design hub §7.",
        "steps": [
            (
                "After Admin login, click the Outbound Campaigns nav/text link.",
                "Parent navigates to app-outbound; ContactSPACE embed loads authenticated; no Keycloak challenge.",
                "URL /app/core-config-ui/app-outbound; title Avaya Infinity Admin; iframe outreach-admin Campaigns chrome; no Keycloak username/password.",
            ),
        ],
        "components": "tests/admin/infinity-admin-shell.spec.ts :: 1.3; specs/admin/infinity-admin-shell.md",
        "ticket": "AXP-11434",
    },
    {
        "id": "E2E-ADM-SH-10",
        "summary": "[E2E-ADM-SH-10] Infinity Admin Shell — Left-rail Outbound icon — SSO Admin access to ContactSPACE UI",
        "description": "Plan scenario 1.4. Click condensed left-pane Outbound icon (arrow + list lines); verify SSO Admin access into ContactSPACE UI without re-login. AXP-11434 / Design hub §7.",
        "steps": [
            (
                "After Admin login, click the left-rail Outbound icon (accessible name Outbound).",
                "Same SSO handoff into ContactSPACE Admin embed without re-authentication.",
                "URL /app/core-config-ui/app-outbound; title Avaya Infinity Admin; authenticated Campaigns iframe chrome; no Keycloak.",
            ),
        ],
        "components": "tests/admin/infinity-admin-shell.spec.ts :: 1.4; specs/admin/infinity-admin-shell.md",
        "ticket": "AXP-11434",
    },
]


def append_case(ws, headers, case, start_row):
    idx = {h: i + 1 for i, h in enumerate(headers)}
    row = start_row
    # header test row
    first_step, first_exp, first_assert = case["steps"][0]
    values = {
        "Suite / Category": "Admin — SSO & shell navigation",
        "Issue Type": "Test",
        "Summary": case["summary"],
        "Description": case["description"],
        "Test Step": first_step,
        "Expected Result": first_exp,
        "Test Data": f"Assertion data: {first_assert}; Spec: {case['components']}",
        "Assignee": None,
        "Execution Status": "Not Run",
        "Priority": "P1 - Critical",
        "Test Areas": "Admin SSO",
        "Test Activities": "E2E",
        "Customer Ticket": case["ticket"],
        "Test Automation": "Automated",
        "Components": case["components"],
    }
    for h, v in values.items():
        if h in idx:
            cell = ws.cell(row, idx[h], v)
            cell.alignment = wrap
            cell.border = thin
            if h == "Test Automation":
                cell.fill = auto_fill
    row += 1
    for step, exp, assertion in case["steps"][1:]:
        for h in headers:
            cell = ws.cell(row, idx[h], None)
            cell.alignment = wrap
            cell.border = thin
        ws.cell(row, idx["Suite / Category"], "Admin — SSO & shell navigation")
        ws.cell(row, idx["Test Step"], step)
        ws.cell(row, idx["Expected Result"], exp)
        ws.cell(row, idx["Test Data"], f"Assertion data: {assertion}")
        ws.cell(row, idx["Priority"], "P1 - Critical")
        row += 1
    return row


def main():
    try:
        wb = load_workbook(PRIMARY)
        out = PRIMARY
    except PermissionError:
        wb = load_workbook(PRIMARY)
        out = ALT

    ws = wb["Automated"]
    headers = [c.value for c in ws[1]]
    # skip if already present
    sum_i = headers.index("Summary") + 1
    existing = set()
    for r in range(2, ws.max_row + 1):
        s = str(ws.cell(r, sum_i).value or "")
        for case in CASES:
            if case["id"] in s:
                existing.add(case["id"])
    next_row = ws.max_row + 1
    added = 0
    for case in CASES:
        if case["id"] in existing:
            print(f"Skip existing {case['id']}")
            continue
        next_row = append_case(ws, headers, case, next_row)
        added += 1
        print(f"Added {case['id']}")

    # recount Automated tests for Summary nudge
    type_i = headers.index("Issue Type") + 1
    auto_tests = sum(
        1 for r in range(2, ws.max_row + 1) if ws.cell(r, type_i).value == "Test"
    )

    if "Summary" in wb.sheetnames:
        sm = wb["Summary"]
        # Update any cell that says Automated=18 or similar note; also try first data area
        for r in range(1, min(sm.max_row or 1, 40) + 1):
            for c in range(1, min(sm.max_column or 1, 12) + 1):
                v = sm.cell(r, c).value
                if v is None:
                    continue
                s = str(v)
                if s == "18" and c > 1:
                    # ambiguous — skip blind replace
                    pass
                if "Automated scenarios are on sheet" in s:
                    sm.cell(r, c, f"Automated scenarios are on sheet Automated ({auto_tests} scenarios); pending remain on Automation.")

        # Update Admin — SSO & shell navigation automated count if present
        for r in range(1, (sm.max_row or 1) + 1):
            cat = sm.cell(r, 1).value
            if cat == "Admin — SSO & shell navigation":
                # columns often: Category | Automated | Pending | Total | ...
                # bump automated by added if numeric
                for c in range(2, 5):
                    val = sm.cell(r, c).value
                    if isinstance(val, (int, float)) and c == 2:
                        sm.cell(r, c, int(val) + added)
                        # total col?
                        tot = sm.cell(r, 4).value
                        if isinstance(tot, (int, float)):
                            sm.cell(r, 4, int(tot) + added)
                # sample titles cell
                for c in range(1, (sm.max_column or 1) + 1):
                    v = sm.cell(r, c).value
                    if v and "E2E-ADM-SH-" in str(v) and "E2E-ADM-SH-09" not in str(v):
                        sm.cell(r, c, str(v) + "; E2E-ADM-SH-09; E2E-ADM-SH-10")
                break

    try:
        wb.save(out)
    except PermissionError:
        out = ALT
        wb.save(out)
    print(f"Saved {out}; Automated tests now ~{auto_tests}; added={added}")


if __name__ == "__main__":
    main()
