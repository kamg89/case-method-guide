"""Build the printable handout from the same content used by the learning summary.

Run with Python 3 and reportlab installed. The generated PDF is committed so normal
Vite builds and GitHub Pages deployments do not require a Python runtime.
"""
import json
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import Paragraph

ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / 'src/checklist.json').read_text())
OUTPUT = ROOT / 'public/downloads/case-preparation-checklist.pdf'
OUTPUT.parent.mkdir(parents=True, exist_ok=True)

WIDTH, HEIGHT = 612, 792  # US Letter; also fits A4 when printed to fit.
MARGIN = 38
INK = HexColor('#292b28')
ACCENT = HexColor('#722d36')
MUTED = HexColor('#51554f')
RULE = HexColor('#c6c6bf')
styles = {
    'body': ParagraphStyle('body', fontName='Helvetica', fontSize=11.5, leading=15.2,
                           textColor=INK, alignment=TA_LEFT),
    'subtitle': ParagraphStyle('subtitle', fontName='Helvetica', fontSize=10.5,
                               leading=14, textColor=MUTED),
    'footer': ParagraphStyle('footer', fontName='Helvetica', fontSize=8,
                             leading=10.4, textColor=MUTED),
}

# Measure first. A future copy change must not silently produce a second page,
# clip the footer, or shrink the body text to an unreadable size.
blocks = []
for section in DATA['sections']:
    blocks.append(('section', section['title'], 26))
    for item in section['items']:
        paragraph = Paragraph(f"<b>{escape(item['lead'])}</b> {escape(item['text'])}", styles['body'])
        _, height = paragraph.wrap(WIDTH - 2 * MARGIN - 20, HEIGHT)
        blocks.append(('item', paragraph, height + 7))

subtitle = Paragraph(escape(DATA['subtitle']), styles['subtitle'])
_, subtitle_height = subtitle.wrap(WIDTH - 2 * MARGIN, HEIGHT)
footer = Paragraph(escape(DATA['footer']), styles['footer'])
_, footer_height = footer.wrap(WIDTH - 2 * MARGIN, HEIGHT)
start_y = HEIGHT - MARGIN - 41 - subtitle_height - 6
last_y = start_y - sum(block[2] for block in blocks)
footer_top = MARGIN + footer_height
if last_y < footer_top + 15:
    raise ValueError(f'Checklist does not fit one page: content ends at {last_y:.1f}; footer needs {footer_top + 15:.1f}. Shorten the text.')

canvas = Canvas(str(OUTPUT), pagesize=(WIDTH, HEIGHT), pageCompression=1, invariant=1)
canvas.setTitle(DATA['title'])
canvas.setAuthor('Kamyar Goudarzi')
canvas.setSubject('A one-page student checklist for reading, analyzing, and discussing cases')
canvas.setFillColor(ACCENT)
canvas.setFont('Helvetica-Bold', 23)
canvas.drawString(MARGIN, HEIGHT - MARGIN - 20, DATA['title'])
subtitle.drawOn(canvas, MARGIN, HEIGHT - MARGIN - 35 - subtitle_height)

y = start_y
for kind, value, height in blocks:
    if kind == 'section':
        y -= 17
        canvas.setFillColor(ACCENT)
        canvas.setFont('Helvetica-Bold', 12)
        canvas.drawString(MARGIN, y, value)
        y -= 9
    else:
        body_height = height - 7
        canvas.setStrokeColor(MUTED)
        canvas.setLineWidth(0.7)
        canvas.rect(MARGIN + 1, y - 10, 8, 8, stroke=1, fill=0)
        value.drawOn(canvas, MARGIN + 20, y - body_height)
        y -= height

canvas.setStrokeColor(RULE)
canvas.setLineWidth(0.6)
canvas.line(MARGIN, footer_top + 8, WIDTH - MARGIN, footer_top + 8)
footer.drawOn(canvas, MARGIN, MARGIN)
canvas.showPage()
canvas.save()
print(f'Created {OUTPUT.relative_to(ROOT)}; 1 page; body 11.5 pt; bottom clearance {last_y - footer_top:.1f} pt.')

# An authored example, separate from each student's private practice notes.
SAMPLE = json.loads((ROOT / 'src/sample-notes.json').read_text())
notes_output = ROOT / 'public/downloads/sample-case-preparation-notes.pdf'
notes_style = ParagraphStyle('sample', parent=styles['body'], fontSize=11, leading=14)
notes_blocks = []
for section in SAMPLE['sections']:
    notes_blocks.append(('section', section['title'], 23))
    for text in section['notes']:
        paragraph = Paragraph(escape(text), notes_style)
        _, height = paragraph.wrap(WIDTH - 2 * MARGIN - 12, HEIGHT)
        notes_blocks.append(('item', paragraph, height + 4))
intro = Paragraph(escape(SAMPLE['intro']), styles['subtitle'])
_, intro_height = intro.wrap(WIDTH - 2 * MARGIN, HEIGHT)
notes_footer = Paragraph(escape(SAMPLE['footer']), styles['footer'])
_, notes_footer_height = notes_footer.wrap(WIDTH - 2 * MARGIN, HEIGHT)
notes_start_y = HEIGHT - MARGIN - 61 - intro_height
notes_last_y = notes_start_y - sum(b[2] for b in notes_blocks)
notes_footer_top = MARGIN + notes_footer_height
if notes_last_y < notes_footer_top + 15:
    raise ValueError(f'Sample notes exceed one page: content ends at {notes_last_y:.1f}; footer needs {notes_footer_top + 15:.1f}. Shorten the copy.')
notes = Canvas(str(notes_output), pagesize=(WIDTH, HEIGHT), pageCompression=1, invariant=1)
notes.setTitle(SAMPLE['title'])
notes.setAuthor('Kamyar Goudarzi')
notes.setSubject('An original worked example of student preparation notes, not an answer key')
notes.setFillColor(ACCENT)
notes.setFont('Helvetica-Bold', 23)
notes.drawString(MARGIN, HEIGHT - MARGIN - 20, SAMPLE['title'])
notes.setFillColor(INK)
notes.setFont('Helvetica', 10.5)
notes.drawString(MARGIN, HEIGHT - MARGIN - 39, SAMPLE['case'])
intro.drawOn(notes, MARGIN, HEIGHT - MARGIN - 48 - intro_height)
y = notes_start_y
for kind, value, height in notes_blocks:
    if kind == 'section':
        y -= 16
        notes.setFillColor(ACCENT)
        notes.setFont('Helvetica-Bold', 11.5)
        notes.drawString(MARGIN, y, value)
        y -= 7
    else:
        notes.setFillColor(MUTED)
        notes.circle(MARGIN + 3, y - 6, 1.4, stroke=0, fill=1)
        value.drawOn(notes, MARGIN + 12, y - (height - 4))
        y -= height
notes.setStrokeColor(RULE)
notes.setLineWidth(0.6)
notes.line(MARGIN, notes_footer_top + 8, WIDTH - MARGIN, notes_footer_top + 8)
notes_footer.drawOn(notes, MARGIN, MARGIN)
notes.showPage()
notes.save()
print(f'Created {notes_output.relative_to(ROOT)}; 1 page; body 11 pt; bottom clearance {notes_last_y - notes_footer_top:.1f} pt.')
