"""
Retag Automation sheet with scenario-capability categories (not Jira Feature folders)
and rebuild Summary so Automated vs Pending is readable by scenario type.
"""
from __future__ import annotations

import re
from collections import defaultdict
from pathlib import Path

from openpyxl import load_workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

PRIMARY = Path(r"C:\logs\AXP-PW-SolutionAutomation\AXP_Admin_Automation_TestCases.xlsx")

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

# Display order for Summary
CATEGORY_ORDER = [
    "Admin — SSO & shell navigation",
    "Admin — ContactSPACE embed / menus (chrome)",
    "Sub-tenancy / cross-tenant isolation",
    "Preview / Timed Preview",
    "Predictive dialing & connect",
    "DNC / Callback / contact lists / datasets",
    "Campaign lifecycle (CRUD / pause / start / stop)",
    "Reporting / analytics / dashboards / exports",
    "Ofcom / compliance / AMD / eventing",
    "Agentless Email / SMS / mailbox",
    "Transfers / consult / conferences / hold",
    "Agent desktop — Start New Call/Chat / end conversation",
    "Agent desktop / WebRTC / media / mute / DTMF",
    "Agent Elements / IEF / hosted widgets",
    "Admin APIs / SDK config / Theme Builder",
    "Queues / staffing / realtime APIs",
    "Auth / OAuth / tokens / API regression (OR-*)",
    "MariaDB / deployment / ops",
    "Omni SDK / BYO video / Elements",
    "Infra — AKS / HCI / Arc runbooks",
    "Bug-fix canaries (generic AC)",
    "Other / unclassified",
]


def scenario_category(summary: str, test_data: str = "", description: str = "") -> str:
    text = f"{summary} {test_data} {description}".lower()
    s = summary or ""

    # Automated Admin chrome first (explicit IDs)
    if "E2E-ADM-SH-" in s or "infinity admin shell" in text:
        return "Admin — SSO & shell navigation"
    if "E2E-ADM-CS-" in s or "contactspace outreach admin" in text:
        return "Admin — ContactSPACE embed / menus (chrome)"

    # Noise / non-product capability buckets
    if "tester verifies fixed behaviour for this bug" in text:
        return "Bug-fix canaries (generic AC)"
    if any(k in text for k in ("aks ", "aks/", "hci ", "azcmagent", "arc extensions", "runbook", "dell sbe")):
        return "Infra — AKS / HCI / Arc runbooks"
    if re.search(r"\[or-", text) or "outbound-regression-26.4" in text:
        return "Auth / OAuth / tokens / API regression (OR-*)"
    if "pipeline creates a zephyr" in text or "canary:" in text:
        return "Bug-fix canaries (generic AC)"

    # Feature-id shortcuts from TC titles
    if "tc-ac-axp91541" in text or "tc-ac-axp95452" in text:
        return "Sub-tenancy / cross-tenant isolation"
    if "tc-ac-axp100212" in text or "tc-ac-axp102176" in text:
        return "Ofcom / compliance / AMD / eventing"
    if "tc-ac-axp95209" in text:
        return "Agent Elements / IEF / hosted widgets"
    if "tc-ac-axp86128" in text or "start new call" in text or "start new chat" in text:
        return "Agent desktop — Start New Call/Chat / end conversation"
    if "tc-ac-axp91742" in text or "theme builder" in text or "sdk configuration" in text:
        return "Admin APIs / SDK config / Theme Builder"
    if "tc-ac-axp86130" in text:
        return "Agent desktop / WebRTC / media / mute / DTMF"

    # Sub-tenancy
    if any(
        k in text
        for k in (
            "sub-tenant",
            "subtenant",
            "sub tenancy",
            "neighboring",
            "cross-tenant",
            "cross tenant",
            "other sub-tenant",
            "owning sub-tenant",
            "collector",
        )
    ):
        return "Sub-tenancy / cross-tenant isolation"

    # Preview
    if any(k in text for k in ("preview", "timed-preview", "timed preview", "countdown")):
        return "Preview / Timed Preview"

    # Ofcom / AMD / compliance before generic predictive
    if any(
        k in text
        for k in (
            "ofcom",
            "compliance",
            "tcpa",
            "safe harbor",
            "informationalmessage",
            "eventing",
            "webhook",
            "answering-machine",
            "answering machine",
            "classified human",
            "data.details.amd",
            "detection begins",
            "detection fires",
            "detection dialog",
        )
    ):
        return "Ofcom / compliance / AMD / eventing"

    # Predictive
    if any(
        k in text
        for k in (
            "predictive",
            "screen-pop",
            "screen pop",
            "pacing",
            "bridged",
            "customer phone is ringing",
            "far end disconnects",
            "agent joins after the customer",
        )
    ):
        return "Predictive dialing & connect"

    # DNC / callback / lists
    if any(
        k in text
        for k in (
            "do not call",
            "dnc",
            "callback",
            "contact list",
            "contact-list",
            "dataset",
            "list manager",
            "data load",
        )
    ):
        return "DNC / Callback / contact lists / datasets"

    # Campaign lifecycle
    if any(
        k in text
        for k in (
            "pause",
            "resume",
            "delete of a campaign",
            "campaign is saved",
            "creates a new outbound campaign",
            "clone",
            "caller id",
            "caller-id",
        )
    ):
        return "Campaign lifecycle (CRUD / pause / start / stop)"

    # Reporting
    if any(
        k in text
        for k in (
            "report",
            "analytics",
            "dashboard",
            "historical",
            "kpi",
            "trend",
        )
    ):
        return "Reporting / analytics / dashboards / exports"

    # Agentless
    if any(k in text for k in ("email", "sms", "mailbox", "agentless", "emails per minute")):
        return "Agentless Email / SMS / mailbox"

    # Transfers
    if any(
        k in text
        for k in (
            "transfer",
            "consult",
            "conference",
            "blind transfer",
            "warm transfer",
        )
    ):
        return "Transfers / consult / conferences / hold"

    # End conversation / start new already handled; Elements
    if any(k in text for k in ("element", "hosted element", "shared sign-in", "ief")):
        return "Agent Elements / IEF / hosted widgets"

    # Admin APIs
    if any(
        k in text
        for k in (
            "administrator lists",
            "tenant admin",
            "patches voice routing",
            "sdk config",
            "administration apis",
            "registration names",
        )
    ):
        return "Admin APIs / SDK config / Theme Builder"

    # Agent media / WebRTC / DTMF / devices
    if any(
        k in text
        for k in (
            "microphone",
            "camera",
            "mute",
            "webrtc",
            "video",
            "headset",
            "dtmf",
            "device",
            "mic and speaker",
            "functional-test-bed",
            "dsp",
            "secure payment",
            "quick dial",
            "end call",
            "end conversation",
        )
    ):
        return "Agent desktop / WebRTC / media / mute / DTMF"

    # Queues / staffing
    if any(
        k in text
        for k in (
            "queue",
            "staffed",
            "available then away",
            "realtime",
            "ringing interaction",
        )
    ):
        return "Queues / staffing / realtime APIs"

    # Auth / OAuth
    if any(
        k in text
        for k in (
            "oauth",
            "token",
            "client-credentials",
            "authentication",
        )
    ):
        return "Auth / OAuth / tokens / API regression (OR-*)"

    # MariaDB / ops
    if any(
        k in text
        for k in (
            "mariadb",
            "mysql",
            "usemariadb",
            "deployment",
            "fresh install",
            "reconcile",
            "replica",
        )
    ):
        return "MariaDB / deployment / ops"

    # Omni SDK
    if any(k in text for k in ("omni sdk", "omni", "byo", "self-hosted")):
        return "Omni SDK / BYO video / Elements"

    return "Other / unclassified"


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


def main() -> None:
    src = PRIMARY
    alt_src = PRIMARY.with_name("AXP_Admin_Automation_TestCases_RETAGGED.xlsx")
    if not src.exists() and alt_src.exists():
        src = alt_src
    # Prefer retagged if it is newer / primary locked later
    if alt_src.exists() and src.exists():
        # start from whichever has Automation sheet with most rows
        pass
    wb = load_workbook(src if src.exists() else alt_src)
    ws = wb["Automation"]
    headers = [c.value for c in next(ws.iter_rows(min_row=1, max_row=1))]
    i_suite = headers.index("Suite / Category")
    i_type = headers.index("Issue Type")
    i_sum = headers.index("Summary")
    i_desc = headers.index("Description")
    i_data = headers.index("Test Data")
    i_auto = headers.index("Test Automation")
    i_ticket = headers.index("Customer Ticket")
    i_status = headers.index("Execution Status")

    # Carry category onto step-continuation rows
    last_cat = None
    tests: list[dict] = []

    for row_idx in range(2, ws.max_row + 1):
        issue_type = ws.cell(row_idx, i_type + 1).value
        summary = ws.cell(row_idx, i_sum + 1).value or ""
        desc = ws.cell(row_idx, i_desc + 1).value or ""
        data = ws.cell(row_idx, i_data + 1).value or ""
        auto = ws.cell(row_idx, i_auto + 1).value or ""
        ticket = ws.cell(row_idx, i_ticket + 1).value or ""
        status = ws.cell(row_idx, i_status + 1).value or ""

        if issue_type == "Test":
            last_cat = scenario_category(str(summary), str(data), str(desc))
            ws.cell(row_idx, i_suite + 1, last_cat)
            tests.append(
                {
                    "category": last_cat,
                    "summary": summary,
                    "automation": str(auto).strip(),
                    "ticket": ticket,
                    "status": status or "Not Run",
                }
            )
        else:
            if last_cat:
                ws.cell(row_idx, i_suite + 1, last_cat)

    # Rebuild Summary sheet
    if "Summary" in wb.sheetnames:
        del wb["Summary"]
    summary_ws = wb.create_sheet("Summary", 0)

    by_cat: dict[str, dict[str, list]] = defaultdict(lambda: {"Automated": [], "Pending": []})
    for t in tests:
        bucket = "Automated" if t["automation"].lower() == "automated" else "Pending"
        by_cat[t["category"]][bucket].append(t)

    auto_n = sum(len(v["Automated"]) for v in by_cat.values())
    pend_n = sum(len(v["Pending"]) for v in by_cat.values())

    summary_ws["A1"] = "Automation coverage by scenario category"
    summary_ws["A1"].font = Font(bold=True, size=14)
    summary_ws["A2"] = (
        "Categories describe WHAT is tested (capability), not Jira Feature/folder names. "
        "Filter the Automation sheet by column A (Suite / Category) or Test Automation."
    )
    summary_ws["A2"].alignment = wrap
    summary_ws.row_dimensions[2].height = 36

    summary_ws["A4"] = "Overall"
    summary_ws["A4"].font = Font(bold=True, size=12)
    for col, h in enumerate(["Metric", "Count"], 1):
        summary_ws.cell(5, col, h)
    style_header(summary_ws, 5, 2)
    summary_ws.cell(6, 1, "Automated (Playwright)")
    summary_ws.cell(6, 2, auto_n).fill = auto_fill
    border_row(summary_ws, 6, 2)
    summary_ws.cell(7, 1, "Pending automation")
    summary_ws.cell(7, 2, pend_n).fill = pending_fill
    border_row(summary_ws, 7, 2)
    summary_ws.cell(8, 1, "Total scenarios")
    summary_ws.cell(8, 2, auto_n + pend_n).fill = total_fill
    border_row(summary_ws, 8, 2)
    pct = f"{(auto_n / (auto_n + pend_n) * 100):.0f}%" if (auto_n + pend_n) else "n/a"
    summary_ws.cell(9, 1, "% Automated")
    summary_ws.cell(9, 2, pct)
    border_row(summary_ws, 9, 2)

    # Category table
    summary_ws["A11"] = "By scenario category"
    summary_ws["A11"].font = Font(bold=True, size=12)
    headers = [
        "Scenario category",
        "Automated",
        "Pending",
        "Total",
        "% Automated",
        "Automation status",
        "Example pending scenario",
    ]
    for col, h in enumerate(headers, 1):
        summary_ws.cell(12, col, h)
    style_header(summary_ws, 12, len(headers))

    ordered = [c for c in CATEGORY_ORDER if c in by_cat] + [
        c for c in sorted(by_cat.keys()) if c not in CATEGORY_ORDER
    ]
    r = 13
    for cat in ordered:
        a = len(by_cat[cat]["Automated"])
        p = len(by_cat[cat]["Pending"])
        total = a + p
        if total == 0:
            continue
        if a and not p:
            status = "DONE — fully automated"
            status_fill = auto_fill
        elif a and p:
            status = "PARTIAL — some automated"
            status_fill = total_fill
        else:
            status = "PENDING — not automated yet"
            status_fill = pending_fill
        example = ""
        if by_cat[cat]["Pending"]:
            example = str(by_cat[cat]["Pending"][0]["summary"] or "")[:120]
        elif by_cat[cat]["Automated"]:
            example = "(all automated) " + str(by_cat[cat]["Automated"][0]["summary"] or "")[:100]

        summary_ws.cell(r, 1, cat)
        summary_ws.cell(r, 2, a).fill = auto_fill
        summary_ws.cell(r, 3, p).fill = pending_fill
        summary_ws.cell(r, 4, total)
        summary_ws.cell(r, 5, f"{(a / total * 100):.0f}%")
        cell_status = summary_ws.cell(r, 6, status)
        cell_status.fill = status_fill
        summary_ws.cell(r, 7, example)
        border_row(summary_ws, r, 7)
        r += 1

    # Automated list (short)
    r += 1
    summary_ws.cell(r, 1, "What is already automated (18)")
    summary_ws.cell(r, 1).font = Font(bold=True, size=12)
    r += 1
    for col, h in enumerate(["Scenario category", "Test ID / Summary", "Status"], 1):
        summary_ws.cell(r, col, h)
    style_header(summary_ws, r, 3)
    r += 1
    for t in tests:
        if t["automation"].lower() != "automated":
            continue
        summary_ws.cell(r, 1, t["category"])
        summary_ws.cell(r, 2, t["summary"])
        summary_ws.cell(r, 3, "Automated").fill = auto_fill
        border_row(summary_ws, r, 3)
        r += 1

    # Pending backlog by category (collapsed examples — full list on Automation filter)
    r += 1
    summary_ws.cell(r, 1, "Pending backlog — counts by category (filter Automation sheet for full list)")
    summary_ws.cell(r, 1).font = Font(bold=True, size=12)
    r += 1
    for col, h in enumerate(
        ["Scenario category", "Pending count", "Sample IDs (up to 5)", "How to filter"], 1
    ):
        summary_ws.cell(r, col, h)
    style_header(summary_ws, r, 4)
    r += 1
    for cat in ordered:
        pending_list = by_cat[cat]["Pending"]
        if not pending_list:
            continue
        ids = []
        for t in pending_list[:5]:
            m = re.search(r"\[([^\]]+)\]", str(t["summary"] or ""))
            ids.append(m.group(1) if m else str(t["summary"])[:30])
        summary_ws.cell(r, 1, cat)
        summary_ws.cell(r, 2, len(pending_list)).fill = pending_fill
        summary_ws.cell(r, 3, ", ".join(ids))
        summary_ws.cell(r, 4, f'Automation!A:A = "{cat}" AND Test Automation = Manual')
        border_row(summary_ws, r, 4)
        r += 1

    for i, w in enumerate([48, 14, 14, 10, 12, 28, 70], 1):
        summary_ws.column_dimensions[get_column_letter(i)].width = w
    summary_ws.freeze_panes = "A13"

    # README tip
    if "README" in wb.sheetnames:
        readme = wb["README"]
        readme["A10"] = "How to read coverage"
        readme["A10"].font = Font(bold=True)
        readme["A11"] = (
            "Use Summary sheet for scenario categories (capability areas). "
            "Column A on Automation is Suite / Category — not Jira folder name. "
            "Automated rows are green in Test Automation column."
        )

    tmp = PRIMARY.with_suffix(".xlsx.tmp")
    wb.save(tmp)
    try:
        tmp.replace(PRIMARY)
        print(f"Updated {PRIMARY}")
    except OSError:
        alt = PRIMARY.with_name("AXP_Admin_Automation_TestCases_RETAGGED.xlsx")
        tmp.replace(alt)
        print(f"Locked; wrote {alt}")

    print(f"Tests: {len(tests)} | Automated: {auto_n} | Pending: {pend_n}")
    print("Category breakdown:")
    for cat in ordered:
        a = len(by_cat[cat]["Automated"])
        p = len(by_cat[cat]["Pending"])
        if a or p:
            print(f"  {a:3d} auto | {p:3d} pend | {cat}")


if __name__ == "__main__":
    main()
