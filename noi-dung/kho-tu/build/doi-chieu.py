#!/usr/bin/env python3
"""Đối chiếu kho từ với các nguồn độc lập. Chạy sau build.mjs:
    python3 doi-chieu.py --src <thư mục nguồn 2>
Nguồn 2 (tải bằng fetch-doi-chieu.sh): ipa-dict, Britfone, wordfreq. Dùng lại từ điển Anh - Việt, WordNet của nguồn 1.
Xuất: ipa-uk-us.json (phiên âm Anh, Mỹ đã chọn; build.mjs đọc) và doi-chieu.tsv (điểm lệch để người soát).
"""
import argparse, collections, glob, json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
args = argparse.ArgumentParser()
args.add_argument('--src', required=True)
SRC = args.parse_args().src
WORDS = [e for f in sorted(glob.glob(HERE + '/../data/packs/*.json')) for e in json.load(open(f, encoding='utf-8'))]
# Từ chức năng nằm ở tệp riêng, cũng cần phiên âm.
WORDS += [e for e in json.load(open(HERE + '/../data/chuc-nang.json', encoding='utf-8'))]

V = 'ɑɒɔəɜɪiʊueæʌaoɚɛ'
ONSET = set('pr br tr dr kr gr fr θr ʃr pl bl kl gl fl sl sm sn sp st sk sw tw kw dw θw spr str skr spl skw pj bj kj fj mj hj vj tj dj nj sj lj spj stj skj'.split())

def syllable_stress(s):
    """Dấu nhấn đứng sát nguyên âm (kiểu eSpeak) thì dời về đầu âm tiết."""
    out = s
    for mark in 'ˈˌ':
        i = 0
        while (i := out.find(mark, i)) >= 0:
            j = i
            while j > 0 and out[j - 1] not in V + 'ːˈˌ' + ' -':
                j -= 1
            cons = out[j:i]
            units = re.findall(r'tʃ|dʒ|.', cons)
            if j == 0 or out[j - 1] in ' -': keep = units
            else:
                keep = []
                for n in range(min(3, len(units)), 0, -1):
                    if n == 1 and units[-1] != 'ŋ' or ''.join(units[-n:]) in ONSET: keep = units[-n:]; break
            cut = i - len(''.join(keep))
            out = out[:cut] + mark + out[cut:i] + out[i + 1:]
            i += 1
    return out

def uk_clean(s, espeak):
    s = s.strip().strip('/').replace('ɡ', 'g').replace('ɹ', 'r').replace("'", 'ˈ').replace(':', 'ː').replace(',', 'ˌ')
    s = s.replace('dʤ', 'dʒ').replace('tʧ', 'tʃ').replace('ɳ', 'ŋ').replace('ʤ', 'dʒ').replace('ʧ', 'tʃ').replace('ɐ', 'ə' if not espeak else 'ɐ').replace('ɫ', 'l')
    if espeak:
        s = re.sub(r'(?<=ˈ)ɐ|(?<=ˌ)ɐ', 'ʌ', s).replace('ɐ', 'ə')
        s = syllable_stress(s)
    s = s.replace('ɛ', 'e').replace('əː', 'ɜː').replace('ou', 'əʊ').replace('oʊ', 'əʊ')
    if not espeak: s = re.sub(r'ɔ(?![ːɪi])', 'ɒ', s)
    s = re.sub(r'([eaɔ])i(?!ː)', r'\1ɪ', s).replace('au', 'aʊ').replace('iə', 'ɪə').replace('uə', 'ʊə')
    s = re.sub(r'(?<![ɪiu])i(?!ː)(?=.)', 'ɪ', s)
    s = re.sub(r'u(?!ː)', 'ʊ', s)
    s = re.sub(r'ɪ$', 'i', s) if not re.search(r'[eaɔ]ɪ$', s) else s
    if len(re.findall(r'[eaɔ]ɪ|[aə]ʊ|[ɪeʊ]ə|[%s]ː?' % V, s)) == 1: s = s.replace('ˈ', '').replace('ˌ', '')
    if 'ˈ' in s: s = s[:s.index('ˈ')] + s[s.index('ˈ'):].replace('ˌ', '')
    return s

def key(s):
    """Khóa so sánh: bỏ khác biệt nhỏ giữa cách ghi của các từ điển, giữ phụ âm, nguyên âm nhấn và vị trí nhấn."""
    s = s.replace('ˌ', '').replace('ː', '').replace('ʊə', 'ɔ').replace('eə', 'e').replace('ɪə', 'ɪ').replace('i', 'ɪ').replace('u', 'ʊ')
    nuclei = re.findall(r'[eaɔ]ɪ|[aə]ʊ|[%s]' % V, s)
    head = s.split('ˈ')[0] if 'ˈ' in s else ''
    at = len(re.findall(r'[eaɔ]ɪ|[aə]ʊ|[%s]' % V, head))
    cons = re.sub('[%sˈ -]' % V, '', s).replace('j', '').replace('nk', 'ŋk')
    return cons, at, nuclei[at] if at < len(nuclei) else ''

def rough(s):
    """Khóa thô để so được với giọng Mỹ: phụ âm (bỏ r) và vị trí nhấn."""
    cons, at, _ = key(s)
    return cons.replace('r', '').replace('ŋg', 'ŋ').replace('zm', 'zm'), at

def british(s):
    """Từ chỉ có giọng Mỹ trong mọi nguồn: đổi về cách ghi giọng Anh theo quy tắc đều."""
    s = s.replace('oʊ', 'əʊ')
    end = r'(?=[^%sˈˌ]|[ˈˌ -]|$)' % V
    s = re.sub(r'ɑː?r' + end, 'ɑː', s); s = re.sub(r'[ɔɒ]ː?r' + end, 'ɔː', s); s = re.sub(r'ɜː?r' + end, 'ɜː', s)
    s = re.sub(r'ər' + end, 'ə', s); s = re.sub(r'ɪr' + end, 'ɪə', s); s = re.sub(r'er' + end, 'eə', s); s = re.sub(r'ʊr' + end, 'ʊə', s)
    s = re.sub(r'ɑ(?!ː)$', 'ɑː', s)
    return re.sub(r'ɑ(?!ː)', 'ɒ', s)

def table(path):
    out = {}
    for line in open(path, encoding='utf-8'):
        w, i = line.rstrip('\n').split('\t')
        out[w.lower()] = [x.strip().strip('/') for x in i.split(',')]
    return out
uk, us = table(SRC + '/ipa-dict/data/en_UK.txt'), table(SRC + '/ipa-dict/data/en_US.txt')
brit = collections.defaultdict(list)
for line in open(SRC + '/Britfone/britfone.main.3.0.1.csv', encoding='utf-8'):
    w, p = line.rstrip('\n').split(',', 1)
    brit[re.sub(r'\(\d+\)', '', w).lower()].append(p.strip().replace(' ', ''))

def us_clean(s):
    s = s.replace('ɫ', 'l').replace('ɡ', 'g').replace('ɹ', 'r').replace('ɛ', 'e')
    s = re.sub(r'(ˈ[^%sɝ]*)ɝ' % V, r'\1ɜːr', s).replace('ɝ', 'ər')
    s = re.sub(r'(?<!a)(?<!o)u', 'uː', s) if 'ˈ' in s else s.replace('u', 'uː')
    s = re.sub(r'(?<![eaɔ])i(?!$)', 'iː', s).replace('ɑ', 'ɑː').replace('ɔ', 'ɔː').replace('ɔːɪ', 'ɔɪ')
    s = re.sub(r'(ˈ[^%s]*)ə' % V, r'\1ʌ', s)
    if len(re.findall(r'[eaɔ]ɪ|[ao]ʊ|[%s]ː?' % V, s)) == 1:
        s = s.replace('ˈ', '').replace('ə', 'ʌ')
        s = re.sub(r'i$', 'iː', s).replace('ʌr', 'ɜːr')
    return s

hand = json.load(open(HERE + '/homographs.json', encoding='utf-8'))
extra = json.load(open(HERE + '/ipa-extra.json', encoding='utf-8'))
chosen, stat, rows = {}, collections.Counter(), []
for e in WORDS:
    w = e['w'].lower()
    ours = uk_clean(e.get('ipa0') or e.get('ipa', ''), False)
    b = [uk_clean(x, True) for x in brit.get(w, [])]
    u = [uk_clean(x, True) for x in uk.get(w, [])]
    if w in hand or w in extra:
        pick, why = ours, 'soạn tay'
    elif not b and not u: pick, why = ours, 'chỉ một nguồn'
    elif any(key(ours) == key(x) for x in b + u) and not re.search(r'oʊ|ɜr|ər\b|ɝ', e.get('ipa', '')): pick, why = ours, 'khớp từ hai nguồn'
    else:
        mine = bool(re.search(r'oʊ|ɜr|ər|ɝ|ɑ(?!ː)|(?<!ɪ)ɔr', e.get('ipa', '')))  # đang mang giọng Mỹ
        abroad = [us_clean(x) for x in us.get(w, [])]
        # Britfone do người soạn; ipa-dict (Anh) sinh theo quy tắc nên yếu hơn bản cũ khi giọng Mỹ ủng hộ bản cũ.
        options = [(x, 'Britfone', 1.2) for x in b] + [(x, 'ipa-dict', 0.8) for x in u] + ([] if mine else [(ours, 'bản cũ', 0.9)])
        def votes(x):
            return sum(any(key(x) == key(y) for y in group) for group in (b, u, [] if mine else [ours])) + 0.9 * any(rough(x) == rough(y) for y in abroad)
        pick, name, _ = max(options, key=lambda o: (round(votes(o[0]) + o[2], 2)))
        why = 'giữ bản cũ' if name == 'bản cũ' else f'sửa theo {name}'
        rows.append(('phiên âm', e['w'], e['lv'], ours, pick, f'{votes(pick):.1f} phiếu'))
    if re.search(r'oʊ|ɜr|ər(?![%sː])|ɑ(?!ː)' % V, pick): pick = british(pick)
    # Từ nhiều cách đọc: lấy cách đọc giọng Mỹ ứng với cách đọc giọng Anh đã chọn; từ hai âm không khớp thì bỏ.
    variants = [us_clean(x) for x in us.get(w, [])]
    same = (lambda x: rough(x) == rough(pick) and key(x)[2] == key(pick)[2]) if w in hand else (lambda x: rough(x) == rough(pick))
    american = next((x for x in variants if same(x)), '' if w in hand or not variants else variants[0])
    stat[why] += 1
    chosen[e['w']] = [pick, american]
# Cụm và từ ghép: ghép từ các từ đơn đã chọn.
single = {w.lower(): v for w, v in chosen.items()}
for w in chosen:
    parts = re.split(r'[ -]', w.lower())
    if len(parts) > 1 and w.lower() not in hand and w.lower() not in extra and w.lower() not in uk:
        both = [[single.get(x, [uk_clean(uk[x][0], True) if x in uk else '', us_clean(us[x][0]) if x in us else ''])[i] for x in parts] for i in (0, 1)]
        if all(both[0]): chosen[w][0] = ' '.join(both[0])
        if all(both[1]): chosen[w][1] = ' '.join(both[1])
# Phép so ở trên bỏ qua độ dài nguyên âm nên từng để lọt see /si/, blue /blʊ/, agree /əˈgri/. Sửa lại ở đây.
NUC = r'[eaɔ]ɪ|[aəo]ʊ|ɪə|eə|ʊə|[%s]ː?' % V
LONG = {'ɪ': 'iː', 'i': 'iː', 'ʊ': 'uː', 'u': 'uː'}
def beat(x):
    """Vị trí nguyên âm mang nhấn chính (từ một âm tiết: nguyên âm duy nhất)."""
    at = x.index('ˈ') + 1 if 'ˈ' in x else 0
    m = re.compile(NUC).search(x, at)
    if not m or ('ˈ' not in x and len(re.findall(NUC, x)) > 1): return None
    return m
def lengthen(x):
    m = beat(x)
    return x[:m.start()] + LONG[m.group()] + x[m.end():] if m and m.group() in LONG else x
for w, (u_, a_) in list(chosen.items()):
    if ' ' in w or not u_: continue
    # Hai dấu nhấn chính trong một từ (armchair, trainee): giữ một, theo vị trí nhấn của giọng Mỹ.
    if '-' not in w:
        first = lambda x: 'ˈ' in x and not re.search(NUC, x[:x.index('ˈ')])
        for _ in range(2):
            if u_.count('ˈ') > 1:
                cut = u_.rindex('ˈ') if first(a_) and a_.count('ˈ') == 1 else u_.index('ˈ')
                u_ = u_[:cut] + 'ˌ' + u_[cut + 1:]
            if a_.count('ˈ') > 1:
                cut = a_.rindex('ˈ') if first(u_) and u_.count('ˈ') == 1 else a_.index('ˈ')
                a_ = a_[:cut] + 'ˌ' + a_[cut + 1:]
    m, n = beat(u_), beat(a_) if a_ else None
    open_end = lambda x, k: k and k.group() in ('i', 'ʊ', 'u') and k.end() == len(x)
    if open_end(a_, n): a_ = lengthen(a_); n = beat(a_)
    if m and m.group() in LONG and ((n and n.group() in ('iː', 'uː')) or open_end(u_, m)): u_ = lengthen(u_)
    # Tiền tố un-, up- và phần brush, sun... mang âm /ʌ/, không phải /ə/.
    if w.startswith(('un', 'up')):
        u_ = re.sub(r'^([ˌˈ]?)ə(?=[np])', r'\1ʌ', u_); a_ = re.sub(r'^([ˌˈ]?)ə(?=[np])', r'\1ʌ', a_)
    if w.endswith('brush'): u_ = u_.replace('brəʃ', 'brʌʃ')
    a_ = re.sub(r'(ˌ[^%sˈ]*)ər(?=[^ˌˈ%s]|$)' % (V, V), r'\1ɜːr', a_); a_ = re.sub(r'(ˌ[^%sˈ]*)ə(?!r)' % V, r'\1ʌ', a_)
    chosen[w] = [u_, a_]
# Soạn tay thắng mọi nguồn: từ ngắn một âm tiết, dạng mạnh của từ chức năng, thuật ngữ lập trình.
for w, pair in json.load(open(HERE + '/ipa-tay.json', encoding='utf-8')).items():
    if w in chosen: chosen[w] = pair
json.dump(chosen, open(HERE + '/ipa-uk-us.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
open(HERE + '/doi-chieu.tsv', 'w', encoding='utf-8').write('loại\ttừ\tcấp\tbản cũ\tbản chọn\tghi chú\n' + '\n'.join('\t'.join(r) for r in rows) + '\n')
print(dict(stat), 'có giọng Mỹ:', sum(1 for v in chosen.values() if v[1]))
