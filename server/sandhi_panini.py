"""Pāṇini / Vedika Sandhi search & viccheda helpers for Yugala Shastra."""
import json
import re
import unicodedata
from urllib.request import Request, urlopen

ENGINE = 'http://127.0.0.1:8085'

_VOWELS = {
    'a': ('अ', ''), 'ā': ('आ', 'ा'), 'aa': ('आ', 'ा'),
    'i': ('इ', 'ि'), 'ī': ('ई', 'ी'), 'ee': ('ई', 'ी'),
    'u': ('उ', 'ु'), 'ū': ('ऊ', 'ू'), 'oo': ('ऊ', 'ू'),
    'ṛ': ('ऋ', 'ृ'), 'ṝ': ('ॠ', 'ॄ'), 'ḷ': ('ऌ', 'ॢ'),
    'e': ('ए', 'े'), 'ai': ('ऐ', 'ै'), 'o': ('ओ', 'ो'), 'au': ('औ', 'ौ'),
}

_CONS = {
    'kh': 'ख', 'gh': 'घ', 'chh': 'छ', 'ch': 'च', 'jh': 'झ',
    'ṭh': 'ठ', 'ḍh': 'ढ', 'th': 'थ', 'dh': 'ध',
    'ph': 'फ', 'bh': 'भ', 'sh': 'श',
    'k': 'क', 'g': 'ग', 'ṅ': 'ङ', 'c': 'च', 'j': 'ज', 'ñ': 'ञ',
    'ṭ': 'ट', 'ḍ': 'ड', 'ṇ': 'ण', 't': 'त', 'd': 'द', 'n': 'न',
    'p': 'प', 'b': 'ब', 'm': 'म', 'y': 'य', 'r': 'र', 'l': 'ल',
    'v': 'व', 'w': 'व', 'ś': 'श', 'ṣ': 'ष', 's': 'स', 'h': 'ह',
}

_VOWEL_KEYS = sorted(_VOWELS.keys(), key=len, reverse=True)
_CONS_KEYS = sorted(_CONS.keys(), key=len, reverse=True)

_DEVA_TO_ASCII = {
    'अ': 'a', 'आ': 'a', 'इ': 'i', 'ई': 'i', 'उ': 'u', 'ऊ': 'u',
    'ऋ': 'r', 'ॠ': 'r', 'ऌ': 'l', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au',
    'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'ृ': 'r', 'ॄ': 'r',
    'ॢ': 'l', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
    'ं': 'm', 'ः': 'h', 'ँ': 'm', 'ऽ': "'", '्': '',
    'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n',
    'च': 'c', 'छ': 'ch', 'ज': 'j', 'झ': 'jh', 'ञ': 'n',
    'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
    'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
    'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
    'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v',
    'श': 's', 'ष': 's', 'स': 's', 'ह': 'h',
}
_DEVA_CONSONANTS = set('कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह')
_DEVA_MATRAS = set('ािीुूृॄॢेैोौ्')


def key(text: str) -> str:
    for before, after in [('श्िच', 'श्चि'), ('क्ित', 'क्ति'), ('श्िव', 'श्वि'), ('त्ित्र', 'त्त्रि')]:
        text = text.replace(before, after)
    return re.sub(
        r'\s+',
        ' ',
        re.sub(r'([a-z])[\u0300-\u036f]+', r'\1', unicodedata.normalize('NFD', text.lower())).replace('sh', 's'),
    ).strip()


def has_devanagari(s: str) -> bool:
    return bool(re.search(r'[\u0900-\u097f]', s))


def iast_to_deva(s: str) -> str:
    s = s.replace('’', 'ऽ').replace("'", 'ऽ').lower().strip()
    out = []
    i = 0
    n = len(s)
    in_cons = False
    while i < n:
        ch = s[i]
        if ch in ('ṁ', 'ṃ'):
            out.append('ं')
            in_cons = False
            i += 1
            continue
        if ch == 'ḥ':
            out.append('ः')
            in_cons = False
            i += 1
            continue
        mv = next((vk for vk in _VOWEL_KEYS if s.startswith(vk, i)), None)
        if mv:
            ind, matra = _VOWELS[mv]
            out.append(matra if in_cons else ind)
            in_cons = False
            i += len(mv)
            continue
        mc = next((ck for ck in _CONS_KEYS if s.startswith(ck, i)), None)
        if mc:
            if in_cons:
                out.append('्')
            out.append(_CONS[mc])
            in_cons = True
            i += len(mc)
            continue
        if in_cons:
            out.append('्')
            in_cons = False
        out.append(ch)
        i += 1
    if in_cons:
        out.append('्')
    return ''.join(out)


def deva_to_ascii(s: str) -> str:
    out = []
    chars = list(s)
    for idx, ch in enumerate(chars):
        nxt = chars[idx + 1] if idx + 1 < len(chars) else ''
        if ch in _DEVA_CONSONANTS:
            out.append(_DEVA_TO_ASCII[ch])
            if nxt not in _DEVA_MATRAS:
                out.append('a')
        elif ch in _DEVA_TO_ASCII:
            out.append(_DEVA_TO_ASCII[ch])
        else:
            out.append(ch)
    return re.sub(r'\s+', ' ', ''.join(out)).strip()


def call_engine(path: str, payload=None, timeout: float = 1.5):
    req = Request(
        ENGINE + path,
        data=None if payload is None else json.dumps(payload, ensure_ascii=False).encode(),
        headers={'Content-Type': 'application/json'},
    )
    with urlopen(req, timeout=timeout) as resp:
        return json.load(resp)


def vedika_sandhi_collide(w1: str, w2: str):
    try:
        res = call_engine('/api/sandhi/collide', {'word1': w1, 'word2': w2}, timeout=1.2)
        if isinstance(res, dict) and res.get('final_form'):
            return res
    except Exception:
        pass
    return None


def _rule_sandhi_join(w1: str, w2: str) -> list[str]:
    """Deterministic Pāṇini vowel/visarga/hal fallback joins when needed."""
    out = []
    if not w1 or not w2:
        return out
    # Visarga + a -> o' (सः + अमन्यत -> सोऽमन्यत)
    if w1.endswith('ः') and w2.startswith('अ'):
        stem = w1[:-1]
        if stem and stem[-1] not in _DEVA_MATRAS:
            out.append(stem + 'ोऽ' + w2[1:])
        elif stem.endswith('ा'):
            out.append(stem[:-1] + 'ा ' + w2)
    # Final म्/ं + vowel/cons
    if w1.endswith('म्') or w1.endswith('ं'):
        stem = w1[:-2] if w1.endswith('म्') else w1[:-1]
        if w2[0] in _VOWELS_DEVA_MAP:
            out.append(stem + 'म' + _VOWELS_DEVA_MAP[w2[0]] + w2[1:])
        out.append(stem + 'ं' + w2)
    # Savarna/Guna/Vriddhi when w1 ends in consonant (a) or ā
    last = w1[-1]
    if last not in _DEVA_MATRAS and last != 'ः' and w2[0] in _A_JOIN:
        out.append(w1 + _A_JOIN[w2[0]] + w2[1:])
    elif last == 'ा' and w2[0] in _A_JOIN:
        out.append(w1[:-1] + _A_JOIN[w2[0]] + w2[1:])
    # Final त् + voiced/vowel (जगत् + ईशः -> जगदीशः)
    if w1.endswith('त्'):
        stem = w1[:-2]
        if w2[0] in _VOWELS_DEVA_MAP:
            out.append(stem + 'द' + _VOWELS_DEVA_MAP[w2[0]] + w2[1:])
        elif w2.startswith('च'):
            out.append(stem + 'च्च' + w2[1:])
        elif w2.startswith('ज'):
            out.append(stem + 'ज्ज' + w2[1:])
    return [x for x in dict.fromkeys(out) if x]


_VOWELS_DEVA_MAP = {
    'अ': '', 'आ': 'ा', 'इ': 'ि', 'ई': 'ी', 'उ': 'ु', 'ऊ': 'ू',
    'ऋ': 'ृ', 'ए': 'े', 'ऐ': 'ै', 'ओ': 'ो', 'औ': 'ौ',
}
_A_JOIN = {
    'अ': 'ा', 'आ': 'ा', 'इ': 'े', 'ई': 'े',
    'उ': 'ो', 'ऊ': 'ो', 'ऋ': 'र्', 'ए': 'ै', 'ऐ': 'ै', 'ओ': 'ौ', 'औ': 'ौ',
}


def forward_sandhi_phrase(words: list[str]) -> tuple[list[str], list[dict]]:
    """Combine adjacent Sanskrit words using Vedika Pāṇini Sandhi + rules."""
    if len(words) < 2:
        return [], []
    # Convert ASCII/IAST words into Devanagari candidates if needed
    deva_words = [w if has_devanagari(w) else iast_to_deva(w) for w in words]
    # Try combining pairs left-to-right (up to 4 words)
    joined_phrases = []
    sutras = []
    cur = deva_words[0]
    for nxt in deva_words[1:4]:
        res = vedika_sandhi_collide(cur, nxt)
        rule_joins = _rule_sandhi_join(cur, nxt)
        merged = None
        if res and res.get('final_form') and ' ' not in res['final_form']:
            merged = res['final_form']
            sutras.append({
                'word1': cur,
                'word2': nxt,
                'result': merged,
                'sutra': res.get('sutra', ''),
                'type': res.get('sandhi_type', 'Sandhi'),
            })
        elif rule_joins:
            merged = rule_joins[0]
            sutras.append({
                'word1': cur,
                'word2': nxt,
                'result': merged,
                'sutra': 'Pāṇini Sandhi rule',
                'type': 'Sandhi',
            })
        if merged:
            joined_phrases.append(merged)
            for alt in rule_joins:
                if alt not in joined_phrases:
                    joined_phrases.append(alt)
            cur = merged
    # Also try joining adjacent pairs directly if >2 words
    if len(deva_words) > 2:
        for i in range(len(deva_words) - 1):
            r = vedika_sandhi_collide(deva_words[i], deva_words[i + 1])
            if r and r.get('final_form') and r['final_form'] not in joined_phrases:
                joined_phrases.append(r['final_form'])
    # Strip trailing visarga/anusvara slightly to match stem hits too
    expanded = []
    for jp in joined_phrases:
        expanded.append(jp)
        if len(jp) >= 4 and jp.endswith(('ः', 'ं', 'म्')):
            expanded.append(jp.rstrip('ःं'))
        asc = deva_to_ascii(jp)
        if len(asc) >= 3:
            expanded.append(asc)
    return list(dict.fromkeys(x for x in expanded if len(x) >= 3)), sutras


def split_sandhi_word(word: str) -> list[tuple[str, str]]:
    """Generate plausible Pāṇini Sandhi-viccheda (left, right) splits for a Devanāgarī word."""
    w = word if has_devanagari(word) else iast_to_deva(word)
    w = w.strip()
    if len(w) < 4:
        return []
    cands: list[tuple[str, str]] = []
    # 1. Avagraha split (सोऽमन्यत -> सः + अमन्यत, कोऽपि -> कः + अपि)
    if 'ऽ' in w:
        idx = w.index('ऽ')
        left_raw, right_raw = w[:idx], w[idx + 1:]
        if left_raw.endswith('ो') and right_raw:
            cands.append((left_raw[:-1] + 'ः', 'अ' + right_raw))
        if left_raw.endswith('े') and right_raw:
            cands.append((left_raw, 'अ' + right_raw))

    # 2. Internal vowel / consonant junction splits (2 <= i <= len-2)
    for i in range(2, len(w) - 1):
        ch = w[i]
        left = w[:i]
        right = w[i + 1:]
        if not right or len(right) < 2:
            continue
        if ch == 'ा':
            cands.extend([(left, 'अ' + right), (left + 'ा', 'अ' + right), (left, 'आ' + right), (left + 'ा', 'आ' + right)])
        elif ch == 'ी':
            cands.extend([(left + 'ि', 'इ' + right), (left + 'ि', 'ई' + right), (left + 'ी', 'ई' + right)])
        elif ch == 'ू':
            cands.extend([(left + 'ु', 'उ' + right), (left + 'ु', 'ऊ' + right)])
        elif ch == 'े':
            cands.extend([(left, 'इ' + right), (left, 'ई' + right), (left + 'ा', 'इ' + right), (left + 'ा', 'ई' + right)])
        elif ch == 'ो':
            cands.extend([(left, 'उ' + right), (left, 'ऊ' + right), (left + 'ा', 'उ' + right), (left + 'ा', 'ऊ' + right), (left + 'ः', right)])
        elif ch == 'ै':
            cands.extend([(left, 'ए' + right), (left + 'ा', 'ए' + right)])
        elif ch == 'ौ':
            cands.extend([(left, 'ओ' + right), (left + 'ा', 'ओ' + right)])
        elif w[i:i + 2] == '्य' and len(left) >= 1 and left[-1] != '्':
            cands.append((left + 'ि', 'अ' + w[i + 2:]))
            cands.append((left + 'ि', 'आ' + w[i + 2:]))
        elif w[i:i + 2] == '्व' and len(left) >= 1 and left[-1] != '्':
            cands.append((left + 'ु', 'अ' + w[i + 2:]))
        elif ch == 'द' and right and right[0] in _DEVA_MATRAS:
            # e.g. जगदीशः -> जगत् + ईशः ; सच्चिदानन्द -> सत् + चित् + आनन्द
            v_map = {'ा': 'आ', 'ि': 'इ', 'ी': 'ई', 'ु': 'उ', 'ू': 'ऊ', 'े': 'ए', 'ो': 'ओ'}
            if right[0] in v_map:
                cands.append((left + 'त्', v_map[right[0]] + right[1:]))
        elif w[i:i + 3] == 'च्च':
            cands.append((left + 'त्', 'च' + w[i + 3:]))
        elif w[i:i + 3] == 'ज्ज':
            cands.append((left + 'त्', 'ज' + w[i + 3:]))
        elif w[i:i + 3] == 'श्च':
            cands.append((left + 'ः', 'च' + w[i + 3:]))

    seen = set()
    uniq = []
    for l, r in cands:
        if len(l) >= 2 and len(r) >= 2 and (l, r) not in seen:
            seen.add((l, r))
            uniq.append((l, r))
    return uniq[:18]


def vowel_fusion_stems(word: str) -> list[str]:
    """
    When searching a vowel-initial word (e.g. उदकम्, ईशः, अपि, एव, आनन्द),
    generate Sandhi-fused stem variants so trigram FTS catches `यथोदकम्`, `सुरेशः`, `चापि`, `तथैव`.
    """
    w = word if has_devanagari(word) else iast_to_deva(word)
    w = w.strip()
    if len(w) < 3:
        return []
    first = w[0]
    rest = w[1:]
    # Strip trailing anusvara/visarga on stem for broader inflection recall
    stems_deva = []
    fusion_map = {
        'अ': ['ा', 'ऽ'],
        'आ': ['ा'],
        'इ': ['े', 'ी', '्य'],
        'ई': ['े', 'ी'],
        'उ': ['ो', 'ू', '्व'],
        'ऊ': ['ो', 'ू'],
        'ऋ': ['र्'],
        'ए': ['ै'],
        'ऐ': ['ै'],
        'ओ': ['ौ'],
    }
    if first in fusion_map:
        base_rest = rest.rstrip('ःं') if len(rest) >= 3 else rest
        for matra in fusion_map[first]:
            if len(matra + base_rest) >= 3:
                stems_deva.append(matra + base_rest)
    # Also for t-initial -> d-initial jastva? No, trigram needs 3 chars; handle common t->d/c words if long
    out = list(dict.fromkeys(stems_deva))
    if not has_devanagari(word):
        # Also include ASCII equivalents matching trigram length >= 3
        asc_orig = key(word)
        asc_map = {
            'u': ['o'],
            'i': ['e'],
            'e': ['ai'],
            'a': ["'a", 'a'],
        }
        if asc_orig and asc_orig[0] in asc_map:
            rest_asc = asc_orig[1:]
            if len(rest_asc) >= 2:
                for rep in asc_map[asc_orig[0]]:
                    cand = rep + rest_asc
                    if len(cand) >= 3 and cand != asc_orig:
                        out.append(cand)
    return list(dict.fromkeys(out))[:6]


def expand_search_query(raw_query: str) -> dict:
    """Build Sandhi-aware search terms + explanation metadata for library search."""
    q = raw_query.strip()
    words = q.split()
    terms: list[str] = []
    sutras: list[dict] = []
    splits_meta: list[dict] = []

    if len(words) >= 2:
        joined, sutras = forward_sandhi_phrase(words)
        terms.extend(joined)
    elif len(words) == 1:
        w = words[0]
        deva_w = w if has_devanagari(w) else iast_to_deva(w)
        if has_devanagari(deva_w) and deva_w != w:
            terms.append(deva_w)
        # 1. Reverse Sandhi Viccheda splits
        cand_splits = split_sandhi_word(deva_w)
        verified_splits = []
        for l, r in cand_splits[:8]:
            res = vedika_sandhi_collide(l, r)
            if res and res.get('final_form') and key(res['final_form']).rstrip('mh') == key(deva_w).rstrip('mh'):
                verified_splits.append((l, r, res.get('sutra', ''), res.get('sandhi_type', 'Sandhi')))
        if not verified_splits and cand_splits:
            # Keep top structural splits (Avagraha / Jastva / common vowel) for phrase lookup
            for l, r in cand_splits[:3]:
                verified_splits.append((l, r, '', 'Sandhi Viccheda'))
        for l, r, sutra, stype in verified_splits[:3]:
            terms.append(f'{l} {r}')
            asc_pair = f'{deva_to_ascii(l)} {deva_to_ascii(r)}'
            if asc_pair.strip():
                terms.append(asc_pair)
            splits_meta.append({'left': l, 'right': r, 'sutra': sutra, 'type': stype})
        # 2. Initial-vowel fusion stems (e.g. उदकम् -> ोदकम् catching यथोदकम्)
        terms.extend(vowel_fusion_stems(w))

    # Normalize & deduplicate excluding original exact key
    orig_k = key(q)
    clean_terms = []
    for t in terms:
        tk = key(t)
        if tk and tk != orig_k and len(tk) >= 3 and tk not in clean_terms:
            clean_terms.append(tk)
    return {
        'terms': clean_terms[:8],
        'sutras': sutras,
        'splits': splits_meta,
    }
