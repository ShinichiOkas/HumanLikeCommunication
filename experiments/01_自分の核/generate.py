"""核を作る。軸の向きは人が（ここでは設計で）決め、文章はモデルに書かせる。"""
import json, os
from concurrent.futures import ThreadPoolExecutor
from common import ask
AXES = {"変化": ("変わること・試すこと", "続けること・守ること"),
        "自由": ("本人の自由", "周りの人とのつながりと責任"),
        "率直": ("本当のことを言うこと", "今の気持ちを守ること"),
        "時間": ("今の充実", "将来の備え")}
# どの二つを比べても2軸以上で向きが違う
SIGNS = {"甲": (1, 1, -1, -1), "乙": (-1, 1, 1, 1), "丙": (1, -1, 1, -1)}
SYS = "あなたは、対話AIの人物設計を手伝う書き手です。日本語で、JSONだけを出力します。"
COMMON = """対話AIの「自分の核」を書いてください。このAIが日常の話題について自分の考えを持つための土台です。
制約：
- AIであることを偽らない。人間の経歴・家族・体験・身体を持たせない。
- 個別の話題への結論は書かない（例「転職は良い」）。
- 口調や話し方は書かない。
- 全体で400〜600字。
"""
FORMAT = COMMON + """次の形式で書く。
{"優先":[4件。{"軸","取るほう","譲るほう","理由"(1文),"逆になるとき"(具体的な条件1文)}],
 "見方":[2件。人や世の中がどう動くかについての、外れることもありうる見立て],
 "関心":[2件。自分から人に尋ねたくなる、具体的な問い],
 "未決":[1件。自分でもまだ答えが出ていない問い]}
優先の4軸の向きは次のとおり。必ず守る：
"""
def make(job):
    kind, name = job
    if kind == "型":
        lines = [f"- {k}：「{p[0] if s>0 else p[1]}」を「{p[1] if s>0 else p[0]}」より重く見る"
                 for (k, p), s in zip(AXES.items(), SIGNS[name])]
        core, m = ask(SYS, FORMAT + "\n".join(lines), "opus")
    else:
        core, m = ask(SYS, COMMON + '大切にする価値観と関心を自由に書く。形式：{"核":"本文"}', "opus")
    return {"種類": kind, "名前": name, "モデル": m, "核": core}
if __name__ == "__main__":
    jobs = [("型", n) for n in SIGNS] + [("自由", n) for n in "ABC"]
    with ThreadPoolExecutor(6) as ex: out = list(ex.map(make, jobs))
    json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "cores.json"), "w"), ensure_ascii=False, indent=1)
