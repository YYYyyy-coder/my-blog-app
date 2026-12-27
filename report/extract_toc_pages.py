# -*- coding: utf-8 -*-
"""
从转换后的 PDF 中提取各章标题所在页码，生成 toc_pages.json。
页码为正文页码：先定位摘要页（含“摘要”与“关键词”），再按正文起始页换算。
任务书、答辩记录表、封面与目录均不计入页码。
"""
import json
import os
import re
import sys
from pypdf import PdfReader

sys.stdout.reconfigure(encoding='utf-8')

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PDF_PATH = os.path.join(BASE_DIR, 'preview-check.pdf')
OUT_PATH = os.path.join(BASE_DIR, 'toc_pages.json')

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


def normalize(text):
    return re.sub(r'\s+', '', text or '')


def main():
    reader = PdfReader(PDF_PATH)
    page_texts = [normalize(page.extract_text()) for page in reader.pages]
    # 摘要页同时出现“摘要”与“关键词”，据此定位正文起始页
    abstract_index = None
    for idx, text in enumerate(page_texts):
        if '摘要' in text and '关键词' in text:
            abstract_index = idx
            break
    if abstract_index is None:
        raise RuntimeError('未找到摘要页，无法确定正文起始页')
    result = {}
    for entry in TOC_ENTRIES:
        key = normalize(entry)
        found = None
        for idx in range(abstract_index, len(page_texts)):
            if key in page_texts[idx]:
                found = idx + 1
                break
        if found is None:
            print('未找到标题：', entry)
            continue
        printed_page = found - abstract_index
        result[entry] = printed_page
        print(f'{entry} -> 物理页 {found}，正文页 {printed_page}')

    with open(OUT_PATH, 'w', encoding='utf-8') as f:
        json.dump(result, f, ensure_ascii=False, indent=2)
    print('已写入', OUT_PATH)


if __name__ == '__main__':
    main()
