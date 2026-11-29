#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
BecaWork Option C Excel Workbook Builder & Playwright Execution Reporter.

Tạo báo cáo / bộ testcase chuẩn Option C gồm 4 sheets:
  1. Web UI Testcase (13 cột chuẩn framework + KPI công thức động + Data Validation)
  2. API Testcase (15 cột chuẩn framework + KPI công thức động + Data Validation)
  3. Ảnh lỗi (AUT-EV-xx + Phân tích nguyên nhân gốc Jev AI + Ảnh chụp màn hình lỗi)
  4. Quy chuẩn & Hướng dẫn
"""

from __future__ import annotations

import base64
import glob
import json
import os
import re
import sys
from datetime import datetime
from typing import Any

import openpyxl
from openpyxl.drawing.image import Image as XLImage
from openpyxl.formatting.rule import CellIsRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation
from PIL import Image as PILImage

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.dirname(SCRIPT_DIR)
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

DEFAULT_BASELINE_XLSX = os.path.join(REPO_ROOT, "testcases", "BO_TESTCASE_BECAWORK_CHUAN.xlsx")
DEFAULT_JSON_PATH = os.path.join(REPO_ROOT, "artifacts", "test-results", "playwright-results.json")
DEFAULT_OUTPUT_PATH = os.path.join(REPO_ROOT, "reports", "BECAWORK_TEST_REPORT.xlsx")

TC_ID_PATTERN = re.compile(r"(?:\[\s*|^\s*)((?:TC[-_][A-Z0-9_-]+|[A-Z][A-Z0-9-]*-TC-\d+|[A-Z]{3}\d{2}-\d+|JEV-\d+))(?:\s*\]|:)")
ANSI_ESCAPE_RE = re.compile(r"\x1b\[[0-9;?]*[ -/]*[@-~]")
ILLEGAL_XL_CHARS_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f]")


def _sanitize_excel_text(val: Any) -> Any:
    if not isinstance(val, str):
        return val
    cleaned = ANSI_ESCAPE_RE.sub("", val)
    return ILLEGAL_XL_CHARS_RE.sub("", cleaned)

STATUS_COLORS = {
    "PASS": "C6EFCE",
    "FAIL": "FFC7CE",
    "BLOCKED": "BDD7EE",
    "PENDING": "FFEB9C",
    "NOT RUN": "F2F4F7",
}

AUTO_COLORS = {
    "Automated": "D9EAD3",
    "In Progress": "FFF2CC",
    "Not Started": "E8EEF5",
    "Manual Only": "FCE4D6",
}

IMAGE_EXTS = (".png", ".jpg", ".jpeg", ".webp", ".bmp")


def _build_styles() -> dict[str, Any]:
    thin_border = Border(
        left=Side(style="thin", color="D0D5DD"),
        right=Side(style="thin", color="D0D5DD"),
        top=Side(style="thin", color="D0D5DD"),
        bottom=Side(style="thin", color="D0D5DD"),
    )
    return {
        "font_title": Font(name="Calibri", size=14, bold=True, color="1F4E79"),
        "font_section": Font(name="Calibri", size=11, bold=True, color="000000"),
        "font_meta_label": Font(name="Calibri", size=10, bold=True, color="333333"),
        "font_meta_val": Font(name="Calibri", size=10, color="000000"),
        "font_header": Font(name="Calibri", size=10, bold=True, color="FFFFFF"),
        "font_data": Font(name="Calibri", size=9.5, color="000000"),
        "font_bold": Font(name="Calibri", size=9.5, bold=True, color="000000"),
        "font_pass": Font(name="Calibri", size=9.5, bold=True, color="274E13"),
        "font_fail": Font(name="Calibri", size=9.5, bold=True, color="990000"),
        "font_blocked": Font(name="Calibri", size=9.5, bold=True, color="1F4E79"),
        "font_not_run": Font(name="Calibri", size=9.5, bold=True, color="595959"),
        "font_auto": Font(name="Calibri", size=9.5, bold=True, color="004D40"),
        "font_manual": Font(name="Calibri", size=9.5, bold=True, color="9C4A00"),
        "fill_header_ui": PatternFill(start_color="1F4E79", end_color="1F4E79", fill_type="solid"),
        "fill_header_api": PatternFill(start_color="0D5C75", end_color="0D5C75", fill_type="solid"),
        "fill_header_err": PatternFill(start_color="8E1B1B", end_color="8E1B1B", fill_type="solid"),
        "fill_kpi_header": PatternFill(start_color="D9E1F2", end_color="D9E1F2", fill_type="solid"),
        "fill_pass": PatternFill(start_color="D9EAD3", end_color="D9EAD3", fill_type="solid"),
        "fill_fail": PatternFill(start_color="FCE5CD", end_color="FCE5CD", fill_type="solid"),
        "fill_blocked": PatternFill(start_color="BDD7EE", end_color="BDD7EE", fill_type="solid"),
        "fill_pending": PatternFill(start_color="FFEB9C", end_color="FFEB9C", fill_type="solid"),
        "fill_not_run": PatternFill(start_color="F2F4F7", end_color="F2F4F7", fill_type="solid"),
        "fill_auto": PatternFill(start_color="D9EAD3", end_color="D9EAD3", fill_type="solid"),
        "fill_in_progress": PatternFill(start_color="FFF2CC", end_color="FFF2CC", fill_type="solid"),
        "fill_not_started": PatternFill(start_color="E8EEF5", end_color="E8EEF5", fill_type="solid"),
        "fill_manual": PatternFill(start_color="FCE4D6", end_color="FCE4D6", fill_type="solid"),
        "thin_border": thin_border,
        "header_border_ui": Border(
            left=Side(style="thin", color="1F4E79"),
            right=Side(style="thin", color="1F4E79"),
            top=Side(style="medium", color="1F4E79"),
            bottom=Side(style="medium", color="1F4E79"),
        ),
        "header_border_err": Border(
            left=Side(style="thin", color="8E1B1B"),
            right=Side(style="thin", color="8E1B1B"),
            top=Side(style="medium", color="8E1B1B"),
            bottom=Side(style="medium", color="8E1B1B"),
        ),
        "align_center": Alignment(horizontal="center", vertical="center", wrap_text=True),
        "align_left": Alignment(horizontal="left", vertical="center", wrap_text=True),
    }


def _estimate_row_height(values: list[Any], col_chars: int = 34, min_h: int = 24, max_h: int = 180) -> int:
    max_lines = 1
    for val in values:
        if val is None or val == "":
            continue
        text = str(val)
        lines = sum(max(1, (len(ln) // col_chars) + 1) for ln in text.split("\n"))
        max_lines = max(max_lines, lines)
    return min(max(min_h, max_lines * 14 + 8), max_h)


def _apply_status_style(cell: Any, val: str, st: dict[str, Any]) -> None:
    norm = str(val or "").strip().upper()
    if norm == "PASS":
        cell.fill = st["fill_pass"]
        cell.font = st["font_pass"]
    elif norm == "FAIL":
        cell.fill = st["fill_fail"]
        cell.font = st["font_fail"]
    elif norm == "BLOCKED":
        cell.fill = st["fill_blocked"]
        cell.font = st["font_blocked"]
    elif norm == "PENDING":
        cell.fill = st["fill_pending"]
        cell.font = st["font_bold"]
    elif norm == "NOT RUN":
        cell.fill = st["fill_not_run"]
        cell.font = st["font_not_run"]


def _apply_auto_style(cell: Any, val: str, st: dict[str, Any]) -> None:
    norm = str(val or "").strip()
    if norm == "Automated":
        cell.fill = st["fill_auto"]
        cell.font = st["font_auto"]
    elif norm == "In Progress":
        cell.fill = st["fill_in_progress"]
        cell.font = st["font_bold"]
    elif norm == "Manual Only":
        cell.fill = st["fill_manual"]
        cell.font = st["font_manual"]
    else:
        cell.fill = st["fill_not_started"]
        cell.font = st["font_blocked"]


def _safe_classify_failure(tc_id: str, tc_desc: str, error_msg: str, step_text: str = "") -> dict[str, Any]:
    try:
        from jev_classifier import classify_test_failure
        return classify_test_failure(tc_id, tc_desc, error_msg, step_text)
    except Exception:
        return {
            "category": "APPLICATION_BUG",
            "confidence": 0.0,
            "severity": 3,
            "explanation": "Không gọi được Jev AI classifier; cần kiểm tra log và screenshot đính kèm.",
            "suggested_action": "Mở Playwright trace/screenshot để xác minh lỗi.",
        }


def write_option_c_workbook(
    output_path: str,
    ui_rows: list[dict[str, Any]],
    api_rows: list[dict[str, Any]] | None = None,
    *,
    report_mode: bool = False,
    project_name: str = "BecaWork (https://workflow.vntts.vn)",
    module_name: str = "Toàn bộ hệ thống",
    ref_doc: str = "BecaWork_TestCases_App Mobile_Version 2.4.0.xlsx",
    environment: str = "https://workflow.vntts.vn",
    author_tester: str = "QA Team",
    version: str = "v2.4.0",
    updated_date: str | None = None,
    framework_label: str = "Playwright + TypeScript (BecaWork Repo)",
    failure_evidences: list[dict[str, Any]] | None = None,
) -> str:
    """
    Xuất workbook chuẩn Option C 4 sheets:
      1. Web UI Testcase (13 cột)
      2. API Testcase (15 cột)
      3. Ảnh lỗi (AUT-EV-xx + Jev AI + Screenshot)
      4. Quy chuẩn & Hướng dẫn
    """
    api_rows = api_rows or []
    today_str = updated_date or datetime.now().strftime("%Y-%m-%d")
    st = _build_styles()

    wb = openpyxl.Workbook()
    wb.remove(wb.active)

    # =========================================================================
    # SHEET 1: Web UI Testcase (13 Cột Chuẩn)
    # =========================================================================
    ws_ui = wb.create_sheet(title="Web UI Testcase")
    ws_ui.views.sheetView[0].showGridLines = True

    title_ui = (
        "BÁO CÁO KẾT QUẢ KIỂM THỬ TỰ ĐỘNG WEB UI - BECAWORK (OPTION C)"
        if report_mode
        else "BỘ TESTCASE KIỂM THỬ GIAO DIỆN - HỆ THỐNG BECAWORK (WORKFLOW)"
    )
    ws_ui["A1"] = title_ui
    ws_ui["A1"].font = st["font_title"]
    ws_ui.merge_cells("A1:M1")

    meta_ui = [
        ("Tên dự án (Project's Name):", project_name, "Tài liệu tham chiếu:", ref_doc),
        ("Tên phân hệ (Module's Name):", module_name, "Môi trường kiểm thử:", environment),
        ("Tác giả / Người thực hiện:", author_tester, "Phiên bản (Version):", version),
        ("Ngày cập nhật:", today_str, "Framework Tự Động:", framework_label),
    ]
    for r_idx, (lbl1, val1, lbl2, val2) in enumerate(meta_ui, start=2):
        ws_ui.cell(row=r_idx, column=1, value=lbl1).font = st["font_meta_label"]
        ws_ui.cell(row=r_idx, column=2, value=val1).font = st["font_meta_val"]
        ws_ui.cell(row=r_idx, column=4, value=lbl2).font = st["font_meta_label"]
        ws_ui.cell(row=r_idx, column=5, value=val2).font = st["font_meta_val"]

    kpi_labels = [
        "Tổng số case",
        "PASS" if report_mode else "PASS (Thủ công)",
        "FAIL" if report_mode else "FAIL (Thủ công)",
        "BLOCKED",
        "NOT RUN",
        "Automated (Auto)",
        "In Progress",
        "Manual Only",
        "Tỷ lệ Auto (%)",
    ]
    for col_idx, lbl in enumerate(kpi_labels, start=1):
        c = ws_ui.cell(row=7, column=col_idx, value=lbl)
        c.font = st["font_section"]
        c.fill = st["fill_kpi_header"]
        c.alignment = st["align_center"]
        c.border = st["thin_border"]

    ui_last = 10 + len(ui_rows) if ui_rows else 100
    ui_kpi_formulas = [
        f"=COUNTA(C11:C{ui_last})",
        f'=COUNTIF(J11:J{ui_last}, "PASS")',
        f'=COUNTIF(J11:J{ui_last}, "FAIL")',
        f'=COUNTIF(J11:J{ui_last}, "BLOCKED")',
        f'=COUNTIF(J11:J{ui_last}, "NOT RUN")',
        f'=COUNTIF(M11:M{ui_last}, "Automated")',
        f'=COUNTIF(M11:M{ui_last}, "In Progress")',
        f'=COUNTIF(M11:M{ui_last}, "Manual Only")',
        "=IF(A8-H8>0, ROUND(F8/(A8-H8)*100, 1), 0)",
    ]
    for col_idx, formula in enumerate(ui_kpi_formulas, start=1):
        c = ws_ui.cell(row=8, column=col_idx, value=formula)
        c.font = st["font_section"]
        c.alignment = st["align_center"]
        c.border = st["thin_border"]
    ws_ui.row_dimensions[7].height = 24
    ws_ui.row_dimensions[8].height = 24

    ui_headers = [
        "Mã kịch bản\n(Scenario ID)",
        "Tên kịch bản kiểm thử\n(Scenario Title)",
        "Mã kiểm thử\n(Test Case ID)",
        "Kịch bản chi tiết\n(Test Description)",
        "Điều kiện tiên quyết\n(Pre-conditions)",
        "Các bước kiểm thử\n(Test Steps)",
        "Kết quả mong đợi\n(Expected Results)",
        "Kết quả thực tế\n(Actual Results)",
        "Loại kiểm thử\n(Type)",
        "Tình trạng\n(Status)",
        "Chú thích\n(Notes)",
        "Tester\n(Người thực hiện)",
        "Automation Status\n(Trạng thái Auto)",
    ]
    for col_idx, h in enumerate(ui_headers, start=1):
        cell = ws_ui.cell(row=10, column=col_idx, value=h)
        cell.font = st["font_header"]
        cell.fill = st["fill_header_ui"]
        cell.alignment = st["align_center"]
        cell.border = st["header_border_ui"]
    ws_ui.row_dimensions[10].height = 32

    for idx, item in enumerate(ui_rows, start=11):
        vals = [
            item.get("ts_id", ""),
            item.get("sc_title", ""),
            item.get("tc_id", ""),
            item.get("tc_desc", ""),
            item.get("pre", ""),
            item.get("steps", ""),
            item.get("expected", ""),
            item.get("actual", ""),
            item.get("type", ""),
            item.get("status", "NOT RUN"),
            item.get("notes", ""),
            item.get("tester", ""),
            item.get("auto_status", "Not Started"),
        ]
        for col_idx, val in enumerate(vals, start=1):
            c = ws_ui.cell(row=idx, column=col_idx, value=_sanitize_excel_text(val))
            c.font = st["font_data"]
            c.border = st["thin_border"]
            c.alignment = st["align_center"] if col_idx in (1, 3, 9, 10, 12, 13) else st["align_left"]
            if col_idx == 10:
                _apply_status_style(c, str(val), st)
            elif col_idx == 13:
                _apply_auto_style(c, str(val), st)
        ws_ui.row_dimensions[idx].height = _estimate_row_height(vals, col_chars=34, min_h=24, max_h=170)

    dv_ui_type = DataValidation(type="list", formula1='"Smoke,Feature,Regression,Function,Integration,Security,Performance"', allow_blank=True)
    dv_ui_status = DataValidation(type="list", formula1='"PASS,FAIL,BLOCKED,NOT RUN"', allow_blank=True)
    dv_ui_auto = DataValidation(type="list", formula1='"Not Started,In Progress,Automated,Manual Only"', allow_blank=True)
    ws_ui.add_data_validation(dv_ui_type)
    ws_ui.add_data_validation(dv_ui_status)
    ws_ui.add_data_validation(dv_ui_auto)
    dv_ui_type.add(f"I11:I{ui_last}")
    dv_ui_status.add(f"J11:J{ui_last}")
    dv_ui_auto.add(f"M11:M{ui_last}")

    for s_val, color in STATUS_COLORS.items():
        ws_ui.conditional_formatting.add(
            f"J11:J{ui_last}",
            CellIsRule(operator="equal", formula=[f'"{s_val}"'], fill=PatternFill("solid", fgColor=color), font=Font(color="000000")),
        )

    ui_widths = {1: 15, 2: 30, 3: 18, 4: 32, 5: 28, 6: 36, 7: 34, 8: 32, 9: 14, 10: 13, 11: 40, 12: 18, 13: 18}
    for col_idx, w in ui_widths.items():
        ws_ui.column_dimensions[get_column_letter(col_idx)].width = w
    ws_ui.freeze_panes = "A11"
    ws_ui.auto_filter.ref = f"A10:M{ui_last}"

    # =========================================================================
    # SHEET 2: API Testcase (15 Cột Chuẩn)
    # =========================================================================
    ws_api = wb.create_sheet(title="API Testcase")
    ws_api.views.sheetView[0].showGridLines = True

    ws_api["A1"] = (
        "BÁO CÁO KIỂM THỬ API TỰ ĐỘNG - HỆ THỐNG BECAWORK (OPTION C)"
        if report_mode
        else "BỘ TESTCASE KIỂM THỬ API - HỆ THỐNG BECAWORK (WORKFLOW)"
    )
    ws_api["A1"].font = st["font_title"]
    ws_api.merge_cells("A1:O1")

    meta_api = [
        ("Tên dự án (Project's Name):", project_name, "Tài liệu API (Swagger):", "Chưa đính kèm (từ Playwright API specs)"),
        ("Tên phân hệ (Module's Name):", "BecaWork / Jev Backend APIs", "Môi trường kiểm thử:", environment),
        ("Người thực hiện (Tester):", author_tester, "Phiên bản (Version):", version),
        ("Ngày cập nhật:", today_str, "Framework Tự Động:", "Playwright APIRequestContext"),
    ]
    for r_idx, (lbl1, val1, lbl2, val2) in enumerate(meta_api, start=2):
        ws_api.cell(row=r_idx, column=1, value=lbl1).font = st["font_meta_label"]
        ws_api.cell(row=r_idx, column=2, value=val1).font = st["font_meta_val"]
        ws_api.cell(row=r_idx, column=4, value=lbl2).font = st["font_meta_label"]
        ws_api.cell(row=r_idx, column=5, value=val2).font = st["font_meta_val"]

    api_kpi_labels = ["Tổng số case", "PASS", "FAIL", "BLOCKED", "PENDING", "Automated", "In Progress", "Manual Only", "Tỷ lệ Auto (%)"]
    for col_idx, lbl in enumerate(api_kpi_labels, start=1):
        c = ws_api.cell(row=7, column=col_idx, value=lbl)
        c.font = st["font_section"]
        c.fill = st["fill_kpi_header"]
        c.alignment = st["align_center"]
        c.border = st["thin_border"]

    api_last = 10 + len(api_rows) if api_rows else 100
    api_kpi_formulas = [
        f"=COUNTA(C11:C{api_last})",
        f'=COUNTIF(M11:M{api_last}, "PASS")',
        f'=COUNTIF(M11:M{api_last}, "FAIL")',
        f'=COUNTIF(M11:M{api_last}, "BLOCKED")',
        f'=COUNTIF(M11:M{api_last}, "PENDING")',
        f'=COUNTIF(O11:O{api_last}, "Automated")',
        f'=COUNTIF(O11:O{api_last}, "In Progress")',
        f'=COUNTIF(O11:O{api_last}, "Manual Only")',
        "=IF(A8-H8>0, ROUND(F8/(A8-H8)*100, 1), 0)",
    ]
    for col_idx, formula in enumerate(api_kpi_formulas, start=1):
        c = ws_api.cell(row=8, column=col_idx, value=formula)
        c.font = st["font_section"]
        c.alignment = st["align_center"]
        c.border = st["thin_border"]
    ws_api.row_dimensions[7].height = 24
    ws_api.row_dimensions[8].height = 24

    api_headers = [
        "Test Scenario ID\n(Mã kịch bản)",
        "Test Scenario Description\n(Mô tả kịch bản)",
        "Test Case ID\n(Mã ca kiểm thử)",
        "Test Case Description\n(Mô tả chi tiết ca test)",
        "Pre-Conditions\n(Điều kiện tiên quyết)",
        "Test Data\n(Payload / Params)",
        "Test Step\n(Các bước gọi API)",
        "Method\n(Phương thức)",
        "Path\n(Đường dẫn endpoint)",
        "Expected Response\n(Phản hồi mong đợi)",
        "Actual Response\n(Phản hồi thực tế)",
        "Loại kiểm thử\n(Type)",
        "Status\n(Trạng thái)",
        "Note\n(Ghi chú)",
        "Automation Status\n(Trạng thái Auto)",
    ]
    for col_idx, h in enumerate(api_headers, start=1):
        cell = ws_api.cell(row=10, column=col_idx, value=h)
        cell.font = st["font_header"]
        cell.fill = st["fill_header_api"]
        cell.alignment = st["align_center"]
        cell.border = st["header_border_ui"]
    ws_api.row_dimensions[10].height = 32

    for idx, api_item in enumerate(api_rows, start=11):
        a_vals = [
            api_item.get("ts_id", ""),
            api_item.get("sc_desc", ""),
            api_item.get("tc_id", ""),
            api_item.get("tc_desc", ""),
            api_item.get("pre", ""),
            api_item.get("test_data", ""),
            api_item.get("steps", ""),
            api_item.get("method", ""),
            api_item.get("path", ""),
            api_item.get("expected", ""),
            api_item.get("actual", ""),
            api_item.get("type", "API"),
            api_item.get("status", "NOT RUN"),
            api_item.get("notes", ""),
            api_item.get("auto_status", "Automated"),
        ]
        for col_idx, val in enumerate(a_vals, start=1):
            c = ws_api.cell(row=idx, column=col_idx, value=_sanitize_excel_text(val))
            c.font = st["font_data"]
            c.border = st["thin_border"]
            c.alignment = st["align_center"] if col_idx in (1, 3, 8, 12, 13, 15) else st["align_left"]
            if col_idx == 13:
                _apply_status_style(c, str(val), st)
            elif col_idx == 15:
                _apply_auto_style(c, str(val), st)
        ws_api.row_dimensions[idx].height = _estimate_row_height(a_vals, col_chars=30, min_h=26, max_h=180)

    dv_api_status = DataValidation(type="list", formula1='"PASS,FAIL,BLOCKED,PENDING,NOT RUN"', allow_blank=True)
    dv_api_auto = DataValidation(type="list", formula1='"Not Started,In Progress,Automated,Manual Only"', allow_blank=True)
    ws_api.add_data_validation(dv_api_status)
    ws_api.add_data_validation(dv_api_auto)
    dv_api_status.add(f"M11:M{api_last}")
    dv_api_auto.add(f"O11:O{api_last}")

    api_widths = {1: 16, 2: 28, 3: 16, 4: 34, 5: 26, 6: 30, 7: 30, 8: 12, 9: 28, 10: 30, 11: 34, 12: 14, 13: 13, 14: 28, 15: 18}
    for col_idx, w in api_widths.items():
        ws_api.column_dimensions[get_column_letter(col_idx)].width = w
    ws_api.freeze_panes = "A11"
    if api_rows:
        ws_api.auto_filter.ref = f"A10:O{api_last}"

    # =========================================================================
    # SHEET 3: Ảnh lỗi (Evidence + Jev AI RCA)
    # =========================================================================
    ws_err = wb.create_sheet(title="Ảnh lỗi")
    ws_err.views.sheetView[0].showGridLines = True

    ws_err["A1"] = "CHỨNG CỨ LỖI & PHÂN TÍCH NGUYÊN NHÂN GỐC (JEV AI + ẢNH CHỤP MÀN HÌNH)"
    ws_err["A1"].font = Font(name="Calibri", size=13, bold=True, color="8E1B1B")
    ws_err.merge_cells("A1:F1")

    ws_err["A2"] = (
        "Mỗi test case trạng thái FAIL được gán mã chứng cứ AUT-EV-xx, tự động phân tích bằng Jev AI (scripts/jev_classifier.py) và đính kèm ảnh chụp màn hình Playwright."
    )
    ws_err["A2"].font = Font(name="Calibri", size=9.5, italic=True, color="555555")
    ws_err.merge_cells("A2:F2")

    err_headers = [
        "Mã ảnh lỗi\n(Evidence ID)",
        "Mã kiểm thử\n(Test Case ID)",
        "Phân loại gốc\n(Jev AI Category)",
        "Phân tích & Đề xuất khắc phục\n(Jev AI RCA)",
        "Mô tả / Lỗi chi tiết\n(Error / Note)",
        "Ảnh chụp màn hình\n(Screenshot Evidence)",
    ]
    for col_idx, h in enumerate(err_headers, start=1):
        cell = ws_err.cell(row=4, column=col_idx, value=h)
        cell.font = st["font_header"]
        cell.fill = st["fill_header_err"]
        cell.alignment = st["align_center"]
        cell.border = st["header_border_err"]
    ws_err.row_dimensions[4].height = 30

    evidences = list(failure_evidences or [])
    if not evidences:
        # Tự thu thập chứng cứ từ ui_rows / api_rows có status == FAIL
        ev_counter = 1
        for row in list(ui_rows) + list(api_rows):
            if str(row.get("status", "")).strip().upper() != "FAIL":
                continue
            tc_id = row.get("tc_id", "UNKNOWN")
            tc_desc = row.get("tc_desc", "")
            err_msg = row.get("error_message") or row.get("actual", "")
            img_paths = [p for p in (row.get("attachments") or []) if isinstance(p, str) and p.lower().endswith(IMAGE_EXTS) and os.path.exists(p)]

            is_manual_fail = not report_mode or row.get("execution_source") == "manual_baseline"
            if is_manual_fail and not img_paths:
                evidences.append({
                    "ev_id": f"MAN-EV-{ev_counter:02d}",
                    "tc_id": tc_id,
                    "category": "MANUAL_BASELINE_FAIL",
                    "rca": "Lỗi được ghi nhận từ bộ testcase thủ công v2.0.5 (chưa chạy Playwright trên Web).\nĐề xuất: Chạy automation để tự động đính kèm ảnh AUT-EV-xx nếu còn tái hiện trên Web.",
                    "detail": f"[{tc_desc}]\n{err_msg}",
                    "image_path": "",
                })
                ev_counter += 1
                continue

            rca = _safe_classify_failure(tc_id, tc_desc, err_msg, row.get("steps", ""))
            rca_text = (
                f"[{rca.get('category', 'APPLICATION_BUG')} | Severity {rca.get('severity', 3)}/5]\n"
                f"{rca.get('explanation', '')}\n"
                f"Đề xuất: {rca.get('suggested_action', '')}"
            )
            if img_paths:
                for p in img_paths:
                    evidences.append({
                        "ev_id": f"AUT-EV-{ev_counter:02d}",
                        "tc_id": tc_id,
                        "category": rca.get("category", "APPLICATION_BUG"),
                        "rca": rca_text,
                        "detail": f"{tc_desc}\n---\n{err_msg}",
                        "image_path": p,
                    })
                    ev_counter += 1
            else:
                evidences.append({
                    "ev_id": f"AUT-EV-{ev_counter:02d}",
                    "tc_id": tc_id,
                    "category": rca.get("category", "APPLICATION_BUG"),
                    "rca": rca_text,
                    "detail": f"{tc_desc}\n---\n{err_msg}",
                    "image_path": "",
                })
                ev_counter += 1

    if not evidences:
        msg = (
            "Không phát sinh lỗi Automation (0 FAIL) trong lượt chạy kiểm thử này."
            if report_mode
            else "Chưa phát sinh lỗi Automation. Ảnh chụp màn hình (AUT-EV-xx) sẽ tự động được chèn vào đây khi chạy Playwright và có test case FAIL."
        )
        ws_err.merge_cells("A5:F5")
        c_empty = ws_err.cell(row=5, column=1, value=msg)
        c_empty.font = st["font_pass"]
        c_empty.fill = st["fill_pass"]
        c_empty.alignment = st["align_center"]
        for c_i in range(1, 7):
            ws_err.cell(row=5, column=c_i).border = st["thin_border"]
        ws_err.row_dimensions[5].height = 36
    else:
        for idx, ev in enumerate(evidences, start=5):
            img_path = ev.get("image_path") or ""
            row_vals = [
                ev.get("ev_id", f"AUT-EV-{idx-4:02d}"),
                ev.get("tc_id", ""),
                ev.get("category", ""),
                ev.get("rca", ""),
                ev.get("detail", ""),
                "" if (img_path and os.path.exists(img_path)) else "Không có file ảnh chụp (lỗi trước khi render hoặc Manual Baseline FAIL).",
            ]
            for col_idx, val in enumerate(row_vals, start=1):
                c = ws_err.cell(row=idx, column=col_idx, value=_sanitize_excel_text(val))
                c.font = st["font_bold"] if col_idx in (1, 2, 3) else st["font_data"]
                c.border = st["thin_border"]
                c.alignment = st["align_center"] if col_idx in (1, 2, 3) else st["align_left"]
                if col_idx == 1:
                    c.fill = st["fill_fail"]
                    c.font = st["font_fail"]

            row_h = _estimate_row_height(row_vals, col_chars=36, min_h=48, max_h=200)
            if img_path and os.path.exists(img_path):
                try:
                    with PILImage.open(img_path) as im:
                        orig_w, orig_h = im.size
                    if orig_w > 0 and orig_h > 0:
                        scale = min(700.0 / orig_w, 420.0 / orig_h, 1.0)
                        disp_w = int(orig_w * scale)
                        disp_h = int(orig_h * scale)
                        xl_img = XLImage(img_path)
                        xl_img.width = disp_w
                        xl_img.height = disp_h
                        ws_err.add_image(xl_img, f"F{idx}")
                        row_h = max(row_h, int(disp_h * 0.78) + 18)
                except Exception as img_err:
                    ws_err.cell(row=idx, column=6, value=f"Không thể nhúng ảnh ({os.path.basename(img_path)}): {img_err}")

            ws_err.row_dimensions[idx].height = row_h

    err_widths = {1: 16, 2: 20, 3: 24, 4: 44, 5: 46, 6: 102}
    for col_idx, w in err_widths.items():
        ws_err.column_dimensions[get_column_letter(col_idx)].width = w
    ws_err.freeze_panes = "A5"

    # =========================================================================
    # SHEET 4: Quy chuẩn & Hướng dẫn
    # =========================================================================
    ws_doc = wb.create_sheet(title="Quy chuẩn & Hướng dẫn")
    ws_doc.views.sheetView[0].showGridLines = True
    ws_doc["A1"] = "HƯỚNG DẪN QUY CHUẨN OPTION C - BECAWORK AUTOMATION FRAMEWORK"
    ws_doc["A1"].font = st["font_title"]
    ws_doc.merge_cells("A1:E1")

    instructions = [
        ("1. Nguồn dữ liệu gốc", "Giữ nguyên vẹn file gốc BecaWork_TestCases_App Mobile_Version 2.4.0.xlsx (sheet 'Test Cases AppBecawork v2.0.5'). Mọi chuẩn hóa và kết quả automation được xuất ra bản sao riêng."),
        ("2. Cấu trúc Option C (4 sheets)", "• Web UI Testcase (13 cột): Lưu toàn bộ kịch bản UI, KPI công thức động, trạng thái PASS/FAIL/BLOCKED/NOT RUN và tiến độ Automation.\n• API Testcase (15 cột): Tự động ghi nhận kết quả Playwright API specs (Method, Path, Payload, Actual Response).\n• Ảnh lỗi: Tự động gán mã AUT-EV-xx, phân tích nguyên nhân gốc qua Jev AI (scripts/jev_classifier.py) và chèn ảnh chụp màn hình với các case FAIL.\n• Quy chuẩn & Hướng dẫn: Tài liệu tra cứu quy tắc vận hành."),
        ("3. Quy tắc 4 trạng thái Auto", "• Not Started: Test case Web hợp lệ, chưa chuyển thành code Playwright.\n• In Progress: Đang phát triển / bỏ qua tạm (skip/fixme).\n• Automated: Đã hoàn thành script Playwright và chạy thực tế.\n• Manual Only: Phụ thuộc phần cứng/Mobile OS (QR Camera, Push OS, Share Sheet ngoài, tắt mạng vật lý, Performance)."),
        ("4. Lệnh vận hành chuẩn", "• Chuẩn hóa bộ testcase: python scripts/normalize_becawork_testcases.py\n• Kiểm tra TypeScript & danh sách test: npm run verify\n• Chạy kiểm thử theo module: npm run project:test -- <module>\n• Xuất báo cáo Excel Option C: npm run report:excel"),
    ]
    for idx, (title, desc) in enumerate(instructions, start=3):
        c_t = ws_doc.cell(row=idx, column=1, value=title)
        c_t.font = st["font_section"]
        c_t.alignment = Alignment(horizontal="left", vertical="top", wrap_text=True)
        c_d = ws_doc.cell(row=idx, column=2, value=desc)
        c_d.font = st["font_data"]
        c_d.alignment = Alignment(horizontal="left", vertical="top", wrap_text=True)
        ws_doc.row_dimensions[idx].height = 72
    ws_doc.column_dimensions["A"].width = 30
    ws_doc.column_dimensions["B"].width = 105

    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
    wb.save(output_path)
    return output_path


def _find_latest_playwright_json(explicit_path: str) -> str | None:
    if explicit_path and os.path.exists(explicit_path):
        return explicit_path
    pattern = os.path.join(REPO_ROOT, "artifacts", "**", "playwright-results.json")
    candidates = [p for p in glob.glob(pattern, recursive=True) if os.path.isfile(p)]
    if not candidates:
        return None
    candidates.sort(key=lambda p: os.path.getmtime(p), reverse=True)
    return candidates[0]


def _load_baseline_ui_rows(baseline_path: str = DEFAULT_BASELINE_XLSX) -> list[dict[str, Any]]:
    if not os.path.exists(baseline_path):
        return []
    wb = openpyxl.load_workbook(baseline_path, data_only=True)
    try:
        if "Web UI Testcase" not in wb.sheetnames:
            return []
        ws = wb["Web UI Testcase"]
        rows: list[dict[str, Any]] = []
        for r in range(11, ws.max_row + 1):
            tc_id = str(ws.cell(r, 3).value or "").strip()
            if not tc_id:
                continue
            rows.append({
                "ts_id": str(ws.cell(r, 1).value or "").strip(),
                "sc_title": str(ws.cell(r, 2).value or "").strip(),
                "tc_id": tc_id,
                "tc_desc": str(ws.cell(r, 4).value or "").strip(),
                "pre": str(ws.cell(r, 5).value or "").strip(),
                "steps": str(ws.cell(r, 6).value or "").strip(),
                "expected": str(ws.cell(r, 7).value or "").strip(),
                "actual": str(ws.cell(r, 8).value or "").strip(),
                "type": str(ws.cell(r, 9).value or "").strip(),
                "baseline_status": str(ws.cell(r, 10).value or "NOT RUN").strip(),
                "status": str(ws.cell(r, 10).value or "NOT RUN").strip(),
                "notes": str(ws.cell(r, 11).value or "").strip(),
                "tester": str(ws.cell(r, 12).value or "").strip(),
                "auto_status": str(ws.cell(r, 13).value or "Not Started").strip(),
                "attachments": [],
            })
        return rows
    finally:
        wb.close()


def _extract_api_calls_from_attachments(attachments: list[dict[str, Any]]) -> list[dict[str, Any]]:
    calls: list[dict[str, Any]] = []
    for att in attachments:
        name = str(att.get("name", ""))
        body = att.get("body")
        if name == "api-call-record" and body:
            try:
                decoded = base64.b64decode(body).decode("utf-8")
                parsed = json.loads(decoded)
                if isinstance(parsed, dict) and isinstance(parsed.get("calls"), list):
                    calls.extend(parsed["calls"])
            except Exception:
                pass
    return calls


def _parse_playwright_json(json_path: str) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    ui_results: list[dict[str, Any]] = []
    api_results: list[dict[str, Any]] = []

    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    def extract_specs(suite_list: list[dict[str, Any]], parents: list[str] | None = None, parent_file: str = ""):
        parents = parents or []
        out = []
        for s in suite_list:
            cur_file = s.get("file") or parent_file
            path = parents + [s["title"]] if s.get("title") else parents
            for spec in s.get("specs", []):
                out.append((path, spec.get("file") or cur_file, spec))
            out.extend(extract_specs(s.get("suites", []), path, cur_file))
        return out

    for idx, (path_parts, spec_file, spec) in enumerate(extract_specs(data.get("suites", [])), start=1):
        title = str(spec.get("title", "")).strip()
        match_id = TC_ID_PATTERN.search(title)
        tc_id = match_id.group(1) if match_id else f"TC-AUTO-{idx:03d}"

        tests = spec.get("tests", [])
        all_results = [r for t in tests for r in t.get("results", [])]
        annotations = [a for t in tests for a in t.get("annotations", [])]
        last_res = all_results[-1] if all_results else {}
        test_outcome = tests[-1].get("status") if tests else ""

        raw_status = str(last_res.get("status", "skipped")).lower()
        duration_ms = last_res.get("duration", 0)
        err_obj = last_res.get("error") or {}
        err_msg = _sanitize_excel_text(str(err_obj.get("message") or err_obj.get("stack") or "").strip())

        ann_types: dict[str, str] = {}
        for a in annotations:
            k = str(a.get("type") or "").strip().lower()
            d = str(a.get("description") or "").strip()
            if k and (d or k not in ann_types):
                ann_types[k] = d
        is_known_fail = "fail" in ann_types or "xfail" in ann_types

        if raw_status in ("failed", "timedout", "interrupted") or is_known_fail:
            status = "FAIL"
            auto_status = "Automated"
            actual = err_msg or "FAIL khi thực thi Playwright (không có thông điệp lỗi chi tiết)"
            if is_known_fail and raw_status == "passed":
                actual = f"[Known-Issue Passed / XPASS] {ann_types.get('fail') or ann_types.get('xfail', '')}"
            elif is_known_fail:
                actual = f"[Known-Issue / XFAIL] {ann_types.get('fail') or ann_types.get('xfail', '')}\n{actual}".strip()
        elif raw_status == "skipped" or test_outcome == "skipped":
            skip_reason = ann_types.get("blocked") or ann_types.get("fixme") or ann_types.get("skip") or "Test bị skip/fixme"
            if "blocked" in ann_types or skip_reason.lower().startswith("blocked"):
                status = "BLOCKED"
                actual = skip_reason if skip_reason.lower().startswith("blocked:") else f"BLOCKED: {skip_reason}"
            else:
                status = "NOT RUN"
                actual = f"SKIPPED: {skip_reason}"
            auto_status = "In Progress"
        else:
            status = "PASS"
            auto_status = "Automated"
            retry_note = " (pass sau retry)" if test_outcome == "flaky" else ""
            actual = f"PASS ({duration_ms}ms){retry_note} — Khớp kỳ vọng trên BecaWork"

        all_attachments = [att for r in all_results for att in (r.get("attachments") or [])]
        img_paths = [
            att["path"]
            for att in all_attachments
            if att.get("path")
            and os.path.exists(att["path"])
            and (
                str(att.get("contentType", "")).startswith("image/")
                or str(att["path"]).lower().endswith(IMAGE_EXTS)
            )
        ]

        norm_file = str(spec_file or "").replace("\\", "/")
        is_api = "/api/" in f"/{norm_file}/" or tc_id.startswith("JEV-")
        scenario_id = path_parts[0] if path_parts else ("API-SC" if is_api else "UI-SC")
        scenario_desc = " > ".join(path_parts) if path_parts else norm_file

        if is_api:
            calls = _extract_api_calls_from_attachments(all_attachments)
            methods = ", ".join(str(c.get("method", "")) for c in calls if c.get("method")) or "API"
            paths = "\n".join(str(c.get("url", "")) for c in calls if c.get("url")) or "-"
            payloads = "\n".join(
                json.dumps(c.get("payload"), ensure_ascii=False, indent=2)
                for c in calls
                if c.get("payload") is not None
            ) or "Theo cấu hình test"
            if calls and status == "PASS":
                actual = "\n".join(
                    f"[{c.get('method', 'REQ')}] {c.get('url', '')} -> HTTP {c.get('status', 'N/A')} ({c.get('durationMs', 0)}ms)"
                    for c in calls
                )
            api_results.append({
                "ts_id": scenario_id,
                "sc_desc": scenario_desc,
                "tc_id": tc_id,
                "tc_desc": title,
                "pre": "Khởi tạo APIRequestContext với cấu hình môi trường",
                "test_data": payloads,
                "steps": f"1. Gửi request tới endpoint\n2. Kiểm tra status code & schema JSON",
                "method": methods,
                "path": paths,
                "expected": "HTTP status & payload trả về đúng đặc tả",
                "actual": actual,
                "type": "API",
                "status": status,
                "notes": f"File: {norm_file}",
                "auto_status": auto_status,
                "attachments": img_paths,
                "error_message": err_msg,
            })
        else:
            ui_results.append({
                "ts_id": scenario_id,
                "sc_title": scenario_desc,
                "tc_id": tc_id,
                "tc_desc": title,
                "pre": "Đã mở trình duyệt và khởi tạo trạng thái theo fixture",
                "steps": f"1. Thực thi kịch bản {title}\n2. Xác minh UI/Route trên BecaWork",
                "expected": "Giao diện và hành vi phản hồi đúng đặc tả",
                "actual": actual,
                "type": "UI/E2E",
                "status": status,
                "notes": f"File: {norm_file}",
                "tester": "QA Automation (Playwright)",
                "auto_status": auto_status,
                "attachments": img_paths,
                "error_message": err_msg,
            })

    return ui_results, api_results


def build_excel_report(
    project_name: str = "BecaWork (Workflow)",
    module_name: str = "Toàn bộ hệ thống",
    author: str = "QA Automation",
    reviewer: str = "QA Team",
    version: str = "v2.4.0",
    ref_doc: str = "BecaWork_TestCases_App Mobile_Version 2.4.0.xlsx",
    json_path: str = DEFAULT_JSON_PATH,
    output_path: str = DEFAULT_OUTPUT_PATH,
    raw_items: list[dict[str, Any]] | None = None,
    baseline_xlsx: str = DEFAULT_BASELINE_XLSX,
) -> str:
    """
    Tổng hợp kết quả Playwright JSON + bộ testcase BecaWork chuẩn thành Excel Option C.
    """
    ui_rows: list[dict[str, Any]] = []
    api_rows: list[dict[str, Any]] = []

    if raw_items is not None:
        for idx, it in enumerate(raw_items, start=1):
            norm_status = str(it.get("status", "NOT RUN")).strip().upper()
            if norm_status not in ("PASS", "FAIL", "BLOCKED", "NOT RUN"):
                norm_status = "PASS" if "pass" in norm_status.lower() else ("FAIL" if "fail" in norm_status.lower() else "NOT RUN")
            ui_rows.append({
                "ts_id": it.get("sc_id") or it.get("ts_id") or f"SC-{idx:02d}",
                "sc_title": it.get("sc_desc") or it.get("sc_title") or module_name,
                "tc_id": it.get("tc_id") or f"TC-{idx:03d}",
                "tc_desc": it.get("tc_desc") or "",
                "pre": it.get("pre") or "",
                "steps": it.get("step") or it.get("steps") or "",
                "expected": it.get("expected") or "",
                "actual": it.get("actual") or "",
                "type": it.get("type") or "Feature",
                "status": norm_status,
                "notes": it.get("notes") or "",
                "tester": it.get("tester") or reviewer,
                "auto_status": it.get("auto_status") or "Automated",
                "attachments": it.get("attachments") or [],
                "error_message": it.get("error_message") or it.get("actual") or "",
            })
    else:
        baseline_rows = _load_baseline_ui_rows(baseline_xlsx)
        resolved_json = _find_latest_playwright_json(json_path)
        pw_ui_list: list[dict[str, Any]] = []
        if resolved_json:
            pw_ui_list, api_rows = _parse_playwright_json(resolved_json)
            print(f"Loaded Playwright JSON: {resolved_json} (UI: {len(pw_ui_list)}, API: {len(api_rows)})")
        else:
            print(f"No Playwright JSON found at {json_path}; exporting baseline with NOT RUN execution status.")

        pw_by_id = {item["tc_id"]: item for item in pw_ui_list}
        matched_ids: set[str] = set()

        for base in baseline_rows:
            tc_id = base["tc_id"]
            if tc_id in pw_by_id:
                matched_ids.add(tc_id)
                pw_item = pw_by_id[tc_id]
                base["status"] = pw_item["status"]
                base["actual"] = pw_item["actual"]
                base["auto_status"] = pw_item["auto_status"]
                base["tester"] = f"{base['tester']} / Playwright" if base["tester"] else "Playwright Auto"
                base["attachments"] = pw_item.get("attachments", [])
                base["error_message"] = pw_item.get("error_message", "")
                if pw_item.get("notes"):
                    base["notes"] = f"{base['notes']}\n{pw_item['notes']}".strip()
                base["execution_source"] = "playwright"
            else:
                orig_status = base.get("baseline_status", "PASS")
                base["status"] = "NOT RUN"
                if base.get("auto_status") == "Manual Only":
                    base["actual"] = f"NOT RUN (Manual Only) — Kết quả thủ công v2.0.5: {orig_status}"
                else:
                    base["actual"] = f"NOT RUN (Chưa chạy automation ở lượt này) — Kết quả thủ công v2.0.5: {orig_status}"
                base["execution_source"] = "manual_baseline"
            ui_rows.append(base)

        for pw_item in pw_ui_list:
            if pw_item["tc_id"] not in matched_ids:
                pw_item["execution_source"] = "playwright"
                ui_rows.append(pw_item)

    saved = write_option_c_workbook(
        output_path=output_path,
        ui_rows=ui_rows,
        api_rows=api_rows,
        report_mode=True,
        project_name=project_name,
        module_name=module_name,
        ref_doc=ref_doc,
        environment="https://workflow.vntts.vn",
        author_tester=f"{author} / {reviewer}",
        version=version,
    )
    print(f"Option C Excel Report exported successfully: {saved}")
    return saved


if __name__ == "__main__":
    build_excel_report()
