"""Build and atomically replace the discovery index from published source files."""
import hashlib
import json
import os
from pathlib import Path
import re
import sqlite3
import sys
from html.parser import HTMLParser
from urllib.parse import quote
from library_tools import key

project, archive, output = map(Path, sys.argv[1:4])
output.parent.mkdir(parents=True, exist_ok=True)
stage = output.with_suffix('.building.sqlite')
stage.unlink(missing_ok=True)
db = sqlite3.connect(stage)
db.executescript('CREATE TABLE documents(id INTEGER PRIMARY KEY,url TEXT UNIQUE,title TEXT,text TEXT,kind TEXT,book TEXT,search TEXT); CREATE INDEX kind_index ON documents(kind); CREATE TABLE forms(word TEXT,root TEXT,lakara TEXT,purusha TEXT,vacana TEXT,UNIQUE(word,root,lakara,purusha,vacana)); CREATE INDEX word_index ON forms(word); CREATE TABLE chapters(path TEXT PRIMARY KEY,title TEXT,hash TEXT,verses INTEGER);')
def add(url,title,text,kind,book='',extra_search=''):
    db.execute('INSERT OR IGNORE INTO documents(url,title,text,kind,book,search) VALUES(?,?,?,?,?,?)',(url,title,text,kind,book,key(title+' '+text+' '+extra_search)))
chapters = []
def chapter(path,title,verses,count=None):
    digest = hashlib.sha256(json.dumps(verses, ensure_ascii=False, sort_keys=True).encode()).hexdigest()
    size = len(verses) if count is None else count
    db.execute('INSERT OR REPLACE INTO chapters VALUES(?,?,?,?)',(path,title,digest,size))
    chapters.append((path,title,digest,size))

catalog = json.loads((project/'public/library-catalog.json').read_text())
for item in catalog:
    add(**item)
gita = json.loads((project/'src/data/gita.json').read_text())
for ch in sorted({v['chapter_number'] for v in gita}):
    rows=[v for v in gita if v['chapter_number']==ch]
    chapter('/bhagavad-gita/'+str(ch),'Bhagavad Gītā '+str(ch),rows)
    for v in rows:
        ref=f"{ch}.{v['verse_number']}"
        add('https://book.yugala.org/bhagavad-gita/'+ref.replace('.','/'),'Bhagavad Gītā '+ref,v['text']+'\n'+v.get('transliteration',''),'verse','Bhagavad Gītā')
for meta_rel, verses_rel in [
    ('src/data/lakshmi-tantram.json', 'src/data/lakshmi-tantram-verses.json'),
]:
    book_meta = json.loads((project/meta_rel).read_text())
    book_verses = json.loads((project/verses_rel).read_text())
    for entry in book_meta['chapters']:
        path = f"/{book_meta['id']}/{book_meta['section']['id']}/{entry['id']}"
        title = f"{book_meta['name']} · {book_meta['section']['name']} {entry['id']}"
        records = book_verses[str(entry['id'])]
        chapter(path, title + ' · ' + entry['title'], records)
        for v in records:
            suffix = ' · ' + v['label'] if 'label' in v else f" · Verse {v['num']}"
            add('https://book.yugala.org' + path + '/' + str(v['num']), title + suffix, v['shloka'], 'verse', book_meta['name'])
dhara_folder = project/'src/data/radha-dhara'
dhara = json.loads((dhara_folder/'book.json').read_text())
for entry in dhara['chapters']:
    path = f"/{dhara['id']}/{dhara['section']['id']}/{entry['id']}"
    title = f"{dhara['name']} · {dhara['section']['name']} · Chapter {entry['id']}"
    records = json.loads((dhara_folder/f"chapter-{entry['id']}.json").read_text())
    chapter(path, title + ' · ' + entry['title'], records)
    for passage in records:
        add('https://book.yugala.org' + path + '/' + quote(passage['num']),
            title + ' · ' + passage['label'], passage['shloka'], 'verse', dhara['name'])
manjari_folder = project/'src/data/manjari-works'
for work in json.loads((manjari_folder/'catalog.json').read_text()):
    path = f"/{work['id']}/1/1"
    text = json.loads((manjari_folder/(work['id']+'.json')).read_text())
    chapter(path, work['name'], text['verses'], count=work['numberedCount'])
    for verse in text['verses']:
        add('https://book.yugala.org'+path+'/'+quote(verse['num']),
            work['name']+' · '+verse['label'], verse['shloka'], 'verse', work['name'])

narada_meta_file = project/'src/data/narada-book.json'
narada_verses_file = project/'src/data/narada-book-verses.json'
if narada_meta_file.exists() and narada_verses_file.exists():
    narada_meta = json.loads(narada_meta_file.read_text())
    narada_verses = json.loads(narada_verses_file.read_text())
    book_id = narada_meta.get('id', 'naradiya-samhita')
    book_name = narada_meta.get('name', 'Śrī Nārada Pāñcarātram')
    for ratra in narada_meta.get('ratras', []):
        r_id = str(ratra['id'])
        r_verses = narada_verses.get(r_id, {})
        for ch_meta in ratra.get('chapters', []):
            ch_id = str(ch_meta['id'])
            ch_records = r_verses.get(ch_id, [])
            path = f"/{book_id}/{r_id}/{ch_id}"
            title = f"{book_name} · {ratra['title']} · {ch_meta['title']}"
            chapter(path, title, ch_records)
            for v in ch_records:
                add('https://book.yugala.org' + path + '/' + str(v['num']),
                    f"{book_name} {r_id}.{ch_id}.{v['num']}", v['shloka'], 'verse', book_name)

bv_dirs = [archive/'brahmavaivarta', project/'public/data/brahmavaivarta']
bv_dir = next((d for d in bv_dirs if d.exists()), None)
if bv_dir:
    for file in sorted(bv_dir.glob('khanda_*/adhyaya_*.json')):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/brahmavaivarta-purana/{part}/{ch}'
        label = 'Śrī Brahma-vaivarta Mahāpurāṇa'
        chapter(path, f'{label} {part}.{ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            if text:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {part}.{ch}.{number}', text + '\n' + v.get('transliteration', ''), 'verse', label)

gs_dirs = [archive/'garga', project/'public/data/garga']
gs_dir = next((d for d in gs_dirs if d.exists()), None)
if gs_dir:
    for file in sorted(gs_dir.glob('khanda_*/adhyaya_*.json')):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/garga-samhita/{part}/{ch}'
        label = 'Śrī Garga Saṃhitā'
        chapter(path, f'{label} {part}.{ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            if text:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {part}.{ch}.{number}', text + '\n' + v.get('transliteration', ''), 'verse', label)

np_dirs = [archive/'naradapurana', project/'public/data/naradapurana']
np_dir = next((d for d in np_dirs if d.exists()), None)
if np_dir:
    for file in sorted(np_dir.glob('khanda_*/adhyaya_*.json')):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/narada-purana/{part}/{ch}'
        label = 'Śrī Nāradīya Mahāpurāṇa'
        chapter(path, f'{label} {part}.{ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            if text:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {part}.{ch}.{number}', text + '\n' + v.get('transliteration', ''), 'verse', label)

pp_dirs = [archive/'padma', project/'public/data/padma']
pp_dir = next((d for d in pp_dirs if d.exists()), None)
if pp_dir:
    for file in sorted(pp_dir.glob('khanda_*/adhyaya_*.json')):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/padma-purana/{part}/{ch}'
        label = 'Śrī Padma Mahāpurāṇa'
        chapter(path, f'{label} {part}.{ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            if text:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {part}.{ch}.{number}', text + '\n' + v.get('transliteration', ''), 'verse', label)

vp_dirs = [archive/'vishnupurana', project/'public/data/vishnupurana']
vp_dir = next((d for d in vp_dirs if d.exists()), None)
if vp_dir:
    for file in sorted(vp_dir.glob('khanda_*/adhyaya_*.json')):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/visnu-purana/{part}/{ch}'
        label = 'Śrī Viṣṇu Mahāpurāṇam'
        chapter(path, f'{label} {part}.{ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            if text:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {part}.{ch}.{number}', text + '\n' + v.get('transliteration', ''), 'verse', label)

vd_dirs = [archive/'vishnudharma', project/'public/data/vishnudharma']
vd_dir = next((d for d in vd_dirs if d.exists()), None)
if vd_dir:
    for file in sorted(vd_dir.glob('khanda_*/adhyaya_*.json')):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/vishnudharma/{part}/{ch}'
        label = 'Śrī Viṣṇudharmāḥ'
        chapter(path, f'{label} {part}.{ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            if text:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {part}.{ch}.{number}', text + '\n' + v.get('transliteration', ''), 'verse', label)

bp_dirs = [archive/'brahma_purana', project/'public/data/brahma_purana']
bp_dir = next((d for d in bp_dirs if d.exists()), None)
if bp_dir:
    for file in sorted(bp_dir.glob('khanda_*/adhyaya_*.json')):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/brahma-purana/{part}/{ch}'
        label = 'Śrī Brahma Mahāpurāṇam'
        chapter(path, f'{label} {part}.{ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            if text:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {part}.{ch}.{number}', text + '\n' + v.get('transliteration', ''), 'verse', label)

mp_dirs = [archive/'matsya_purana', project/'public/data/matsya_purana']
mp_dir = next((d for d in mp_dirs if d.exists()), None)
if mp_dir:
    for file in sorted(mp_dir.glob('khanda_*/adhyaya_*.json')):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/matsya-purana/{part}/{ch}'
        label = 'Śrī Matsya Mahāpurāṇam'
        chapter(path, f'{label} {part}.{ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            if text:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {part}.{ch}.{number}', text + '\n' + v.get('transliteration', ''), 'verse', label)

# Full two-part Śrī Vāyu Mahāpurāṇam (406 chapters: Pūrvārdha 112 + Uttarārdha 294)
vayu_dirs = [archive/'vayu_purana', project/'public/data/vayu_purana']
vayu_dir = next((d for d in vayu_dirs if d.exists()), None)
if vayu_dir:
    for file in sorted(vayu_dir.glob('khanda_*/adhyaya_*.json')):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/vayu-purana/{part}/{ch}'
        label = 'Śrī Vāyu Mahāpurāṇam'
        chapter(path, f'{label} {part}.{ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            if text:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {part}.{ch}.{number}', text + '\n' + v.get('transliteration', ''), 'verse', label)

# Full three-part Śrī Brahmāṇḍa Mahāpurāṇam (162 chapters: Pūrva 38 + Madhya 74 + Uttara 50)
bnd_dirs = [archive/'brahmanda_purana', project/'public/data/brahmanda_purana']
bnd_dir = next((d for d in bnd_dirs if d.exists()), None)
if bnd_dir:
    for file in sorted(bnd_dir.glob('khanda_*/adhyaya_*.json')):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/brahmanda-purana/{part}/{ch}'
        label = 'Śrī Brahmāṇḍa Mahāpurāṇam'
        chapter(path, f'{label} {part}.{ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            if text:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {part}.{ch}.{number}', text + '\n' + v.get('transliteration', ''), 'verse', label)

# Full Śrīmad Devī Bhāgavatam Mahāpurāṇam (12 Skandhas + Māhātmyam = 323 chapters)
dbp_dirs = [archive/'devi_bhagavatam', project/'public/data/devi_bhagavatam']
dbp_dir = next((d for d in dbp_dirs if d.exists()), None)
if dbp_dir:
    for file in sorted(dbp_dir.glob('khanda_*/adhyaya_*.json')):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/devi-bhagavatam/{part}/{ch}'
        label = 'Śrīmad Devī Bhāgavatam Mahāpurāṇam'
        chapter(path, f'{label} {part}.{ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            if text:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {part}.{ch}.{number}', text + '\n' + v.get('transliteration', ''), 'verse', label)

# Full Śrī Śiva Mahāpurāṇam (7 canonical Saṃhitās + Māhātmyam = 464 chapters)
shv_dirs = [archive/'shiva_purana', project/'public/data/shiva_purana']
shv_dir = next((d for d in shv_dirs if d.exists()), None)
if shv_dir:
    for file in sorted(shv_dir.glob('khanda_*/adhyaya_*.json')):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/shiva-purana/{part}/{ch}'
        label = 'Śrī Śiva Mahāpurāṇam'
        chapter(path, f'{label} {part}.{ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            if text:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {part}.{ch}.{number}', text + '\n' + v.get('transliteration', ''), 'verse', label)

# Full Śrī Liṅga Mahāpurāṇam (Pūrvabhāga + Uttarabhāga = 163 chapters)
lng_dirs = [archive/'linga_purana', project/'public/data/linga_purana']
lng_dir = next((d for d in lng_dirs if d.exists()), None)
if lng_dir:
    for file in sorted(lng_dir.glob('khanda_*/adhyaya_*.json')):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/linga-purana/{part}/{ch}'
        label = 'Śrī Liṅga Mahāpurāṇam'
        chapter(path, f'{label} {part}.{ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            if text:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {part}.{ch}.{number}', text + '\n' + v.get('transliteration', ''), 'verse', label)

# Full Śrī Mārkaṇḍeya Mahāpurāṇam (134 chapters incl. Durgā Saptaśatī 81–93)
mkp_dirs = [archive/'markandeya_purana', project/'public/data/markandeya_purana']
mkp_dir = next((d for d in mkp_dirs if d.exists()), None)
if mkp_dir:
    for file in sorted(mkp_dir.glob('khanda_*/adhyaya_*.json')):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/markandeya-purana/{part}/{ch}'
        label = 'Śrī Mārkaṇḍeya Mahāpurāṇam'
        chapter(path, f'{label} {part}.{ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            if text:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {part}.{ch}.{number}', text + '\n' + v.get('transliteration', ''), 'verse', label)

# Full Śrī Agni Mahāpurāṇam (383 canonical Agni-Vasiṣṭha chapters matching Nārada Purāṇa 1.99)
agp_dirs = [archive/'agni_purana', project/'public/data/agni_purana']
agp_dir = next((d for d in agp_dirs if d.exists()), None)
if agp_dir:
    for file in sorted(agp_dir.glob('khanda_*/adhyaya_*.json'), key=lambda p: (int(p.parent.name.split('_')[-1]), int(p.stem.split('_')[-1]))):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/agni-purana/{part}/{ch}'
        label = 'Śrī Agni Mahāpurāṇam'
        chapter(path, f'{label} {part}.{ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            if text:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {part}.{ch}.{number}', text + '\n' + v.get('transliteration', ''), 'verse', label)

# Stotram Library (all 33 prayers moved from yugala.org/stotram)
stotram_dir = next((d for d in [project/'public/data/stotram', archive/'stotram'] if d.exists()), None)
if stotram_dir and (stotram_dir / 'catalog.json').exists():
    scat = json.loads((stotram_dir / 'catalog.json').read_text())
    for meta in scat.get('prayers', []):
        pfile = stotram_dir / 'prayers' / f"{meta['id']}.json"
        if not pfile.exists():
            continue
        detail = json.loads(pfile.read_text())
        path = f"/stotram/{detail['id']}"
        label = f"{detail['titleTranslit']} ({detail['titleSanskrit']})"
        norm_rows = [
            {
                'verse': str(v.get('num', i + 1)),
                'text': v.get('sanskrit', ''),
                'transliteration': v.get('transliteration', ''),
            }
            for i, v in enumerate(detail.get('verses', []))
            if v.get('sanskrit')
        ]
        chapter(path, label, norm_rows)
        for i, v in enumerate(detail.get('verses', [])):
            sa = (v.get('sanskrit') or '').strip()
            if not sa:
                continue
            num = str(v.get('num', i + 1)).strip()
            anchor = 'verse-' + re.sub(r'[^\w.-]+', '-', num)
            body_text = '\n'.join(x for x in [sa, v.get('transliteration', ''), v.get('translation', '')] if x)
            add(f"https://book.yugala.org{path}#{quote(anchor)}",
                f"{detail['titleTranslit']} {num}", body_text, 'verse', 'Stotram Library')

# Additional live archive books (Ṛgveda Saṃhitā, Īśāvāsya, Kaṭha, Upadeśāmṛta)
for folder, slug, label in [
    ('rgveda', 'rgveda-sakala', 'Ṛgveda Saṃhitā'),
    ('isavasya', 'isavasya-up', 'Īśāvāsya Upaniṣad'),
    ('katha', 'katha-up', 'Kaṭha Upaniṣad'),
    ('upadesamrta', 'upadesamrta', 'Śrī Upadeśāmṛta'),
]:
    extra_dir = next((d for d in [archive/folder, project/'public/data'/folder] if d.exists()), None)
    if not extra_dir:
        continue
    for file in sorted(extra_dir.glob('khanda_*/adhyaya_*.json')):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/{slug}/{part}/{ch}'
        chapter(path, f'{label} {part}.{ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            if text:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {part}.{ch}.{number}', text + '\n' + v.get('transliteration', ''), 'verse', label)

am_dirs = [archive/'ananga_manjari', project/'public/data/ananga_manjari']
am_dir = next((d for d in am_dirs if d.exists()), None)
if am_dir:
    for file in sorted(am_dir.glob('khanda_*/adhyaya_*.json')):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/ananga-manjari-samputika/{part}/{ch}'
        label = 'Śrī-Śrī Anaṅga-Mañjarī-Sampuṭikā'
        chapter(path, f'{label} · Laharī {ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            beng = v.get('bengali', '')
            if text:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {part}.{ch}.{number}',
                    text + ('\n' + beng if beng else '') + '\n' + v.get('transliteration', ''),
                    'verse', label)

ks_dirs = [archive/'kalisantaranopanisad', project/'public/data/kalisantaranopanisad']
ks_dir = next((d for d in ks_dirs if d.exists()), None)
if ks_dir:
    for file in sorted(ks_dir.glob('khanda_*/adhyaya_*.json')):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/kalisantaranopanisad/{part}/{ch}'
        label = 'Śrī Kalisantaraṇopaniṣad'
        chapter(path, f'{label} · {part}.{ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            if text:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {part}.{ch}.{number}',
                    text + '\n' + v.get('transliteration', ''),
                    'verse', label)

cc_dirs = [archive/'caitanya_caritamrta', project/'public/data/caitanya_caritamrta']
cc_dir = next((d for d in cc_dirs if d.exists()), None)
if cc_dir:
    for file in sorted(cc_dir.glob('khanda_*/adhyaya_*.json')):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/caitanya-caritamrta/{part}/{ch}'
        label = 'Śrī Caitanya-caritāmṛta'
        chapter(path, f'{label} {part}.{ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            beng = v.get('bengali', '')
            if text or beng:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {part}.{ch}.{number}',
                    text + ('\n' + beng if beng else '') + '\n' + v.get('transliteration', ''),
                    'verse', label)

bs_dirs = [archive/'brahma_samhita', project/'public/data/brahma_samhita']
bs_dir = next((d for d in bs_dirs if d.exists()), None)
if bs_dir:
    for file in sorted(bs_dir.glob('khanda_*/adhyaya_*.json')):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/brahma-samhita/{part}/{ch}'
        label = 'Śrī Brahma-saṃhitā'
        chapter(path, f'{label} {part}.{ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            if text:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {part}.{ch}.{number}',
                    text + '\n' + v.get('transliteration', ''),
                    'verse', label)

gg_dirs = [archive/'gita_govinda', project/'public/data/gita_govinda']
gg_dir = next((d for d in gg_dirs if d.exists()), None)
if gg_dir:
    for file in sorted(gg_dir.glob('khanda_*/adhyaya_*.json')):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/gita-govinda/{part}/{ch}'
        label = 'Śrī Gīta-govinda'
        chapter(path, f'{label} Sarga {ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            if text:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {ch}.{number}',
                    text + '\n' + v.get('transliteration', ''),
                    'verse', label)

mm_dirs = [archive/'madhava_mahotsava', project/'public/data/madhava_mahotsava']
mm_dir = next((d for d in mm_dirs if d.exists()), None)
if mm_dir:
    for file in sorted(mm_dir.glob('khanda_*/adhyaya_*.json')):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/madhava-mahotsava/{part}/{ch}'
        label = 'Śrī Mādhava-mahotsavam'
        chapter(path, f'{label} Ullāsa {ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            if text:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {ch}.{number}',
                    text + '\n' + v.get('transliteration', ''),
                    'verse', label)

lm_dirs = [archive/'lalita_madhava', project/'public/data/lalita_madhava']
lm_dir = next((d for d in lm_dirs if d.exists()), None)
if lm_dir:
    for file in sorted(lm_dir.glob('khanda_*/adhyaya_*.json')):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/lalita-madhava/{part}/{ch}'
        label = 'Śrī Lalita-mādhava Nāṭakam'
        chapter(path, f'{label} Aṅka {ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            if text:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {ch}.{number}',
                    text + '\n' + v.get('transliteration', ''),
                    'verse', label)

for data_folder, slug, label, unit_label in [
    ('meera_sudha_sindhu', 'meera-sudha-sindhu', 'Mīrā-Sudhā-Sindhu', 'Vibhāga'),
    ('meera_brihat_padavali_1', 'meera-brihat-padavali-1', 'Mīrā Bṛhat Padāvalī (Part 1)', 'Śataka'),
    ('meera_brihat_padavali_2', 'meera-brihat-padavali-2', 'Mīrā Bṛhat Padāvalī (Part 2)', 'Section'),
]:
    m_dir = next((d for d in [archive/data_folder, project/'public/data'/data_folder] if d.exists()), None)
    if not m_dir:
        continue
    for file in sorted(m_dir.glob('khanda_*/adhyaya_*.json'), key=lambda p: int(p.stem.split('_')[-1])):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/{slug}/{part}/{ch}'
        chapter(path, f'{label} {unit_label} {ch}', rows)
        for i, v in enumerate(rows):
            gp = int(v.get('globalPada', 0))
            p_slug = v.get('padaSlug') or (f'pada-{gp:04d}' if gp else str(v.get('verse', i + 1)))
            text = v.get('text', '')
            if text:
                title_meta = ' · '.join(x for x in [v.get('incipit', ''), v.get('ragaIast') or v.get('bhavaIast', '')] if x)
                add('https://book.yugala.org/' + slug + '/' + quote(p_slug),
                    f'{label} Pada {gp or (i + 1)}' + (f' — {title_meta}' if title_meta else ''),
                    text + '\n' + v.get('transliteration', ''),
                    'verse', label, v.get('searchKeywords', ''))

ram_dirs = [archive/'ramayana', project/'public/data/ramayana']
ram_dir = next((d for d in ram_dirs if d.exists()), None)
if ram_dir:
    for file in sorted(ram_dir.glob('khanda_*/adhyaya_*.json')):
        part = int(file.parent.name.split('_')[-1])
        ch = int(file.stem.split('_')[-1])
        data = json.loads(file.read_text())
        rows = data.get('verses', [])
        path = f'/ramayana/{part}/{ch}'
        label = 'Śrīmad Vālmīki Rāmāyaṇa'
        chapter(path, f'{label} {part}.{ch}', rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse', i + 1))
            seen[number] = seen.get(number, 0) + 1
            vid = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('text', '')
            if text:
                add('https://book.yugala.org' + path + '/' + quote(vid),
                    f'{label} {part}.{ch}.{number}',
                    text + '\n' + v.get('transliteration', ''),
                    'verse', label)

for folder,book,label in [('mahabharata','mahabharata','Mahābhārata'),('bhagavatam','srimad-bhagavatam','Bhāgavatam')]:
    hv_slugs = {1: 'harivamsha-parva', 2: 'vishnu-parva', 3: 'bhavishya-parva'}
    for file in sorted((archive/folder).glob('*/adhyaya_*.json')):
        parent_name = file.parent.name
        part = int(parent_name.split('_')[-1]); ch = int(file.stem.split('_')[-1])
        rows = json.loads(file.read_text()).get('verses',[])
        if folder == 'mahabharata' and parent_name.startswith('harivamsha_'):
            path = f'/mahabharata/harivamsha/{hv_slugs[part]}/{ch}'
            ch_title = f'Harivaṃśaparva {part}.{ch}'
            v_prefix = f'Harivaṃśaparva {part}.{ch}'
            v_book = 'Harivaṃśaparva'
        else:
            path = f'/{book}/{part}/{ch}'
            ch_title = f'{label} {part}.{ch}'
            v_prefix = f'{label} {part}.{ch}'
            v_book = label
        chapter(path, ch_title, rows)
        seen = {}
        for i, v in enumerate(rows):
            number = str(v.get('verse_number', v.get('verse', i+1)))
            seen[number] = seen.get(number, 0) + 1
            id = number if seen[number] == 1 else number + '~' + str(seen[number])
            text = v.get('sanskrit', v.get('text', ''))
            if text: add('https://book.yugala.org' + path + '/' + quote(id), f'{v_prefix}.{number}', text + '\n' + v.get('transliteration', ''), 'verse', v_book)
class TextOnly(HTMLParser):
    def __init__(self): super().__init__(); self.parts=[]
    def handle_data(self, data): self.parts.append(data)
research=project/'public/research-catalog.json' 
if research.exists():
    for item in json.loads(research.read_text()):
        parser=TextOnly(); parser.feed(item['text']); item['text']=' '.join(parser.parts)
        add(**item)
previous={}
if output.exists():
    with sqlite3.connect(output) as old:
        previous={r[0]:r[2] for r in old.execute('SELECT * FROM chapters')}
        for row in old.execute('SELECT * FROM forms'): db.execute('INSERT OR IGNORE INTO forms VALUES(?,?,?,?,?)',row)
# Initial publication records the actual import date, not historical chapter publication dates.
from datetime import datetime, timezone
now=datetime.now(timezone.utc).isoformat()
changes=[]
for path,title,digest,count in chapters:
    if count and previous.get(path)!=digest:
        changes.append({'path':path,'title':title,'date':now,'type':'updated' if path in previous else ('added' if previous else 'indexed'),'verses':count})
# Group multi-chapter imports (>= 3 chapters for same book root) into one concise book-level entry
# so large texts (e.g. Ramayana 534 sargas) don't evict earlier publications from the 500-item feed.
grouped_changes=[]
by_book={}
for c in changes:
    slug = c['path'].strip('/').split('/')[0]
    by_book.setdefault(slug, []).append(c)
for slug, items in by_book.items():
    if len(items) >= 3:
        book_label = re.sub(r'\s+\d+(?:\.\d+)*$', '', re.sub(r'\s+Sarga\s+\d+$', '', items[0]['title'])).strip()
        grouped_changes.append({
            'path': '/' + slug,
            'title': f'{book_label} ({len(items)} chapters)',
            'date': now,
            'type': items[0]['type'],
            'verses': sum(x['verses'] for x in items),
        })
    else:
        grouped_changes.extend(items)
old_feed=project/'public/library-updates.json'
feed=json.loads(old_feed.read_text()) if old_feed.exists() else []
if grouped_changes:
    seen_new = {(x['path'], x['type']) for x in grouped_changes}
    feed = (grouped_changes + [x for x in feed if (x['path'], x['type']) not in seen_new])[:500]
    feed_json = json.dumps(feed, ensure_ascii=False, indent=2)
    old_feed.write_text(feed_json)
    live_feed = Path('/var/www/book.yugala.org/library-updates.json')
    if live_feed.parent.exists():
        try:
            live_feed.write_text(feed_json)
        except OSError:
            pass
db.execute('CREATE INDEX IF NOT EXISTS doc_book_kind ON documents(book, kind);')
db.execute('CREATE INDEX IF NOT EXISTS doc_search_kind ON documents(kind, search);')
try:
    db.execute("CREATE VIRTUAL TABLE IF NOT EXISTS documents_fts USING fts5(url UNINDEXED, title, text, kind UNINDEXED, book, search, tokenize='trigram');")
    db.execute("INSERT INTO documents_fts(rowid, url, title, text, kind, book, search) SELECT id, url, title, text, kind, book, search FROM documents;")
except Exception as e:
    print('FTS5 table notice:', e)
db.commit()
print('Indexed',db.execute('SELECT count(*) FROM documents').fetchone()[0],'documents;',len(chapters),'chapters')
db.close()
os.replace(stage,output)
