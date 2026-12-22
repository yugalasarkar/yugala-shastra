"""Smart Sanskrit sacred-name expansion, false-positive filtering, and cached verification index."""
from __future__ import annotations

import re
import sqlite3
import threading
import unicodedata
from collections import Counter
from typing import Any

# Canonical forms normalized to lowercase ASCII without diacritics for query detection.
_RADHA_TRIGGERS = {
    'radha', 'radhe', 'radhika', 'radhike', 'radharani', 'radha rani',
    'sri radha', 'shri radha', 'sri radha rani', 'shri radha rani',
    'srimati radha', 'sri radhika', 'shri radhika', 'radhakrsna',
    'radhakrishna', 'radha krishna', 'radha krsna', 'radhamadhava',
    'radha madhava', 'radharamana', 'radhakanta', 'radhavallabha',
    'radheya', 'radhaya', 'radhayai', 'radhayah', 'radhayam', 'radham',
    'radhikaya', 'radhikayai', 'radhikayah', 'radhikayam', 'radhikam',
    'vrsabhanuja', 'vrishabhanuja', 'vrsabhanunandini', 'vrishabhanunandini',
    'vrsabhanusuta', 'vrishabhanusuta', 'kirtidanandini', 'kirtidasuta',
    'gandharva', 'gandharvika', 'rasesvari', 'raseswari', 'vrndavanesvari',
    'vrindavaneshwari', 'vrajesvari', 'brajesvari', 'ladili', 'sriji',
    'राधा', 'राधे', 'राधिका', 'राधिके', 'राधारानी', 'राधा रानी',
    'श्रीराधा', 'श्री राधा', 'श्रीराधारानी', 'श्री राधा रानी',
    'श्रीमती राधा', 'श्रीमतीराधा', 'श्रीराधिका', 'श्री राधिका',
    'राधां', 'राधाम्', 'राधया', 'राधायै', 'राधायाः', 'राधायां', 'राधायाम्',
    'राधिकां', 'राधिकाम्', 'राधिकया', 'राधिकायै', 'राधिकायाः', 'राधिकायां', 'राधिकायाम्',
    'राधाकृष्ण', 'राधामाधव', 'राधारमण', 'राधाकान्त', 'राधावल्लभ',
    'वृषभानुजा', 'वृषभानुनन्दिनी', 'वृषभानुसुता', 'कीर्तिदानन्दिनी', 'कीर्तिदासुता',
    'रासेश्वरी', 'वृन्दावनेश्वरी', 'व्रजेश्वरी', 'ब्रजेश्वरी', 'लाडिली', 'श्रीजी',
    'राधेय',
}

# Explicit false-positive roots / prefixed stems disclosed transparently in the UI & exports.
EXCLUDED_FALSE_POSITIVE_STEMS = [
    'अपराध', 'ापराध', 'ोऽपराध', 'ऽपराध', 'निरपराध', 'सापराध',
    'आराध', 'आराधन', 'आराधना', 'आराध्य', 'आराधित', 'आराधय',
    'प्राराध', 'समाराध', 'समुपाराध', 'उपाराध', 'अराध',
    'अनुराध', 'अनुराधा', 'विराध', 'उपराध', 'संराध', 'प्रराध',
    'प्राधान', 'प्राधान्य', 'प्राधानिक', 'प्रधाना',
    'आधार', 'निराधार', 'धराधार', 'आधान', 'पुनराधान',
    'अधिकार', 'ाधिकार',
    'राध्नोति', 'राद्ध', 'अराद्ध', 'संराद्ध',
]

# Prefixes that turn राध into unrelated verbs/nouns (worship, offense, nakṣatra, pradhāna, ādhāra, adhikāra).
# Also matches sandhi-merged trailing ा/ऽ/ो before पराध, धार, धान, धिकार, राधन!
_NEG_PREFIX_RE = re.compile(
    r'(?:'
    r'अप|निरप|साप|आ|प्रा|समा|उप|अनु|वि|अ|निरा|दुरा|सं|प्र|परा|समुप|सारा|'
    r'तदारा|देवारा|शिवारा|हरिआ|विष्ण्वारा|कृष्णारा|ब्रह्मारा|पित्रारा|गुर्वारा|सुरारा|नरा|'
    r'[\u0900-\u097F]ाप|ोऽप|ऽप|'        # sandhi-merged X + अपराध (केनापराधेन, सोऽपराधः, विनाऽपराधेन)
    r'[\u0900-\u097F]ाध(?:ा|े)?|'       # never match mid-word Xाधा unless caught below (handled carefully)
    r'प्र'
    r')[\u200c\u200d]*$'
)
# Explicit substring patterns inside a single Sanskrit word that are ALWAYS false positives (never Rādhā!)
_FP_WORD_SUBSTRINGS_DEVA = (
    'प्राधान', 'प्रधाने', 'प्राधाने',
    'पराध', 'अपराध', 'ापराध', 'ोऽपराध', 'ऽपराध', 'निरपराध', 'सापराध',
    'आराध', 'प्राराध', 'समाराध', 'समुपाराध', 'उपाराध', 'ाराधना', 'ाराधन', 'ाराध्य', 'ाराधित', 'ाराधय',
    'निराधार', 'आधार', 'ेराधार', 'पुनराधान', 'ाधान', 'धराधार', 'राधारता',
    'मदिराधार', 'मधुराधार', 'सुराधार', 'निराधायां', 'निराधायाम्', 'कृष्णप्रियावह',
    'अधिकार', 'ाधिकार', 'अधिकारे', 'ाधिकारे',
    'नुराध', 'अनुराधा', 'अनुराध', 'विराध', 'उपराध', 'दुराध', 'नराध', 'पुराध', 'स्वाराध',
    'अन्तराधा', 'तत्राधा', 'अत्राधा', 'यत्राधा', 'परस्पराधिक', 'तत्राधिक', 'अत्राधिक', 'यत्राधिक', 'सर्वत्राधिक', 'उत्तराधिक',
    'राध्नो', 'राद्ध', 'अराद्ध', 'संराद्ध',
    'अभिराध', 'समाधान', 'व्याधान', 'अवधान', 'निधान', 'विधान', 'सन्धान', 'प्रणिधान', 'उपाधान',
)
_NEG_PREFIX_EXACT_RE = re.compile(
    r'(?:अप|निरप|साप|आ|प्रा|समा|उप|अनु|वि|अ|निरा|दुरा|सं|प्र|परा|समुप|सारा|'
    r'तदारा|देवारा|शिवारा|हरिआ|विष्ण्वारा|कृष्णारा|ब्रह्मारा|पित्रारा|गुर्वारा|सुरारा|नरा|'
    r'ाप|ोऽप|ऽप)[\u200c\u200d]*$'
)
# True non-excluded substrings that DO refer to Śrī Rādhā (even if e.g. राधाधराधार contains धराधार!)
_RADHA_OVERRIDE_DEVA = ('राधाधरा', 'श्रीराधा', 'राधाकृष्ण', 'राधामाधव', 'राधारमण', 'राधावल्लभ', 'राधाविलास')
_FP_TAIL_DEVA_RE = re.compile(
    r'^राध(?:ार(?:ं|ः|ो|े|ा|स्य|ेण|ेभ्यः|ाणाम्|ात्|ान्|भूत)?$|ान(?:ं|म्|स्य|ेन)?$|िक(?:ार|ारे|ारा|ारी))'
)
_FP_PREFIX_TAIL_RE = re.compile(r'(?:^राधा(?:धार|धान|धिक)|^राध(?:ी|ा)(?:न|य))')
_NEG_PREFIX_IAST_RE = re.compile(
    r'(?:ap|nirap|sap|a|pra|sama|upa|anu|vi|nira|dura|sam|para|samupa|sara|tadara|devara|sivara|visnvara|krsnara|surara|nar|(?<![a-z])a)$'
)

# Standalone / Devanagari character boundary helper (Devanagari letters + matras + virama + marks).
_DEV_CHAR = r'\u0900-\u097F'
_DEV_WORD_CHAR = r'[\u0900-\u0963\u0966-\u097F]'

# Patronymic / distinct-person compounds (Karṇa, son of Adhiratha's wife Rādhā, etc.)
_PATRONYMIC_DEVA_RE = re.compile(
    r'राध(?:ेय[ा-ौःं्ँ]*|ासुत[ा-ौःं्ँ]*|ापुत्र[ा-ौःं्ँ]*|ात्मज[ा-ौःं्ँ]*|ानन्दन[ा-ौःं्ँ]*|ासूनु[ा-ौःं्ँ]*)'
)
_PATRONYMIC_IAST_RE = re.compile(
    r'\b(?:radheya|radhasuta|radhaputra|radhatmaja|radhanandana|radhasunu)[a-z]*\b'
)

# Tier 1c: explicit devotional/relational compounds
_COMPOUND_TAIL_DEVA = (
    r'(?:कृष्ण|माधव|रमण|कान्त|वल्लभ|नाथ|पति|गोविन्द|गोविंद|श्याम|विनोद|'
    r'दामोदर|मनोहर|मोहन|सखी|सख्य|कुण्ड|कुंड|पद|चरण|नाम|तत्त्व|तत्व|'
    r'प्रेम|प्रिया|प्रिय|देवी|वर|सह|युक्त|समेत|रम|हृद|हृदय|मुख|रूप|लीला|'
    r'दास|दासी|भक्ति|भक्त|स्तोत्|स्तोत्र|कवच|सहस्र|अष्टक|उपनिषद्|रस|महिम|'
    r'चन्द्र|चंद्र|नयन|नयना|मुखी|वदन|वदना|तन|तनु|अङ्ग|अंग|गृह|धाम|वन|'
    r'श्याम|बिहारी|सदन|मन्दिर|मंदिर|स्वामी|ईश|ईश्वर|अधीश्वर|वल्लभा|'
    r'सङ्ग|संग|विलास|केलि|अनुराग|सेवा|पूजा|आशा|स्मरण|चिन्तन|चिंतन|गीत|'
    r'रानी|राज्ञी|ललिता|विशाखा|किशोर|किशोरी|मञ्जरी|मंजरी|प्रसन्न|आराधि?त)'
)
_RADHA_DEVA_OCC_RE = re.compile(
    r'(?P<word>(?:श्री(?:मती\s*)?)?राध(?:िका(?:यां|याम्|याः|यै|या|ं|म्|ा)?|िक[ेोै]|ा(?:यां|याम्|याः|यै|य|ं|म्|भिः|सु|भ्यः|भ्यां|भ्याम्)?|या|ोवाच|ोत्स[\u0900-\u0963\u0971-\u097F]*|े|ः)[\u0900-\u0963\u0971-\u097F]*)'
)

# Pure inflections (no compound tail)
_INFLECTION_EXACT_SET = {
    'राधां', 'राधाम्', 'राधया', 'राधायै', 'राधायाः', 'राधायां', 'राधायाम्',
    'राधे', 'राधाभिः', 'राधासु', 'राधाभ्यः', 'राधाभ्यां', 'राधाभ्याम्', 'राधाय',
    'राधिका', 'राधिकां', 'राधिकाम्', 'राधिकया', 'राधिकायै', 'राधिकायाः',
    'राधिकायां', 'राधिकायाम्', 'राधिके', 'राधाः',
    'श्रीराधां', 'श्रीराधाम्', 'श्रीराधया', 'श्रीराधायै', 'श्रीराधायाः',
    'श्रीराधायां', 'श्रीराधायाम्', 'श्रीराधे', 'श्रीराधिका', 'श्रीराधिके',
    'श्रीराधिकां', 'श्रीराधिकाम्', 'श्रीराधिकया', 'श्रीराधिकायै',
    'श्रीराधिकायाः', 'श्रीराधिकायां', 'श्रीराधिकायाम्',
}

_DIRECT_EXACT_SET = {
    'राधा', 'श्रीराधा', 'राधारानी', 'श्रीराधारानी', 'राधाः',
}

# Canonical Tier 2 epithets (optional toggle in UI)
_EPITHETS_DEVA = [
    'वृषभानुजा', 'वृषभानुनन्दिनी', 'वृषभानुसुता', 'वृषभानुतनया',
    'वृषभानुदुहिता', 'वृषभानुदारिका', 'वृषभानुकन्या', 'वृषभानुकुमारी',
    'वृषभानुजया', 'वृषभानुजायै', 'वृषभानुजायाः', 'वृषभानुजायाम्', 'वृषभानुजायां',
    'कीर्तिदानन्दिनी', 'कीर्तिदासुता', 'कीर्तिदातनया', 'कीर्तिदाकन्या',
    'गान्धर्विका', 'गान्धर्विके', 'गान्धर्विकया', 'गान्धर्विकायै',
    'रासेश्वरी', 'रासेश्वर्यै', 'रासेश्वर्याः', 'रासेश्वर्याम्',
    'वृन्दावनेश्वरी', 'वृन्दावनेश्वरि', 'वृन्दावनेश्वर्यै', 'वृन्दावनेश्वर्याः',
    'व्रजेश्वरी', 'ब्रजेश्वरी', 'व्रजेश्वरि', 'ब्रजेश्वरि',
    'लाडिली', 'लाड़िली', 'श्रीजी', 'कृष्णप्रिया', 'ह्लादिनीशक्ति',
    'किशोरी', 'किशोरि',
]
_EPITHET_DEVA_RE = re.compile(
    '(?:' + '|'.join(sorted((re.escape(e) for e in _EPITHETS_DEVA), key=len, reverse=True)) + r')[\u0900-\u0963\u0971-\u097F]*'
)
_EPITHETS_DISPLAY = [
    'वृषभानुजा', 'वृषभानुनन्दिनी', 'वृषभानुसुता', 'कीर्तिदानन्दिनी', 'कीर्तिदासुता',
    'गान्धर्विका', 'रासेश्वरी', 'वृन्दावनेश्वरी', 'व्रजेश्वरी / ब्रजेश्वरी',
    'किशोरी', 'लाडिली', 'श्रीजी', 'कृष्णप्रिया',
]

# Simple IAST fallback regex for transliteration-only rows
_RADHA_IAST_RE = re.compile(
    r'\b(?P<word>(?:sri)?radh(?:ika(?:y[ae]|yah|yam|m|h)?|ik[ea]|a(?:y[ae]|yah|yam|bhih|su|m|kr[sṣ]na|madhava|ramana|kanta|vallabha|vilasa|rati|rani|nama|pada|carana|kunda|sakhi|priya|prema|tattva|stotra|devi)?|eti|e))\b'
)
_EPITHET_IAST_RE = re.compile(
    r'\b(?:vrsabhanuj[a-z]*|vrsabhanunandin[a-z]*|vrsabhanusut[a-z]*|vrsabhanutanay[a-z]*|'
    r'kirtidanandin[a-z]*|kirtidasut[a-z]*|gandharvik[a-z]*|rasesvar(?:i|y)[a-z]*|'
    r'vrndavanesvar(?:i|y)[a-z]*|vrajesvar(?:i|y)[a-z]*|brajesvar(?:i|y)[a-z]*|ladil(?:i|y)[a-z]*|sriji)\b'
)

# Priority order for assigning a single primary tier per verse (while keeping all matched terms).
TIER_PRIORITY = ['direct', 'inflection', 'compound', 'epithet', 'patronymic']
TIER_LABELS = {
    'direct': 'Direct Name',
    'inflection': 'Inflection (Vibhakti / Radhika)',
    'compound': 'Compound (Samasa)',
    'epithet': 'Epithet',
    'patronymic': 'Patronymic (Radheya)',
}

RADHA_PROFILE_META = {
    'id': 'radha-rani',
    'label': 'Śrī Rādhā Rānī',
    'sanskrit': 'श्रीराधारानी',
    'includedDirect': [
        'राधा', 'श्रीराधा', 'राधारानी', 'श्रीमती राधा',
    ],
    'includedInflections': [
        'राधां', 'राधाम्', 'राधया', 'राधायै', 'राधायाः', 'राधायां', 'राधायाम्',
        'राधे', 'राधिका', 'राधिकां', 'राधिकाम्', 'राधिकया', 'राधिकायै',
        'राधिकायाः', 'राधिकायां', 'राधिकायाम्', 'राधिके',
    ],
    'includedCompounds': [
        'राधाकृष्ण', 'राधामाधव', 'राधारमण', 'राधाकान्त', 'राधावल्लभ',
        'राधानाथ', 'राधापति', 'राधागोविन्द', 'राधाकुण्ड', 'राधापद', 'राधानाम',
    ],
    'includedEpithets': _EPITHETS_DISPLAY,
    'patronymicForms': ['राधेय', 'राधासुत', 'राधापुत्र', 'राधात्मज', 'राधानन्दन'],
    'excludedRoots': EXCLUDED_FALSE_POSITIVE_STEMS,
    'scholarlyNote': (
        'False-positive verbal/nominal roots containing राध् (अपराध, आराधन, आराध्य, अनुराधा, प्राराध, '
        'समाराध, विराध, राध्नोति, etc.) are excluded per occurrence — so a verse containing both अपराध '
        'and श्रीराधा is still retained. Patronymic forms (राधेय / राधासुत — e.g. Karṇa in the Mahābhārata) '
        'are separated into their own optional filter for scholarly clarity.'
    ),
}


def _norm_ascii(s: str) -> str:
    n = unicodedata.normalize('NFD', s.lower())
    n = re.sub(r'([a-z])[\u0300-\u036f]+', r'\1', n)
    n = n.replace('sh', 's').replace('-', ' ').replace('_', ' ')
    n = re.sub(r'[\u0900-\u097f]', lambda m: m.group(0), n)
    return re.sub(r'\s+', ' ', n).strip()


def is_radha_query(raw_q: str) -> bool:
    """Return True if the query refers to Śrī Rādhā Rānī (Devanāgarī, IAST, or ASCII)."""
    q_raw = re.sub(r'\s+', ' ', raw_q.strip())
    if q_raw in _RADHA_TRIGGERS:
        return True
    q_norm = _norm_ascii(q_raw)
    if q_norm in _RADHA_TRIGGERS:
        return True
    # Catch phrases like "radha rani names", "sri radha", "radhika"
    tokens = q_norm.split()
    if len(tokens) <= 4 and any(t in {'radha', 'radhe', 'radhika', 'radhike', 'radharani', 'radheya', 'राधा', 'राधिका', 'राधे', 'राधारानी', 'श्रीराधा'} for t in tokens):
        # Don't hijack compound-specific unrelated queries like "radha chapter 5" unless simple name
        if all(t in {'sri', 'shri', 'srimati', 'radha', 'radhe', 'radhika', 'radhike', 'rani', 'radharani', 'radheya', 'mata', 'devi', 'ji', 'राधा', 'राधिका', 'राधे', 'रानी', 'राधारानी', 'श्री', 'श्रीमती', 'श्रीराधा', 'राधेय', 'देवी', 'जी'} for t in tokens):
            return True
    return False


def _clean_word_tail(w: str) -> str:
    return re.sub(r'[।॥,;:.!?\'\"“”‘’()\[\]{}\-—–]+$', '', w.strip())


def classify_radha_text(text: str, search_ascii: str = '') -> tuple[set[str], list[str]]:
    """Classify a single verse text into exact match tiers and unique matched surface forms."""
    tiers: set[str] = set()
    terms: list[str] = []
    seen_terms: set[str] = set()

    def add_hit(tier: str, surface: str):
        s = _clean_word_tail(surface)
        if not s:
            return
        tiers.add(tier)
        if s not in seen_terms and len(terms) < 12:
            seen_terms.add(s)
            terms.append(s)

    # 1. Check Devanāgarī occurrences of राध*
    has_deva = bool(re.search(r'[\u0900-\u097f]', text))
    if has_deva and 'राध' in text:
        for m in _RADHA_DEVA_OCC_RE.finditer(text):
            word = _clean_word_tail(m.group('word'))
            start = m.start('word')
            # Look at the preceding slice within the same word (non-space characters).
            pre_start = start
            while pre_start > 0 and not text[pre_start - 1].isspace() and text[pre_start - 1] not in '।॥,;:.!?-—–"\'()[]{}‘’“”|':
                pre_start -= 1
            prefix = text[pre_start:start]
            full_tok = _clean_word_tail(prefix + word)

            # Skip explicitly excluded false-positive stems (अपराध, प्राधान, आधार, आधान, अधिकार, आराध, अनुराधा, etc.)
            if not any(ov in full_tok for ov in _RADHA_OVERRIDE_DEVA):
                if any(fp in full_tok for fp in _FP_WORD_SUBSTRINGS_DEVA):
                    continue
                if prefix and _NEG_PREFIX_EXACT_RE.search(prefix):
                    continue
                # Skip X + राधार (आधार) / X + राधान (आधान) / X + राधिक (अधिकार) when preceded by vowel-sign ा
                if prefix.endswith('ा') and (word.startswith(('राधार', 'राधान', 'राधिक', 'राध')) and word not in ('राधा', 'राधे', 'राधां', 'राधाम्', 'राधया', 'राधायै', 'राधायाः', 'राधायां', 'राधायाम्', 'राधिका', 'राधिके', 'राधिकां', 'राधिकाम्')):
                    continue
                # Also skip bare X + ा + राधा when it's clearly a compound with आधार/अराधा/आराधा (e.g. निराधारा, धराधारा)
                if prefix.endswith(('ा', 'ऽ', 'ो')) and prefix not in ('श्री', 'महा') and (word.startswith(('राधार', 'राधान', 'राध्या', 'राधित')) or full_tok.endswith(('राधारा', 'राधारे', 'राधारः', 'राधारं', 'राधारो'))):
                    continue
            # Also skip pure verb roots like राध्नोति / राद्ध / राध्य / राधार (unless राधा/राधे/राधिक)
            if word.startswith(('राध्', 'राद्ध', 'राध्य')):
                continue
            if re.match(r'^राधार(?:ं|ः|ो|े|स्य|ेण|ेभ्यः|ाणाम्|ात्|ान्|भूत)?$', word):
                continue
            if re.match(r'^राधान(?:ं|म्|स्य|ेन|तः)?$', word):
                continue
            if prefix.endswith(('अनु', 'अप', 'आ', 'प्रा', 'समा', 'उप', 'वि', 'निरा', 'दुरा', 'निरप', 'साप', 'सं', 'परा', 'ाप', 'ोऽप', 'ऽप')):
                continue

            # Patronymic check (राधेय / राधासुत / राधापुत्र / राधात्मज / राधानन्दन)
            if _PATRONYMIC_DEVA_RE.fullmatch(word) or 'राधेय' in word or word.startswith(('राधासुत', 'राधापुत्र', 'राधात्मज', 'राधानन्दन', 'राधासूनु')):
                add_hit('patronymic', word)
                continue

            # Direct exact name
            if word in _DIRECT_EXACT_SET or (prefix in ('', 'श्री', 'श्रीमती', 'जय', 'हे', 'नमो') and word in ('राधा', 'राधारानी')):
                if word == 'राधा' and prefix and prefix not in ('श्री', 'श्रीमती', 'जय', 'हे', 'नमो'):
                    add_hit('compound', prefix + word)
                else:
                    add_hit('direct', (prefix if prefix in ('श्री', 'श्रीमती') else '') + word)
                continue

            # Pure inflections / Radhika forms
            if word in _INFLECTION_EXACT_SET:
                if prefix and prefix not in ('श्री', 'श्रीमती', 'जय', 'हे', 'नमो'):
                    add_hit('compound', prefix + word)
                else:
                    add_hit('inflection', (prefix if prefix in ('श्री', 'श्रीमती') else '') + word)
                continue

            # Reject spurious unrelated endings (e.g. राधते, राधयाति verbs)
            if re.fullmatch(r'राध(?:ति|ते|न्ति|न्ते|तु|स्व|येत्|यति|यते|यामि|यावः|यामः|िष्यति|यामास|यांचक्रुः)', word):
                continue

            # Otherwise, true compound containing राधा / राधिका / राधे
            if prefix and prefix not in ('श्री', 'श्रीमती', 'जय', 'हे', 'नमो'):
                add_hit('compound', prefix + word)
            elif len(word) >= 4:
                add_hit('compound', word)

    # 2. Check Devanāgarī canonical epithets
    if has_deva:
        for m in _EPITHET_DEVA_RE.finditer(text):
            w = _clean_word_tail(m.group(0))
            if w and not any(fp in w for fp in _FP_WORD_SUBSTRINGS_DEVA):
                add_hit('epithet', w)

    # 3. IAST / ASCII fallback only if no Devanāgarī hits (e.g. transliteration-only rows)
    if not tiers and search_ascii:
        low = search_ascii.lower()
        if 'radh' in low:
            for m in _RADHA_IAST_RE.finditer(low):
                w = m.group('word')
                if any(bad in w for bad in ('aparadh', 'aradh', 'anuradh', 'viradh', 'uparadh', 'praradh', 'samaradh', 'radhnoti')):
                    continue
                if _PATRONYMIC_IAST_RE.fullmatch(w):
                    add_hit('patronymic', w)
                elif w in ('radha', 'sriradha', 'radharani', 'sriradharani'):
                    add_hit('direct', w)
                elif w in ('radham', 'radhaya', 'radhayai', 'radhayah', 'radhayam', 'radhe', 'radhika', 'radhikam', 'radhikaya', 'radhikayai', 'radhikayah', 'radhikayam', 'radhike'):
                    add_hit('inflection', w)
                elif len(w) >= 5:
                    add_hit('compound', w)
        if not tiers:
            for m in _EPITHET_IAST_RE.finditer(low):
                add_hit('epithet', m.group(0))

    return tiers, terms


def primary_tier(tiers: set[str], allowed: set[str]) -> str | None:
    for t in TIER_PRIORITY:
        if t in tiers and t in allowed:
            return t
    return None


class RadhaIndexCache:
    """Tiny in-memory index storing only (doc_id, book, tiers_frozenset, matched_terms) for <10ms queries."""

    def __init__(self):
        self._lock = threading.Lock()
        self._sig: tuple[int, int] | None = None
        self._entries: list[tuple[int, str, frozenset[str], tuple[str, ...]]] = []

    def get(self, db_path: str) -> list[tuple[int, str, frozenset[str], tuple[str, ...]]]:
        import os
        st = os.stat(db_path)
        sig = (st.st_mtime_ns, st.st_size)
        if self._sig == sig and self._entries:
            return self._entries
        with self._lock:
            st = os.stat(db_path)
            sig = (st.st_mtime_ns, st.st_size)
            if self._sig == sig and self._entries:
                return self._entries
            entries: list[tuple[int, str, frozenset[str], tuple[str, ...]]] = []
            # SQL prefilter pulls only candidate verses (~10k rows instead of 360k) in < 0.8s!
            ep_sql = ' OR '.join(
                f"text LIKE '%{stem}%'"
                for stem in ('वृषभानु', 'कीर्तिदानन्दि', 'कीर्तिदासुत', 'कीर्तिदातनय', 'कीर्तिदाकन्य',
                             'गान्धर्वि', 'रासेश्व', 'वृन्दावनेश्व', 'व्रजेश्व', 'ब्रजेश्व',
                             'लाडिली', 'लाड़िली', 'श्रीजी', 'कृष्णप्रिया', 'ह्लादिनीशक्ति', 'किशोर')
            )
            sql = f"""
                SELECT id, book, text, search FROM documents
                WHERE kind = 'verse' AND (
                    text LIKE '%राध%' OR search LIKE '%radh%' OR {ep_sql}
                )
                ORDER BY id
            """
            with sqlite3.connect('file:' + db_path + '?mode=ro', uri=True) as db:
                for doc_id, book, text, search_s in db.execute(sql):
                    tiers, terms = classify_radha_text(text or '', search_s or '')
                    if tiers:
                        entries.append((doc_id, book or 'Other', frozenset(tiers), tuple(terms)))
            self._entries = entries
            self._sig = sig
            return self._entries


RADHA_CACHE = RadhaIndexCache()


def query_radha_index(
    db_path: str,
    *,
    book: str = '',
    tier: str = 'all',
    include_epithets: bool = True,
    include_patronymic: bool = False,
    offset: int = 0,
    limit: int = 40,
    make_snippet=None,
) -> dict[str, Any]:
    entries = RADHA_CACHE.get(db_path)

    allowed = {'direct', 'inflection', 'compound'}
    if include_epithets:
        allowed.add('epithet')
    if include_patronymic:
        allowed.add('patronymic')

    # Always compute full tierCounts (across allowed + patronymic/epithet visibility so badges show real numbers)
    tier_counts_all = Counter()
    for _, b, tiers, _ in entries:
        if book and b != book:
            continue
        for t in tiers:
            tier_counts_all[t] += 1

    # Filter by allowed tiers (and specific requested tier if any)
    active_book_counts = Counter()
    matched_after_book: list[tuple[int, str, str, tuple[str, ...]]] = []

    for doc_id, b, tiers, terms in entries:
        # Compute bookCounts before book filter (so user can always click another book chip!)
        pt = primary_tier(tiers, allowed)
        if pt is None:
            continue
        if tier != 'all' and tier in TIER_PRIORITY:
            if tier not in tiers:
                continue
            display_tier = tier
        else:
            display_tier = pt
        active_book_counts[b] += 1
        if book and b != book:
            continue
        matched_after_book.append((doc_id, b, display_tier, terms))

    # Sort books by count descending
    book_counts = [{'book': b, 'count': c} for b, c in active_book_counts.most_common()]
    total = len(matched_after_book)
    page_slice = matched_after_book[offset: offset + limit]

    results = []
    if page_slice:
        ids = [x[0] for x in page_slice]
        placeholders = ','.join('?' for _ in ids)
        meta_map = {x[0]: (x[2], x[3]) for x in page_slice}
        with sqlite3.connect('file:' + db_path + '?mode=ro', uri=True) as db:
            db.row_factory = sqlite3.Row
            rows = db.execute(
                f"SELECT id, url, title, text, kind, book FROM documents WHERE id IN ({placeholders})",
                ids,
            ).fetchall()
            row_by_id = {r['id']: r for r in rows}
        for doc_id in ids:
            r = row_by_id.get(doc_id)
            if not r:
                continue
            display_tier, terms = meta_map[doc_id]
            txt = r['text']
            if make_snippet:
                txt = make_snippet(txt, list(terms))
            results.append({
                'url': r['url'],
                'title': r['title'],
                'text': txt,
                'kind': r['kind'],
                'book': r['book'],
                'matchedVia': 'smart-name',
                'matchTier': display_tier,
                'matchTierLabel': TIER_LABELS.get(display_tier, display_tier),
                'matchedTerms': list(terms),
            })

    return {
        'mode': 'smart-name',
        'nameProfile': RADHA_PROFILE_META,
        'total': total,
        'offset': offset,
        'limit': limit,
        'hasMore': offset + limit < total,
        'truncated': False,
        'bookCounts': book_counts,
        'tierCounts': {t: tier_counts_all.get(t, 0) for t in TIER_PRIORITY},
        'results': results,
        'exclusions': EXCLUDED_FALSE_POSITIVE_STEMS,
    }


def export_radha_citations(
    db_path: str,
    *,
    book: str = '',
    tier: str = 'all',
    include_epithets: bool = True,
    include_patronymic: bool = False,
) -> tuple[str, int]:
    """Generate a clean plain-text scholarly citation export for all matching verses."""
    data = query_radha_index(
        db_path,
        book=book,
        tier=tier,
        include_epithets=include_epithets,
        include_patronymic=include_patronymic,
        offset=0,
        limit=20000,
        make_snippet=None,
    )
    lines = [
        '# Yugala Shastra — Sri Radha Rani Verified Citation Index',
        '# Source: https://book.yugala.org/radha-index',
        f'# Total matching verses: {data["total"]}',
        f'# Filters: book={book or "ALL"} | tier={tier} | include_epithets={include_epithets} | include_patronymic={include_patronymic}',
        '# Excluded false-positive roots: ' + ', '.join(EXCLUDED_FALSE_POSITIVE_STEMS),
        '',
        '## Per-Book Summary',
    ]
    for bc in data['bookCounts']:
        lines.append(f'- {bc["book"]}: {bc["count"]}')
    lines.extend(['', '## Citations'])
    for i, r in enumerate(data['results'], 1):
        terms = ', '.join(r.get('matchedTerms', []))
        lines.append(f'{i}. [{r["book"]}] {r["title"]} | Tier: {r["matchTier"]} | Forms: {terms} | {r["url"]}')
        first_line = r['text'].splitlines()[0] if r['text'] else ''
        if first_line:
            lines.append(f'   {first_line[:220]}')
    return '\n'.join(lines), data['total']
