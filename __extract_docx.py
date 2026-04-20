from docx import Document
from pathlib import Path
base = Path(r'C:\Users\INROAD\Desktop\111-main')
pairs = [
    (r'C:\Users\INROAD\Desktop\论文参考1(1).docx', base / 'reference_extract.txt'),
    (r'C:\Users\INROAD\Desktop\开题报告--22计科C1--20221113115--王豪峰 (2).docx', base / 'proposal_extract.txt'),
    (r'C:\Users\INROAD\Desktop\摘要--22计科C1--20221113115--王豪峰.docx', base / 'abstract_extract.txt'),
]
for src, out in pairs:
    doc = Document(src)
    lines = [src]
    for i, p in enumerate(doc.paragraphs, 1):
        text = p.text.strip()
        if text:
            style = p.style.name if p.style else ''
            lines.append(f'{i:03d}: [{style}] {text}')
    out.write_text('\n'.join(lines), encoding='utf-8')
    print(out)
