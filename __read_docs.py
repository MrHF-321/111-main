from docx import Document
paths = [r'C:\Users\INROAD\Downloads\论文参考1(1) (1).docx', r'D:\聊天\xwechat_files\wxid_xpmxc9xrmraj22_58ab\msg\file\2026-04\开题报告--22计科C1--20221113115--王豪峰 (2).docx', r'D:\聊天\xwechat_files\wxid_xpmxc9xrmraj22_58ab\msg\file\2026-04\摘要--22计科C1--20221113115--王豪峰.docx']
for path in paths:
    print('='*80)
    print(path)
    doc = Document(path)
    for i, p in enumerate(doc.paragraphs[:160], 1):
        text = p.text.strip()
        if text:
            print(f'{i:03d}: {text}')
