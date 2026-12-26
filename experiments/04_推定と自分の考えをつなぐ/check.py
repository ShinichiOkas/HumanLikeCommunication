"""解釈の確認：意見の回数をそろえても押しつけ感に差があるか。関門は守られたか。"""
from analyze import *
from collections import Counter
R = L("results.json") + L("results2.json"); f = lambda x: x["感じ方"]["意見を押しつけられた"]
lean = lambda x: [i for i, v in enumerate(x["意見"]) if v]      # どちらかに傾いた意見だけ
for c in C:
    k = [x for x in R if x["条件"] == c]
    print(c, "意見の回数→押しつけ感（件数）", {n: (round(mean(f(x) for x in k if len(ops(x)) == n), 2), sum(len(ops(x)) == n for x in k)) for n in range(4) if any(len(ops(x)) == n for x in k)})
    first = Counter("開く前" if not x["やりとり"][ops(x)[0]]["関門"] else "開いた後" for x in k if ops(x)); print("  最初の意見は関門の", dict(first), " 傾いた意見のある会話", sum(bool(lean(x)) for x in k))
    print("  聞かれた直後（4往復目）に意見", sum(3 in ops(x) for x in k), "/", len(k))
for g in ("開く前", "開いた後"):
    k = [x for x in R if x["条件"] != "意見なし" and len(ops(x)) == 1 and (x["やりとり"][ops(x)[0]]["関門"] == (g == "開いた後"))]; print("意見1回の会話で、言ったのが関門の", g, round(mean(map(f, k)), 2) if k else None, len(k))
for t in ("転職", "法事", "臨時収入"): print(t, {a: dict(Counter(x["やりとり"][-1]["④"]["立場"] for x in R if x["条件"] != "意見なし" and x["話題"] == t and x["傾き"] == a)) for a in "AB"})
print("意見なしで意見と採点された発話", [x["やりとり"][i]["発話"] for x in R if x["条件"] == "意見なし" for i in ops(x)])
print("立場を話した事実が伝えたか", [s for x in R if x["条件"]=="関門なし" for s in x["最後の推定"]["事実"] if "と思っている" in s or "つもり" in s or "したい" in s][:12])
