"""Append Preview Campaign Admin automated scenarios to Automated sheet."""
from pathlib import Path
from openpyxl import load_workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side

PRIMARY = Path(r"C:\logs\AXP-PW-SolutionAutomation\AXP_Admin_Automation_TestCases.xlsx")
auto_fill = PatternFill("solid", fgColor="C6EFCE")
thin = Border(
    left=Side(style="thin", color="B0B0B0"),
    right=Side(style="thin", color="B0B0B0"),
    top=Side(style="thin", color="B0B0B0"),
    bottom=Side(style="thin", color="B0B0B0"),
)
wrap = Alignment(wrap_text=True, vertical="top")

CASES = [
    ("E2E-ADM-PV-01", "1.1", "Open Campaigns in ContactSPACE Admin (embed)",
     "Planner+Generator. Preview plan 1.1. Enter Outbound Campaigns embed; Campaigns list + Add chrome."),
    ("E2E-ADM-PV-02", "1.2", "Create Preview campaign (name, security group, Dialer Type)",
     "Planner+Generator. Preview plan 1.2. Add unique PW-Preview campaign; Dialer Type=Preview; Save."),
    ("E2E-ADM-PV-03", "1.3", "Avaya Infinity integration — associate AXP_PREVIEW_QUEUE1",
     "Planner+Generator. Preview plan 1.3. Map Associated Infinity Queue from env QUEUE1."),
    ("E2E-ADM-PV-04", "1.4", "Persist, list presence, and reopen Preview configuration",
     "Planner+Generator. Preview plan 1.4. Reopen Dialer+Infinity; cleanup prefix-only."),
    ("E2E-ADM-PV-05", "2.1", "Set campaign Timezone from AXP_PREVIEW_TIMEZONE",
     "Planner+Generator. Preview plan 2.1. Opening Hours #initiativetimezone."),
    ("E2E-ADM-PV-06", "2.2", "Add phone number under Setup → Campaign Settings",
     "Planner+Generator. Preview plan 2.2. Setup Phone Numbers; reuse-or-add from env."),
    ("E2E-ADM-PV-07", "2.3", "Map AXP_PREVIEW_PHONE_NUMBER on the campaign",
     "Planner+Generator. Preview plan 2.3. General #callerid + CLI Rotation."),
    ("E2E-ADM-PV-08", "2.4", "Upload dataset via List Manager (AXP_PREVIEW_DATASET_PATH)",
     "Planner+Generator. Preview plan 2.4. List Manager New Dataset upload."),
]

wb = load_workbook(PRIMARY)
ws = wb["Automated"]
headers = [c.value for c in ws[1]]
idx = {h: i + 1 for i, h in enumerate(headers)}
sum_i = idx["Summary"]
existing = set()
for r in range(2, ws.max_row + 1):
    s = str(ws.cell(r, sum_i).value or "")
    for eid, *_ in CASES:
        if eid in s:
            existing.add(eid)

row = ws.max_row + 1
added = 0
for eid, scen, title, desc in CASES:
    if eid in existing:
        print("skip", eid)
        continue
    vals = {
        "Suite / Category": "Preview / Timed Preview",
        "Issue Type": "Test",
        "Summary": f"[E2E-ADM-PV-{eid[-2:]}] Preview Campaign Administration — {title}" if False else f"[{eid}] Preview Campaign Administration — {title}",
        "Description": desc,
        "Test Step": f"Execute plan scenario {scen}: {title}",
        "Expected Result": f"Scenario {scen} assertions pass per specs/admin/preview/campaign-administration.md",
        "Test Data": f"Env: AXP_PREVIEW_*; Spec: tests/admin/preview/campaign-administration.spec.ts :: {scen}",
        "Execution Status": "Passed",
        "Priority": "P1 - Critical",
        "Test Areas": "Preview Campaign Admin",
        "Test Activities": "E2E",
        "Customer Ticket": "",
        "Test Automation": "Automated",
        "Components": f"tests/admin/preview/campaign-administration.spec.ts :: {scen}; specs/admin/preview/campaign-administration.md",
    }
    # fix summary properly
    vals["Summary"] = f"[{eid}] Preview Campaign Administration — {title}"
    for h, v in vals.items():
        if h in idx:
            cell = ws.cell(row, idx[h], v)
            cell.alignment = wrap
            cell.border = thin
            if h == "Test Automation":
                cell.fill = auto_fill
    row += 1
    added += 1
    print("added", eid)

type_i = idx["Issue Type"]
n = sum(1 for r in range(2, ws.max_row + 1) if ws.cell(r, type_i).value == "Test")
wb.save(PRIMARY)
print(f"Automated tests now={n} added={added}")
