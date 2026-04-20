from docx import Document
from pathlib import Path
pairs = [
    (r'C:\Users\INROAD\Desktop\论文参考1(1).docx', 'reference_full.txt'),
    (r'C:\Users\INROAD\Desktop\开题报告--22计科C1--20221113115--王豪峰 (2).docx', 'proposal_full.txt'),
    (r'C:\Users\INROAD\Desktop\摘要--22计科C1--20221113115--王豪峰.docx', 'abstract_full.txt'),
]
base = Path(r'C:\Users\INROAD\Desktop\111-main')
for src, out_name in pairs:
    doc = Document(src)
    lines = [src, f'PARAGRAPHS={len(doc.paragraphs)}', f'TABLES={len(doc.tables)}']
    for i, p in enumerate(doc.paragraphs, 1):
        text = p.text.strip()
        if text:
            style = p.style.name if p.style else ''
            lines.append(f'P{i:03d}: [{style}] {text}')
    for ti, table in enumerate(doc.tables, 1):
        lines.append(f'-- TABLE {ti} --')
        for ri, row in enumerate(table.rows, 1):
            cells = [' '.join(c.text.split()) for c in row.cells]
            lines.append(f'R{ri:03d}: ' + ' | '.join(cells))
    (base / out_name).write_text('\n'.join(lines), encoding='utf-8')
