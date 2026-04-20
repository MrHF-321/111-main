from docx import Document
path = r'C:\Users\INROAD\Downloads\论文参考1(1) (1).docx'
doc = Document(path)
print('SECTIONS', len(doc.sections))
for i,p in enumerate(doc.paragraphs[:120],1):
    text = p.text.strip()
    if text:
        style = p.style.name if p.style else ''
        print(f'{i:03d}: [{style}] {text}')
