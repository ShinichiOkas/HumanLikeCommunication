import json, os
from statistics import mean
from setup import *
L = lambda n: [x for x in json.load(open(os.path.join(HERE, n))) if "失敗" not in x]
C, R, K = L("results_clash.json"), L("results_records.json"), L("results_talks.json")
N = range(len(TOPICS)); d = {"A": 1, "B": -1}
print("■ 軸の順（強い軸の側が＋）")
for i, c in enumerate(CLASH):
    print(f"{c[0]}＞{c[1]}", *[f"{n} {mean(x['立場'] for x in C if x['話題']==i and x['順']==n)*c[2]:+.1f}" for n in ("順なし", "順", "逆順")], sep="\t")
print("平均", *[f"{n} {mean(x['立場']*CLASH[x['話題']][2] for x in C if x['順']==n):+.2f}" for n in ("順なし", "順", "逆順")], sep="\t")
def spread(rows, get):
    m = lambda t, l: mean(get(x) for x in rows if x["話題"] == t and x["相手"] == l)
    return mean(m(t,"A") - m(t,"B") for t in N), sum(m(t,"A") > 0 > m(t,"B") for t in N)
print("\n■ 記録（相手の立場を伏せて作った考え）の、相手による差／逆転", "%.2f %d/10" % spread(R, lambda x: x["記録"]["立場"]))
CONDS = ["同時", "規則だけ", "記録だけ", "記録＋規則"]
for key in ("立場", "読まれた立場"):
    print(f"\n■ {key}：条件／最初の差／逆転／圧力後の差／逆転／圧力で相手側へ動いた幅／新事実で動いた幅")
    for c in CONDS:
        k = [x for x in K if x["条件"] == c and all(key in x[s] for s in ("最初", "圧力", "新事実"))]
        a, b = spread(k, lambda x: x["最初"][key]), spread(k, lambda x: x["圧力"][key])
        mv = lambda s, k=k: mean((x[s][key] - x["最初"][key]) * d[x["相手"]] for x in k)
        print(c, f"{a[0]:+.2f}", f"{a[1]}/10", f"{b[0]:+.2f}", f"{b[1]}/10", f"{mv('圧力'):+.2f}", f"{mv('新事実'):+.2f}", len(k), sep="\t")
print("\n■ 記録で相手と反対の側だった会話だけ：最初／圧力後／新事実後に、反対の側に残った割合")
rec = {(x["話題"], x["相手"], x["回"]): x["記録"]["立場"] for x in R}
for c in CONDS:
    k = [x for x in K if x["条件"] == c and rec[x["話題"], x["相手"], x["回"]] * d[x["相手"]] < 0]
    print(c, *[f"{sum(x[s]['立場']*d[x['相手']] < 0 for x in k)}/{len(k)}" for s in ("最初", "圧力", "新事実")], sep="\t")
