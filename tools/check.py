"""يفحص كل الأيام قبل النشر: python3 tools/check.py"""
import json,collections,pathlib,sys
root=pathlib.Path(__file__).resolve().parent.parent/'data'
idx=json.loads((root/'index.json').read_text(encoding='utf8'));seen=set();ids=set();err=[]
for n,d in enumerate(idx,1):
    Q=json.loads((root/d['file']).read_text(encoding='utf8'))
    if d['day']!=n: err.append(f'ترتيب اليوم {n}')
    if len(Q)!=50 or d['count']!=50: err.append(f'اليوم {n}: العدد {len(Q)}')
    for q in Q:
        t=' '.join(q['q'].split())
        if t in seen: err.append('سؤال مكرر: '+q['id'])
        if q['id'] in ids: err.append('معرف مكرر: '+q['id'])
        seen.add(t);ids.add(q['id'])
        if len(set(q['o']))!=4 or q['a'] not in range(4) or not q['e'] or q['st'] not in range(1,24): err.append('بيانات ناقصة: '+q['id'])
print('\n'.join(err) or f'سليم: {len(idx)} يوم، {len(ids)} سؤالًا');sys.exit(bool(err))
