"""
Revert automation rows from the manual Zephyr workbook (if present),
and write a separate automation workbook.
"""
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font, Alignment, Border, Side, PatternFill
from openpyxl.utils import get_column_letter

MANUAL_PATH = r"C:\logs\AXP-PW-SolutionAutomation\Preview_Predictive_Outbound_E2E_TestCases_Zephyr.xlsx"
AUTO_PATH = r"C:\logs\AXP-PW-SolutionAutomation\AXP_Admin_Automation_TestCases.xlsx"

SHEET_NAME = "Admin Shell & ContactSPACE"

header_fill = PatternFill("solid", fgColor="1F4E79")
header_font = Font(bold=True, color="FFFFFF")
thin = Border(
    left=Side(style="thin", color="B0B0B0"),
    right=Side(style="thin", color="B0B0B0"),
    top=Side(style="thin", color="B0B0B0"),
    bottom=Side(style="thin", color="B0B0B0"),
)
wrap = Alignment(wrap_text=True, vertical="top")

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


def revert_manual_workbook():
    wb = load_workbook(MANUAL_PATH)
    changed = False
    if SHEET_NAME in wb.sheetnames:
        del wb[SHEET_NAME]
        changed = True
    tr = wb["AXP Traceability"]
    # Delete trailing automation rows we appended (Sl. No. 53–57 / notes mentioning E2E-ADM-)
    rows_to_delete = []
    for r in range(2, tr.max_row + 1):
        e2e = str(tr.cell(r, 4).value or "")
        notes = str(tr.cell(r, 5).value or "")
        if "E2E-ADM-" in e2e or "Admin Shell & ContactSPACE" in notes or "Playwright Admin shell" in notes:
            rows_to_delete.append(r)
    for r in reversed(rows_to_delete):
        tr.delete_rows(r, 1)
        changed = True
    if changed:
        wb.save(MANUAL_PATH)
    wb2 = load_workbook(MANUAL_PATH, read_only=True)
    still_has = SHEET_NAME in wb2.sheetnames
    print(
        f"Manual workbook restored: sheet_removed={not still_has}; "
        f"traceability_rows_deleted={len(rows_to_delete)}; "
        f"traceability_max_row={wb2['AXP Traceability'].max_row}"
    )
    print(f"  Sheets now: {wb2.sheetnames}")
    wb2.close()


def build_cases():
    cases = []

    def add(case_id, suite, title, description, priority, linked, automation, steps, area="Admin SSO / UI chrome"):
        cases.append(
            {
                "id": case_id,
                "suite": suite,
                "title": title,
                "description": description,
                "priority": priority,
                "linked": linked,
                "automation": automation,
                "area": area,
                "steps": steps,
            }
        )

    add(
        "E2E-ADM-SH-01",
        "Infinity Admin Shell",
        "Admin login via shared Keycloak SSO",
        "Plan scenario 1.1. Lab install provides SSO; no business config required. Maps AXP-11434 (Infinity side).",
        "P1 - Critical",
        "AXP-11434",
        "tests/admin/infinity-admin-shell.spec.ts :: 1.1; specs/admin/infinity-admin-shell.md",
        [
            (
                "Open Admin URL from env (AXP_ADMIN_URL) and sign in with env credentials (AXP_USERNAME / AXP_PASSWORD).",
                "Leave Keycloak; land on Infinity Admin Core Config shell.",
                "URL matches /app/core-config-ui/; title matches /Avaya Infinity Admin/i; Keycloak username/password fields absent; URL not /auth/realms/.",
            ),
        ],
    )
    add(
        "E2E-ADM-SH-02",
        "Infinity Admin Shell",
        "Shell shows outbound-related navigation",
        "Plan scenario 1.2. Verifies Voice / Queues / Outbound Campaigns nav exists after install (menus present even if lists empty).",
        "P1 - Critical",
        "AXP-11434",
        "tests/admin/infinity-admin-shell.spec.ts :: 1.2; specs/admin/infinity-admin-shell.md",
        [
            (
                "After Admin login, observe left navigation.",
                "Voice, Queues, and Outbound Campaigns navigation are visible.",
                "Voice group button visible; Queues group button visible; Outbound Campaigns link visible.",
            ),
            (
                "Expand Voice and Queues groups.",
                "Outbound-related Voice children and Queues link are visible; session still authenticated.",
                "Visible: Numbers, Trunks, Outbound Routing, Dial Plan Profiles, Queues; no Keycloak challenge.",
            ),
        ],
    )
    add(
        "E2E-ADM-SH-03",
        "Infinity Admin Shell",
        "Voice Numbers list readable",
        "Plan scenario 2.1. Read-only list chrome; empty rows OK on new lab.",
        "P2 - High",
        "AXP-23773",
        "tests/admin/infinity-admin-shell.spec.ts :: 2.1; specs/admin/infinity-admin-shell.md",
        [
            (
                "Navigate Voice → Numbers.",
                "Numbers list chrome loads; no mutate actions asserted.",
                "URL /voice/numbers; labels 'Phone Number' and 'Number Name' visible; main table visible; no Keycloak.",
            ),
        ],
    )
    add(
        "E2E-ADM-SH-04",
        "Infinity Admin Shell",
        "Voice Trunks list readable",
        "Plan scenario 2.2. Read-only trunks chrome; empty OK.",
        "P2 - High",
        "AXP-23773",
        "tests/admin/infinity-admin-shell.spec.ts :: 2.2; specs/admin/infinity-admin-shell.md",
        [
            (
                "Navigate Voice → Trunks.",
                "Trunks list chrome loads.",
                "URL /voice/trunks; labels 'Display Name' and 'Provider' visible; main table visible; no Keycloak.",
            ),
        ],
    )
    add(
        "E2E-ADM-SH-05",
        "Infinity Admin Shell",
        "Outbound Routing readable",
        "Plan scenario 2.3. Read-only routing rules chrome; empty OK.",
        "P2 - High",
        "AXP-23773",
        "tests/admin/infinity-admin-shell.spec.ts :: 2.3; specs/admin/infinity-admin-shell.md",
        [
            (
                "Navigate Voice → Outbound Routing.",
                "Outbound Routing chrome loads.",
                "URL /voice/outbound-routing; labels 'Priority' and 'Prefix' visible; main table visible; no Keycloak.",
            ),
        ],
    )
    add(
        "E2E-ADM-SH-06",
        "Infinity Admin Shell",
        "Dial Plan Profiles readable",
        "Plan scenario 2.4. Read-only dial plan chrome; empty OK.",
        "P2 - High",
        "AXP-23773",
        "tests/admin/infinity-admin-shell.spec.ts :: 2.4; specs/admin/infinity-admin-shell.md",
        [
            (
                "Navigate Voice → Dial Plan Profiles.",
                "Dial Plan Profiles chrome loads.",
                "URL /voice/dial-plan-profiles; label 'Dial Plan Name' visible; main table visible; no Keycloak.",
            ),
        ],
    )
    add(
        "E2E-ADM-SH-07",
        "Infinity Admin Shell",
        "Queues list readable",
        "Plan scenario 3.1. Read-only queues chrome; empty OK.",
        "P2 - High",
        "AXP-23773",
        "tests/admin/infinity-admin-shell.spec.ts :: 3.1; specs/admin/infinity-admin-shell.md",
        [
            (
                "Navigate to Queues.",
                "Queues list chrome loads.",
                "URL /queues; column headers Name and ID visible; main table visible; no Keycloak.",
            ),
        ],
    )
    add(
        "E2E-ADM-SH-08",
        "Infinity Admin Shell",
        "Cross-navigate Voice → Queues → Outbound Campaigns",
        "Plan scenario 3.2. Session survives shell hops into ContactSPACE embed without re-login.",
        "P1 - Critical",
        "AXP-11434",
        "tests/admin/infinity-admin-shell.spec.ts :: 3.2; specs/admin/infinity-admin-shell.md",
        [
            (
                "Open Voice → Outbound Routing.",
                "Routing page shown; still authenticated.",
                "URL /voice/outbound-routing; main table visible; no Keycloak.",
            ),
            (
                "Open Queues.",
                "Queues page shown; still authenticated.",
                "URL /queues; main table visible; no Keycloak.",
            ),
            (
                "Open Outbound Campaigns.",
                "ContactSPACE embed opens under Infinity Admin without re-authentication.",
                "URL contains app-outbound; title Avaya Infinity Admin; no Keycloak; authenticated Campaigns iframe chrome (Infinity Outbound / Campaigns).",
            ),
        ],
    )

    add(
        "E2E-ADM-CS-01",
        "ContactSPACE Outreach Admin",
        "Enter embed without re-authentication",
        "Plan scenario 1.1. SSO wiring present on new lab; no campaign config required. Partial map E2E-AL-01 / AXP-11434.",
        "P1 - Critical",
        "AXP-11434",
        "tests/admin/contactspace-outreach-admin.spec.ts :: 1.1; specs/admin/contactspace-outreach-admin.md",
        [
            (
                "Login Admin and open Outbound Campaigns.",
                "Embed opens with Campaigns chrome; no second login in parent or iframe.",
                "URL /app/core-config-ui/app-outbound; title Avaya Infinity Admin; no Keycloak; iframe present; no #username/#password in iframe; Infinity Outbound|Campaigns (or Outbound) chrome visible.",
            ),
        ],
    )
    add(
        "E2E-ADM-CS-02",
        "ContactSPACE Outreach Admin",
        "Shared session leave-and-return",
        "Plan scenario 1.2. Leave embed to Admin Home and return — SSO held.",
        "P1 - Critical",
        "AXP-11434",
        "tests/admin/contactspace-outreach-admin.spec.ts :: 1.2; specs/admin/contactspace-outreach-admin.md",
        [
            (
                "Enter Outbound Campaigns embed.",
                "Authenticated Campaigns chrome visible.",
                "Campaigns iframe chrome visible; no login form in embed.",
            ),
            (
                "Navigate to Admin Home, then return to Outbound Campaigns.",
                "No Keycloak re-prompt; embed Campaigns chrome restores.",
                "Home: Admin shell + no Keycloak; return: no Keycloak + authenticated Campaigns chrome.",
            ),
        ],
    )
    add(
        "E2E-ADM-CS-03",
        "ContactSPACE Outreach Admin",
        "Sidebar Administration menu groups present",
        "Plan scenario 1.3. Menu inventory present after install even with empty config.",
        "P2 - High",
        "AXP-11434",
        "tests/admin/contactspace-outreach-admin.spec.ts :: 1.3; specs/admin/contactspace-outreach-admin.md",
        [
            (
                "Open embed; assert top-level Campaigns and Compliance.",
                "Campaigns and Compliance nav links visible.",
                "campaigns + compliance nav links visible.",
            ),
            (
                "Expand Dashboards, Data, Reporting, Users & Groups, Setup; assert leaf links.",
                "All Administration leaves from inventory are present.",
                "Dashboards: cs-dashboards.html, cs-dashboard-ofcom.html. Data: import-export, callback-manager, filters, scheduling, dnc, data-load-history. Reporting: agent, outbound. Users: cs-users-users-groups.html. Setup: settings, kpis, audit-trail, interface-manager. No login in embed.",
            ),
        ],
    )
    add(
        "E2E-ADM-CS-04",
        "ContactSPACE Outreach Admin",
        "Dashboards (Outbound + Ofcom)",
        "Plan scenario 2.1. Dashboard chrome; widgets may be empty of metrics. Maps E2E-RPT-02 / AXP-87677 Ofcom.",
        "P1 - Critical",
        "AXP-87677",
        "tests/admin/contactspace-outreach-admin.spec.ts :: 2.1; specs/admin/contactspace-outreach-admin.md",
        [
            (
                "Open Dashboards → Outbound.",
                "Outbound dashboard shell + nested chrome load.",
                "Shell title Infinity Outbound | Dashboards; nested iframe src matches admin_nomenu; nested h3 Agents and Outbound Calls widgets visible (empty metrics OK).",
            ),
            (
                "Open Dashboards → Ofcom Compliance.",
                "Ofcom dashboard chrome loads.",
                "Shell title Ofcom; nested src dashboards/ofcom.php; text Ofcom Realtime; column header Campaign; no login in embed.",
            ),
        ],
    )
    add(
        "E2E-ADM-CS-05",
        "ContactSPACE Outreach Admin",
        "Campaigns list chrome",
        "Plan scenario 3.1. Campaign list chrome; empty campaign list OK on new lab.",
        "P1 - Critical",
        "AXP-23773",
        "tests/admin/contactspace-outreach-admin.spec.ts :: 3.1; specs/admin/contactspace-outreach-admin.md",
        [
            (
                "Open Campaigns.",
                "Campaigns list nested chrome loads (no mutate).",
                "Shell title Infinity Outbound | Campaigns; nested src initiatives.php; columnheaders Name, Campaign Type, Status; no login in embed.",
            ),
        ],
    )
    add(
        "E2E-ADM-CS-06",
        "ContactSPACE Outreach Admin",
        "Compliance shell (no nested iframe)",
        "Plan scenario 3.2. Compliance is shell tabs only — not nested admin_nomenu.",
        "P2 - High",
        "AXP-23773",
        "tests/admin/contactspace-outreach-admin.spec.ts :: 3.2; specs/admin/contactspace-outreach-admin.md",
        [
            (
                "Open Compliance.",
                "Shell-rendered tabs visible; no nested content iframe.",
                "Exact texts Configuration, Marketplace, Adherence, Log visible in shell frame; nested iframe count = 0; no login in embed.",
            ),
        ],
    )
    add(
        "E2E-ADM-CS-07",
        "ContactSPACE Outreach Admin",
        "Data menu area (all Data children)",
        "Plan scenario 4.1. Each Data leaf opens correct nested chrome; empty datasets/filters OK. Maps E2E-DS/DT/CB/DNC chrome.",
        "P2 - High",
        "AXP-82795; AXP-82796",
        "tests/admin/contactspace-outreach-admin.spec.ts :: 4.1; specs/admin/contactspace-outreach-admin.md",
        [
            (
                "Open Data → Import & Export.",
                "Import & Export nested chrome loads.",
                "Title Import & Export; nested src dataimportexportmanager.php; Available Datasets visible.",
            ),
            (
                "Open Data → Callback Manager.",
                "Callback Manager chrome loads.",
                "Title Callback Manager; nested src datacallbackmanager.php; heading Callback Manager.",
            ),
            (
                "Open Data → Filters.",
                "Filters chrome loads.",
                "Title Filters; nested src datatargetfilters.php; heading Data Filters.",
            ),
            (
                "Open Data → Scheduling.",
                "Scheduling chrome loads.",
                "Title Scheduling; nested src datatargetfilterstime.php; columnheader Time Filter Name.",
            ),
            (
                "Open Data → Internal DNC.",
                "Internal DNC chrome loads.",
                "Nested src internaldncregister.php; DNC text visible.",
            ),
            (
                "Open Data → Data Load History.",
                "Data Load History chrome loads; no login in embed.",
                "Title Data Load History; nested src dataloadhistory.php; Data Load Activities; no login in embed.",
            ),
        ],
    )
    add(
        "E2E-ADM-CS-08",
        "ContactSPACE Outreach Admin",
        "Reporting menu area",
        "Plan scenario 5.1. Agent + Outbound reporting chrome. Maps E2E-RPT-01 / AXP-87677 historical chrome.",
        "P2 - High",
        "AXP-87677",
        "tests/admin/contactspace-outreach-admin.spec.ts :: 5.1; specs/admin/contactspace-outreach-admin.md",
        [
            (
                "Open Reporting → Agent Reporting.",
                "Agent reporting page loads.",
                "Shell title Reporting | Agent; nested src reportsagent2_new.php.",
            ),
            (
                "Open Reporting → Outbound Reporting.",
                "Outbound reporting page loads; no login in embed.",
                "Shell title Reporting | Outbound; nested src reportsoutbound.php; heading Report Results; no login in embed.",
            ),
        ],
    )
    add(
        "E2E-ADM-CS-09",
        "ContactSPACE Outreach Admin",
        "Users & Groups",
        "Plan scenario 6.1. Users & Groups chrome only (no mutate). Partial map E2E-AL-11 chrome.",
        "P2 - High",
        "AXP-11434",
        "tests/admin/contactspace-outreach-admin.spec.ts :: 6.1; specs/admin/contactspace-outreach-admin.md",
        [
            (
                "Open Users & Groups.",
                "Users & Groups nested chrome loads.",
                "Shell title Users & Groups; nested src usersandgroups.php; headings Users and Groups; no login in embed.",
            ),
        ],
    )
    add(
        "E2E-ADM-CS-10",
        "ContactSPACE Outreach Admin",
        "Setup menu area",
        "Plan scenario 7.1. Setup leaves chrome; Interface Editor maps E2E-UI-01 chrome.",
        "P2 - High",
        "AXP-23773",
        "tests/admin/contactspace-outreach-admin.spec.ts :: 7.1; specs/admin/contactspace-outreach-admin.md",
        [
            (
                "Open Setup → Campaign Settings.",
                "Settings chrome loads.",
                "Title Setup | Settings; nested src settings.php; text Phone Numbers.",
            ),
            (
                "Open Setup → KPI Manager.",
                "KPI Manager chrome loads.",
                "Title Setup | KPIs; nested src initiativekpis.php; heading Campaign KPIs.",
            ),
            (
                "Open Setup → Audit Trail.",
                "Audit Trail chrome loads.",
                "Title Audit Trail; nested src audittrail.php; Audit Trail Activities.",
            ),
            (
                "Open Setup → Interface Editor.",
                "Interfaces chrome loads; no login in embed.",
                "Title Interfaces; nested src interfaces.php; heading Interfaces; no login in embed.",
            ),
        ],
    )
    return cases


def style_header(ws):
    for col, h in enumerate(HEADERS, 1):
        cell = ws.cell(1, col, h)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(wrap_text=True, vertical="center")
        cell.border = thin


def write_cases(ws, cases):
    row = 2
    for c in cases:
        n = len(c["steps"])
        for i, (step, expected, assertion) in enumerate(c["steps"], 1):
            is_first = i == 1
            summary = f"[{c['id']}] {c['suite']} — {c['title']}"
            test_data = (
                f"Suite: {c['suite']}; ID: {c['id']}; Area: {c['area']}; "
                f"Linked: {c['linked']}; Automation: {c['automation']}; "
                f"Step: {i} of {n}; "
                f"Assertion data: {assertion}; "
                f"Preconditions: lab SSO + menus installed; business config may be empty; non-destructive"
            )
            values = [
                "Test" if is_first else None,
                summary if is_first else None,
                c["description"] if is_first else None,
                step,
                expected,
                test_data,
                None,
                "Pass" if is_first else None,
                c["priority"] if is_first else None,
                "16- Operational" if is_first else None,
                "E2E" if is_first else None,
                c["linked"].split(";")[0].strip() if is_first else None,
                "Automated" if is_first else None,
                "Admin / ContactSPACE" if is_first else None,
            ]
            for col, val in enumerate(values, 1):
                cell = ws.cell(row, col, val)
                cell.alignment = wrap
                cell.border = thin
            row += 1
    widths = [12, 55, 45, 50, 45, 60, 12, 14, 14, 16, 14, 14, 14, 18]
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:N{row - 1}"
    return row - 2


def write_automation_workbook():
    cases = build_cases()
    wb = Workbook()

    # Cover / README
    cover = wb.active
    cover.title = "README"
    cover["A1"] = "AXP Admin Playwright Automation — Test Cases"
    cover["A1"].font = Font(bold=True, size=14)
    cover["A3"] = "Purpose"
    cover["A3"].font = Font(bold=True)
    cover["A4"] = (
        "Separate from Preview_Predictive_Outbound_E2E_TestCases_Zephyr.xlsx "
        "(manual Preview/Predictive E2E). This file holds Automated Admin / ContactSPACE chrome+SSO cases only."
    )
    cover["A6"] = "Preconditions"
    cover["A6"].font = Font(bold=True)
    cover["A7"] = (
        "Lab SSO + Outbound/ContactSPACE menus installed. Business config (campaigns, numbers, etc.) may be empty. Non-destructive."
    )
    cover["A9"] = "Plans / specs"
    cover["A9"].font = Font(bold=True)
    cover["A10"] = "specs/admin/infinity-admin-shell.md"
    cover["A11"] = "specs/admin/contactspace-outreach-admin.md"
    cover["A12"] = "tests/admin/infinity-admin-shell.spec.ts"
    cover["A13"] = "tests/admin/contactspace-outreach-admin.spec.ts"
    cover["A15"] = "IDs"
    cover["A15"].font = Font(bold=True)
    cover["A16"] = "E2E-ADM-SH-01..08 — Infinity Admin Shell"
    cover["A17"] = "E2E-ADM-CS-01..10 — ContactSPACE Outreach Admin (iframe)"
    cover.column_dimensions["A"].width = 120

    # Main cases
    ws = wb.create_sheet(SHEET_NAME)
    style_header(ws)
    data_rows = write_cases(ws, cases)

    # Traceability
    tr = wb.create_sheet("Automation Traceability")
    tr_headers = ["Sl. No.", "Test Scenario", "Linked AXP", "E2E Test ID(s)", "Notes"]
    for col, h in enumerate(tr_headers, 1):
        cell = tr.cell(1, col, h)
        cell.fill = header_fill
        cell.font = header_font
        cell.border = thin
    trace_rows = [
        (
            "Infinity Admin Keycloak SSO + outbound shell nav",
            "AXP-11434",
            "E2E-ADM-SH-01, E2E-ADM-SH-02, E2E-ADM-SH-08",
            "Playwright Admin shell; chrome only",
        ),
        (
            "Infinity Voice / Queues list chrome (empty OK)",
            "AXP-23773",
            "E2E-ADM-SH-03..07",
            "Numbers/Trunks/Routing/Dial Plans/Queues",
        ),
        (
            "ContactSPACE embed SSO + Administration menus",
            "AXP-11434",
            "E2E-ADM-CS-01..03",
            "Sheet: Admin Shell & ContactSPACE",
        ),
        (
            "Ofcom / Reporting dashboard chrome",
            "AXP-87677",
            "E2E-ADM-CS-04, E2E-ADM-CS-08",
            "Outbound + Ofcom dashboards; Agent/Outbound reporting",
        ),
        (
            "ContactSPACE Campaigns/Data/Setup chrome",
            "AXP-23773",
            "E2E-ADM-CS-05..07, E2E-ADM-CS-09..10",
            "Read-only; no business config required",
        ),
    ]
    for i, (title, axp, e2e, notes) in enumerate(trace_rows, 1):
        tr.cell(i + 1, 1, str(i))
        tr.cell(i + 1, 2, title)
        tr.cell(i + 1, 3, axp)
        tr.cell(i + 1, 4, e2e)
        tr.cell(i + 1, 5, notes)
    for i, w in enumerate([10, 55, 14, 40, 45], 1):
        tr.column_dimensions[get_column_letter(i)].width = w

    wb.save(AUTO_PATH)
    print(f"Created {AUTO_PATH}")
    print(f"  Cases: {len(cases)}; step rows: {data_rows}; sheets: {wb.sheetnames}")


if __name__ == "__main__":
    revert_manual_workbook()
    write_automation_workbook()
