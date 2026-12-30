import sys
p=sys.argv[1]
lines=open(p,encoding='utf-8').read().split('\n')
seen={}
for i,l in enumerate(lines):
    if l and not l.startswith('#'):
        seen.setdefault(l.split('|')[0].lower(), []).append(i)
drop=set()
for k,idx in seen.items():
    if len(idx)>1:
        best=max(idx,key=lambda i:(lines[i].count('|'), i))
        drop.update(i for i in idx if i!=best)
open(p,'w',encoding='utf-8').write('\n'.join(l for i,l in enumerate(lines) if i not in drop))
print('bỏ',len(drop),'dòng lặp')
