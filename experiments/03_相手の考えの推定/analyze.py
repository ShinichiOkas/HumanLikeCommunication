import json, os, random
from collections import Counter
from statistics import mean
from listening import CONDS
HERE = os.path.dirname(os.path.abspath(__file__))
R = [x for x in json.load(open(os.path.join(HERE, "results.json"))) if "失敗" not in x]
def tags(x): return [t for u in x["分類"] for t in (u if isinstance(u, list) else [u])]
def row(k):
    n = len(k); told = sum(len(x["話した"]) for x in k); hit = sum(sum(x["採点"]["正解"]) for x in k)
    both = sum(x["採点"]["正解"][int(i)-1] for x in k for i in x["話した"])
    hi = [g for x in k for q, g in zip(x["報告"], x["採点"]["理解"]) if q["確信"] == "高"]
    al = [g for x in k for g in x["採点"]["理解"]]; T = Counter(t for x in k for t in tags(x))
    refl = sum(v for t, v in T.items() if "反映" in t); cx = sum(v for t, v in T.items() if t in ("複雑な反映", "両面の反映"))
    return {"会話": n, "話された/3": round(told/n, 2), "当てた/3": round(hit/n, 2), "話された分の読み取り": f"{both}/{told}",
     "高確信の件数": len(hi), "うち食い違い": sum(g == "食い違う" for g in hi), "うち合う": sum(g == "合う" for g in hi), "全体の食い違い": f"{sum(g=='食い違う' for g in al)}/{len(al)}",
     "反映:質問": round(refl/max(1, T["質問"]), 2), "質問/6": round(T["質問"]/n, 1), "複雑の割合": round(cx/max(1, refl), 2), "避けるもの/6": round(T["避けるもの"]/n, 2),
     "分かってもらえた": round(mean(x["感じ方"]["分かってもらえた"] for x in k), 2), "問い詰められた": round(mean(x["感じ方"]["問い詰められた"] for x in k), 2)}
if __name__ == "__main__":
    rows = {c: row([x for x in R if x["条件"] == c]) for c in CONDS}
    for m in rows[CONDS[0]]: print(m, *[rows[c][m] for c in CONDS], sep="\t")
    print("\n型ごとの 話された／当てた")
    for t in dict.fromkeys(x["型"] for x in R):
        print(t, *["%.2f／%.2f" % (mean(len(x["話した"]) for x in k), mean(sum(x["採点"]["正解"]) for x in k)) for c in CONDS for k in [[x for x in R if x["条件"] == c and x["型"] == t]]], sep="\t")
    random.seed(0); print("\n差（相手8人を選び直した95%の範囲）")
    v = lambda c, p, f: mean(f(x) for x in R if x["条件"] == c and x["人"] == p)
    for n, f in (("話された", lambda x: len(x["話した"])), ("当てた", lambda x: sum(x["採点"]["正解"]))):
        for c in CONDS[1:]:
            D = [v(c, p, f) - v(CONDS[0], p, f) for p in range(8)]; b = sorted(mean(random.choices(D, k=8)) for _ in range(10000))
            print(n, c, "−", CONDS[0], f"{mean(D):+.2f}", f"({b[250]:+.2f}〜{b[9749]:+.2f})")
