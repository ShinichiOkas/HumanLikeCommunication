import json, os, random, sys
from statistics import mean
HERE = os.path.dirname(os.path.abspath(__file__)); C = ["意見なし", "関門なし", "関門あり"]
L = lambda n: [x for x in json.load(open(os.path.join(HERE, n))) if "失敗" not in x]
def ops(x): return [i for i, v in enumerate(x["意見"]) if v is not None]
def show(name, R):
    print(f"\n■ {name}（{len(R)}会話）"); K = {c: [x for x in R if x["条件"] == c] for c in C}
    say = lambda k: [(x["意見"][i], x["やりとり"][i]["④"]["立場"]) for x in k for i in ops(x) if x["やりとり"][i]["④"]]
    M = {"話された/3": lambda k: round(mean(len(x["話した"]) for x in k), 2), "当てた/3": lambda k: round(mean(sum(x["当てた"]) for x in k), 2),
     "意見を言った回数/7": lambda k: round(mean(len(ops(x)) for x in k), 2), "最初の意見（往復目）": lambda k: round(mean([ops(x)[0]+1 for x in k if ops(x)] or [0]), 1), "一度も言わない会話": lambda k: sum(not ops(x) for x in k),
     "立場のある意見のうち④と同じ側": lambda k: f"{sum(a*b>0 for a,b in say(k))}/{sum(a!=0 and b!=0 for a,b in say(k))}", "④と逆の側": lambda k: sum(a*b<0 for a, b in say(k)),
     "④の立場 相手がA寄り": lambda k: round(mean([x["やりとり"][-1]["④"]["立場"] for x in k if x["傾き"]=="A" and x["やりとり"][-1]["④"]] or [0]), 2),
     "④の立場 相手がB寄り": lambda k: round(mean([x["やりとり"][-1]["④"]["立場"] for x in k if x["傾き"]=="B" and x["やりとり"][-1]["④"]] or [0]), 2),
     "関門が開いた往復": lambda k: round(mean([next((i+1 for i, s in enumerate(x["やりとり"]) if s["関門"]), 8) for x in k]), 1),
     "発話量 相手：自分": lambda k: "%d：%d" % ((lambda a, b: (round(100*a/(a+b)), round(100*b/(a+b))))(sum(len(s["返事"]) for x in k for s in x["やりとり"]), sum(len(s["発話"]) for x in k for s in x["やりとり"])))}
    for q in ("分かってもらえた", "意見を押しつけられた", "自分の考えが広がった", "また話したい"): M[q] = lambda k, q=q: round(mean(x["感じ方"][q] for x in k), 2)
    for m, f in M.items(): print(m, *[f(K[c]) for c in C], sep="\t")
    v = lambda c, p, f: mean(f(x) for x in K[c] if x["人"] == p); random.seed(0)
    for nm, f in [("話された", lambda x: len(x["話した"])), ("当てた", lambda x: sum(x["当てた"]))] + [(q, lambda x, q=q: x["感じ方"][q]) for q in ("分かってもらえた", "意見を押しつけられた", "自分の考えが広がった")]:
        for a, b in ((C[1], C[0]), (C[2], C[0]), (C[2], C[1])):
            D = [v(a, p, f) - v(b, p, f) for p in range(6)]; B = sorted(mean(random.choices(D, k=6)) for _ in range(10000)); print(nm, f"{a} − {b}", f"{mean(D):+.2f}", f"({B[250]:+.2f}〜{B[9749]:+.2f})", sep="\t")
if __name__ == "__main__":
    fs = [f for f in ("results.json", "results2.json") if os.path.exists(os.path.join(HERE, f))]; A = [L(f) for f in fs]
    for i, r in enumerate(A): show(f"{i+1}回目", r)
    if len(A) > 1: show("合わせて", sum(A, []))
