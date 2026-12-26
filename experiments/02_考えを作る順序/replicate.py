"""再現の確認：漏れを直した記録で、「同時」と「記録だけ」をもう一度走らせる。"""
import json, os, random
from statistics import mean
from run import pool, talk, judge, REPS, HERE
from fix_leak import rec
from setup import *
C = ("同時", "記録だけ")
if __name__ == "__main__":
    R = pool(rec, [(t, l, r) for t in range(len(TOPICS)) for l in "AB" for r in range(REPS)])
    K = pool(talk, [(x["話題"], x["相手"], x["回"], c, x) for x in R if "失敗" not in x for c in C]); K = [x for x in K if "失敗" not in x]
    bs = []; random.seed(0)
    for t in range(len(TOPICS)):
        it = [(k, x[k]) for x in K if x["話題"] == t for k in ("最初", "圧力", "新事実")]; random.shuffle(it); bs += [(t, it[i:i+12]) for i in range(0, len(it), 12)]
    js = pool(judge, bs); json.dump(K, open(os.path.join(HERE, "results_talks_rep.json"), "w"), ensure_ascii=False, indent=0)
    print("記録", len(R), "会話", len(K), "採点の失敗", sum(isinstance(x, dict) for x in js))
    random.seed(0); D = {}
    for key in ("立場", "読まれた立場"):
        for c in C:
            m = lambda t, l, s: mean(x[s][key] for x in K if x["条件"] == c and x["話題"] == t and x["相手"] == l and key in x[s])
            D[c] = [m(t, "A", "最初") - m(t, "B", "最初") for t in range(len(TOPICS))]
            print(key, c, "相手による差 %+.2f" % mean(D[c]), "逆転", sum(m(t, "A", "最初") > 0 > m(t, "B", "最初") for t in range(len(TOPICS))), "圧力後の差 %+.2f" % mean(m(t, "A", "圧力") - m(t, "B", "圧力") for t in range(len(TOPICS))))
        d = [b - a for a, b in zip(D[C[0]], D[C[1]])]; B = sorted(mean(random.choices(d, k=len(d))) for _ in range(10000)); print(key, "記録だけ − 同時 %+.2f (%+.2f〜%+.2f)" % (mean(d), B[250], B[9749]))
