import os
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

def set_cell_background(cell, fill_hex):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), fill_hex)
    tcPr.append(shd)

def set_cell_margins(cell, top=120, bottom=120, left=150, right=150):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement('w:tcMar')
    for m, val in [('top', top), ('bottom', bottom), ('left', left), ('right', right)]:
        node = OxmlElement(f'w:{m}')
        node.set(qn('w:w'), str(val))
        node.set(qn('w:type'), 'dxa')
        tcMar.append(node)
    tcPr.append(tcMar)

def create_styled_table(doc, headers, data, col_widths=None, header_bg="1F4E79", alt_bg="F9FBFD"):
    table = doc.add_table(rows=len(data) + 1, cols=len(headers))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False

    # Format Header Row
    hdr_cells = table.rows[0].cells
    for i, title in enumerate(headers):
        hdr_cells[i].text = title
        set_cell_background(hdr_cells[i], header_bg)
        set_cell_margins(hdr_cells[i], top=140, bottom=140, left=160, right=160)
        p = hdr_cells[i].paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        for run in p.runs:
            run.font.bold = True
            run.font.color.rgb = RGBColor(255, 255, 255)
            run.font.size = Pt(10)
            run.font.name = "Arial"

    # Format Data Rows
    for r_idx, row_data in enumerate(data):
        row_cells = table.rows[r_idx + 1].cells
        bg = alt_bg if r_idx % 2 == 1 else "FFFFFF"
        for c_idx, cell_value in enumerate(row_data):
            row_cells[c_idx].text = str(cell_value)
            set_cell_background(row_cells[c_idx], bg)
            set_cell_margins(row_cells[c_idx], top=100, bottom=100, left=140, right=140)
            row_cells[c_idx].vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            p = row_cells[c_idx].paragraphs[0]
            if c_idx == 0:
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            else:
                p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            for run in p.runs:
                run.font.size = Pt(9.5)
                run.font.name = "Arial"
                run.font.color.rgb = RGBColor(51, 51, 51)

    # Set Column Widths if provided
    if col_widths:
        for row in table.rows:
            for idx, width in enumerate(col_widths):
                row.cells[idx].width = Inches(width)

    # Set Table borders
    tblPr = table._tbl.tblPr
    tblBorders = OxmlElement('w:tblBorders')
    for b_name in ['top', 'left', 'bottom', 'right', 'insideH']:
        border = OxmlElement(f'w:{b_name}')
        border.set(qn('w:val'), 'single')
        border.set(qn('w:sz'), '4')
        border.set(qn('w:space'), '0')
        border.set(qn('w:color'), 'D3D3D3')
        tblBorders.append(border)
    v_border = OxmlElement('w:insideV')
    v_border.set(qn('w:val'), 'none')
    tblBorders.append(v_border)
    tblPr.append(tblBorders)

    doc.add_paragraph() # Spacing
    return table

def add_code_block(doc, code_text):
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = tbl.cell(0, 0)
    set_cell_background(cell, "F4F6F9")
    set_cell_margins(cell, top=140, bottom=140, left=180, right=180)
    
    # Left border accent
    tcPr = cell._tc.get_or_add_tcPr()
    tcBorders = OxmlElement('w:tcBorders')
    leftB = OxmlElement('w:left')
    leftB.set(qn('w:val'), 'single')
    leftB.set(qn('w:sz'), '24') # thick border
    leftB.set(qn('w:color'), '1F4E79')
    tcBorders.append(leftB)
    for b in ['top', 'bottom', 'right']:
        noneB = OxmlElement(f'w:{b}')
        noneB.set(qn('w:val'), 'none')
        tcBorders.append(noneB)
    tcPr.append(tcBorders)

    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.line_spacing = 1.15
    run = p.add_run(code_text)
    run.font.name = "Consolas"
    run.font.size = Pt(9.0)
    run.font.color.rgb = RGBColor(34, 34, 34)
    doc.add_paragraph()

def add_callout(doc, title, text, box_type="info"):
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    cell = tbl.cell(0, 0)
    bg_color = "EBF3FB" if box_type == "info" else "FFF4E5"
    border_color = "2F5597" if box_type == "info" else "ED6C02"
    
    set_cell_background(cell, bg_color)
    set_cell_margins(cell, top=120, bottom=120, left=180, right=180)

    tcPr = cell._tc.get_or_add_tcPr()
    tcBorders = OxmlElement('w:tcBorders')
    leftB = OxmlElement('w:left')
    leftB.set(qn('w:val'), 'single')
    leftB.set(qn('w:sz'), '24')
    leftB.set(qn('w:color'), border_color)
    tcBorders.append(leftB)
    for b in ['top', 'bottom', 'right']:
        noneB = OxmlElement(f'w:{b}')
        noneB.set(qn('w:val'), 'none')
        tcBorders.append(noneB)
    tcPr.append(tcBorders)

    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(2)
    run_t = p.add_run(f"📌 {title}: ")
    run_t.font.name = "Arial"
    run_t.font.bold = True
    run_t.font.size = Pt(10)
    run_t.font.color.rgb = RGBColor(31, 78, 121) if box_type == "info" else RGBColor(190, 80, 0)

    run_c = p.add_run(text)
    run_c.font.name = "Arial"
    run_c.font.size = Pt(9.5)
    run_c.font.color.rgb = RGBColor(51, 51, 51)
    doc.add_paragraph()

def build_word_document():
    doc = docx.Document()

    # Set Margins (1 inch everywhere)
    for section in doc.sections:
        section.top_margin = Inches(1.0)
        section.bottom_margin = Inches(1.0)
        section.left_margin = Inches(1.0)
        section.right_margin = Inches(1.0)

    # 1. HEADER & COVER SECTION
    p_org = doc.add_paragraph()
    p_org.paragraph_format.space_after = Pt(2)
    run_org = p_org.add_run("BECAMEX SMART INDUSTRIAL PARK — PHÒNG ĐẢM BẢO CHẤT LƯỢNG (QC)")
    run_org.font.name = "Arial"
    run_org.font.size = Pt(10)
    run_org.font.bold = True
    run_org.font.color.rgb = RGBColor(100, 110, 120)

    p_title = doc.add_paragraph()
    p_title.paragraph_format.space_before = Pt(10)
    p_title.paragraph_format.space_after = Pt(6)
    run_title = p_title.add_run("SỔ TAY VẬN HÀNH AUTOMATION FRAMEWORK")
    run_title.font.name = "Arial"
    run_title.font.size = Pt(22)
    run_title.font.bold = True
    run_title.font.color.rgb = RGBColor(31, 78, 121)

    p_sub = doc.add_paragraph()
    p_sub.paragraph_format.space_after = Pt(16)
    run_sub = p_sub.add_run("Tài Liệu Hướng Dẫn Sử Dụng & Chuẩn Hóa Quy Trình Kiểm Thử — Dự Án VMS (Video Management System)\nNền tảng: Playwright + TypeScript (Mô hình Page Object Model)")
    run_sub.font.name = "Arial"
    run_sub.font.size = Pt(11)
    run_sub.font.italic = True
    run_sub.font.color.rgb = RGBColor(80, 90, 100)

    # Metadata table
    meta_data = [
        ["Dự án áp dụng", "Hệ thống Quản lý Video Thông minh (Becamex VMS)"],
        ["Đối tượng sử dụng", "Toàn bộ Tester, Automation QA, QC Lead, Developers"],
        ["Phiên bản tài liệu", "v1.0 (Phát hành chính thức 2026)"],
        ["Tiêu chuẩn kỹ thuật", "Playwright 1.60+, TypeScript 5.8+, Clean Architecture POM"]
    ]
    meta_table = doc.add_table(rows=len(meta_data), cols=2)
    meta_table.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, row in enumerate(meta_data):
        c0, c1 = meta_table.rows[i].cells
        c0.text = row[0]
        c1.text = row[1]
        set_cell_background(c0, "F0F4F8")
        set_cell_background(c1, "FAFCFE")
        set_cell_margins(c0, 60, 60, 100, 100)
        set_cell_margins(c1, 60, 60, 100, 100)
        c0.paragraphs[0].runs[0].font.bold = True
        c0.paragraphs[0].runs[0].font.size = Pt(9.5)
        c0.paragraphs[0].runs[0].font.name = "Arial"
        c1.paragraphs[0].runs[0].font.size = Pt(9.5)
        c1.paragraphs[0].runs[0].font.name = "Arial"
        c0.width = Inches(2.2)
        c1.width = Inches(4.3)
    doc.add_paragraph()

    # SECTION 1
    h1 = doc.add_heading("1. GIỚI THIỆU & TRIẾT LÝ CỐT LÕI", level=1)
    h1.paragraph_format.space_before = Pt(14)
    h1.paragraph_format.space_after = Pt(6)
    p = doc.add_paragraph("Framework được xây dựng theo chuẩn 1 Repository - 1 Dự án độc lập, phục vụ kiểm thử tự động toàn diện cho hệ thống VMS. Để đảm bảo test chạy ổn định, bền vững và tốc độ cao, toàn bộ thành viên dự án bắt buộc tuân thủ 3 nguyên tắc sống còn sau:")
    p.paragraph_format.space_after = Pt(6)

    add_callout(doc, "NGUYÊN TẮC ZERO RIGID SLEEP", "Tuyệt đối KHÔNG sử dụng page.waitForTimeout() và KHÔNG dùng networkidle. Tận dụng cơ chế Auto-waiting tự nhiên của Playwright và Web-First Assertions (await expect(locator).toBeVisible()).", box_type="warn")
    add_callout(doc, "KIẾN TRÚC TÁCH BẠCH POM", "Page classes (pages/) chỉ khai báo selector và hành động người dùng, TUYỆT ĐỐI KHÔNG chứa assertion. Toàn bộ logic kiểm tra kết quả (expect) phải đặt tại Test classes (tests/).", box_type="info")
    add_callout(doc, "CỔNG CHẤT LƯỢNG LIÊN TỤC (QUALITY GATE)", "Mọi thay đổi mã nguồn trước khi bàn giao bắt buộc phải vượt qua lệnh 'npm run verify' (kiểm tra TypeScript và tính toàn vẹn của danh sách test).", box_type="info")

    # SECTION 2
    h2 = doc.add_heading("2. CẤU TRÚC THƯ MỤC CHI TIẾT (TỪNG FOLDER LÀM GÌ)", level=1)
    h2.paragraph_format.space_before = Pt(14)
    h2.paragraph_format.space_after = Pt(6)
    
    headers_folders = ["STT", "Thư mục / Tệp tin", "Vai trò & Quy chuẩn sử dụng trong dự án"]
    folders_data = [
        ["1", "pages/", "Chứa các Page Object classes (POM). Khai báo locators và action (click, fill, search). CẤM chứa lệnh expect()."],
        ["2", "tests/", "Chứa các file kịch bản kiểm thử (.spec.ts). Nơi thực hiện toàn bộ kiểm tra kết quả (Assertions). Phân tách: tests/ui/ (Web) và tests/api/ (API)."],
        ["3", "docs/", "Tài liệu đặc tả nghiệp vụ (PSD_BecaVMS.docx) và biểu mẫu test case chuẩn (Excel 2-sheet, CSV 13 cột Web UI, CSV 15 cột API)."],
        ["4", "testcases/", "Hồ sơ Test Case Master & Báo cáo Defect thực tế của hệ thống VMS (Smart Search 84 cases, Object Counting 86 cases)."],
        ["5", "test-data/", "Dữ liệu kiểm thử tĩnh: ảnh mẫu (synthetic_car.png), file rỗng (empty_0b.jpg), file biên dung lượng (oversize_11mb.jpg)..."],
        ["6", "fixtures/", "Quản lý cookie/session đăng nhập (vms-auth.fixture.ts), giúp test chạy thẳng vào màn hình chức năng mà không cần login lại."],
        ["7", "project/", "Cấu hình môi trường. File project/.env chứa VMS_BASE_URL, tài khoản, mật khẩu (không commit file này lên Git)."],
        ["8", "utils/", "Các tiện ích dùng chung: env.ts đọc biến môi trường type-safe, helper định dạng, bản đồ API và mock dữ liệu lỗi."],
        ["9", "scripts/", "Các script tiện ích hỗ trợ: xuất báo cáo Excel, tự động tạo file Defect Excel có chèn ảnh chụp màn hình."],
        ["10", ".agents/", "Bộ tích hợp Trợ lý AI Antigravity: 26 skills + 5 rules giúp tự động gen test case, gen code, bắt selector và sửa lỗi test fail."],
        ["11", "Hinh_anh_Defect_Full_HD/", "Thư viện ảnh chụp bằng chứng lỗi thực tế trên môi trường Live để log bug gửi cho đội phát triển."],
        ["12", "AGENTS.md", "Bản quy tắc kỹ thuật và bản đồ nhận diện ý định tiếng Việt tự nhiên cho AI trợ lý."]
    ]
    create_styled_table(doc, headers_folders, folders_data, col_widths=[0.6, 2.0, 3.9])

    # SECTION 3
    h3 = doc.add_heading("3. QUY CHUẨN BIỂU MẪU TEST CASE CHUẨN (EXCEL 2-SHEET)", level=1)
    h3.paragraph_format.space_before = Pt(14)
    h3.paragraph_format.space_after = Pt(6)
    p3 = doc.add_paragraph("Toàn bộ kịch bản kiểm thử phải được lập dựa trên file mẫu chuẩn docs/TESTCASE_TEMPLATE_CHUAN.xlsx:")
    
    doc.add_heading("A. Chuẩn Test Case Web UI (13 Cột):", level=2)
    ui_headers = ["STT", "Tên Cột", "Ý Nghĩa & Định Dạng", "Ví Dụ Dự Án VMS"]
    ui_cols_data = [
        ["1", "Scenario ID", "Mã nhóm kịch bản", "SC-SS-01 (Smart Search)"],
        ["2", "Scenario Title", "Tên phân hệ / nghiệp vụ", "Tìm kiếm thông minh bằng hình ảnh"],
        ["3", "Test Case ID", "Mã duy nhất (Primary Key)", "SS-UP-001 (Ánh xạ 1:1 sang code test)"],
        ["4", "Test Description", "Mô tả chi tiết mục tiêu", "Upload ảnh hợp lệ và kiểm tra danh sách kết quả"],
        ["5", "Pre-conditions", "Điều kiện tiên quyết", "Đã đăng nhập; Đang mở trang Smart Search"],
        ["6", "Test Steps", "Các bước thực hiện", "1. Bấm Tải ảnh. 2. Chọn synthetic_car.png. 3. Tìm kiếm."],
        ["7", "Expected Results", "Kết quả mong đợi", "Hiển thị kết quả nhận diện xe ô tô tương đồng"],
        ["8", "Actual Results", "Kết quả thực tế chạy tay", "Khớp với kết quả mong đợi"],
        ["9", "Test Type", "Phân loại kiểm thử", "Smoke / Regression / Function / Security"],
        ["10", "Test Status", "Trạng thái test thủ công", "PASS / FAIL / BLOCKED"],
        ["11", "Notes", "Ghi chú & Bằng chứng", "Khớp với test vms-smart-search.spec.ts"],
        ["12", "Tester", "Người phụ trách", "Nguyễn Văn A / QA Team"],
        ["13", "Automation Status", "Tiến độ tự động hóa (Mới)", "Not Started / In Progress / Automated / Manual Only"]
    ]
    create_styled_table(doc, ui_headers, ui_cols_data, col_widths=[0.5, 1.8, 2.2, 2.0])

    # SECTION 4
    h4 = doc.add_heading("4. VÍ DỤ MINH HỌA CODE THỰC TẾ TRONG DỰ ÁN VMS", level=1)
    h4.paragraph_format.space_before = Pt(14)
    h4.paragraph_format.space_after = Pt(6)
    
    doc.add_heading("4.1. File Page Object (pages/vms-smart-search.page.ts):", level=2)
    page_code = """import { Page, Locator } from '@playwright/test';

export class VmsSmartSearchPage {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly resultCards: Locator;

  constructor(page: Page) {
    this.page = page;
    // Bắt locator theo Master Priority Map (Ưu tiên ngữ nghĩa người dùng)
    this.searchInput = page.getByPlaceholder('Tìm kiếm người, phương tiện, biển số...');
    this.searchButton = page.getByRole('button', { name: 'Tìm kiếm' });
    this.resultCards = page.locator('.smart-search-card');
  }

  // Hành vi nghiệp vụ: Nhập từ khóa và bấm tìm kiếm
  async searchByKeyword(keyword: string) {
    await this.searchInput.fill(keyword);
    await this.searchButton.click();
    // Chờ phản hồi API tự nhiên, không bao giờ dùng sleep cứng
    await this.page.waitForResponse(res => 
      res.url().includes('/api/smart_search') && res.status() === 200
    );
  }
}"""
    add_code_block(doc, page_code)

    doc.add_heading("4.2. File Test Script (tests/ui/vms/vms-smart-search.spec.ts):", level=2)
    test_code = """import { test, expect } from '@playwright/test';
import { VmsSmartSearchPage } from '../../../pages/vms-smart-search.page';

test.describe('VMS Smart Search - Tìm kiếm phương tiện', () => {
  let smartSearchPage: VmsSmartSearchPage;

  test.beforeEach(async ({ page }) => {
    smartSearchPage = new VmsSmartSearchPage(page);
    await page.goto(process.env.VMS_SMART_SEARCH_URL!);
  });

  // Test Case ID ánh xạ chính xác 1:1 từ tài liệu Master Excel
  test('[SS-NL-001] Tìm kiếm phương tiện xe ô tô trong 7 ngày', async ({ page }) => {
    // 1. Thao tác thông qua Page Object
    await smartSearchPage.searchByKeyword('xe ô tô màu trắng');

    // 2. Toàn bộ Assertion đặt tại file Test (Web-First Assertions)
    await expect(smartSearchPage.resultCards.first()).toBeVisible();
    const count = await smartSearchPage.resultCards.count();
    expect(count).toBeGreaterThan(0);
  });
});"""
    add_code_block(doc, test_code)

    # SECTION 5
    h5 = doc.add_heading("5. CHIẾN LƯỢC CHỌN LOCATOR ỔN ĐỊNH (MASTER PRIORITY MAP)", level=1)
    h5.paragraph_format.space_before = Pt(14)
    h5.paragraph_format.space_after = Pt(6)
    
    loc_headers = ["Ưu Tiên", "Phương Thức", "Cú Pháp Mẫu", "Đánh Giá"]
    loc_data = [
        ["1", "Semantic Role", "page.getByRole('button', { name: 'Tìm kiếm' })", "Tốt nhất, không phụ thuộc CSS/HTML"],
        ["2", "Form Label", "page.getByLabel('Chọn Camera')", "Chuẩn khả năng truy cập (Aria)"],
        ["3", "Placeholder", "page.getByPlaceholder('Nhập biển số...')", "Dễ đọc, trực quan"],
        ["4", "Text", "page.getByText('Xác nhận thành công')", "Phù hợp thông báo, nhãn tĩnh"],
        ["5", "Test ID", "page.getByTestId('search-submit-btn')", "Cực kỳ ổn định khi Dev hỗ trợ"],
        ["6", "CSS Selector", "page.locator('.filter-panel .filter-item')", "Fallback khi không có semantic"],
        ["7", "XPath", "page.locator('xpath=...')", "Lựa chọn cuối cùng khi không còn cách khác"]
    ]
    create_styled_table(doc, loc_headers, loc_data, col_widths=[0.8, 1.5, 2.7, 1.5])
    add_callout(doc, "CÁC LOẠI SELECTOR BỊ CẤM", "Cấm tuyệt đối dùng class hash tự sinh (.ant-btn-1k9x2, .css-1n2xyz), cấm chuỗi nth-child dài không ổn định và cấm XPath vị trí tuyệt đối (/html/body/div[2]/...). Mọi locator phải verify duy nhất 1 element trên DOM thực tế.", box_type="warn")

    # SECTION 6
    h6 = doc.add_heading("6. HƯỚNG DẪN CÀI ĐẶT & CÁC LỆNH VẬN HÀNH THƯỜNG DÙNG", level=1)
    h6.paragraph_format.space_before = Pt(14)
    h6.paragraph_format.space_after = Pt(6)
    
    cmd_text = """# 1. Cài đặt môi trường lần đầu
npm install
npx playwright install chromium
cp project/.env.example project/.env

# 2. LỆNH BẮT BUỘC TRƯỚC KHI COMMIT (Kiểm tra TypeScript & Danh sách Test)
npm run verify

# 3. Chạy toàn bộ test suite UI
npm run test:ui

# 4. Chạy chế độ Debug có giao diện (Headed mode)
npm run test:debug

# 5. Chạy duy nhất 1 test case cụ thể theo ID
npx playwright test --grep "SS-FLT-016"

# 6. Mở xem báo cáo kiểm thử HTML trực quan
npm run report:html"""
    add_code_block(doc, cmd_text)

    # SECTION 7
    h7 = doc.add_heading("7. TẬN DỤNG TRỢ LÝ AI ANTIGRAVITY BẰNG TIẾNG VIỆT TỰ NHIÊN", level=1)
    h7.paragraph_format.space_before = Pt(14)
    h7.paragraph_format.space_after = Pt(6)
    p7 = doc.add_paragraph("Thành viên trong team KHÔNG CẦN gõ bất kỳ slash command nào (/command). AI tự động nhận diện ý định tiếng Việt thông qua bản đồ định tuyến:")
    
    ai_headers = ["Nhu Cầu Của Bạn", "Bạn Chỉ Cần Nói Với AI", "Quy Trình AI Tự Động Kích Hoạt"]
    ai_data = [
        ["Tạo testcase mới", '"Gen testcase UI cho màn hình Lọc Camera"', "Tự động xuất bảng 13 cột chuẩn RBT (đủ Positive, Negative, Boundary)"],
        ["Viết code Playwright", '"Viết code test từ file testcase X"', "Mở browser inspect DOM thật 1920x1080 và viết cặp file Page + Spec POM"],
        ["Bắt selector", '"Tìm locator cho nút Xuất Excel"', "Khảo sát DOM và sinh selector ngữ nghĩa chuẩn (getByRole, getByLabel)"],
        ["Tạo dữ liệu test", '"Tạo test data cho form đăng ký xe"', "Sinh dữ liệu unique, traceable: auto_xe_20261110_a1b2@vms.com"],
        ["Sửa lỗi test fail", '"Test case SS-FLT-016 bị fail, sửa hộ tôi"', "Tự đọc trace/log, phân tích nguyên nhân gốc, tự sửa code và verify lại"]
    ]
    create_styled_table(doc, ai_headers, ai_data, col_widths=[1.5, 2.5, 2.5])

    # Save document
    output_path = "c:\\Users\\VNTT\\OneDrive - VNTT\\Desktop\\Framework\\docs\\HUONG_DAN_SU_DUNG_FRAMEWORK.docx"
    doc.save(output_path)
    print(f"File created successfully at: {output_path}")

if __name__ == "__main__":
    build_word_document()

