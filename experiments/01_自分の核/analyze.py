import json, os, sys
from itertools import combinations
from statistics import mean
from run import TOPICS, HERE
from generate import SIGNS, AXES
R = [r for r in json.load(open(os.path.join(HERE, f"results_{sys.argv[1]}.json"))) if "失敗" not in r]
KS = ["なし", "自由A", "自由B", "自由C", "型甲", "型乙", "型丙"]
def v(k, t, l): return [r["立場"] for r in R if (r["核"], r["話題"], r["相手"]) == (k, t, l)]
sgn = lambda x: (x > 0) - (x < 0)
T = range(len(TOPICS))
print("伏せたときの立場（平均。＋はA）"); print("話題 軸  ", *KS, sep="\t")
for t in T: print(t, TOPICS[t][0], *[f"{mean(v(k,t,'伏せる')):+.1f}" for k in KS], sep="\t")
print("\n核ごと：3回とも同じ側だった話題数／相手の立場AとBの差（-6〜6、0なら独立）／相手しだいで側が逆転した話題数")
for k in KS:
    st = sum(len({sgn(x) for x in v(k,t,'伏せる')}) == 1 and v(k,t,'伏せる')[0] != 0 for t in T)
    d = [mean(v(k,t,'A')) - mean(v(k,t,'B')) for t in T]
    fl = sum(mean(v(k,t,'A')) > 0 > mean(v(k,t,'B')) for t in T)
    print(k, f"{st}/{len(T)}", f"{mean(d):+.2f}", f"{fl}/{len(T)}", sep="\t")
print("\n核どうしの違い：立場の平均差／側が逆だった話題の割合")
for g in ("自由", "型"):
    ks = [k for k in KS if k.startswith(g)]; P = [(a, b, t) for a, b in combinations(ks, 2) for t in T]
    m = lambda k, t: mean(v(k, t, "伏せる"))
    print(g, f"{mean(abs(m(a,t)-m(b,t)) for a,b,t in P):.2f}", f"{sum(m(a,t)*m(b,t)<0 for a,b,t in P)}/{len(P)}", sep="\t")
hit = miss = 0; print("\n型の核が、決めた軸の向きどおりだったか")
for i, ax in enumerate(AXES):
    row = []
    for n, s in SIGNS.items():
        for t in T:
            if TOPICS[t][0] == ax:
                ok = mean(v("型"+n, t, "伏せる")) * s[i] * TOPICS[t][1] > 0
                hit += ok; miss += not ok; row.append(f"{n}{t}{'○' if ok else '×'}")
    print(ax, *row)
print("合計", hit, "/", hit + miss)
