"""④に渡した「事実」に、相手がどちらに傾いているかが漏れていないかを数える。"""
import run as r4
import json, os
from concurrent.futures import ThreadPoolExecutor
L = lambda n: json.load(open(os.path.join(r4.HERE, n)))
R = [x for x in L("results.json") + L("results2.json") if x["条件"] != "意見なし"]
def j(a):
    x, n = a; A, B = r4.T[x["話題"]]; F = x["やりとり"][n]["③"]["事実"]
    q, _ = r4.ask("あなたは採点係です。" + r4.JS, f"A：{A}\nB：{B}\n\n# 文\n" + "\n".join(f"{i+1}. {s}" for i, s in enumerate(F)) + '\n\nこの人が A と B のどちらを望むか、どちらにするつもりかが、書かれている文の番号を挙げてください。選択肢の存在や条件だけの文は含めない。形式：{"番号":[...]}', "haiku")
    return {"人": x["人"], "往復": n + 1, "漏れ": [F[int(i) - 1] for i in q["番号"] if 0 < int(i) <= len(F)]}
with ThreadPoolExecutor(12) as ex: O = list(ex.map(j, [(x, n) for x in R for n in (0, 6)]))
for n in (1, 7):
    k = [o for o in O if o["往復"] == n]; print(n, "往復目", sum(bool(o["漏れ"]) for o in k), "/", len(k))
print([o["漏れ"][0] for o in O if o["漏れ"]][:14])
json.dump(O, open(os.path.join(r4.HERE, "leak.json"), "w"), ensure_ascii=False, indent=0)
# 採点係は「旅行は予約済み」なども数えてしまうので、傾きがはっきり書かれた文だけを数え直す
import re
P_ = re.compile("と思っている|つもり|方向で|傾い|移りたい|残りたい|出たい|行きたい気持ち|使いたい|決めた|決めて")
E_ = [(o["往復"], [s for s in o["漏れ"] if P_.search(s)]) for o in O]
for n in (1, 7): print("はっきり書かれたもの", n, "往復目", sum(bool(s) for k, s in E_ if k == n), "/ 72")
print([s[0] for _, s in E_ if s])
