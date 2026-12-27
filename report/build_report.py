# -*- coding: utf-8 -*-
"""
生成《博客系统的设计与开发》课程设计报告（含官方任务书、答辩记录表与封面）
运行：python report/build_report.py
"""
import json
import os
import re
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL, WD_ROW_HEIGHT_RULE
from docx.enum.section import WD_SECTION
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(BASE_DIR, 'assets')
OUT_PATH = os.path.join(BASE_DIR, '课程设计报告-墨记博客.docx')

TITLE = '博客系统的设计与开发'
SUBTITLE = '（MockAPI.io 云端版）'
AUTHOR = '袁铭杰'
STUDENT_ID = '202531116020260'

BODY_FONT = '宋体'
HEAD_FONT = '黑体'
ASCII_FONT = 'Times New Roman'
CODE_FONT = 'Consolas'
TEXT_COLOR = RGBColor(0x1F, 0x29, 0x37)
GRAY = RGBColor(0x6B, 0x72, 0x80)
LIGHT_BLUE = 'DCE8FB'
ZEBRA = 'F5F8FD'
CODE_FILL = 'F3F6FA'
TABLE_BORDER = 'C9D4E5'

IMAGES = {
    'home_light': '01-home-light.png',
    'home_dark': '02-home-dark.png',
    'auth': '03-auth.png',
    'write': '04-write.png',
    'detail': '05-post-detail.png',
    'search': '06-home-search.png',
    'archive': '07-archive.png',
    'about': '08-about.png',
    'notfound': '09-not-found.png',
    'mobile_home': '10-mobile-home.png',
    'mobile_drawer': '11-mobile-drawer.png',
    'flow': 'flow-diagram.png',
}

doc = Document()


# ---------------------------------------------------------------------------
# 基础格式工具
# ---------------------------------------------------------------------------
def set_run_font(run, east=BODY_FONT, ascii_font=ASCII_FONT, size=10.5, bold=False, color=None):
    run.font.name = ascii_font
    run.font.size = Pt(size)
    run.font.bold = bold
    if color is not None:
        run.font.color.rgb = color
    rpr = run._element.get_or_add_rPr()
    rfonts = rpr.find(qn('w:rFonts'))
    if rfonts is None:
        rfonts = OxmlElement('w:rFonts')
        rpr.insert(0, rfonts)
    rfonts.set(qn('w:ascii'), ascii_font)
    rfonts.set(qn('w:hAnsi'), ascii_font)
    rfonts.set(qn('w:eastAsia'), east)


def add_inline_runs(paragraph, text, size=10.5, east=BODY_FONT, ascii_font=ASCII_FONT,
                    bold=False, color=None):
    """支持 **加粗** 与 `行内代码` 两种简单标记"""
    parts = re.split(r'(\*\*.*?\*\*|`[^`]*`)', text)
    for part in parts:
        if not part:
            continue
        if part.startswith('**') and part.endswith('**') and len(part) > 4:
            run = paragraph.add_run(part[2:-2])
            set_run_font(run, east=east, ascii_font=ascii_font, size=size, bold=True, color=color)
        elif part.startswith('`') and part.endswith('`') and len(part) > 2:
            run = paragraph.add_run(part[1:-1])
            set_run_font(run, east=east, ascii_font=CODE_FONT, size=size - 0.5,
                         bold=bold, color=RGBColor(0x1F, 0x3A, 0x5F))
        else:
            run = paragraph.add_run(part)
            set_run_font(run, east=east, ascii_font=ascii_font, size=size, bold=bold, color=color)


def configure_styles():
    normal = doc.styles['Normal']
    normal.font.name = ASCII_FONT
    normal.font.size = Pt(10.5)
    normal.font.color.rgb = TEXT_COLOR
    normal.element.get_or_add_rPr()
    rfonts = normal.element.rPr.find(qn('w:rFonts'))
    if rfonts is None:
        rfonts = OxmlElement('w:rFonts')
        normal.element.rPr.insert(0, rfonts)
    rfonts.set(qn('w:eastAsia'), BODY_FONT)
    rfonts.set(qn('w:ascii'), ASCII_FONT)
    rfonts.set(qn('w:hAnsi'), ASCII_FONT)
    pf = normal.paragraph_format
    pf.line_spacing = 1.5
    pf.space_before = Pt(0)
    pf.space_after = Pt(0)

    for name, size, before, after in [
        ('Heading 1', 16, 18, 12),
        ('Heading 2', 14, 14, 6),
        ('Heading 3', 12, 10, 4),
    ]:
        style = doc.styles[name]
        style.font.name = ASCII_FONT
        style.font.size = Pt(size)
        style.font.bold = True
        style.font.italic = False
        style.font.color.rgb = TEXT_COLOR
        style.element.get_or_add_rPr()
        rfonts = style.element.rPr.find(qn('w:rFonts'))
        if rfonts is None:
            rfonts = OxmlElement('w:rFonts')
            style.element.rPr.insert(0, rfonts)
        rfonts.set(qn('w:eastAsia'), HEAD_FONT)
        rfonts.set(qn('w:ascii'), ASCII_FONT)
        rfonts.set(qn('w:hAnsi'), ASCII_FONT)
        spf = style.paragraph_format
        spf.space_before = Pt(before)
        spf.space_after = Pt(after)
        spf.line_spacing = 1.3
        spf.keep_with_next = True
        spf.first_line_indent = Pt(0)

    if 'FigCaption' not in [s.name for s in doc.styles]:
        cap = doc.styles.add_style('FigCaption', 1)  # 1 = PARAGRAPH
        cap.font.name = ASCII_FONT
        cap.font.size = Pt(9)
        cap.font.color.rgb = GRAY
        cap.element.get_or_add_rPr()
        rfonts = OxmlElement('w:rFonts')
        rfonts.set(qn('w:eastAsia'), BODY_FONT)
        rfonts.set(qn('w:ascii'), ASCII_FONT)
        rfonts.set(qn('w:hAnsi'), ASCII_FONT)
        cap.element.rPr.insert(0, rfonts)
        pf = cap.paragraph_format
        pf.alignment = WD_ALIGN_PARAGRAPH.CENTER
        pf.space_before = Pt(3)
        pf.space_after = Pt(10)
        pf.line_spacing = 1.0
        pf.first_line_indent = Pt(0)


def body(text, indent=True, before=0, after=0, size=10.5, align=None, color=None, keep=False):
    p = doc.add_paragraph()
    pf = p.paragraph_format
    pf.line_spacing = 1.5
    pf.space_before = Pt(before)
    pf.space_after = Pt(after)
    if indent:
        pf.first_line_indent = Pt(21)
    if align is not None:
        p.alignment = align
    pf.keep_with_next = keep
    add_inline_runs(p, text, size=size, color=color)
    return p


def bullet(text, level=0):
    p = doc.add_paragraph()
    pf = p.paragraph_format
    pf.line_spacing = 1.5
    pf.left_indent = Cm(0.74 + level * 0.62)
    pf.first_line_indent = Cm(-0.42)
    pf.space_before = Pt(0)
    pf.space_after = Pt(0)
    add_inline_runs(p, '• ' + text, size=10.5)
    return p


def numbered(idx, text):
    p = doc.add_paragraph()
    pf = p.paragraph_format
    pf.line_spacing = 1.5
    pf.left_indent = Cm(0.74)
    pf.first_line_indent = Cm(-0.62)
    pf.space_before = Pt(0)
    pf.space_after = Pt(0)
    add_inline_runs(p, f'（{idx}）' + text, size=10.5)
    return p


def h1(text, page_break=True):
    p = doc.add_paragraph(style='Heading 1')
    if page_break:
        p.paragraph_format.page_break_before = True
    add_inline_runs(p, text, size=16, east=HEAD_FONT, bold=True, color=TEXT_COLOR)
    return p


def h2(text):
    p = doc.add_paragraph(style='Heading 2')
    add_inline_runs(p, text, size=14, east=HEAD_FONT, bold=True, color=TEXT_COLOR)
    return p


def h3(text):
    p = doc.add_paragraph(style='Heading 3')
    add_inline_runs(p, text, size=12, east=HEAD_FONT, bold=True, color=TEXT_COLOR)
    return p


def spacer(pt=6):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.line_spacing = 1.0
    run = p.add_run('')
    run.font.size = Pt(pt)
    return p


def caption(text):
    p = doc.add_paragraph(style='FigCaption')
    add_inline_runs(p, text, size=9, color=GRAY)
    return p


def table_caption(text):
    p = doc.add_paragraph(style='FigCaption')
    p.paragraph_format.space_before = Pt(8)
    p.paragraph_format.space_after = Pt(3)
    p.paragraph_format.keep_with_next = True
    add_inline_runs(p, text, size=9, color=GRAY)
    return p


# ---------------------------------------------------------------------------
# 表格、代码、图片
# ---------------------------------------------------------------------------
def set_cell_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), fill)
    tc_pr.insert_element_before(
        shd, 'w:noWrap', 'w:tcMar', 'w:textDirection', 'w:tcFitText', 'w:vAlign', 'w:hideMark'
    )


def set_table_borders(table, color=TABLE_BORDER, size=4, inside=True):
    tbl_pr = table._tbl.tblPr
    borders = OxmlElement('w:tblBorders')
    edges = ['top', 'left', 'bottom', 'right']
    if inside:
        edges += ['insideH', 'insideV']
    for edge in edges:
        el = OxmlElement(f'w:{edge}')
        el.set(qn('w:val'), 'single')
        el.set(qn('w:sz'), str(size))
        el.set(qn('w:space'), '0')
        el.set(qn('w:color'), color)
        borders.append(el)
    tbl_pr.insert_element_before(
        borders, 'w:shd', 'w:tblLayout', 'w:tblCellMar', 'w:tblLook', 'w:tblCaption', 'w:tblDescription'
    )


def set_row_cant_split(row):
    tr_pr = row._tr.get_or_add_trPr()
    tr_pr.append(OxmlElement('w:cantSplit'))


def set_repeat_header(row):
    tr_pr = row._tr.get_or_add_trPr()
    header = OxmlElement('w:tblHeader')
    header.set(qn('w:val'), 'true')
    tr_pr.append(header)


def add_table(headers, rows, widths_cm, font_size=9.5, align_center_cols=None,
              header_fill=LIGHT_BLUE):
    align_center_cols = align_center_cols or set()
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = 'Table Grid'
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False

    header_row = table.rows[0]
    set_row_cant_split(header_row)
    set_repeat_header(header_row)

    for idx, head in enumerate(headers):
        cell = header_row.cells[idx]
        cell.width = Cm(widths_cm[idx])
        set_cell_shading(cell, header_fill)
        cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.line_spacing = 1.15
        p.paragraph_format.space_before = Pt(2)
        p.paragraph_format.space_after = Pt(2)
        add_inline_runs(p, head, size=font_size, east=HEAD_FONT, bold=True)

    for r_idx, row_data in enumerate(rows):
        row = table.add_row()
        set_row_cant_split(row)
        for c_idx, value in enumerate(row_data):
            cell = row.cells[c_idx]
            cell.width = Cm(widths_cm[c_idx])
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            if r_idx % 2 == 1:
                set_cell_shading(cell, ZEBRA)
            p = cell.paragraphs[0]
            p.alignment = (
                WD_ALIGN_PARAGRAPH.CENTER if c_idx in align_center_cols
                else WD_ALIGN_PARAGRAPH.LEFT
            )
            p.paragraph_format.line_spacing = 1.2
            p.paragraph_format.space_before = Pt(1.5)
            p.paragraph_format.space_after = Pt(1.5)
            add_inline_runs(p, str(value), size=font_size)

    # 确保列宽生效
    for idx, width in enumerate(widths_cm):
        table.columns[idx].width = Cm(width)
    spacer(4)
    return table


def add_code(code, size=8.5):
    table = doc.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    set_table_borders(table, color='D7E1EE', size=4, inside=False)
    cell = table.cell(0, 0)
    cell.width = Cm(15.5)
    set_cell_shading(cell, CODE_FILL)
    p = cell.paragraphs[0]
    p.paragraph_format.line_spacing = 1.1
    p.paragraph_format.space_before = Pt(5)
    p.paragraph_format.space_after = Pt(5)
    lines = code.strip('\n').split('\n')
    for i, line in enumerate(lines):
        run = p.add_run(line if line else ' ')
        set_run_font(run, east=BODY_FONT, ascii_font=CODE_FONT, size=size)
        if i < len(lines) - 1:
            run.add_break()
    spacer(6)
    return table


def add_figure(name, cap, width_cm=13.2):
    path = os.path.join(ASSETS, IMAGES.get(name, name))
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.line_spacing = 1.0
    p.paragraph_format.keep_with_next = True
    run = p.add_run()
    run.add_picture(path, width=Cm(width_cm))
    caption(cap)
    return p


def add_two_mobile_figures(cap):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.line_spacing = 1.0
    p.paragraph_format.keep_with_next = True
    run1 = p.add_run()
    run1.add_picture(os.path.join(ASSETS, IMAGES['mobile_home']), width=Cm(5.7))
    gap = p.add_run('      ')
    gap.font.size = Pt(10)
    run2 = p.add_run()
    run2.add_picture(os.path.join(ASSETS, IMAGES['mobile_drawer']), width=Cm(5.7))
    caption(cap)
    return p


def add_field(paragraph, code, size=9):
    fld = OxmlElement('w:fldSimple')
    fld.set(qn('w:instr'), f' {code} ')
    run = OxmlElement('w:r')
    rpr = OxmlElement('w:rPr')
    rfonts = OxmlElement('w:rFonts')
    rfonts.set(qn('w:ascii'), ASCII_FONT)
    rfonts.set(qn('w:hAnsi'), ASCII_FONT)
    rfonts.set(qn('w:eastAsia'), BODY_FONT)
    rpr.append(rfonts)
    sz = OxmlElement('w:sz')
    sz.set(qn('w:val'), str(int(size * 2)))
    rpr.append(sz)
    run.append(rpr)
    text = OxmlElement('w:t')
    text.text = '1'
    run.append(text)
    fld.append(run)
    paragraph._p.append(fld)


def add_toc_field(paragraph):
    run = paragraph.add_run()
    fld = OxmlElement('w:fldChar')
    fld.set(qn('w:fldCharType'), 'begin')
    fld.set(qn('w:dirty'), 'true')
    run._r.append(fld)

    run = paragraph.add_run()
    instr = OxmlElement('w:instrText')
    instr.set(qn('xml:space'), 'preserve')
    instr.text = 'TOC \\o "1-3" \\h \\z \\u'
    run._r.append(instr)

    run = paragraph.add_run()
    fld = OxmlElement('w:fldChar')
    fld.set(qn('w:fldCharType'), 'separate')
    run._r.append(fld)

    run = paragraph.add_run('目录将在打开文档时自动更新；若未显示，请右键选择“更新域”。')
    set_run_font(run, size=9, color=GRAY)

    run = paragraph.add_run()
    fld = OxmlElement('w:fldChar')
    fld.set(qn('w:fldCharType'), 'end')
    run._r.append(fld)


def add_page_numbering_footer(footer):
    p = footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(0)
    run = p.add_run('第 ')
    set_run_font(run, size=9, color=GRAY)
    add_field(p, ' PAGE ', size=9)
    run = p.add_run(' 页')
    set_run_font(run, size=9, color=GRAY)


def add_header(section):
    header = section.header
    header.is_linked_to_previous = False
    p = header.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(0)
    run = p.add_run(f'{TITLE} · 课程设计报告')
    set_run_font(run, size=9, color=GRAY)


# ---------------------------------------------------------------------------
# 文档级设置：页面、页眉页脚、目录
# ---------------------------------------------------------------------------
configure_styles()

core = doc.core_properties
core.title = TITLE
core.subject = '软件开发基础课程设计（React）'
core.author = AUTHOR
core.keywords = 'React 19; Ant Design 6; Context API; React Router; MockAPI.io; 博客系统'
core.category = '课程设计报告'
core.comments = '软件开发基础课程设计（React，MockAPI.io 云端版）'

section1 = doc.sections[0]
section1.page_width = Cm(21)
section1.page_height = Cm(29.7)
section1.top_margin = Cm(2.54)
section1.bottom_margin = Cm(2.54)
section1.left_margin = Cm(3.0)
section1.right_margin = Cm(2.5)
section1.header_distance = Cm(1.5)
section1.footer_distance = Cm(1.5)


# ---------------------------------------------------------------------------
# 封面
# ---------------------------------------------------------------------------
def cover_line(text, size=14, east=HEAD_FONT, bold=False, before=0, after=0, ascii_font=ASCII_FONT):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(before)
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.line_spacing = 1.2
    run = p.add_run(text)
    set_run_font(run, east=east, ascii_font=ascii_font, size=size, bold=bold)
    return p


cover_line('数学与统计学院', size=20, bold=True, before=60, after=8)
cover_line('React 前端开发课程设计报告', size=15, east=BODY_FONT, after=70)
cover_line('基于 React + Ant Design 的', size=25, bold=True, after=4)
cover_line('博客系统设计与实现', size=25, bold=True, after=12)
cover_line(SUBTITLE, size=14, east=BODY_FONT, after=70)

cover_table = doc.add_table(rows=5, cols=2)
cover_table.alignment = WD_TABLE_ALIGNMENT.CENTER
cover_table.autofit = False
fields = [
    ('课程名称', 'React 前端开发'),
    ('专业班级', '____________'),
    ('学    号', STUDENT_ID),
    ('姓    名', AUTHOR),
    ('指导教师', '____________'),
]
for idx, (label, value) in enumerate(fields):
    row = cover_table.rows[idx]
    row.height = Cm(1.05)
    row.height_rule = WD_ROW_HEIGHT_RULE.AT_LEAST
    left, right = row.cells
    left.width = Cm(3.2)
    right.width = Cm(6.8)
    left.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    right.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    lp = left.paragraphs[0]
    lp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    lp.paragraph_format.space_before = Pt(0)
    lp.paragraph_format.space_after = Pt(0)
    lr = lp.add_run(label + '：')
    set_run_font(lr, size=13, east=BODY_FONT)
    rp = right.paragraphs[0]
    rp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    rp.paragraph_format.space_before = Pt(0)
    rp.paragraph_format.space_after = Pt(0)
    rr = rp.add_run(value)
    set_run_font(rr, size=13, east=BODY_FONT)
    # 给右侧单元格加下划线效果
    tc_pr = right._tc.get_or_add_tcPr()
    tc_borders = OxmlElement('w:tcBorders')
    bottom = OxmlElement('w:bottom')
    bottom.set(qn('w:val'), 'single')
    bottom.set(qn('w:sz'), '6')
    bottom.set(qn('w:space'), '0')
    bottom.set(qn('w:color'), '1F2937')
    tc_borders.append(bottom)
    tc_pr.insert_element_before(
        tc_borders, 'w:shd', 'w:noWrap', 'w:tcMar', 'w:textDirection',
        'w:tcFitText', 'w:vAlign', 'w:hideMark'
    )
cover_table.columns[0].width = Cm(3.2)
cover_table.columns[1].width = Cm(6.8)

cover_line('2026 年 12 月', size=14, east=BODY_FONT, before=90, after=0)


# ---------------------------------------------------------------------------
# 目录（第 1 节）
# ---------------------------------------------------------------------------
doc.add_page_break()
toc_title = doc.add_paragraph()
toc_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
toc_title.paragraph_format.space_before = Pt(6)
toc_title.paragraph_format.space_after = Pt(18)
toc_title.paragraph_format.line_spacing = 1.2
run = toc_title.add_run('目    录')
set_run_font(run, east=HEAD_FONT, size=16, bold=True)

TOC_ENTRIES = [
    '摘  要',
    '1  项目简介',
    '2  技术栈说明',
    '3  项目结构说明',
    '4  项目发布指南',
    '5  业务系统流程',
    '6  系统功能模块设计',
    '7  Mock 数据结构说明',
    '8  源码地址与博客网址',
    '9  项目运行截图',
    '10  测试与验证',
    '11  项目总结与心得',
    '附录 A  主要文件清单',
    '附录 B  运行命令与演示账号',
]
toc_pages = {}
toc_pages_path = os.path.join(BASE_DIR, 'toc_pages.json')
if os.path.exists(toc_pages_path):
    with open(toc_pages_path, 'r', encoding='utf-8') as f:
        toc_pages = json.load(f)

toc_table = doc.add_table(rows=len(TOC_ENTRIES), cols=2)
toc_table.alignment = WD_TABLE_ALIGNMENT.CENTER
toc_table.autofit = False
for idx, entry in enumerate(TOC_ENTRIES):
    row = toc_table.rows[idx]
    row.height = Cm(0.78)
    row.height_rule = WD_ROW_HEIGHT_RULE.AT_LEAST
    left, right = row.cells
    left.width = Cm(14.0)
    right.width = Cm(1.5)
    lp = left.paragraphs[0]
    lp.paragraph_format.space_before = Pt(3)
    lp.paragraph_format.space_after = Pt(3)
    lp.paragraph_format.line_spacing = 1.3
    lr = lp.add_run(entry)
    set_run_font(lr, size=11.5, east=BODY_FONT)
    rp = right.paragraphs[0]
    rp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    rp.paragraph_format.space_before = Pt(3)
    rp.paragraph_format.space_after = Pt(3)
    rp.paragraph_format.line_spacing = 1.3
    page_text = str(toc_pages.get(entry, '—'))
    rr = rp.add_run(page_text)
    set_run_font(rr, size=11.5, east=ASCII_FONT, ascii_font=ASCII_FONT)
toc_table.columns[0].width = Cm(14.0)
toc_table.columns[1].width = Cm(1.5)

hint = doc.add_paragraph()
hint.paragraph_format.space_before = Pt(20)
hint.paragraph_format.line_spacing = 1.5
run = hint.add_run('注：页码为正文页码，任务书、答辩记录表、封面与目录不计入页码，正文从第 1 页开始编号。')
set_run_font(run, size=9, color=GRAY)


# ---------------------------------------------------------------------------
# 第 2 节：正文（页眉 + 页码从 1 开始）
# ---------------------------------------------------------------------------
section2 = doc.add_section(WD_SECTION.NEW_PAGE)
section2.page_width = Cm(21)
section2.page_height = Cm(29.7)
section2.top_margin = Cm(2.54)
section2.bottom_margin = Cm(2.54)
section2.left_margin = Cm(3.0)
section2.right_margin = Cm(2.5)
section2.header_distance = Cm(1.5)
section2.footer_distance = Cm(1.5)
add_header(section2)
section2.footer.is_linked_to_previous = False
add_page_numbering_footer(section2.footer)

# 页码从 1 开始
sect_pr = section2._sectPr
pg_num = OxmlElement('w:pgNumType')
pg_num.set(qn('w:start'), '1')
cols = sect_pr.find(qn('w:cols'))
if cols is not None:
    cols.addprevious(pg_num)
else:
    sect_pr.append(pg_num)

# 目录为静态页码，无需 Word 打开时更新域


# ===========================================================================
# 正文内容
# ===========================================================================
# 摘要
p = doc.add_paragraph(style='Heading 1')
p.paragraph_format.page_break_before = False
add_inline_runs(p, '摘  要', size=16, east=HEAD_FONT, bold=True, color=TEXT_COLOR)
body('随着个人知识管理与内容创作的兴起，博客系统成为前端开发者练习组件化开发与工程化实践的典型项目。'
     '本文设计并实现了一个基于 React 19 与 Ant Design 6 的纯前端博客系统“墨记博客”。系统使用 Create React App 5 创建、由 Webpack 5 构建，'
     '采用 React Router 7 组织页面路由，通过 Context API 管理登录状态、文章数据与主题状态，并通过 MockAPI.io 的 REST 接口'
     '完成用户与文章数据的云端持久化；localStorage 仅保存登录会话、主题与已读记录。系统实现了用户注册登录、文章列表与全文搜索、分类与标签筛选、分页、文章详情、'
     '富文本发布/编辑/删除、按年月归档、文章统计图表、个人中心资料编辑、路由守卫与管理员权限控制等功能，'
     '并完成响应式布局与明暗主题切换。')
body('为验证系统可用性，本文使用 Edge 无头浏览器对生产构建进行端到端自动化验证，覆盖路由守卫、登录、'
     '富文本发布、搜索高亮、归档图表、个人资料修改、文章编辑与删除、404 页面、移动端抽屉菜单、退出登录与注册等流程，'
     '全部用例均通过，且未捕获页面异常或控制台错误。实践表明，合理划分组件与状态边界、统一数据层与权限层，'
     '能够显著提升纯前端应用的可维护性与用户体验。')
p = doc.add_paragraph()
p.paragraph_format.space_before = Pt(12)
run = p.add_run('关键词：')
set_run_font(run, size=10.5, bold=True)
run = p.add_run('React 19；Ant Design 6；Context API；React Router；MockAPI.io；博客系统')
set_run_font(run, size=10.5)

# 1 项目简介
h1('1  项目简介')
h2('1.1  项目背景与目标')
body('本课程设计以“博客系统”为载体，要求学生在无真实后端接口的条件下，使用 React 与 Ant Design 完成一个具备完整业务闭环的前端应用。'
     '与传统静态页面不同，博客系统包含用户认证、内容创作、列表检索、详情阅读、数据统计与权限控制等多个模块，'
     '能够较全面地覆盖组件拆分、表单处理、状态管理、路由配置、接口调用与数据持久化等前端核心知识点。')
body('本项目的目标是实现一个界面整洁、交互完整、数据可持久化的博客系统。项目不连接真实业务后端，而是通过 MockAPI.io 的云端 REST Mock API '
     '模拟用户与文章接口，数据存放在 user 与 posts 两个资源中；同时通过统一的组件与样式规范，保证桌面端与移动端均有良好的使用体验。')
h2('1.2  功能列表')
body('系统的主要功能模块及对应页面如表 1-1 所示。')
table_caption('表 1-1  系统功能列表')
add_table(
    ['功能模块', '主要功能', '对应页面'],
    [
        ['用户认证', '注册、登录、退出、记住我、登录状态持久化', 'Auth'],
        ['文章浏览', '列表展示、分页、全文搜索、分类/标签筛选、排序', 'Home'],
        ['文章阅读', '文章详情、阅读量统计、相关文章、编辑/删除入口', 'PostDetail'],
        ['文章创作', '富文本发布、编辑、删除、分类与多标签选择', 'WritePost'],
        ['文章归档', '按年/月归档、统计卡片、月度柱状图与分类环形图', 'Archive'],
        ['个人中心', '资料展示与编辑、我的文章管理、发布入口', 'About'],
        ['权限控制', 'PrivateRoute 路由守卫、作者/管理员操作权限、403/404', '全局'],
        ['主题与布局', '明/暗主题切换、响应式布局、移动端抽屉导航', '全局'],
    ],
    widths_cm=[3.0, 8.6, 3.9],
    align_center_cols={0, 2},
)
h2('1.3  项目特色')
bullet('**完整的业务闭环**：从注册登录、发布文章到编辑删除、归档统计，全部通过 MockAPI.io 云端 Mock 接口完成，刷新页面后数据依然保留。')
bullet('**自研轻量富文本编辑器**：支持标题、加粗、斜体、下划线、列表、引用、链接、图片、清除格式、撤销/重做与实时预览，不额外引入体积较大的编辑器依赖。')
bullet('**搜索与筛选体验**：支持标题、摘要、正文、作者、分类与标签的全文检索，关键词高亮，并将筛选条件同步到 URL，便于刷新保持与分享。')
bullet('**数据可视化**：归档页使用 Recharts 展示每月发布量与分类占比，统计卡片展示文章总数、分类数、标签数、总阅读量与总字数。')
bullet('**主题与响应式**：通过 Ant Design 主题算法与 CSS 变量联动实现明暗主题切换；针对 960px、768px、560px 等断点完成响应式适配，移动端提供抽屉式导航。')
bullet('**工程化实践**：使用 Create React App（Webpack 5）构建并采用路由懒加载，配置 VS Code 推荐扩展，提供端到端验证脚本与完整文档。')
h2('1.4  开发与运行环境')
body('项目开发与验证所使用的主要环境如表 1-2 所示。')
table_caption('表 1-2  开发与运行环境')
add_table(
    ['项目', '版本 / 说明'],
    [
        ['操作系统', 'Windows 11'],
        ['编辑器', 'Visual Studio Code'],
        ['Node.js', 'v24.20.0'],
        ['npm', '11.19.0'],
        ['React', '19.3.1'],
        ['Ant Design', '6.7.5'],
        ['React Router', '7.18.8'],
        ['Create React App / react-scripts', '5.0.1'],
        ['Webpack', '5.114.4（由 react-scripts 集成）'],
        ['MockAPI.io', '云端 REST Mock 服务（user / posts）'],
        ['Recharts', '3.11.3'],
        ['验证浏览器', 'Microsoft Edge 159（无头模式）'],
    ],
    widths_cm=[5.0, 10.5],
    align_center_cols={0, 1},
)

# 2 技术栈说明
h1('2  技术栈说明')
h2('2.1  技术选型')
body('项目采用当前主流的 React 函数组件技术栈，具体选型如表 2-1 所示。')
table_caption('表 2-1  技术栈选型')
add_table(
    ['技术', '版本', '在本项目中的用途'],
    [
        ['React', '19.3.1', '函数组件、Hooks、Context API'],
        ['Ant Design', '6.7.5', '表单、卡片、分页、布局、抽屉、时间线等 UI 组件'],
        ['@ant-design/icons', '6.3.4', '界面图标'],
        ['React Router', '7.18.8', 'SPA 路由、嵌套路由、路由守卫、查询参数'],
        ['Create React App / Webpack', '5.0.1 / 5.114.4', '开发服务器、生产构建、路由懒加载'],
        ['MockAPI.io', '云端 REST Mock 服务', 'user 与 posts 资源的异步增删改查'],
        ['Recharts', '3.11.3', '月度柱状图与分类环形图'],
        ['dayjs', '1.11.23', '日期格式化与排序比较'],
        ['localStorage / sessionStorage', '浏览器 API', '登录会话、主题与已读记录等本地状态'],
    ],
    widths_cm=[4.3, 2.4, 8.8],
    align_center_cols={0, 1},
)
body('项目同时使用了 CSS 变量维护明暗两套主题色，并通过媒体查询完成响应式布局。'
     '需要说明的是，任务书阶段一明确要求使用 create-react-app 初始化项目，1.2 节技术栈也写明 Webpack；评分表中则写有“Vite + React 项目”。'
     '两者表述不一致时，本项目以任务书正文为准，采用 Create React App 5（react-scripts，底层 Webpack 5）创建与构建，不引入 Vite。')
h2('2.2  关键技术说明')
h3('2.2.1  React 19 函数组件与 Hooks')
body('项目全部使用函数组件与 Hooks 编写，未使用类组件。主要使用的 Hooks 包括：useState 管理组件状态，useEffect 处理副作用与持久化，'
     'useMemo 缓存筛选结果与统计数据，useCallback 稳定回调函数，useContext 消费全局上下文，useRef 操作富文本编辑器 DOM，'
     '以及 React Router 提供的 useParams、useSearchParams、useNavigate、useLocation 等。')
h3('2.2.2  Ant Design 6 与主题定制')
body('Ant Design 6 用于快速搭建一致的界面。系统通过 ConfigProvider 配置中文语言包、主色与圆角，并使用 darkAlgorithm / defaultAlgorithm '
     '在明暗主题之间切换；表单校验、消息提示与确认弹窗分别使用 Form、App.useApp() 提供的 message 与 modal。'
     '同时，自定义区域的背景、文字、边框与阴影由 CSS 变量控制，并与 html 上的 data-theme 属性联动，避免“组件是暗色、自定义区域仍是亮色”的问题。')
h3('2.2.3  React Router 7 与页面组织')
body('系统使用 BrowserRouter 与嵌套路由：MainLayout 负责页眉、内容区与页脚，子路由通过 Outlet 渲染。'
     '首页直接加载，登录页、文章详情、归档、写文章、个人中心与 404 页面使用 React.lazy 进行路由懒加载，'
     '减小首屏入口包体积。登录与权限控制通过自定义 PrivateRoute 包装组件实现。')
h3('2.2.4  Context API 状态管理')
body('项目将全局状态拆分为三个上下文：AuthContext 管理用户与登录状态，BlogContext 管理文章列表与增删改查，ThemeContext 管理明暗主题。'
     '每个 Context 都通过 useCallback 稳定操作方法、通过 useMemo 缓存 value，避免消费者无意义地重渲染。')
h3('2.2.5  MockAPI.io 云端接口与本地会话')
body('用户与文章数据通过 src/api/mockApi.js 调用 MockAPI.io 的 REST 接口读写：前端使用 fetch 与 async/await 发送请求，'
     '登录时拉取 user 资源并比对密码，注册时检查重名后 POST 新用户，文章 CRUD 对应 posts 资源的 GET、POST、PUT、DELETE。'
     '本地存储只保留登录会话（记住我时保存用户名）、主题与已读文章 id，避免把业务数据写死在浏览器里。'
     'API 层统一处理网络异常、HTTP 状态码与 JSON 解析，Context 再根据返回值更新 React 状态。')
h3('2.2.6  自研富文本编辑器')
body('富文本编辑器 RichTextEditor 基于 contentEditable 实现，工具栏通过 document.execCommand 执行加粗、斜体、列表、引用、链接、图片等命令，'
     '通过 input 事件把 HTML 同步给外层 Ant Design Form；编辑过程中组件不会用外部 value 重置 innerHTML，以免光标跳到开头；'
     '粘贴时只保留纯文本，避免带入外部网页的复杂样式。该方案实现成本低、体积小，适合课程设计。')
h3('2.2.7  Recharts 数据可视化')
body('归档页使用 Recharts 的 BarChart 与 PieChart 展示每月文章发布量与分类占比，并用 ResponsiveContainer 让图表随容器宽度自适应。'
     '坐标轴、网格与 Tooltip 的颜色会根据当前主题动态变化，保证暗色模式下图表仍然清晰可读。')
h2('2.3  技术栈与需求文档的对应关系')
body('需求文档中的七个阶段分别对应本项目的不同技术点：阶段一对应 Create React App 初始化、Webpack 构建、布局与路由；阶段二对应 Context API 与 Ant Design Form；'
     '阶段三对应文章列表、分页、搜索与详情；阶段四对应个人中心、归档与图表；阶段五对应富文本编辑器与文章增删改；'
     '阶段六对应 PrivateRoute 与作者/管理员权限；阶段七对应本报告与 README。各阶段实际完成情况将在第 10.5 节进行自评。')

# 3 项目结构说明
h1('3  项目结构说明', page_break=False)
h2('3.1  目录结构')
body('项目目录结构如下所示（省略了 node_modules、build 等自动生成目录）。Create React App 约定入口为 src/index.js，HTML 模板位于 public/index.html。')
add_code('''
my-blog-app/
├── build/                        # CRA 生产构建产物（npm run build 生成）
├── public/
│   ├── index.html                # CRA HTML 模板（含 %PUBLIC_URL%）
│   ├── _redirects                # Netlify SPA 回退规则
│   ├── favicon.svg
│   └── avatars/                  # 本地 SVG 头像
├── report/                       # 课程设计报告与运行截图
│   ├── assets/                   # 截图与流程图
│   ├── 202531116020260袁铭杰软件开发基础课程设计（react）.docx
│   ├── 202531116020260袁铭杰软件开发基础课程设计（react）.pdf
│   ├── 课程设计报告-墨记博客.docx  # 同内容副本
│   └── 课程设计报告-墨记博客.pdf   # 同内容副本
├── scripts/
│   ├── capture.mjs               # 端到端验证 + 截图脚本
│   └── seed-mockapi.mjs          # 将 mockData.js 导入 MockAPI.io
├── src/
│   ├── api/
│   │   ├── mockApi.js            # MockAPI.io 异步 REST 接口层
│   │   ├── mockData.js           # 预置用户、文章、分类、资料模板
│   │   └── storage.js            # 本地存储键定义（会话、主题、已读记录）
│   ├── components/
│   │   ├── ArchiveItem/          # 归档时间线项
│   │   ├── Footer/               # 页脚
│   │   ├── Header/               # 页眉、导航、用户菜单
│   │   ├── PostCard/             # 文章卡片
│   │   ├── RichTextEditor/       # 富文本编辑器
│   │   ├── Highlight.jsx         # 关键词高亮
│   │   └── PrivateRoute.jsx      # 私有路由守卫
│   ├── context/
│   │   ├── AuthContext.jsx       # 登录状态管理
│   │   ├── BlogContext.jsx       # 文章数据管理
│   │   └── ThemeContext.jsx      # 明暗主题管理
│   ├── layouts/
│   │   └── MainLayout.jsx        # 主布局
│   ├── pages/
│   │   ├── About/                # 个人中心
│   │   ├── Archive/              # 文章归档与图表
│   │   ├── Auth/                 # 登录 / 注册
│   │   ├── Home/                 # 首页
│   │   ├── NotFound/             # 404
│   │   ├── PostDetail/           # 文章详情
│   │   └── WritePost/            # 写文章 / 编辑文章
│   ├── utils/helpers.js          # 文本清洗、摘要、时间等工具
│   ├── App.jsx                   # 主题、上下文与路由
│   ├── index.css                 # 全局样式、主题变量、响应式
│   └── index.js                  # CRA 应用入口
├── .env                          # MockAPI.io Base URL 与资源名
├── .vscode/                      # VS Code 推荐配置
├── package.json
├── vercel.json                   # Vercel 构建目录与 SPA 重写规则
├── .gitignore
└── README.md
''', size=8)
h2('3.2  分层设计')
body('项目按职责分为数据层、状态层、组件层、页面层与工具层，各层职责如表 3-1 所示。')
table_caption('表 3-1  项目分层与职责')
add_table(
    ['层次', '目录 / 文件', '主要职责'],
    [
        ['数据层', 'src/api/mockApi.js、mockData.js、storage.js', '调用 MockAPI.io REST 接口，提供种子数据与本地存储键定义'],
        ['状态层', 'src/context/*.jsx', '管理登录用户、文章数据与主题，向上层暴露状态与操作方法'],
        ['公共组件层', 'src/components/', '可复用的页眉、页脚、文章卡片、归档项、富文本编辑器、路由守卫等'],
        ['布局层', 'src/layouts/MainLayout.jsx', '组合页眉、内容区与页脚，提供 Outlet 渲染子页面'],
        ['页面层', 'src/pages/', '按路由组织业务页面，消费 Context 并组合公共组件'],
        ['工具层', 'src/utils/helpers.js', 'HTML 清洗、摘要生成、阅读时长、标签拆分等纯函数'],
        ['样式层', 'src/index.css', '全局样式、明暗主题变量、动画与响应式断点'],
    ],
    widths_cm=[2.8, 5.2, 7.5],
    align_center_cols={0},
)
h2('3.3  路由设计')
body('系统路由采用嵌套结构，所有页面都挂在 MainLayout 下，路由配置如表 3-2 所示。')
table_caption('表 3-2  路由设计')
add_table(
    ['路径', '页面', '是否需要登录', '说明'],
    [
        ['/', 'Home', '否', '首页，支持搜索、筛选、排序与分页'],
        ['/auth', 'Auth', '否', '登录/注册；已登录访问会跳转'],
        ['/posts/:id', 'PostDetail', '否', '文章详情；作者或管理员可编辑、删除'],
        ['/archive', 'Archive', '是', '统计卡片、图表与年月归档'],
        ['/write', 'WritePost', '是', '发布新文章'],
        ['/edit/:id', 'WritePost', '是', '编辑文章；仅作者或管理员'],
        ['/about', 'About', '是', '个人中心资料与我的文章'],
        ['*', 'NotFound', '否', '未知路径展示 404 页面'],
    ],
    widths_cm=[3.0, 3.1, 2.8, 6.6],
    align_center_cols={0, 1, 2},
)
h2('3.4  状态管理设计')
body('三个 Context 的状态与操作如表 3-3 所示。')
table_caption('表 3-3  状态管理设计')
add_table(
    ['Context', '主要状态', '主要操作', '持久化'],
    [
        ['AuthContext', 'user、initializing', 'login、register、logout、updateProfile', 'MockAPI.io user + 浏览器会话'],
        ['BlogContext', 'posts、loading、error', 'createPost、updatePost、deletePost、incrementViews、updateAuthorProfile', 'MockAPI.io posts'],
        ['ThemeContext', 'mode、isDark', 'toggleTheme', 'localStorage'],
    ],
    widths_cm=[2.9, 3.2, 7.0, 2.4],
    align_center_cols={0, 3},
)
body('将用户、文章与主题拆分为三个 Context，而不是全部放进一个全局对象，可以避免“文章变化导致主题消费者重渲染”等不必要的更新。'
     '同时，每个 Context 都导出自定义 Hook（useAuth、useBlog、useTheme），并在 Provider 外部使用时抛出明确错误，便于定位问题。')
h2('3.5  组件划分与复用')
bullet('**MainLayout**：组合 Header、Content、Footer，Content 内部通过 Outlet 渲染页面，保证所有页面共享同一套导航与页脚。')
bullet('**Header**：品牌 Logo、主导航、主题切换、用户菜单与移动端抽屉导航；当前路由高亮通过 NavLink 的 active 样式实现。')
bullet('**Footer**：品牌说明、技术栈标签、快捷导航与“重置演示数据”入口。')
bullet('**PostCard**：列表与相关文章共用，包含封面渐变、分类、标题、摘要、作者、阅读量、标签与作者操作按钮；支持搜索关键词高亮。')
bullet('**ArchiveItem**：归档时间线中的单篇文章项，展示标题、时间、分类、标签与阅读量。')
bullet('**RichTextEditor**：通过 value/onChange 接入 Form，内部管理工具栏、预览与字数统计。')
bullet('**Highlight**：按关键词拆分文本并包裹 mark，用于标题和摘要高亮。')
h2('3.6  样式组织与命名')
body('项目没有引入 CSS 框架，而是使用一个全局样式文件配合语义化类名。颜色、圆角、阴影与代码背景等通过 :root 与 [data-theme="dark"] 两套 CSS 变量维护；'
     '布局使用 Flex 与 Grid，卡片、按钮等交互元素统一设置 hover 与过渡动画；响应式断点分别为 1024px、960px、768px 与 560px。')

# 4 项目发布指南
h1('4  项目发布指南')
h2('4.1  环境要求')
bullet('操作系统：Windows、macOS 或 Linux 均可。')
bullet('Node.js：建议使用 18 LTS 及以上版本；本项目在 Node.js v24.20.0 下验证通过。')
bullet('包管理器：npm 11.x（也可使用 pnpm 或 yarn）。')
bullet('浏览器：最新版 Chrome、Edge 或 Firefox。')
bullet('网络：浏览器需要能够访问 MockAPI.io 云端资源。')
h2('4.2  在 VS Code 中本地运行')
body('使用 VS Code 打开 my-blog-app 文件夹后，在终端中依次执行以下命令（首次运行建议先恢复云端预置数据）：')
add_code('''
npm install
node scripts/seed-mockapi.mjs   # 可选：向 MockAPI.io 导入 4 个用户、12 篇文章
npm start                       # 启动 CRA 开发服务器，默认 http://localhost:3000/
# 也可以使用 npm run dev（等价别名）
''')
body('项目已在 .vscode/extensions.json 中推荐 React 代码片段与 Prettier 扩展，并在 .vscode/settings.json 中统一了缩进与换行符。'
     '.env 中的 REACT_APP_MOCKAPI_BASE_URL 指向当前 MockAPI.io 项目；应用启动时会从云端拉取文章并恢复登录用户，刷新页面后数据仍然保留。')
h2('4.3  生产构建')
body('执行以下命令生成生产构建：')
add_code('''
npm run build        # 输出到 build/
npm run preview      # 使用 serve -s build 预览，默认 http://localhost:4173/
''')
body('本次构建成功，主要产物如表 4-1 所示。入口 JS 压缩后约 325.92 kB，主要来自 React、Ant Design、路由与 MockAPI 请求逻辑等公共依赖；'
     '项目已通过 React.lazy 路由懒加载把归档页、Recharts 图表依赖、写文章页与个人中心拆分为独立 chunk，后续还可以通过 eject 或 craco 进一步调整 splitChunks 策略。')
table_caption('表 4-1  生产构建主要产物')
add_table(
    ['文件', '原始大小', 'gzip 后', '说明'],
    [
        ['build/static/js/main.b3b6c339.js', '1000.6 kB', '325.92 kB', '应用入口与首屏公共依赖'],
        ['build/static/css/main.c658abaf.css', '26.8 kB', '5.88 kB', '全局样式'],
        ['build/static/js/367.*.chunk.js', '543.9 kB', '155.1 kB', 'Recharts 图表依赖（归档页懒加载）'],
        ['build/static/js/257.*.chunk.js', '7.1 kB', '2.66 kB', '文章归档页面'],
        ['build/static/js/836.*.chunk.js', '21.4 kB', '6.88 kB', '写文章页与富文本编辑器'],
        ['build/static/js/928.*.chunk.js', '19.9 kB', '6.98 kB', '个人中心页面'],
        ['build/static/js/959.*.chunk.js', '11.1 kB', '4.38 kB', '文章详情页面'],
        ['build/static/js/362.*.chunk.js', '6.5 kB', '2.2 kB', '登录 / 注册页面'],
        ['build/static/js/681.*.chunk.js', '0.7 kB', '473 B', '404 页面'],
    ],
    widths_cm=[4.9, 2.8, 2.4, 5.4],
    align_center_cols={0, 1, 2},
)
h2('4.4  部署到静态服务器')
body('项目使用 BrowserRouter（HTML5 History 路由），部署到 Nginx 等静态服务器时必须配置 SPA 回退，把未匹配的路径交给 index.html，否则刷新 /archive 等页面会出现 404。'
     'Nginx 参考配置如下：')
add_code('''
server {
    listen 80;
    server_name blog.example.com;

    root /var/www/my-blog-app/build;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /static/ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
''')
body('项目已提供 Vercel 与 Netlify 配置：vercel.json 指定输出目录 build 并使用 rewrites 把所有路径重写到 /index.html；public/_redirects 中写入“/* /index.html 200”，'
     '构建时会被复制到 build 目录。部署到 GitHub Pages 时，需要在 package.json 中增加 homepage，重新构建后发布 build/，并为 BrowserRouter 设置 basename 或改用 HashRouter。')
body('本项目实际部署在 Cloudflare Pages：https://react-blog-demo.pages.dev/，构建命令为 npm run build，输出目录为 build，public/_redirects 会随构建产物一并部署，用于 SPA 回退。')
h2('4.5  部署检查清单')
bullet('确认已执行 npm run build，且 build/index.html 存在。')
bullet('确认服务器配置了 SPA 回退，直接访问 /archive、/about、/posts/xxx 不会 404。')
bullet('确认页面中引用的 /avatars/*.svg 等静态资源可以正常访问。')
bullet('确认浏览器可以访问 .env 中的 MockAPI.io 地址，并已执行 node scripts/seed-mockapi.mjs 导入预置数据。')
bullet('确认在线博客地址可访问，并将 README 与报告中的源码仓库地址替换为实际地址。')
bullet('在不同浏览器与手机尺寸下检查主题切换、登录与文章发布流程。')
h2('4.6  演示账号')
body('系统预置账号如表 4-2 所示，登录页也提供了账号提示。')
table_caption('表 4-2  演示账号')
add_table(
    ['角色', '用户名', '密码', '说明'],
    [
        ['管理员', 'admin', 'admin123', '可编辑 / 删除所有文章，页面显示“管理员”标签'],
        ['普通用户', 'pigstar', '123456', '可管理自己的文章'],
        ['普通用户', 'codecat', '123456', '可管理自己的文章'],
        ['普通用户', 'laozhou', '123456', '可管理自己的文章'],
    ],
    widths_cm=[2.2, 2.6, 2.6, 8.1],
    align_center_cols={0, 1, 2},
)

# 5 业务系统流程
h1('5  业务系统流程')
h2('5.1  整体业务流程')
body('系统的业务闭环可以概括为：用户访问首页浏览文章，未登录时访问受保护页面会被重定向到登录页；登录或注册成功后返回原页面；'
     '登录用户可以发布、编辑和删除文章，查看归档图表，并在个人中心维护资料。页面之间的跳转关系与路由守卫流程如图 5-1 所示。')
add_figure('flow', '图 5-1  墨记博客页面跳转与权限流程', width_cm=15.0)
h2('5.2  页面跳转说明')
body('常见操作对应的页面跳转如表 5-1 所示。')
table_caption('表 5-1  页面跳转说明')
add_table(
    ['触发操作', '起始页面', '目标页面', '说明'],
    [
        ['点击文章卡片 / 标题 / 封面', '首页', '文章详情', '通过 id 跳转到 /posts/:id'],
        ['点击“编辑文章”', '文章详情', '编辑文章', '仅作者或管理员可见，跳转 /edit/:id'],
        ['发布或保存修改', '写文章 / 编辑', '文章详情', '成功后跳转到新文章或原文章详情'],
        ['删除并确认', '文章详情 / 个人中心', '首页', '删除后从文章列表中移除'],
        ['访问受保护页面且未登录', '任意受保护路径', '登录页', '通过 Navigate 重定向，并保存 from'],
        ['登录 / 注册成功', '登录页', '原访问页面或首页', '若 from 存在则回跳，否则回到首页'],
        ['点击“归档 / 我的”', '首页', '归档 / 个人中心', '已登录直接进入；未登录被守卫拦截'],
        ['访问未知路径', '任意', '404 页面', '由通配路由 * 匹配'],
    ],
    widths_cm=[4.3, 3.2, 3.2, 4.8],
)
h2('5.3  登录与路由守卫流程')
body('路由守卫的核心是 PrivateRoute 组件。它在渲染受保护页面前检查当前用户，未登录时通过 Navigate 跳转到登录页，并把当前 location 保存在 state.from 中：')
add_code('''
export default function PrivateRoute({ children }) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return <Navigate to="/auth" replace state={{ from: location }} />
  }
  return children
}
''')
body('完整的登录回跳流程如下：')
numbered(1, '用户点击“写文章”或直接输入 /write，进入 PrivateRoute。')
numbered(2, 'PrivateRoute 读取 AuthContext，发现 user 为空，执行 Navigate，跳转到 /auth，并把原 location 写入 state.from。')
numbered(3, '用户在登录页输入用户名与密码，Ant Design Form 完成必填、长度与格式校验。')
numbered(4, 'AuthContext 调用 MockAPI.io 的 user 接口拉取用户列表并比对密码；校验通过后更新 user，并根据“记住我”把用户名写入 localStorage 或 sessionStorage。')
numbered(5, '登录页读取 state.from，拼接 pathname 与 search，调用 navigate(target, { replace: true })，回到原来想访问的页面。')
body('这里使用 replace 而不是默认的 push，是为了避免用户点击浏览器后退时又回到受保护页面，再次触发重定向，形成“后退—跳转—再后退”的循环。')
h2('5.4  文章数据流转')
body('用户与文章数据存放在 MockAPI.io 云端，BlogContext 负责在接口成功后同步 React 状态。主要流转过程如下：')
numbered(1, '**初始化**：应用启动时 BlogContext 调用 getPosts()，从 MockAPI.io 的 posts 资源加载文章；加载完成前由 AppRoutes 显示加载页，失败时展示错误与重新加载按钮。')
numbered(2, '**发布**：WritePost 表单校验通过后调用 createPost，向 POST /posts 提交文章，MockAPI.io 生成 id；成功后把新文章插入列表头部并跳转到详情页。')
numbered(3, '**阅读**：PostDetail 根据路由参数查找文章；首次阅读时在 sessionStorage 中记录 id，并调用 incrementViews，通过 GET + PUT 更新阅读量。')
numbered(4, '**编辑**：编辑页按文章 id 回填表单；保存时调用 updatePost，先读取文章再 PUT 合并后的内容并更新 updatedAt。')
numbered(5, '**删除**：详情页、文章卡片与个人中心均可调用 deletePost，向 DELETE /posts/:id 发送请求，成功后从列表移除。')
numbered(6, '**搜索与归档**：首页的筛选排序与归档页的统计图表都基于云端加载的 posts 派生计算，不额外维护冗余状态；每次增删改后同步更新 Context。')
h2('5.5  异常与兜底处理')
bullet('**文章不存在**：访问不存在的 /posts/:id 或编辑不存在的文章时，展示“文章不存在”的结果页并提供回到首页的按钮。')
bullet('**无权编辑**：非作者且非管理员进入 /edit/:id 时，展示 403 结果页。')
bullet('**未知路由**：通配路由 * 展示 404 页面，避免白屏。')
bullet('**MockAPI.io 请求异常**：mockApi.js 统一捕获网络失败与 HTTP 错误，转换为 MockApiError；文章首次加载失败时显示错误页与重新加载按钮，登录失败时返回明确提示。')
bullet('**表单异常**：登录、注册、写文章、个人资料等表单均有前端校验，错误信息在字段下方展示。')

# 6 系统功能模块设计
h1('6  系统功能模块设计')
h2('6.1  模块总览')
body('各功能模块使用的主要组件与数据如表 6-1 所示。')
table_caption('表 6-1  功能模块与组件、数据对应关系')
add_table(
    ['功能模块', '主要组件', '主要数据 / 状态'],
    [
        ['登录注册', 'Auth、Form、Input、Segmented', 'MockAPI.io user、currentUser、localStorage 会话'],
        ['首页列表', 'Home、PostCard、Highlight、Pagination、Tag', 'posts、搜索参数 q/category/tag/sort/page'],
        ['文章详情', 'PostDetail、PostCard、Popconfirm', 'posts、sessionStorage 已读记录'],
        ['写文章 / 编辑', 'WritePost、RichTextEditor、Form、Select', 'posts、分类与标签、富文本 HTML'],
        ['归档与图表', 'Archive、ArchiveItem、Collapse、Timeline、Recharts', 'posts 按年月与分类聚合'],
        ['个人中心', 'About、Form、Avatar、Tag', 'user.profile、我的文章'],
        ['路由守卫', 'PrivateRoute、Navigate', 'user、location.state.from'],
        ['主题布局', 'ThemeContext、ConfigProvider、Header、Footer', 'mode、CSS 变量、媒体查询'],
    ],
    widths_cm=[3.0, 6.0, 6.5],
)
h2('6.2  首页与文章列表模块')
body('首页由 Hero 展示区与文章列表区组成。Hero 区展示项目定位与文章、分类、标签统计；列表区支持关键词搜索、分类筛选、热门标签筛选、排序与分页。'
     '筛选与分页条件保存在 URL 查询参数中，参数含义如表 6-2 所示。')
table_caption('表 6-2  首页查询参数')
add_table(
    ['参数', '含义', '取值', '默认值'],
    [
        ['q', '搜索关键词', '任意字符串', '空'],
        ['category', '文章分类', 'all / 前端 / 后端 / 数据库 / 生活 / 随笔 / 旅行', 'all'],
        ['tag', '标签筛选', '任意标签名', '空'],
        ['sort', '排序方式', 'newest / oldest / hot', 'newest'],
        ['page', '当前页码', '正整数', '1'],
    ],
    widths_cm=[2.2, 3.0, 7.3, 2.8],
    align_center_cols={0, 3},
)
body('筛选逻辑集中在 useMemo 中：先按分类、标签与关键词过滤，再按发布时间或阅读量排序，最后交给分页切片。关键词搜索使用 stripHtml 去除正文标签后进行匹配，'
     '从而支持“标题、摘要、正文、作者、分类、标签”的全文检索。核心代码如下：')
add_code('''
const filteredPosts = useMemo(() => {
  const kw = keyword.trim().toLowerCase()
  const list = posts.filter((post) => {
    if (category !== 'all' && post.category !== category) return false
    if (tag && !(post.tags || []).includes(tag)) return false
    if (kw) {
      const haystack = [
        post.title, post.summary, stripHtml(post.content),
        post.authorName, post.category, ...(post.tags || []),
      ].join(' ').toLowerCase()
      if (!haystack.includes(kw)) return false
    }
    return true
  })
  return [...list].sort((a, b) => {
    if (sortBy === 'oldest') return dayjs(a.date).valueOf() - dayjs(b.date).valueOf()
    if (sortBy === 'hot') return (b.views || 0) - (a.views || 0)
    return dayjs(b.date).valueOf() - dayjs(a.date).valueOf()
  })
}, [posts, keyword, category, tag, sortBy])
''')
body('更新筛选条件时，首页通过 useSearchParams 构造新的 URLSearchParams，并删除空值或默认值，使地址栏保持简洁；'
     '搜索框内容会随 URL 变化同步，因此浏览器前进、后退也能正确恢复筛选状态。每页固定展示 6 篇文章，分页使用 Ant Design 的 Pagination，并显示总数。')
h2('6.3  文章详情模块')
body('文章详情页通过 useParams 获取 id，并在 BlogContext 的 posts 中查找对应文章。页面展示分类与标签、标题、作者头像与姓名、发布时间、阅读时长、阅读量、摘要与富文本正文，'
     '底部提供标签与更新时间，并推荐同分类的相关文章。作者或管理员可以在顶部看到“编辑文章”和“删除文章”按钮。')
body('为避免开发模式 StrictMode 下 effect 执行两次导致阅读量翻倍，系统在 sessionStorage 中维护本次会话已计数的文章 id，核心代码如下：')
add_code('''
useEffect(() => {
  if (!currentId) return
  try {
    const raw = sessionStorage.getItem(STORAGE_KEYS.viewedPosts)
    const viewed = raw ? JSON.parse(raw) : []
    if (!viewed.includes(currentId)) {
      sessionStorage.setItem(
        STORAGE_KEYS.viewedPosts,
        JSON.stringify([...viewed.slice(-199), currentId]),
      )
      incrementViews(currentId)
    }
  } catch { /* ignore */ }
}, [currentId, incrementViews])
''')
body('删除操作使用 Popconfirm 二次确认，确认后调用 deletePost 请求删除云端文章并返回首页。文章正文通过 dangerouslySetInnerHTML 渲染；由于正文来自本地富文本编辑器或 MockAPI.io 云端文章，'
     '在课程设计场景下风险可控，真实项目应配合 DOMPurify 等库进行 HTML 清洗。')
h2('6.4  写文章与编辑文章模块')
body('写文章页面同时承担新建与编辑两种模式：路由为 /write 时为新建，路由为 /edit/:id 时为编辑。表单字段、控件与校验规则如表 6-3 所示。')
table_caption('表 6-3  文章表单字段')
add_table(
    ['字段', '控件', '校验规则', '说明'],
    [
        ['标题', 'Input', '必填，2-80 字符', '显示字数统计'],
        ['摘要', 'Input.TextArea', '最多 200 字符', '留空时自动截取正文前 120 字'],
        ['分类', 'Select', '必选', '下拉选择预置分类'],
        ['标签', 'Select（tags 模式）', '可多选、可新建', '支持逗号分隔'],
        ['正文', 'RichTextEditor', '必填，去除 HTML 后非空', '支持富文本格式'],
    ],
    widths_cm=[2.0, 3.5, 4.3, 5.7],
    align_center_cols={0},
)
body('富文本编辑器工具栏提供 H2/H3 标题、加粗、斜体、下划线、无序/有序列表、引用、链接、图片、清除格式、撤销与重做，右侧显示字数与预览切换。'
     '核心命令执行逻辑如下：')
add_code('''
const exec = (command, argument = null) => {
  const el = editorRef.current
  if (!el) return
  el.focus()
  document.execCommand(command, false, argument)
  emitChange()   // 把 innerHTML 同步给 Form
}
''')
body('编辑模式会按文章 id 回填表单；表单只在文章 id 变化时初始化，避免用户输入过程中被外部状态覆盖。保存时，如果摘要为空，则用 stripHtml 处理正文后截取前 120 字作为摘要。'
     '页面还做了权限判断：非作者且非管理员进入编辑页会看到 403 提示。')
h2('6.5  文章归档与图表模块')
body('归档页从 posts 派生四类数据：')
bullet('**统计卡片**：文章总数、分类数、标签数、总阅读量，以及按正文纯文本统计的总字数。')
bullet('**月度发布量**：从最早文章到最新文章逐月补齐，缺失月份记为 0，使用 BarChart 展示。')
bullet('**分类占比**：按分类统计文章数量，使用 PieChart 环形图展示，颜色与分类元信息对应。')
bullet('**年月归档**：使用 Map 按年、月两级分组，前端使用 Collapse 展示年份、Timeline 展示每月文章，归档项由 ArchiveItem 组件渲染。')
body('按年月分组的核心代码如下：')
add_code('''
const yearMap = new Map()
[...posts]
  .sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf())
  .forEach((post) => {
    const d = dayjs(post.date)
    const year = d.format('YYYY')
    const month = d.format('MM')
    if (!yearMap.has(year)) yearMap.set(year, new Map())
    const monthMap = yearMap.get(year)
    if (!monthMap.has(month)) monthMap.set(month, [])
    monthMap.get(month).push(post)
  })
''')
body('归档页在暗色主题下会重新计算坐标轴、网格与提示框颜色；统计卡片与图表卡片设置了圆角、阴影与 hover 效果，提升数据浏览体验。')
h2('6.6  个人中心模块')
body('个人中心展示当前登录用户的头像、昵称、角色、简介、统计信息（发布文章数、总阅读量、技术栈数量）、个人介绍、邮箱、技术栈、兴趣爱好与社交链接，'
     '右侧提供资料编辑表单。可编辑字段包括昵称、头像地址、一句话简介、联系邮箱、个人介绍、技术栈、兴趣爱好、GitHub、LinkedIn 与个人主页。')
body('表单对昵称必填、长度、邮箱格式与链接格式进行校验；保存时调用 AuthContext 的 updateProfile 更新用户数据，'
     '并调用 BlogContext 的 updateAuthorProfile 同步该用户已发布文章上的作者昵称与头像，保证“改了昵称后文章的署名也跟着变”。'
     '下方“我的文章”列表支持进入编辑或删除文章，并提供“写新文章”入口。')
h2('6.7  登录与注册模块')
body('登录与注册共用一个页面，通过 Ant Design 的 Segmented 切换模式。登录与注册表单的校验规则如表 6-4 所示。')
table_caption('表 6-4  登录 / 注册表单校验')
add_table(
    ['字段', '适用表单', '校验规则'],
    [
        ['用户名', '登录、注册', '必填；3-20 位；仅支持中英文、数字与下划线'],
        ['密码', '登录、注册', '必填；6-20 位'],
        ['确认密码', '注册', '必填；必须与密码一致'],
        ['昵称', '注册', '选填；最多 20 个字符'],
    ],
    widths_cm=[2.4, 3.2, 9.9],
    align_center_cols={0, 1},
)
body('登录时，AuthContext 调用 MockAPI.io 的 user 接口拉取用户列表，忽略大小写匹配用户名并比对密码；登录成功后根据“记住我”把用户名写入 localStorage 或 sessionStorage，'
     '页面刷新时再按用户名从云端恢复用户。注册时会先检查用户名是否重复，再 POST 带有默认资料模板的新用户并自动登录。')
h2('6.8  路由守卫与权限控制')
body('权限控制分为两层：路由级与操作级。路由级通过 PrivateRoute 保护 /write、/edit/:id、/archive、/about；操作级在文章详情、文章卡片与个人中心判断当前用户是否为文章作者或管理员，'
     '只有满足条件的用户才能看到编辑、删除按钮。管理员角色由 Mock 用户的 role 字段标记，管理员的文章列表与详情页可以管理所有文章。'
     '编辑页对无权用户展示 403，详情页对不存在的文章展示 404，未知路径展示通用 404。')
h2('6.9  主题切换与响应式设计')
body('ThemeContext 维护当前主题，切换时更新 html 的 data-theme 属性并写入 localStorage；首次访问会读取本地记录，否则跟随系统 prefers-color-scheme。'
     '核心代码如下：')
add_code('''
useEffect(() => {
  document.documentElement.dataset.theme = mode
  localStorage.setItem(STORAGE_KEYS.theme, mode)
}, [mode])
''')
body('主题切换时，React 构建的根组件把 isDark 传给 ConfigProvider，选择 Ant Design 的 darkAlgorithm 或 defaultAlgorithm；自定义区域则通过 CSS 变量同步背景、文字、边框与阴影。'
     '响应式方面，桌面端使用两栏 Hero 与横向文章卡片；窄屏下隐藏 Hero 插画、卡片改为纵向、筛选栏改为纵向排列，并在 960px 以下把主导航收进抽屉菜单。主要断点如表 6-5 所示。')
table_caption('表 6-5  响应式断点')
add_table(
    ['断点', '主要调整'],
    [
        ['≤ 1024px', 'Hero 两栏比例调整，文章封面宽度收窄'],
        ['≤ 960px', '主导航隐藏，显示移动端菜单按钮；Hero 变为单栏并隐藏插画；登录面板隐藏左侧介绍'],
        ['≤ 768px', '内容边距减小；文章卡片改为上下结构；筛选栏纵向排列；页脚栏纵向排列'],
        ['≤ 560px', '隐藏用户名与英文 Logo；登录卡片内边距减小；我的文章操作区纵向排列'],
    ],
    widths_cm=[2.6, 12.9],
    align_center_cols={0},
)

# 7 Mock 数据结构说明
h1('7  Mock 数据结构说明')
h2('7.1  用户数据结构')
body('预置用户在 src/api/mockData.js 的 mockUsers 数组中定义，并由 scripts/seed-mockapi.mjs 导入 MockAPI.io 的 user 资源。每个用户包含登录字段、角色与 profile 个人资料：')
add_code('''
{
  username: 'admin',
  password: 'admin123',
  role: 'admin',            // 'admin' | 'user'
  profile: {
    name: '墨小北',
    avatar: '/avatars/admin.svg',
    intro: '前端工程师 / 终身学习者 / 偶尔写点生活',
    details: '一个喜欢把复杂问题讲简单的开发者……',
    email: 'moxiaobei@example.com',
    techStack: 'React, TypeScript, Ant Design, Node.js, Webpack',
    interests: '写作, 摄影, 手冲咖啡, 城市漫步',
    github: 'https://github.com/',
    linkedin: 'https://www.linkedin.com/',
    personalHomepage: 'https://example.com/',
  },
}
''')
body('用户主要字段的说明如表 7-1 所示。')
table_caption('表 7-1  用户字段说明')
add_table(
    ['字段', '类型', '说明'],
    [
        ['username', 'string', '登录用户名，唯一（忽略大小写比较）'],
        ['password', 'string', '登录密码（仅用于 Mock 演示，真实项目不得在前端存储）'],
        ['role', 'string', '角色：admin 为管理员，user 为普通用户'],
        ['profile.name', 'string', '展示昵称，创建/编辑文章时作为 authorName 写入'],
        ['profile.avatar', 'string', '头像地址，支持本地 /avatars/*.svg 或 http(s) 地址'],
        ['profile.intro / details', 'string', '一句话简介与个人介绍'],
        ['profile.email', 'string', '联系邮箱'],
        ['profile.techStack / interests', 'string', '逗号分隔的技术栈与兴趣爱好'],
        ['profile.github / linkedin / personalHomepage', 'string', '社交链接，可为 # 或空'],
    ],
    widths_cm=[4.6, 1.8, 9.1],
    align_center_cols={1},
)
h2('7.2  文章数据结构')
body('文章定义在 mockPosts 数组中，发布后的文章由 BlogContext 生成同样结构的对象。示例与字段说明如下：')
add_code('''
{
  id: '1766735622630',
  title: '武汉美食打卡全攻略：在烟火气里吃透江湖味',
  author: 'pigstar',
  authorName: '阿星',
  authorAvatar: '/avatars/pigstar.svg',
  date: '2025-12-26 15:53:42',
  updatedAt: '2025-12-26 15:53:42',
  category: '生活',
  tags: ['武汉', '美食', '攻略'],
  summary: '武汉的美食，从来都藏在市井烟火里……',
  content: '<h2>过早：从一碗热干面开始</h2><p>……</p>',
  views: 328,
}
''')
table_caption('表 7-2  文章字段说明')
add_table(
    ['字段', '类型', '说明'],
    [
        ['id', 'string', '文章唯一标识，新建文章使用时间戳'],
        ['title', 'string', '文章标题'],
        ['author / authorName / authorAvatar', 'string', '作者用户名、显示昵称与头像快照'],
        ['date / updatedAt', 'string', '发布时间与最后编辑时间（YYYY-MM-DD HH:mm:ss）'],
        ['category', 'string', '文章分类，取值来自 CATEGORIES'],
        ['tags', 'string[]', '文章标签数组，支持多标签'],
        ['summary', 'string', '文章摘要，为空时自动生成'],
        ['content', 'string', '富文本 HTML 正文'],
        ['views', 'number', '阅读量，首次阅读时递增'],
    ],
    widths_cm=[5.4, 1.8, 8.3],
    align_center_cols={1},
)
h2('7.3  分类与个人资料模板')
body('分类元信息包含名称、Ant Design 标签颜色、图表颜色、emoji 与封面渐变色：')
add_code('''
export const CATEGORIES = [
  { key: '前端', color: 'blue', chartColor: '#6366f1',
    emoji: '🧩', gradient: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)' },
  // 后端、数据库、生活、随笔、旅行
]
''')
body('个人资料模板 defaultAboutInfoTemplate 定义了昵称、头像、简介、邮箱、技术栈、兴趣爱好与社交链接的默认值，新注册用户会基于该模板创建 profile。')
h2('7.4  本地存储与会话键值')
body('用户与文章正文不再写入 localStorage；浏览器端只保留登录会话、主题与已读记录。具体键值如表 7-3 所示。')
table_caption('表 7-3  localStorage / sessionStorage 键值')
add_table(
    ['存储位置', '键名', '内容'],
    [
        ['localStorage', 'my-blog-current-user-local', '勾选“记住我”时的当前用户名'],
        ['sessionStorage', 'my-blog-current-user-session', '未勾选“记住我”时的当前用户名'],
        ['localStorage', 'my-blog-theme', '当前主题：light / dark'],
        ['sessionStorage', 'my-blog-viewed-posts', '本次会话已计阅读量的文章 id 数组'],
        ['localStorage', 'my-blog-users-v1、my-blog-posts-v1', '旧版本遗留键，重置时清理'],
    ],
    widths_cm=[3.1, 6.4, 6.0],
    align_center_cols={0},
)
h2('7.5  数据导入与重置')
body('预置数据定义在 src/api/mockData.js 中，通过 scripts/seed-mockapi.mjs 导入 MockAPI.io。接口地址和资源名由项目根目录的 .env 提供：')
add_code('''
REACT_APP_MOCKAPI_BASE_URL=https://6b3082f43e2ec0070e9d7ab7.mockapi.io/api/v1
REACT_APP_MOCKAPI_USERS_RESOURCE=user
REACT_APP_MOCKAPI_POSTS_RESOURCE=posts
''')
body('应用启动时，AuthContext 会按本地保存的用户名从 user 资源恢复登录用户，BlogContext 会从 posts 资源拉取文章；加载完成前显示加载页。'
     '页面底部的“重置演示数据”会清空并重新写入 12 篇文章，并把 4 个默认账号恢复为初始资料；由于当前 MockAPI.io 项目的 user 资源不支持 DELETE，额外注册的账号会保留。')
body('预置数据规模为 4 个用户、12 篇文章、6 个分类、33 个唯一标签，正文约 6200 字。由于 MockAPI.io 的 user 资源无法删除记录，重置时额外注册的账号会保留。')

# 8 源码地址与博客网址
h1('8  源码地址与博客网址')
h2('8.1  源码仓库地址')
body('请将源码上传到 Gitee 或 GitHub 公开仓库（**不包含 node_modules 与 build 目录**），并将下方占位地址替换为实际地址：')
add_code('''
Gitee：https://gitee.com/your-name/my-blog-app
GitHub：https://github.com/your-name/my-blog-app
''')
h2('8.2  在线博客网址')
body('项目已部署到 Cloudflare Pages，可直接访问：')
add_code('''
https://react-blog-demo.pages.dev/
''')
body('在线演示可使用 4.6 节账号（admin / admin123、pigstar / 123456 等），也可在登录页注册新账号体验完整流程。')
h2('8.3  提交材料与注意事项')
body('根据课程设计任务书，提交前需要重点检查以下事项：')
bullet('**文档题目一致**：任务书、答辩记录表、课程设计报告的题目都使用“博客系统的设计与开发”。')
bullet('**纸质版**：所有材料用 A4 双面打印，按顺序装订在一起，不要散着；装订整齐，左侧 2-3 颗钉，较厚时到打印店用大订书机；提交给学委，收齐后交到数统学院 713 朱鑫老师处。')
bullet('**答辩记录表**：纸质版最后需要手写签名。')
bullet('**电子版**：将任务书、答辩记录表、课程设计报告与项目源码（**必须去掉 node_modules**）压缩为一个文件，命名为“学号-姓名-react课程设计”，在学习通中提交。')
bullet('**运行部署与截止时间**：确保项目可以直接运行并完成博客发布流程；在 README 中注明已完成的功能与加分项，填写部署网址与必要访问说明。提交截止时间为 2026 年 12 月 28 日 17:30，请提前完成打印与上传。')

# 9 项目运行截图
h1('9  项目运行截图')
body('以下截图均来自生产构建在 Microsoft Edge（1440×1100）下的实际运行结果，移动端截图分辨率为 390×844。截图脚本会清空浏览器会话、使用 MockAPI.io 云端种子数据，依次完成登录、发布文章、搜索、查看归档、'
     '修改资料、编辑与删除文章、退出并注册新用户，因此截图中的文章数量与数据均来自真实交互流程。')
h2('9.1  首页（浅色主题）')
body('首页包含 Hero 展示区、文章统计、搜索框、分类与排序筛选、热门标签以及文章卡片列表；每页展示 6 篇文章。')
add_figure('home_light', '图 9-1  首页（浅色主题）')
h2('9.2  首页（暗色主题）')
body('点击页眉右侧的主题按钮可切换到暗色主题，页面背景、文字、卡片、Hero 渐变与 Ant Design 组件会同步切换，主题选择会保存到本地。')
add_figure('home_dark', '图 9-2  首页（暗色主题）')
h2('9.3  登录 / 注册页面')
body('未登录访问受保护页面会跳转到登录页。左侧展示系统介绍与演示账号，右侧通过 Segmented 在登录与注册表单之间切换，表单校验由 Ant Design Form 完成。')
add_figure('auth', '图 9-3  登录 / 注册页面')
h2('9.4  写文章页面（富文本编辑器）')
body('写文章页面支持标题、摘要、分类、多标签与富文本正文；工具栏提供标题、加粗、列表、引用、链接、图片、清除格式、撤销/重做与预览等功能。')
add_figure('write', '图 9-4  写文章页面（富文本编辑器）')
h2('9.5  文章详情页面')
body('发布成功后跳转到文章详情页，展示富文本正文、作者信息、阅读量、分类标签与编辑/删除按钮；下方会推荐同分类的相关文章。')
add_figure('detail', '图 9-5  文章详情页面')
h2('9.6  搜索与关键词高亮')
body('在首页搜索“React”后，列表只展示命中文章，标题与摘要中的关键词以黄色高亮显示；搜索关键词、页码等条件同步到 URL。')
add_figure('search', '图 9-6  搜索与关键词高亮')
h2('9.7  文章归档与图表')
body('归档页展示文章总数、分类数、标签数、总阅读量，使用柱状图展示每月发布量、环形图展示分类占比，并按年份折叠、按月份时间线展示文章。')
add_figure('archive', '图 9-7  文章归档与图表')
h2('9.8  个人中心')
body('个人中心左侧展示用户资料与统计信息，右侧提供资料编辑表单，下方“我的文章”列表支持编辑与删除。')
add_figure('about', '图 9-8  个人中心')
h2('9.9  404 页面')
body('访问不存在的路径时展示 404 页面，并提供“回到首页”按钮。')
add_figure('notfound', '图 9-9  404 页面')
h2('9.10  移动端响应式布局')
body('在 390×844 的移动端视口下，首页自动变为单栏布局，文章卡片上下排列，主导航收进抽屉菜单，抽屉内提供导航、当前用户与退出登录入口。')
add_two_mobile_figures('图 9-10  移动端首页（左）与抽屉菜单（右）')

# 10 测试与验证
h1('10  测试与验证')
h2('10.1  测试环境与方法')
body('测试对象为 CRA 的 npm run build 生成的生产构建，使用 npm run preview（serve -s build）在 4173 端口启动静态预览，再通过 Microsoft Edge 无头浏览器（版本 159）打开页面进行验证。'
     '测试脚本 scripts/capture.mjs 基于 Chrome DevTools Protocol 驱动真实浏览器，既检查页面状态与浏览器会话，也通过 Node fetch 校验 MockAPI.io 云端数据，并保存第 9 章所需截图。'
     '测试前执行 node scripts/seed-mockapi.mjs 恢复云端种子数据；桌面端视口为 1440×1100，移动端视口为 390×844。')
h2('10.2  功能测试用例')
body('自动化验证覆盖的主要用例及结果如表 10-1 所示。')
table_caption('表 10-1  功能测试用例与结果')
add_table(
    ['编号', '测试项', '操作与预期', '结果'],
    [
        ['TC-01', '首页展示', '首页加载后展示 6 张文章卡片，统计为 12 篇文章、6 个分类、33 个标签', '通过'],
        ['TC-02', '暗色主题', '点击主题按钮后 html 的 data-theme 变为 dark，再次点击可切回 light', '通过'],
        ['TC-03', '路由守卫', '未登录直接访问 /write 被重定向到 /auth', '通过'],
        ['TC-04', '登录与回跳', '使用 admin / admin123 登录后回到 /write；登录标识写入 localStorage', '通过'],
        ['TC-05', '富文本发布', '填写标题、摘要、分类、标签与带格式正文并发布，成功跳转详情且格式正常', '通过'],
        ['TC-06', '数据持久化', '发布后 MockAPI.io 的 posts 资源文章数变为 13', '通过'],
        ['TC-07', '搜索与高亮', '搜索 React 返回 6 篇文章，标题/摘要中关键词高亮', '通过'],
        ['TC-08', '归档与图表', '归档页显示 2026 年分组，两个 Recharts 图表正常渲染', '通过'],
        ['TC-09', '个人资料', '个人中心回填 admin 资料；修改一句话简介后 MockAPI.io 的 user 资源同步更新', '通过'],
        ['TC-10', '文章编辑', '编辑已发布文章标题为“（修订版）”，保存后详情页标题更新', '通过'],
        ['TC-11', '文章删除', '点击删除文章并在弹出确认层确认，页面回到首页，文章数恢复为 12', '通过'],
        ['TC-12', '404 页面', '访问未知路径展示包含 404 的页面', '通过'],
        ['TC-13', '移动端布局', '390×844 下首页正常显示；点击菜单按钮打开抽屉', '通过'],
        ['TC-14', '退出登录', '用户菜单中点击退出，清除 localStorage 登录标识', '通过'],
        ['TC-15', '用户注册', '注册测试用户并自动登录，MockAPI.io 的 user 资源新增该账号', '通过'],
        ['TC-16', '构建结果', 'npm run build 成功，无编译错误；页面运行期间未捕获异常或控制台错误', '通过'],
    ],
    widths_cm=[1.7, 3.0, 8.7, 1.6],
    align_center_cols={0, 3},
)
h2('10.3  运行结果分析')
body('所有 16 个用例均通过，脚本输出“全部验证通过”，并且未捕获到页面异常或控制台错误。构建日志显示 Create React App（Webpack 5）成功完成生产构建，'
     '生成入口 main.js（gzip 325.92 kB）、全局 CSS（gzip 5.88 kB）与多个按路由拆分的 JS chunk。归档页依赖的 Recharts vendor chunk gzip 155.1 kB，归档页面自身 gzip 2.66 kB；写文章、个人中心、登录页与 404 页面均为独立懒加载 chunk。')
body('需要改进的地方是：入口 chunk 原始约 1000.6 kB（gzip 325.92 kB），后续可通过 eject 或 craco 调整 splitChunks，将 React、Ant Design 与业务代码进一步拆分，'
     '或对 Ant Design 组件进行更细粒度的按需引入，以进一步降低首屏体积。')
h2('10.4  典型问题与解决')
numbered(1, '**开发模式阅读量翻倍**：React StrictMode 会重复执行副作用。解决方案是在 sessionStorage 中记录已计数的文章 id，同一会话内每篇文章只递增一次阅读量。')
numbered(2, '**云端数据加载前的页面误判**：应用启动时需要恢复登录会话并拉取文章。通过 AuthContext.initializing 与 BlogContext.loading 在 AppRoutes 统一显示加载页，避免未登录或文章不存在的误判；请求失败时展示错误提示与重新加载按钮。')
numbered(3, '**登录后回不到原页面**：PrivateRoute 重定向时通过 state.from 保存原 location；登录页根据 from 的 pathname 与 search 回跳，并使用 replace 避免历史记录循环。')
numbered(4, '**编辑页输入被覆盖**：编辑表单只在文章 id 变化时回填；富文本编辑器在聚焦状态下不会用外部 value 重置 innerHTML，避免光标跳到开头。')
numbered(5, '**暗色主题局部不联动**：Ant Design 的 darkAlgorithm 只管组件 Token，自定义区域需要 CSS 变量同步；图表的坐标轴、网格与 Tooltip 也根据 isDark 动态计算颜色。')
numbered(6, '**构建 chunk 过大**：通过 React.lazy 对非首屏页面进行路由懒加载，把归档页与 Recharts 拆到独立 chunk；后续可继续拆分 vendor chunk。')
h2('10.5  评分点自评')
body('对照任务书的七个阶段，自评完成情况如表 10-2 所示。')
table_caption('表 10-2  各阶段完成情况自评')
add_table(
    ['阶段', '分值', '完成情况'],
    [
        ['阶段一：基础组件与页面结构', '15 分', 'Create React App + React 项目（Webpack 5）、Ant Design 布局、Header/Footer/PostCard/ArchiveItem/RichTextEditor 等组件、路由与导航均已完成'],
        ['阶段二：状态管理与表单处理', '20 分', 'AuthContext 管理用户状态；登录/注册表单与校验完整；MockAPI.io 云端持久化与本地会话均已实现'],
        ['阶段三：文章列表与详情', '20 分', '文章卡片、分页、全文搜索、分类/标签筛选、排序、详情页、路由跳转均已完成'],
        ['阶段四：用户信息与文章归档', '15 分', '个人中心展示与编辑、按年/月归档、统计卡片、Recharts 图表均已完成；需登录访问'],
        ['阶段五：文章发布与编辑', '15 分', '自研富文本编辑器、发布/编辑/删除、分类与多标签、登录与作者权限均已完成'],
        ['阶段六：路由守卫与权限控制', '10 分', 'PrivateRoute、未登录重定向、登录后回跳、管理员权限均已实现'],
        ['阶段七：撰写项目文档', '5 分', 'README、课程设计报告、运行截图已完成；任务书与答辩记录表已按学院模板填入，答辩问答与签名需现场手写'],
    ],
    widths_cm=[4.2, 1.5, 9.3],
    align_center_cols={1},
)
body('加分项完成情况如表 10-3 所示，按“最多 10 分”计。')
table_caption('表 10-3  加分项完成情况')
add_table(
    ['加分项', '分值', '完成情况'],
    [
        ['响应式设计', '5 分', '已实现桌面端、平板与手机端适配，移动端抽屉导航'],
        ['暗色主题', '5 分', '已实现明/暗主题切换、持久化，组件与自定义区域同步'],
        ['图表统计', '5 分', '已实现月度发布量柱状图与分类占比环形图'],
        ['搜索优化', '5 分', '已实现全文搜索、分类/标签筛选、排序、URL 同步与关键词高亮'],
        ['动画效果', '5 分', '已实现页面淡入、卡片悬浮、Hero 浮动元素与主题过渡'],
        ['PWA 支持', '5 分', '未实现，可作为后续扩展方向'],
    ],
    widths_cm=[2.8, 1.5, 10.7],
    align_center_cols={0, 1},
)

# 11 项目总结与心得
h1('11  项目总结与心得')
h2('11.1  工作总结')
body('本次课程设计完成了一个以 MockAPI.io 云端 Mock 数据为数据源的博客系统。系统使用 React 19 函数组件与 Hooks 编写，采用 Ant Design 6 构建界面，'
     '通过 Context API 拆分用户、文章与主题三类全局状态，并用 MockAPI.io 的 user 与 posts 资源实现用户和文章数据的持久化，'
     '登录会话、主题与已读记录则保存在 localStorage / sessionStorage。'
     '在功能上，系统覆盖了登录注册、文章列表与搜索、文章详情、富文本发布与编辑、删除、归档统计、个人中心、路由守卫与管理员权限等完整流程，'
     '同时完成了响应式布局、明暗主题、图表统计、搜索优化与动画效果等加分项。')
body('在工程实践方面，项目将云端数据访问封装在 api/mockApi.js，将业务状态封装在 context，将可复用 UI 拆分为 components，将路由页面放在 pages，'
     '通过路由懒加载减小首屏体积，并使用 Edge 无头浏览器对生产构建进行了覆盖主要流程的自动化验证。')
h2('11.2  主要收获与体会')
bullet('**组件化不是简单拆文件**：一开始容易把所有逻辑塞进页面组件，后来按“展示组件 / 容器页面 / 全局状态 / 数据工具”拆分，'
       'PostCard、RichTextEditor 与 ArchiveItem 在多个页面复用，修改成本明显降低。')
bullet('**Context 也有边界**：把不同领域的状态拆成 Auth、Blog、Theme 三个 Context，并用 useMemo/useCallback 稳定 value，'
       '既避免了“层层传 props”，也避免了单个全局对象导致的无关重渲染。')
bullet('**路由守卫要同时考虑“拦”和“回”**：只做未登录跳转还不够，还要保存原访问地址，登录后回跳，并用 replace 处理历史记录。')
bullet('**云端接口要处理加载与异常**：应用启动时需要恢复登录会话并拉取文章，因此设计了 initializing 与 loading 两个门控状态，'
       '避免把“尚未加载完成”误判为未登录或文章不存在；同时统一处理网络错误与 HTTP 错误，并保留本地会话来减少重复登录。')
bullet('**测试能发现“想当然”的问题**：例如 Ant Design 6 的 Select、Input.Search 与 Popconfirm 的 DOM 结构、按钮文字的空格处理都与旧版本不同；'
       '通过真实浏览器脚本验证，比仅看构建成功更能保证功能可用。')
h2('11.3  不足与改进方向')
bullet('**后端与真实认证**：当前数据存放在 MockAPI.io，密码仍以明文保存在云端资源中，缺少真实鉴权与权限校验；后续可以接入 Node.js/Express 或 Supabase 等后端，使用 JWT 与哈希密码。')
bullet('**富文本与安全**：当前编辑器基于 execCommand，属于过渡方案；后续可切换 Tiptap 等现代编辑器，并对渲染的 HTML 进行 XSS 清洗。')
bullet('**图片上传**：目前只能填写图片地址，没有文件上传与压缩能力。')
bullet('**首屏体积**：入口 chunk 仍偏大，可通过 vendor 拆分与更细的按需引入继续优化。')
bullet('**测试与 PWA**：目前是端到端脚本验证，缺少单元测试与组件测试；PWA 离线访问与安装能力也尚未实现。')
h2('11.4  结语')
body('通过这次课程设计，我完整经历了一个前端项目从需求分析、技术选型、结构设计、编码实现到构建部署与验证的流程。'
     '博客系统看似简单，但要在使用云端 Mock 服务的情况下做到功能完整、数据不丢、权限正确、界面美观并且能在手机上使用，需要对组件、状态、路由、接口与样式进行统一的思考。'
     '这些经验对后续学习和工程实践都有很大帮助。')

# 附录 A
h1('附录 A  主要文件清单')
body('项目主要源码文件及其职责如表 A-1 所示。')
table_caption('表 A-1  主要文件清单')
add_table(
    ['文件', '主要职责'],
    [
        ['public/index.html', 'CRA HTML 模板，提供根节点与页面元信息'],
        ['src/index.js', 'CRA 应用入口，挂载 BrowserRouter、ThemeProvider 与 App'],
        ['src/App.jsx', 'ConfigProvider 主题配置、Context Provider、路由表与懒加载'],
        ['src/index.css', '全局样式、主题变量、动画与响应式断点'],
        ['src/api/mockApi.js', 'MockAPI.io 异步 REST 接口封装与错误处理'],
        ['src/api/mockData.js', '预置用户、文章、分类与个人资料模板（云端种子数据）'],
        ['src/api/storage.js', '本地存储键定义（会话、主题、已读记录）'],
        ['src/context/AuthContext.jsx', '登录、注册、退出、云端会话恢复与资料更新'],
        ['src/context/BlogContext.jsx', '云端文章加载、增删改查、阅读量与作者信息同步'],
        ['src/context/ThemeContext.jsx', '明暗主题状态、html 属性切换与持久化'],
        ['src/components/PrivateRoute.jsx', '私有路由守卫与未登录重定向'],
        ['src/components/Header/index.jsx', '页眉、导航、主题切换、用户菜单与移动端抽屉'],
        ['src/components/Footer/index.jsx', '页脚、技术栈标签与重置演示数据'],
        ['src/components/PostCard/index.jsx', '文章卡片、标签、作者信息与编辑/删除操作'],
        ['src/components/ArchiveItem/index.jsx', '归档时间线中的文章项'],
        ['src/components/RichTextEditor/index.jsx', '轻量富文本编辑器、工具栏、预览与字数统计'],
        ['src/components/Highlight.jsx', '搜索关键词高亮'],
        ['src/pages/Home/index.jsx', '首页、搜索、筛选、排序与分页'],
        ['src/pages/Auth/index.jsx', '登录/注册表单及校验'],
        ['src/pages/PostDetail/index.jsx', '文章详情、阅读量、相关文章与编辑/删除'],
        ['src/pages/WritePost/index.jsx', '发布与编辑文章表单'],
        ['src/pages/Archive/index.jsx', '统计卡片、图表与年月归档'],
        ['src/pages/About/index.jsx', '个人资料展示/编辑与我的文章'],
        ['src/pages/NotFound/index.jsx', '404 页面'],
        ['src/utils/helpers.js', 'HTML 清洗、摘要、阅读时长、标签拆分等工具'],
        ['scripts/capture.mjs', '端到端验证与报告截图脚本'],
        ['scripts/seed-mockapi.mjs', '将预置用户与文章导入 MockAPI.io 云端'],
        ['.env', 'MockAPI.io Base URL 与 user / posts 资源名配置'],
    ],
    widths_cm=[6.4, 9.1],
)

# 附录 B
h1('附录 B  运行命令与演示账号')
body('快速运行项目可执行以下命令：')
add_code('''
npm install
node scripts/seed-mockapi.mjs   # 可选：向 MockAPI.io 恢复预置数据
npm start         # 开发环境：http://localhost:3000/（npm run dev 为等价别名）
npm run build     # 生产构建：build/
npm run preview   # 预览构建：http://localhost:4173/（serve -s build）
''')
body('演示账号：管理员 admin / admin123；普通用户 pigstar / 123456、codecat / 123456、laozhou / 123456。'
     '注册新账号后会自动登录。页面底部提供“重置演示数据”入口，可清空并恢复预置文章与默认账号；MockAPI.io 的 user 资源不支持 DELETE，额外注册的账号会保留。')

# 保存
doc.save(OUT_PATH)
print('已生成：', OUT_PATH)

# 合并官方任务书、答辩记录表与封面
try:
    import merge_template
    merge_template.main()
except Exception as exc:
    print('合并官方前置材料失败：', exc)
    raise
