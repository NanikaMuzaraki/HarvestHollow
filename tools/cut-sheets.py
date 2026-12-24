"""Cuts one combined Dreamina screenshot per person (art/portraits-in/<name>/image.png) into page/calm/happy/sad/surprised.png.
The boxes were measured by eye for each picture, (left, top, right, bottom). Page boxes leave out Dreamina's "AI" badge.
    python tools/cut-sheets.py
"""
from pathlib import Path
from PIL import Image
SRC = Path(__file__).resolve().parent.parent / 'art/portraits-in'
def grid(x1, x2, y1, y2):  # 2 x 2: calm happy / sad surprised
    return {'calm': (x1[0], y1[0], x1[1], y1[1]), 'happy': (x2[0], y1[0], x2[1], y1[1]), 'sad': (x1[0], y2[0], x1[1], y2[1]), 'surprised': (x2[0], y2[0], x2[1], y2[1])}
def row(xs, y):            # four in a row, Dreamina's order: calm sad happy surprised
    return {m: (a, y[0], b, y[1]) for m, (a, b) in zip(['calm', 'sad', 'happy', 'surprised'], xs)}
CUTS = {
 'agnes':   ((30, 62, 385, 535),  grid((408, 604), (614, 810), (35, 276), (286, 533))),
 'bram':    ((60, 5, 410, 470),   grid((430, 622), (634, 827), (12, 236), (246, 466))),
 'cassian': ((54, 0, 412, 477),   grid((424, 621), (634, 830), (14, 240), (251, 470))),
 'idris':   ((32, 65, 399, 555),  grid((427, 623), (632, 827), (17, 278), (290, 548))),
 'imani':   ((52, 60, 369, 483),  grid((435, 630), (645, 833), (18, 234), (250, 466))),
 'jasper':  ((72, 60, 379, 470),  grid((428, 624), (634, 830), (14, 236), (247, 463))),
 'kai':     ((22, 70, 403, 578),  grid((424, 623), (638, 838), (39, 295), (309, 568))),
 'lavinia': ((55, 55, 368, 472),  grid((432, 628), (637, 832), (12, 238), (248, 470))),
 'nia':     ((20, 65, 391, 560),  grid((412, 618), (628, 833), (16, 280), (291, 557))),
 'noor':    ((15, 62, 385, 555),  grid((405, 613), (624, 833), (12, 280), (292, 548))),
 'poppy':   ((18, 66, 375, 562),  grid((388, 606), (617, 833), (21, 281), (291, 559))),
 'silas':   ((25, 62, 398, 560),  grid((432, 628), (638, 832), (22, 283), (295, 553))),
 'tobin':   ((20, 65, 391, 560),  grid((418, 620), (630, 832), (15, 280), (290, 552))),
 'ash':     ((302, 10, 557, 336), row([(22, 220), (230, 425), (433, 628), (637, 833)], (344, 554))),
 'elara':   ((272, 0, 535, 350),  row([(5, 205), (213, 412), (420, 620), (628, 830)], (357, 556))),
 'gus':     ((325, 27, 546, 322), row([(27, 215), (232, 420), (437, 625), (640, 828)], (337, 550))),
 'thorne':  ((285, 11, 536, 346), row([(10, 213), (220, 420), (428, 628), (632, 835)], (352, 560))),
 'vesper':  ((278, 1, 522, 326),  row([(8, 208), (214, 412), (418, 612), (618, 815)], (334, 536))),
 'wren':    ((280, 5, 539, 350),  row([(15, 212), (222, 420), (428, 625), (632, 828)], (360, 550))),
}
if __name__ == '__main__':
    for name, (page, faces) in CUTS.items():
        im = Image.open(SRC / name / 'image.png').convert('RGB'); e = 4
        im.crop(page).save(SRC / name / 'page.png')
        for m, (a, b, c, d) in faces.items(): im.crop((a + e, b + e, c - e, d - e)).save(SRC / name / f'{m}.png')
        print(' ', name)
