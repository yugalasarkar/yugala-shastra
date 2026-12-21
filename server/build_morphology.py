"""Index successful Vedika derivations, retaining every engine analysis of a form."""
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import sqlite3
import sys
import unicodedata
from library_tools import engine

destination, root_database = sys.argv[1:3]
with sqlite3.connect('file:'+root_database+'?mode=ro',uri=True) as source:
    roots=[row[0] for row in source.execute('SELECT DISTINCT dhatu_shuddha FROM dhatus')]
# The reverse index covers the supported present, past, future, imperative and optative forms.
persons=['प्रथमपुरुषः','मध्यमपुरुषः','उत्तमपुरुषः']
numbers=['एकवचनम्','द्विवचनम्','बहुवचनम्']
lakaras=['लट्','लङ्','लृट्','लोट्','विधिलिङ्']
tasks=[(root,lakara,person,number) for root in roots for lakara in lakaras for person in persons for number in numbers]
def derive(task):
    root,lakara,person,number=task
    try:
        data=engine('/api/prakriya/derive',dict(dhatu=root,lakara=lakara,purusha=person,vacana=number))
        word=data.get('final_form','')
        if data.get('status')=='success' and word and '+' not in word and data.get('steps'):
            return (unicodedata.normalize('NFC',word),*task)
    except Exception:
        return None
with sqlite3.connect(destination,timeout=30) as db, ThreadPoolExecutor(max_workers=2) as pool:
    count=0
    for i,result in enumerate(pool.map(derive,tasks)):
        if result: db.execute('INSERT OR IGNORE INTO forms VALUES(?,?,?,?,?)',result);count+=1
        if (i+1)%1000==0:db.commit();print('Processed',i+1,'/',len(tasks),'; successful',count,flush=True)
    db.commit()
    print('Reverse forms',db.execute('SELECT count(*) FROM forms').fetchone()[0],flush=True)
