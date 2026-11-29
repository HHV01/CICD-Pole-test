#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Chuẩn hóa bộ Testcase BecaWork từ file Excel gốc:
  Input (giữ nguyên, không sửa): BecaWork_TestCases_App Mobile_Version 2.4.0.xlsx
  Output 1 (Chuẩn Option C 4-sheet): testcases/BO_TESTCASE_BECAWORK_CHUAN.xlsx
  Output 2 (Bảng phân loại Bước 1):   automation_mapping.xlsx
"""

import os
import re
import sys
from collections import Counter

import openpyxl
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

from export_excel_report import write_option_c_workbook

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

REPO_ROOT = os.path.dirname(SCRIPT_DIR)
SOURCE_XLSX = os.path.join(REPO_ROOT, "BecaWork_TestCases_App Mobile_Version 2.4.0.xlsx")
SOURCE_SHEET = "Test Cases AppBecawork v2.0.5"

OUT_STANDARD_XLSX = os.path.join(REPO_ROOT, "testcases", "BO_TESTCASE_BECAWORK_CHUAN.xlsx")
OUT_MAPPING_XLSX = os.path.join(REPO_ROOT, "automation_mapping.xlsx")


def clean_text(val) -> str:
    if val is None:
        return ""
    s = str(val).strip()
    if s in ("#VALUE!", "#REF!", "#NAME?", "#N/A"):
        return ""
    return s


def normalize_multiline_steps(text: str) -> str:
    """Chuẩn hóa xuống dòng gọn gàng giữa các bước 1., 2., 3."""
    if not text:
        return ""
    lines = [ln.strip() for ln in text.replace("\r\n", "\n").replace("\r", "\n").split("\n") if ln.strip()]
    return "\n".join(lines)


def infer_spec_file(module: str) -> str:
    m = module.lower()
    if m.startswith("đăng nhập"):
        return "tests/ui/becawork/becawork-login.spec.ts"
    if m.startswith("trang chủ"):
        return "tests/ui/becawork/becawork-home.spec.ts"
    if m.startswith("thông báo"):
        return "tests/ui/becawork/becawork-notification.spec.ts"
    if m.startswith("thêm mới"):
        return "tests/ui/becawork/becawork-quick-add.spec.ts"
    if m.startswith("quy trình"):
        return "tests/ui/becawork/becawork-workflow.spec.ts"
    if "công việc" in m:
        return "tests/ui/becawork/becawork-task.spec.ts"
    if m.startswith("validation"):
        return "tests/ui/becawork/becawork-validation.spec.ts"
    if m.startswith("mạng nội bộ"):
        return "tests/ui/becawork/becawork-social.spec.ts"
    if m.startswith("chat"):
        return "tests/ui/becawork/becawork-chat.spec.ts"
    if m.startswith("trang cá nhân"):
        return "tests/ui/becawork/becawork-profile.spec.ts"
    if m.startswith("điều hướng") or m.startswith("load lại trang"):
        return "tests/ui/becawork/becawork-navigation.spec.ts"
    if m.startswith("lịch"):
        return "tests/ui/becawork/becawork-calendar.spec.ts"
    if m.startswith("non-functional"):
        return "tests/ui/becawork/becawork-non-functional.spec.ts"
    if m.startswith("share") or m.startswith("thư viện"):
        return "tests/ui/becawork/becawork-share.spec.ts"
    return "tests/ui/becawork/becawork-other.spec.ts"


def classify_testcase(row: dict) -> dict:
    """
    Phân loại khả năng automate (Full / Partial / Manual-only), Lý do, Ưu tiên, Phụ thuộc, File dự kiến.
    """
    tc_id = row["tc_id"]
    module = row["module"]
    ts_id = row["ts_id"]
    tc_type = row["type"]
    desc = row["tc_desc"]
    steps = row["steps"]
    pre = row["pre"]

    spec_file = infer_spec_file(module)

    # Mức ưu tiên theo lộ trình Smoke -> Feature -> Regression -> Performance/Manual
    if tc_type == "Smoke":
        priority = "P0 - Smoke"
    elif tc_type == "Feature":
        priority = "P1 - Feature"
    elif tc_type == "Regression":
        priority = "P2 - Regression"
    else:
        priority = "P3 - Performance"

    # 1. CHỈ bỏ qua / hoãn các case cần nhiều tài khoản hoặc làm khóa/thay đổi mật khẩu tài khoản duy nhất (11 TC)
    multi_account_reasons = {
        "TC_LOGIN_02_04": (
            "Bỏ qua do hiện chỉ có 1 account: Cần tài khoản mới chưa từng đăng nhập dùng mật khẩu mặc định.",
            "Cần tài khoản phụ mới cấp chưa đổi mật khẩu lần đầu",
        ),
        "TC_LOGIN_02_06": (
            "Bỏ qua do hiện chỉ có 1 account: Nhập sai quá số lần sẽ khóa tài khoản chính duy nhất.",
            "Cần tài khoản test phụ riêng cho negative lock test",
        ),
        "TC_LOGIN_03_02": (
            "Bỏ qua do hiện chỉ có 1 account: Cần >= 2 tài khoản đã lưu để kiểm tra danh sách nhiều tài khoản.",
            "Cần >= 2 tài khoản khác nhau",
        ),
        "TC_LOGIN_04_01": (
            "Bỏ qua do hiện chỉ có 1 account: Tránh gửi yêu cầu reset mật khẩu vào tài khoản chính duy nhất.",
            "Cần tài khoản test phụ + hộp thư riêng",
        ),
        "TC_LOGIN_04_04": (
            "Bỏ qua do hiện chỉ có 1 account: Đặt lại mật khẩu từ email sẽ đổi mật khẩu tài khoản chính duy nhất.",
            "Cần tài khoản test phụ + hộp thư email reset riêng",
        ),
        "TC_PROFILE_01_04": (
            "Bỏ qua do hiện chỉ có 1 account: Đổi mật khẩu trên tài khoản duy nhất sẽ gián đoạn toàn bộ phiên test.",
            "Cần tài khoản test phụ riêng để đổi mật khẩu an toàn",
        ),
        "TC_TASK_02_02": (
            "Bỏ qua do hiện chỉ có 1 account: Yêu cầu đăng nhập bằng tài khoản thứ 2 có vai trò Người phối hợp.",
            "Cần tài khoản phụ đóng vai trò Người phối hợp",
        ),
        "TC_TASK_02_03": (
            "Bỏ qua do hiện chỉ có 1 account: Yêu cầu đăng nhập bằng tài khoản thứ 2 có vai trò Người theo dõi.",
            "Cần tài khoản phụ đóng vai trò Người theo dõi",
        ),
        "TC_CAL_08_07": (
            "Bỏ qua do hiện chỉ có 1 account: Yêu cầu tài khoản không được phân quyền xem chi tiết sự kiện.",
            "Cần tài khoản thứ 2 bị giới hạn quyền Lịch",
        ),
        "TC-SHARE-007": (
            "Bỏ qua do hiện chỉ có 1 account: Yêu cầu tài khoản không có quyền truy cập thư mục Thư viện.",
            "Cần tài khoản phụ không được phân quyền thư mục",
        ),
        "TC-SHARE-045": (
            "Bỏ qua do hiện chỉ có 1 account: Kịch bản đối chiếu quyền giữa User A và User B (cần >= 2 tài khoản).",
            "Cần 2 tài khoản User A & User B phân quyền khác nhau",
        ),
    }

    if tc_id in multi_account_reasons:
        m_reason, m_dep = multi_account_reasons[tc_id]
        return {
            "ability": "Manual-only",
            "reason": m_reason,
            "priority": "P4 - Bỏ qua (Cần nhiều account)",
            "dependency": m_dep,
            "spec_file": "N/A (Cần nhiều account)",
            "auto_status": "Manual Only",
        }

    # 2. Toàn bộ 266 test case còn lại đều đưa vào kế hoạch Automation Playwright Web
    if tc_id in ("TC_QR_01_01", "TC_QR_01_02", "TC_QR_01_03"):
        return {
            "ability": "Full",
            "reason": "Đưa vào Automation Playwright: dùng fake camera stream (--use-fake-device-for-media-stream) hoặc context.clearPermissions() kiểm tra quyền camera & thông báo QR trên Web (vế QR không quyền ở TC_QR_01_02 ghi nhận nếu có dữ liệu test).",
            "priority": priority,
            "dependency": "Xác minh nút quét QR trên Web workflow.vntts.vn + Chromium fake media stream",
            "spec_file": spec_file,
            "auto_status": "Not Started",
        }

    if ts_id == "TS_NAV_02":
        return {
            "ability": "Full",
            "reason": "Đưa vào Automation Playwright: kiểm tra làm mới trang & tải lại dữ liệu qua page.reload() / nút Refresh trên Web và xác minh loading/dữ liệu mới.",
            "priority": priority,
            "dependency": "Tài khoản đăng nhập hợp lệ (project/.env)",
            "spec_file": spec_file,
            "auto_status": "Not Started",
        }

    if module == "Non-functional - Mạng":
        return {
            "ability": "Full",
            "reason": "Đưa vào Automation Playwright: mô phỏng mất mạng / khôi phục mạng bằng context.setOffline(true/false) và page.route abort() để verify thông báo lỗi và giữ dữ liệu form.",
            "priority": priority,
            "dependency": "Playwright BrowserContext.setOffline()",
            "spec_file": spec_file,
            "auto_status": "Not Started",
        }

    if module == "Non-functional - Thông báo đẩy":
        if tc_id == "TC_NFR_03_03":
            return {
                "ability": "Full",
                "reason": "Đưa vào Automation Playwright bằng 1 tài khoản mở 2 tab/context song song: context 1 đổi trạng thái công việc, context 2 kiểm tra cập nhật UI/chuông thông báo.",
                "priority": priority,
                "dependency": "2 BrowserContext cùng 1 tài khoản (TEST_USER)",
                "spec_file": spec_file,
                "auto_status": "Not Started",
            }
        return {
            "ability": "Full",
            "reason": "Đưa vào Automation Playwright: kiểm tra Notification API, cấp/từ chối quyền notifications (grantPermissions / clearPermissions) và kiểm tra chuông thông báo trong app.",
            "priority": priority,
            "dependency": "BrowserContext permissions(['notifications']) + chuông thông báo Web",
            "spec_file": spec_file,
            "auto_status": "Not Started",
        }

    if module == "Non-functional - UI/Thiết bị":
        return {
            "ability": "Full",
            "reason": "Đưa vào Automation Playwright: kiểm tra đa viewport (1920x1080, 768x1024, 390x844), xoay portrait/landscape (844x390), chuyển tab ẩn/hiện visibility và đo cuộn danh sách dài.",
            "priority": priority,
            "dependency": "Playwright setViewportSize / multi-tab / scroll benchmark",
            "spec_file": spec_file,
            "auto_status": "Not Started",
        }

    if tc_id.startswith("TC-SHARE-"):
        return {
            "ability": "Full",
            "reason": "Đưa vào Automation Playwright: chuyển hóa kịch bản đính kèm/upload/chia sẻ file (Thư viện, Công việc, Chat, validate định dạng/dung lượng, giả lập lỗi API 500 qua page.route, mobile viewport emulation) sang luồng Web tương ứng.",
            "priority": priority,
            "dependency": "Static test files trong test-data/ + xác minh route upload/share trên Web workflow.vntts.vn",
            "spec_file": spec_file,
            "auto_status": "Not Started",
        }

    if tc_id == "TC_NFR_02_01":
        return {
            "ability": "Full",
            "reason": "Đưa vào Automation Playwright: clear/expire auth cookie & localStorage token rồi thao tác để kiểm tra ép đăng nhập lại.",
            "priority": priority,
            "dependency": "Xác minh cơ chế lưu session/token trên Web workflow.vntts.vn",
            "spec_file": spec_file,
            "auto_status": "Not Started",
        }

    if tc_id == "TC_NFR_02_03":
        return {
            "ability": "Full",
            "reason": "Đưa vào Automation Playwright: mở 2 BrowserContext độc lập đăng nhập cùng 1 tài khoản (TEST_USER) để kiểm tra chính sách phiên song song.",
            "priority": priority,
            "dependency": "2 BrowserContext dùng cùng 1 tài khoản (TEST_USER)",
            "spec_file": spec_file,
            "auto_status": "Not Started",
        }

    # Các case UI Web tiêu chuẩn còn lại (dùng 1 tài khoản)
    dep = "Tài khoản đăng nhập hợp lệ (project/.env) + xác minh DOM thực tế trên workflow.vntts.vn"
    if ts_id == "TS_LOGIN_03":
        dep = "Xác minh trên Web workflow.vntts.vn có màn hình Danh sách tài khoản đã lưu hay không"
    elif ts_id in ("TS_LOGIN_01", "TS_LOGIN_02", "TS_LOGIN_04"):
        dep = "Xác minh luồng login Web 1 bước hay 2 bước trên workflow.vntts.vn"
    elif module.startswith("Quy trình - Phê duyệt"):
        dep = "Tài khoản chính thao tác trên phiếu Chờ duyệt của chính mình / dữ liệu sẵn có trên Web"
    elif tc_id == "TC_CHAT_01_07":
        dep = "Known Issue (Excel gốc đang FAIL); giữ nguyên expected chuẩn khi automate"
    elif module == "Thêm mới":
        dep = "Xác minh nút '+' Thêm mới / menu tương ứng trên Web workflow.vntts.vn"
    elif module == "Validation - Upload file":
        dep = "Static test files trong test-data/ (empty_0b.jpg, oversize_11mb.jpg, invalid_fake_image.jpg, synthetic_car.png)"

    reason = (
        "Đưa vào Automation Playwright: automate Full bằng Playwright POM sau khi xác minh DOM thực tế trên workflow.vntts.vn."
    )
    if tc_id == "TC_CHAT_01_07":
        reason = "Đưa vào Automation Playwright (case đang FAIL theo file gốc); giữ nguyên assertion đúng để bắt defect."

    return {
        "ability": "Full",
        "reason": reason,
        "priority": priority,
        "dependency": dep,
        "spec_file": spec_file,
        "auto_status": "Not Started",
    }


def load_source_rows():
    wb = openpyxl.load_workbook(SOURCE_XLSX, data_only=True)
    ws = wb[SOURCE_SHEET]

    # Lưu thông tin merged cells ở cột K (Tester Note) để không bị gán nhầm note nếu chỉ áp dụng dòng đầu
    # Thực tế ở K142:K144: dòng 142 (TC_VAL_02_01) có note về chat upload, đọc value theo dòng gốc
    rows = []
    cur_ts_id = ""
    cur_mod = ""
    cur_ts_desc = ""

    for idx in range(12, ws.max_row + 1):
        vals = [ws.cell(idx, c).value for c in range(1, 14)]
        if not any(vals):
            continue

        if clean_text(vals[0]):
            cur_ts_id = clean_text(vals[0])
        if clean_text(vals[1]):
            cur_mod = clean_text(vals[1])
        if clean_text(vals[2]):
            cur_ts_desc = clean_text(vals[2])

        raw_tc_id = clean_text(vals[3])
        missing_id_original = False
        if not raw_tc_id:
            # Row 178 gốc trống ID (TS_NAV_02)
            raw_tc_id = "TC_NAV_02_01"
            missing_id_original = True

        tester_note = clean_text(vals[10])
        dev_note = clean_text(vals[11])
        status_raw = clean_text(vals[9]).upper() or "NOT RUN"
        type_raw = clean_text(vals[8]) or "Regression"

        row_obj = {
            "excel_row": idx,
            "ts_id": cur_ts_id,
            "module": cur_mod,
            "ts_desc": cur_ts_desc,
            "tc_id": raw_tc_id,
            "missing_id_original": missing_id_original,
            "tc_desc": clean_text(vals[4]),
            "pre": clean_text(vals[5]),
            "steps": normalize_multiline_steps(clean_text(vals[6])),
            "expected": normalize_multiline_steps(clean_text(vals[7])),
            "type": type_raw,
            "status": status_raw,
            "tester_note": tester_note,
            "dev_note": dev_note,
            "tester": clean_text(vals[12]),
        }
        row_obj["mapping"] = classify_testcase(row_obj)
        rows.append(row_obj)

    return rows


def build_standard_excel(rows):
    ui_rows = []
    for item in rows:
        m = item["mapping"]
        scenario_title = f"[{item['module']}] {item['ts_desc']}" if item["ts_desc"] else f"[{item['module']}]"

        if item["status"] == "FAIL":
            actual_result = item["tester_note"] or "FAIL (theo kết quả chạy thủ công file gốc)"
        elif item["tester_note"]:
            actual_result = f"PASS (Ghi nhận thủ công) — Lưu ý: {item['tester_note']}"
        else:
            actual_result = "PASS (theo kết quả kiểm thử thủ công v2.0.5)"

        note_parts = []
        if item["missing_id_original"]:
            note_parts.append("[Chuẩn hóa] Dòng 178 file gốc trống Test Case ID -> gán mã TC_NAV_02_01.")
        if item["tester_note"]:
            note_parts.append(f"Tester Note: {item['tester_note']}")
        if item["dev_note"]:
            note_parts.append(f"Dev Note: {item['dev_note']}")
        note_parts.append(f"Phân loại Auto ({m['ability']}): {m['reason']}")
        if m["spec_file"] != "N/A (Manual-only)" and m["spec_file"] != "N/A (Không áp dụng cho Web)":
            note_parts.append(f"Spec dự kiến: {m['spec_file']}")

        ui_rows.append({
            "ts_id": item["ts_id"],
            "sc_title": scenario_title,
            "tc_id": item["tc_id"],
            "tc_desc": item["tc_desc"],
            "pre": item["pre"],
            "steps": item["steps"],
            "expected": item["expected"],
            "actual": actual_result,
            "type": item["type"],
            "status": item["status"],
            "notes": "\n".join(note_parts),
            "tester": item["tester"],
            "auto_status": m["auto_status"],
            "execution_source": "manual_baseline",
        })

    out_path = write_option_c_workbook(
        output_path=OUT_STANDARD_XLSX,
        ui_rows=ui_rows,
        api_rows=[],
        report_mode=False,
        project_name="BecaWork (https://workflow.vntts.vn)",
        module_name="Toàn bộ hệ thống (39 nhóm / 277 test cases)",
        ref_doc="BecaWork_TestCases_App Mobile_Version 2.4.0.xlsx",
        environment="Web https://workflow.vntts.vn (Nguồn: Mobile v2.0.5)",
        author_tester="Nguyễn Thị Loan / Tâm, Linh...",
        version="v2.4.0 (Đã chuẩn hóa theo Option C)",
        updated_date="2026-11-12",
        framework_label="Playwright + TypeScript (BecaWork Repo)",
    )
    print(f"Created standard testcase Excel (Option C 4 sheets): {out_path}")


def build_mapping_excel(rows):
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Automation Mapping"
    ws.views.sheetView[0].showGridLines = True

    font_title = Font(name="Calibri", size=13, bold=True, color="1F4E79")
    font_header = Font(name="Calibri", size=10, bold=True, color="FFFFFF")
    font_data = Font(name="Calibri", size=9.5, color="000000")
    font_bold = Font(name="Calibri", size=9.5, bold=True, color="000000")

    fill_header = PatternFill(start_color="1F4E79", end_color="1F4E79", fill_type="solid")
    fill_full = PatternFill(start_color="D9EAD3", end_color="D9EAD3", fill_type="solid")
    fill_partial = PatternFill(start_color="FFF2CC", end_color="FFF2CC", fill_type="solid")
    fill_manual = PatternFill(start_color="FCE4D6", end_color="FCE4D6", fill_type="solid")

    thin_border = Border(
        left=Side(style="thin", color="D0D5DD"),
        right=Side(style="thin", color="D0D5DD"),
        top=Side(style="thin", color="D0D5DD"),
        bottom=Side(style="thin", color="D0D5DD"),
    )

    ws["A1"] = "BẢNG MAPPING PHÂN LOẠI AUTOMATION - BECAWORK (277 TEST CASES)"
    ws["A1"].font = font_title
    ws.merge_cells("A1:H1")
    ws["A2"] = "Môi trường mục tiêu: https://workflow.vntts.vn | Lưu ý: Các ca Web cần xác minh DOM thực tế sau khi có tài khoản trong project/.env"
    ws["A2"].font = Font(name="Calibri", size=9.5, italic=True, color="555555")
    ws.merge_cells("A2:H2")

    headers = [
        "Test Case ID",
        "Module",
        "Test Type",
        "Khả năng automate",
        "Lý do",
        "Ưu tiên",
        "Phụ thuộc",
        "Tên file test dự kiến",
    ]
    for col_idx, h in enumerate(headers, start=1):
        c = ws.cell(row=4, column=col_idx, value=h)
        c.font = font_header
        c.fill = fill_header
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c.border = thin_border
    ws.row_dimensions[4].height = 28

    for idx, item in enumerate(rows, start=5):
        m = item["mapping"]
        vals = [
            item["tc_id"],
            item["module"],
            item["type"],
            m["ability"],
            m["reason"],
            m["priority"],
            m["dependency"],
            m["spec_file"],
        ]
        for col_idx, val in enumerate(vals, start=1):
            c = ws.cell(row=idx, column=col_idx, value=val)
            c.font = font_bold if col_idx in (1, 4) else font_data
            c.border = thin_border
            c.alignment = Alignment(
                horizontal="center" if col_idx in (1, 3, 4, 6) else "left",
                vertical="center",
                wrap_text=True,
            )
            if col_idx == 4:
                if val == "Full":
                    c.fill = fill_full
                elif val == "Partial":
                    c.fill = fill_partial
                else:
                    c.fill = fill_manual
        ws.row_dimensions[idx].height = 36

    widths = {1: 18, 2: 26, 3: 13, 4: 18, 5: 48, 6: 16, 7: 44, 8: 38}
    for col_idx, w in widths.items():
        ws.column_dimensions[get_column_letter(col_idx)].width = w

    ws.freeze_panes = "A5"
    ws.auto_filter.ref = f"A4:H{4 + len(rows)}"

    # Sheet 2: Tổng hợp theo Module
    ws_sum = wb.create_sheet(title="Tổng hợp theo Module")
    ws_sum["A1"] = "THỐNG KÊ PHÂN LOẠI THEO MODULE"
    ws_sum["A1"].font = font_title

    sum_headers = ["Module", "Tổng TC", "Full", "Partial", "Manual-only", "Smoke", "Feature", "Regression", "Performance", "File test dự kiến"]
    for col_idx, h in enumerate(sum_headers, start=1):
        c = ws_sum.cell(row=3, column=col_idx, value=h)
        c.font = font_header
        c.fill = fill_header
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c.border = thin_border

    modules_order = []
    for r in rows:
        if r["module"] not in modules_order:
            modules_order.append(r["module"])

    for r_idx, mod in enumerate(modules_order, start=4):
        m_rows = [x for x in rows if x["module"] == mod]
        c_full = sum(1 for x in m_rows if x["mapping"]["ability"] == "Full")
        c_part = sum(1 for x in m_rows if x["mapping"]["ability"] == "Partial")
        c_man = sum(1 for x in m_rows if x["mapping"]["ability"] == "Manual-only")
        c_smoke = sum(1 for x in m_rows if x["type"] == "Smoke")
        c_feat = sum(1 for x in m_rows if x["type"] == "Feature")
        c_reg = sum(1 for x in m_rows if x["type"] == "Regression")
        c_perf = sum(1 for x in m_rows if x["type"] == "Performance")
        spec_files = sorted({x["mapping"]["spec_file"] for x in m_rows if not x["mapping"]["spec_file"].startswith("N/A")})
        spec_str = ", ".join(spec_files) if spec_files else "N/A (Manual-only)"

        s_vals = [mod, len(m_rows), c_full, c_part, c_man, c_smoke, c_feat, c_reg, c_perf, spec_str]
        for col_idx, val in enumerate(s_vals, start=1):
            c = ws_sum.cell(row=r_idx, column=col_idx, value=val)
            c.font = font_data
            c.border = thin_border
            c.alignment = Alignment(horizontal="left" if col_idx in (1, 10) else "center", vertical="center")

    tot_row = 4 + len(modules_order)
    tot_vals = [
        "TỔNG CỘNG",
        f"=SUM(B4:B{tot_row-1})",
        f"=SUM(C4:C{tot_row-1})",
        f"=SUM(D4:D{tot_row-1})",
        f"=SUM(E4:E{tot_row-1})",
        f"=SUM(F4:F{tot_row-1})",
        f"=SUM(G4:G{tot_row-1})",
        f"=SUM(H4:H{tot_row-1})",
        f"=SUM(I4:I{tot_row-1})",
        "",
    ]
    for col_idx, val in enumerate(tot_vals, start=1):
        c = ws_sum.cell(row=tot_row, column=col_idx, value=val)
        c.font = font_bold
        c.border = thin_border
        c.fill = PatternFill(start_color="E8EEF5", end_color="E8EEF5", fill_type="solid")
        c.alignment = Alignment(horizontal="left" if col_idx == 1 else "center", vertical="center")

    sum_widths = {1: 28, 2: 10, 3: 10, 4: 10, 5: 13, 6: 10, 7: 10, 8: 12, 9: 13, 10: 42}
    for col_idx, w in sum_widths.items():
        ws_sum.column_dimensions[get_column_letter(col_idx)].width = w

    wb.save(OUT_MAPPING_XLSX)
    print(f"Created automation mapping Excel: {OUT_MAPPING_XLSX}")


def main():
    rows = load_source_rows()
    build_standard_excel(rows)
    build_mapping_excel(rows)

    abilities = Counter(x["mapping"]["ability"] for x in rows)
    types = Counter(x["type"] for x in rows)
    statuses = Counter(x["status"] for x in rows)
    print(f"Total normalized rows: {len(rows)}")
    print(f"By Ability: {dict(abilities)}")
    print(f"By Test Type: {dict(types)}")
    print(f"By Manual Status: {dict(statuses)}")


if __name__ == "__main__":
    main()

