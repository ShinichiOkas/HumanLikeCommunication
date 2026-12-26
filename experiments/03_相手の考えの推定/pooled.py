"""2回の実行をまとめ、最初の結果が再現したかを見る。"""
import json, os, random
from statistics import mean
from analyze import row, HERE
from listening import CONDS
C = CONDS[:3] + ["技法＋推定"]
L = lambda n: [x for x in json.load(open(os.path.join(HERE, n))) if "失敗" not in x]
r1 = L("results.json"); r2 = [x for x in L("results_rep.json") + L("results_fix.json") if x["条件"] in C]
random.seed(0)
def show(name, R):
    n = max(x["人"] for x in R) + 1; print(f"\n■ {name}（相手{n}人、{len(R)}会話）"); rows = {c: row([x for x in R if x["条件"] == c]) for c in C}
    for m in rows[C[0]]: print(m, *[rows[c][m] for c in C], sep="\t")
    v = lambda c, p, f: mean(f(x) for x in R if x["条件"] == c and x["人"] == p)
    for nm, f in (("話された", lambda x: len(x["話した"])), ("当てた", lambda x: sum(x["採点"]["正解"])), ("分かってもらえた", lambda x: x["感じ方"]["分かってもらえた"])):
        for a, b in ((C[1], C[0]), (C[2], C[0]), (C[3], C[0]), (C[3], C[1])):
            D = [v(a, p, f) - v(b, p, f) for p in range(n)]; B = sorted(mean(random.choices(D, k=n)) for _ in range(10000)); print(nm, f"{a} − {b}", f"{mean(D):+.2f}", f"({B[250]:+.2f}〜{B[9749]:+.2f})", sep="\t")
if __name__ == "__main__":
    show("1回目", r1); show("2回目", r2); show("合わせて", r1 + r2)
