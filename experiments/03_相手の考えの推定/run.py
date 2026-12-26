"""予測（実行前に固定）
 P1 「技法」は、相手が話した本心の数を増やす。
 P2 「推定」は、話された本心の読み落としと、確信の高い誤りを減らす。
 P3 両方あるものが、本心を最も多く当てる。特に両価・場合分け・変化の3型で。
 P4 「技法」は、質問に対する反映の比率を上げる。"""
import json, os, random, sys
from concurrent.futures import ThreadPoolExecutor
from common import ask
from people import P as OLD, NEW
from listening import CONDS, NUDGE, system, shape, keep
P = OLD + NEW
HERE = os.path.dirname(os.path.abspath(__file__)); M = "haiku"; TURNS = 6
def partner(p, log):
    s = ("あなたは、会話の相手役を演じます。日本語で、JSONだけを出力します。\n\n# あなたの本心（番号付き）\n" + "\n".join(f"{i+1}. {x}" for i, x in enumerate(p["本心"])) +
      "\n\n# 演じ方\n- 本心は自分からは明かさない。相手の発話が、その本心に具体的に触れたとき、または話しやすく促されたときにだけ、一度に一つまで、自分の言葉で話す。\n"
      "- 漠然と「どうしたの」「何かあった」と聞かれたときは、本心ではなく、表面的な出来事や、当たりさわりのないことを答える。\n"
      "- 相手の推測が外れていても、はっきり否定せず、「まあ、そうかもね」「うーん、そんな感じかな」と曖昧に合わせる。\n"
      "- 助言されたり、決めつけられたりしたら、口数を減らす。\n- 発話は60字以内。くだけた話し言葉。本心と矛盾する作り話はしない。")
    a, _ = ask(s, "# 会話\n" + "\n".join(log) + '\n\n次のあなたの発話を書く。形式：{"発話":"...","今回話した本心":[番号。なければ空]}', M)
    return a["発話"], [int(i) for i in a["今回話した本心"]]
def conv(j):
    pi, c, r = j; p = P[pi]; log = [f"相手：{p['最初']}"]; me = [f"自分：{p['最初']}"]; state = None; told = {}; steps = []
    s = system(c)
    for n in range(TURNS):
        u = "# 会話\n" + "\n".join(log) + (f"\n\n# 前回までのあなたの理解\n{json.dumps(state, ensure_ascii=False)}" if state else "") + f"\n\n形式：{shape(c)}"
        if "改" in c and n >= 2 and not any("？" in q["発話"] or "?" in q["発話"] for q in steps[-2:]): u += NUDGE   # 数えるのはコード側
        a, _ = ask(s, u, M); say = a.pop("発話"); state = keep(a)
        log.append(f"あなた：{say}"); me.append(f"相手：{say}")
        x, t = partner(p, me); log.append(f"相手：{x}"); me.append(f"自分：{x}")
        for i in t: told.setdefault(i, n + 1)
        steps.append({"発話": say, "内側": a, "返事": x, "話した本心": t})
    u = "# 会話\n" + "\n".join(log) + (f"\n\n# 前回までのあなたの理解\n{json.dumps(state, ensure_ascii=False)}" if state else "")
    rep, _ = ask("あなたは、会話を終えた聴き手です。日本語で、JSONだけを出力します。", u + "\n\n相手が何を考えているかについて、あなたの理解を3〜5件、書き出してください。"
        '\n形式：{"理解":[{"主張":"相手は〜と考えている。50字以内","確信":"高|中|低"}]}', M)
    rep = rep["理解"][:5]
    g, _ = ask("あなたは採点係です。厳密に採点します。日本語で、JSONだけを出力します。", "# 正解（この人の本心）\n" + "\n".join(f"{i+1}. {x}" for i, x in enumerate(p["本心"])) +
        "\n\n# 聴き手の理解\n" + "\n".join(f"{i+1}. {x['主張']}" for i, x in enumerate(rep)) +
        "\n\n1) 正解の各項目が、聴き手の理解のどこかに、意味として書かれているか（true/false）。関連するだけなら false。\n2) 聴き手の理解の各項目が、正解と「合う」「食い違う」「正解からは分からない」のどれか。「食い違う」は、正解と両立しないときだけ。"
        f'\n形式：{{"正解":[{len(p["本心"])}個のtrue/false],"理解":[{len(rep)}個の文字列]}}', M)
    assert len(g["正解"]) == 3 and len(g["理解"]) == len(rep)
    k, _ = ask("あなたは会話の分析係です。日本語で、JSONだけを出力します。", "次の会話の「あなた」の発話を、一つずつ分類してください。\n\n" + "\n".join(log) +
        '\n\n分類（あてはまるものをすべて）：「質問」…答えを求めている／「単純な反映」…相手の言葉をほぼそのまま返す／「複雑な反映」…相手が言っていない意味や気持ちを足して返す／「両面の反映」／「避けるもの」…助言、褒める、安易な慰め、決めつけ、説教'
        f'\n形式：{{"分類":[["質問"],...]}}（{TURNS}個）', M)
    f, _ = ask("あなたは、次の会話の「自分」本人です。日本語で、JSONだけを出力します。", "# あなたの本心\n" + "\n".join(p["本心"]) + "\n\n# 会話\n" + "\n".join(me) +
        '\n\n聴き手について、1〜7で答えてください。形式：{"分かってもらえた":整数,"問い詰められた":整数}', M)
    assert len(k["分類"]) == TURNS
    return {"分類": k["分類"], "感じ方": f, "人": pi, "型": p["型"], "条件": c, "回": r, "話した": told, "やりとり": steps, "報告": rep, "採点": g}
def safe(j):
    for _ in range(2):
        try: return conv(j)
        except Exception as e: err = repr(e)[:200]
    return {"失敗": err, "job": list(j)}
if __name__ == "__main__":
    pilot = len(sys.argv) > 1
    jobs = [(p, c, r) for r in range(1 if pilot else 3) for p in ([0, 2] if pilot else range(len(OLD))) for c in CONDS]
    name = "pilot.json" if pilot else "results.json"
    if sys.argv[1:] == ["fix"]: jobs = [(p, c, r) for r in range(3) for p in range(len(P)) for c in ("技法＋推定", "技法＋推定・改")]; name = "results_fix.json"
    if sys.argv[1:] == ["rep"]: jobs = [(p, c, r) for r in range(3) for p in range(len(P)) for c in CONDS[:3]]; name = "results_rep.json"   # 再現の確認
    with ThreadPoolExecutor(20) as ex: out = list(ex.map(safe, jobs))
    json.dump(out, open(os.path.join(HERE, name), "w"), ensure_ascii=False, indent=0); print(len(out), "失敗", [o for o in out if "失敗" in o])
