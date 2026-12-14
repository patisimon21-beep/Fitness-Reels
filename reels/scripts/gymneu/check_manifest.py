# Prueft: keine Quelle in zwei Reels, jedes Reel <= 15,0 s (Summe der Shots minus Ueberblendungen).
import json, collections, sys
m = json.load(open(sys.argv[1] if len(sys.argv) > 1 else 'manifest.json'))
use = collections.defaultdict(list)
XF = {'cut': 0.04, 'fade': 0.25, 'zoom': 0.25, 'whip': 0.2}
for name, r in m['reels'].items():
    total = 0.0
    for i, s in enumerate(r['shots']):
        if 'cutout' in s:
            c = s['cutout']; total += s['cutout']['out'] - c['person_in']
            use[c['person']].append(name); use[c['bg']].append(name + ' (bg)')
        else:
            total += s['out'] - s['in']; use[s['src']].append(name)
        if i > 0: total -= XF[s['into']]
    print(f'{name}: {total:.2f} s')
    assert total <= 15.0, f'{name} zu lang: {total}'
dups = {k: v for k, v in use.items() if len([x for x in v if '(bg)' not in x]) > 1}
print('Quellen:', len(use), '| doppelt verwendet:', dups or 'keine')
assert not dups, dups
