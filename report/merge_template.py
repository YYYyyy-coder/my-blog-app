# -*- coding: utf-8 -*-
"""将官方任务书、答辩记录表与封面合并到已生成的详细报告中。"""
import os
from copy import deepcopy
from docx import Document
from docx.oxml.ns import qn
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.shared import Pt

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
REPORT_PATH = os.path.join(BASE_DIR, '课程设计报告-墨记博客.docx')
TEMPLATE_PATH = os.path.join(BASE_DIR, 'template-inspect.docx')
OUT_PATH = os.path.join(
    BASE_DIR, '202531116020260袁铭杰软件开发基础课程设计（react）.docx'
)

STUDENT_ID = '202531116020260'
AUTHOR = '袁铭杰'
MAJOR_CLASS = '计算机学院 软件工程2501班'
BODY_FONT = '宋体'
ASCII_FONT = 'Times New Roman'
REMOVE_COVER_BLANKS = 4


def set_run_font(run, size=10.5, bold=False):
    run.font.name = ASCII_FONT
    run.font.size = Pt(size)
    run.font.bold = bold
    rpr = run._element.get_or_add_rPr()
    rfonts = rpr.find(qn('w:rFonts'))
    if rfonts is None:
        rfonts = OxmlElement('w:rFonts')
        rpr.insert(0, rfonts)
    rfonts.set(qn('w:ascii'), ASCII_FONT)
    rfonts.set(qn('w:hAnsi'), ASCII_FONT)
    rfonts.set(qn('w:eastAsia'), BODY_FONT)


def reset_cell(cell):
    """保留单元格第一个段落，清空其余段落与 run。"""
    paragraphs = cell.paragraphs
    first = paragraphs[0]
    for p in paragraphs[1:]:
        p._p.getparent().remove(p._p)
    for child in list(first._p):
        if child.tag != qn('w:pPr'):
            first._p.remove(child)
    return first


def set_cell_lines(cell, lines, align_center=True, size=10.5, bold_indices=()):
    first = reset_cell(cell)
    paragraph = first
    for index, text in enumerate(lines):
        if index > 0:
            paragraph = cell.add_paragraph()
        paragraph.paragraph_format.space_before = Pt(1)
        paragraph.paragraph_format.space_after = Pt(1)
        paragraph.paragraph_format.line_spacing = 1.3
        paragraph.alignment = (
            WD_ALIGN_PARAGRAPH.CENTER if align_center else WD_ALIGN_PARAGRAPH.LEFT
        )
        run = paragraph.add_run(text)
        set_run_font(run, size=size, bold=index in bold_indices)


def fill_template(template):
    paragraphs = template.paragraphs
    # 任务书封面：姓名 / 学号 / 专业年级
    paragraphs[9].runs[2].text = f' {AUTHOR} '
    paragraphs[9].runs[10].text = f' {STUDENT_ID} '
    paragraphs[10].runs[1].text = f' {MAJOR_CLASS} '
    for index in (2, 3):
        paragraphs[10].runs[index].text = ''
    # 报告封面：姓名 / 学号 / 专业年级
    paragraphs[65].runs[5].text = f' {AUTHOR} '
    paragraphs[65].runs[12].text = f' {STUDENT_ID} '
    paragraphs[66].runs[3].text = f' {MAJOR_CLASS} '
    for index in (2, 4, 5, 6):
        paragraphs[66].runs[index].text = ''

    table = template.tables[0]
    set_cell_lines(table.rows[0].cells[1], [MAJOR_CLASS])
    set_cell_lines(table.rows[1].cells[1], [STUDENT_ID])
    set_cell_lines(table.rows[1].cells[3], [AUTHOR])
    set_cell_lines(table.rows[4].cells[1], ['无（个人独立完成）'])

    self_statement = (
        '本课程设计完成了一个基于 React 19、Ant Design 6 与 MockAPI.io 的博客系统。'
        '系统实现了用户注册登录、文章列表与全文搜索、文章详情、富文本发布/编辑/删除、'
        '按年月归档、图表统计、个人中心、路由守卫与权限控制等功能；项目采用 '
        'Create React App + Webpack 构建，通过 Context API 管理状态，使用 MockAPI.io 的 '
        'user 与 posts 资源存储数据，并完成了构建与端到端验证。'
    )
    set_cell_lines(
        table.rows[6].cells[1],
        [
            '1. 学生自述：课程设计的主要内容',
            self_statement,
            '',
            '2. 答辩问题记录：',
            '',
            '答辩教师签字：______________        日期：______年____月____日',
        ],
        align_center=False,
        size=10,
        bold_indices=(0, 3),
    )

    date_p = next(p for p in paragraphs if p.text.strip() == '2026年12月')
    for _ in range(REMOVE_COVER_BLANKS):
        previous = date_p._p.getprevious()
        if previous is None or previous.tag != qn('w:p'):
            break
        if ''.join(previous.itertext()).strip():
            break
        previous.getparent().remove(previous)
    return date_p


def merge(report, template, date_p):
    body = report.element.body
    toc_para = next(
        (p for p in report.paragraphs if p.text.strip().replace(' ', '') == '目录'),
        None,
    )
    if toc_para is None:
        raise RuntimeError('未找到目录标题')
    toc_title = toc_para._p

    # 删除旧封面与封面后的分页符，保留目录及正文
    for child in list(body):
        if child is toc_title:
            break
        if child.tag == qn('w:sectPr'):
            continue
        body.remove(child)

    # 复制模板中从开头到“2026年12月”的正文元素（含答辩记录表格）
    inserted = 0
    for child in template.element.body:
        if child.tag == qn('w:sectPr'):
            continue
        toc_title.addprevious(deepcopy(child))
        inserted += 1
        if child is date_p._p:
            break
    print('复制模板元素数：', inserted)


def main():
    template = Document(TEMPLATE_PATH)
    date_p = fill_template(template)
    report = Document(REPORT_PATH)
    merge(report, template, date_p)
    report.save(OUT_PATH)
    report.save(REPORT_PATH)
    print('已生成：', OUT_PATH)
    print('已更新：', REPORT_PATH)


if __name__ == '__main__':
    main()
