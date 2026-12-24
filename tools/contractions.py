"""Makes the people of Hollow talk like people: "I do not" becomes "I don't", "it is" becomes "it's".
Only inside single-quoted strings in the data files, and never for the ones who talk formally on purpose (FORMAL).
"Be" forms are only shortened when a word follows, so "I know who you are." stays as it is. Safe to run twice.
    python tools/contractions.py
"""
import re
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
FILES = [f'src/data/{f}.js' for f in ['village', 'folk', 'newcomers', 'arrivals', 'story', 'banter']] + ['src/cutscene.js']
FORMAL = {'cassian', 'lavinia', 'ash', 'thorne'}
MOODS = 'calm|happy|sad|surprised'
PEOPLE = set('hazel rowan mira theo finn clara luna jasper agnes silas cassian vesper kai poppy noor ash gus bram nia imani lavinia idris tobin elara wren thorne'.split())
W = r"(?= [a-z])"  # a lower-case word follows
NEG = [('do not', "don't"), ('does not', "doesn't"), ('did not', "didn't"), ('is not', "isn't"), ('are not', "aren't"), ('was not', "wasn't"),
       ('were not', "weren't"), ('has not', "hasn't"), ('have not', "haven't"), ('had not', "hadn't"), ('will not', "won't"), ('would not', "wouldn't"),
       ('could not', "couldn't"), ('should not', "shouldn't"), ('cannot', "can't")]
DONE = r"(been|never|always|just|got|seen|done|made|put|told|had|known|found|written|taken|given|kept|left|lost|heard|read|stopped|decided|brought|started|counted|paid|tried|missed|waited|wanted|asked|ever|only|already|said)\b"
RULES = [(r"\bI am" + W, "I'm"), (r"\b([Ii]t|[Tt]hat|[Tt]here|[Ww]hat|[Hh]e|[Ss]he|[Ww]ho|Here|Where) is" + W, r"\1's"),
         (r"\b([Yy]ou|[Ww]e|[Tt]hey) are" + W, r"\1're"), (r"\b(I|[Yy]ou|[Ww]e|[Tt]hey|[Ss]he|[Hh]e) will" + W, r"\1'll"), (r"\bI would" + W, "I'd"),
         (r"\b(I|[Yy]ou|[Ww]e|[Tt]hey) have (?=" + DONE + ")", r"\1've ")]
for a, b in NEG: RULES.insert(0, (r"\b" + a + r"\b", b)); RULES.insert(0, (r"\b" + a[0].upper() + a[1:] + r"\b", b[0].upper() + b[1:]))
KEEP = [("There's now.", "There is now.")]                    # where the long form is the point
def talk(t):
    for a, b in RULES: t = re.sub(a, b, t)
    for a, b in KEEP: t = t.replace(a, b)
    return t
LIT = re.compile(r"'((?:\\.|[^'\\])*)'|`((?:\\.|[^`\\])*)`")
def fix_line(line, who):
    out, pos = [], 0
    m0 = re.match(r'^  (\w+): ', line); m0 = m0 if m0 and m0.group(1) in PEOPLE else None; who = m0.group(1) if m0 else who
    for m in LIT.finditer(line):
        before = line[pos:m.start()]
        for k in re.finditer(r"(\w+): |\['(\w+)', '(?:" + MOODS + r")'|who: '(\w+)'", before):
            w = k.group(1) or k.group(2) or k.group(3)
            if w in PEOPLE: who = w
        if m.group(1) in PEOPLE: who = m.group(1)                                         # ['lavinia', 'calm', '...']: the name says who talks
        tick = m.group(1) is None; body = m.group(2) if tick else m.group(1); q = '`' if tick else "'"
        if who not in FORMAL and ' ' in body: body = talk(body) if tick else talk(body.replace("\\'", "'")).replace("'", "\\'")
        out += [before, q + body + q]; pos = m.end()
    out.append(line[pos:]); return ''.join(out), (m0.group(1) if m0 else who)
n = 0
for f in FILES:
    p = ROOT / f
    if not p.exists(): continue
    s = p.read_text(encoding='utf8'); who = None; lines = []
    for line in s.split('\n'):
        new, who = fix_line(line, who); n += new != line; lines.append(new)
    p.write_text('\n'.join(lines), encoding='utf8')
print(n, 'lines changed')
