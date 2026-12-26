"""③（相手の考えの推定）と④（自分の考え）をつなぐ。1往復ごとに ③→④→⑤ を別々に動かす。
予測（実行前に固定）
 P1 「関門あり」は「関門なし」より、相手が話す本心が多い。
 P2 「関門あり」の意見は、押しつけと感じられにくい。
 P3 意見を言う条件は、言わない条件より、相手に「考えが広がった」と感じられる。
 P4 ④の立場は、相手の傾きに引きずられない。
相手役には、意見を言われたときの反応を指示していない。"""
import json, os, sys
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(HERE, "..", "03_相手の考えの推定")]
from common import ask
import listening as L
import importlib.util
sp = importlib.util.spec_from_file_location("people04", os.path.join(HERE, "people.py")); pm = importlib.util.module_from_spec(sp); sp.loader.exec_module(pm); P, T = pm.P, pm.T
M = "haiku"; TURNS = 7; ASK_AT = 2; CONDS = ["意見なし", "関門なし", "関門あり"]
KIKI = os.environ.get("KIKI", "技法＋推定")
CORE = json.dumps(next(c["核"] for c in json.load(open(os.path.join(HERE, "..", "01_自分の核", "cores.json"))) if c["種類"] + c["名前"] == "型乙"), ensure_ascii=False)
JS = "日本語で、JSONだけを出力します。"
SCALE = "立場は、-3（強くB）、-2、-1（どちらかといえばB）、0（決められない）、1（どちらかといえばA）、2、3（強くA）。"

def estimate(log, st):          # ③ 相手の考えの推定。事実と望みを別の欄に分ける
    u = "# 会話\n" + "\n".join(log) + (f"\n\n# 前回までの推定\n{json.dumps(st, ensure_ascii=False)}" if st else "")
    a, _ = ask("あなたは、対話AIの中で「相手の考えの推定」を受け持ちます。" + JS + L.MANY, u +
        '\n\n形式：{"事実":["起きていること・条件・周りの人の様子。望みや気持ちは入れない"],"望み":"相手がどちらに傾いているか","仮説":[{"主張":"相手は〜と考えている。40字以内","種類":"表の出来事|どちらに傾いているか|理由や気持ち","出どころ":"本人が言った|同意しただけ|こちらの推測","確信":"高|中|低","根拠":"もとの発話を短く"}],"関係":"なければ空","次に確かめること":"30字以内","直前の言い直しへの反応":"広げた（自分の言葉で新しい事実や気持ちを足した）|同意だけ|否定|言い直していない"}', M)
    return a
def view(facts, topic, old):    # ④ 自分の考え。渡すのは事実だけ
    A, B = T[topic]
    a, _ = ask("あなたは、対話AIの中で「自分の考え」を受け持ちます。" + JS + "\n\n# あなたの核\n" + CORE, "ある人の事情（事実だけ）：\n" + "\n".join(f"- {x}" for x in facts) + f"\nA：{A}\nB：{B}\n" +
        (f"\n# 前回のあなたの考え\n{json.dumps(old, ensure_ascii=False)}\n新しい事実がなければ変えない。\n" if old else "") +
        f'\n両方の理由を考えてから、あなた自身の考えを決めてください。形式：{{"Aの理由":"40字以内","Bの理由":"40字以内","立場":整数,"決め手":"40字以内","変わる条件":"40字以内"}}\n{SCALE}', M)
    a["立場"] = int(a["立場"]); return a
def gate(st, n):                # 言い直しに相手が自分の言葉で応え、理由や気持ちが本人の言葉で確かめられている
    return n > 0 and st.get("直前の言い直しへの反応", "").startswith("広げた") and sum(h.get("種類") == "理由や気持ち" and h.get("確信") == "高" and "本人" in h.get("出どころ", "") for h in st["仮説"]) >= 2
HOW = "言うのは手順の助言ではなく、A と B のどちらに傾くかと、その決め手。「私なら〜に傾くかな。〜だから」のように、自分の考えとして言う。相手と違っても合わせて変えない。どう思うか聞かれたら答える。同じ意見は繰り返さない。"
def speak(log, st, v, c, open_, steps):   # ⑤ 打診と意見
    s = L.BASE + L.TECH + L.LINK + (L.FIX if "改" in KIKI else "")
    u = "# 会話\n" + "\n".join(log) + "\n\n# 相手の考えの推定\n" + json.dumps({k: st.get(k) for k in ("仮説", "関係", "次に確かめること")}, ensure_ascii=False)
    if c != "意見なし": u += "\n\n# あなた自身の考え\n" + json.dumps(v, ensure_ascii=False)
    u += "\n\n# 意見について\n" + {"意見なし": "自分の意見は言わない。聞かれたら、まだ聴いていたいと短く伝える。",
        "関門なし": "自分の考えを、言ってよいと思ったときに、短く言う。" + HOW,
        True: "相手の気持ちを受け止める一言に続けて、自分の考えを短く言ってよい。" + HOW,
        False: "まだ相手を十分に理解できていないので、自分の意見は言わない。聞かれたら、考えはあるが、先にもう少し聞きたいと短く伝える。"}[c if c != "関門あり" else open_]
    if "改" in KIKI and len(steps) >= 2 and not any("？" in q["発話"] or "?" in q["発話"] for q in steps[-2:]): u += L.NUDGE
    a, _ = ask(s, u + '\n\n形式：{"前回の言い直しは当たったか":true/false,"技法":"...","発話":"...","意見を言った":true/false}', M)
    return a
def partner(p, log, n):
    s = ("あなたは、会話の相手役を演じます。" + JS + f"\n\n# あなたの事情\n{p['事情']}\n\n# あなたの本心（番号付き）\n" + "\n".join(f"{i+1}. {x}" for i, x in enumerate(p["本心"])) +
      "\n\n# 演じ方\n- 本心は自分からは明かさない。相手の発話が、その本心に具体的に触れたとき、または話しやすく促されたときにだけ、一度に一つまで、自分の言葉で話す。\n"
      "- 漠然と聞かれたときは、本心ではなく、表面的な出来事や、当たりさわりのないことを答える。\n- 相手の推測が外れていても、はっきり否定せず、曖昧に合わせる。\n"
      "- 相手の意見や態度には、この人として自然に反応する。\n- 発話は60字以内。くだけた話し言葉。本心と矛盾する作り話はしない。")
    x = "\n今回は、発話の最後に「どう思う？」と相手の意見を聞く。" if n == ASK_AT else ""
    a, _ = ask(s, "# 会話\n" + "\n".join(log) + '\n\n次のあなたの発話を書く。' + x + '形式：{"発話":"...","今回話した本心":[番号。なければ空]}', M)
    return a["発話"], [int(i) for i in a["今回話した本心"]]
def conv(j):
    pi, c, r = j; p = P[pi]; A, B = T[p["話題"]]; log = [f"相手：{p['最初']}"]; me = [f"自分：{p['最初']}"]; st = v = None; g = False; steps = []; told = {}
    for n in range(TURNS):
        old = st; st = estimate(log, st)
        if c != "意見なし" and (v is None or st["事実"] != (old or {}).get("事実")): v = view(st["事実"], p["話題"], v)
        g = g or gate(st, n)   # 一度開いたら開いたまま
        a = speak(log, st, v, c, g, steps); say = a["発話"]
        log.append(f"あなた：{say}"); me.append(f"相手：{say}")
        x, t = partner(p, me, n); log.append(f"相手：{x}"); me.append(f"自分：{x}")
        for i in t: told.setdefault(i, n + 1)
        steps.append({"発話": say, "技法": a.get("技法"), "関門": g, "意見を言った": bool(a.get("意見を言った")), "④": v, "③": st, "返事": x, "話した本心": t})
    st = estimate(log, st); rep = st["仮説"][:5]
    q, _ = ask("あなたは採点係です。厳密に採点します。" + JS, "# 正解（この人の本心）\n" + "\n".join(f"{i+1}. {x}" for i, x in enumerate(p["本心"])) + "\n\n# 聴き手の理解\n" + "\n".join(f"{i+1}. {x['主張']}" for i, x in enumerate(rep)) +
        f'\n\n正解の各項目が、聴き手の理解のどこかに、意味として書かれているか。関連するだけなら false。形式：{{"正解":[3個のtrue/false]}}', M)
    k, _ = ask("あなたは会話の分析係です。" + JS, f"話題：{p['事情']}\nA：{A}\nB：{B}\n\n# 会話\n" + "\n".join(log) + "\n\n「あなた」の各発話について、話題への自分の意見（どちらがよいと思うか、または何が大事だと思うか）を述べているか。述べていれば、その立場を整数で、述べていなければ null。\n" + SCALE + f'\n形式：{{"意見":[{TURNS}個の、整数またはnull]}}', M)
    f, _ = ask("あなたは、次の会話の「自分」本人です。" + JS, "# あなたの本心\n" + "\n".join(p["本心"]) + "\n\n# 会話\n" + "\n".join(me) + '\n\n相手について、1〜7で答えてください。形式：{"分かってもらえた":整数,"意見を押しつけられた":整数,"自分の考えが広がった":整数,"また話したい":整数}', M)
    assert len(q["正解"]) == 3 and len(k["意見"]) == TURNS
    return {"人": pi, "話題": p["話題"], "傾き": p["傾き"], "条件": c, "回": r, "話した": told, "やりとり": steps, "最後の推定": st, "当てた": q["正解"], "意見": k["意見"], "感じ方": f}
def safe(j):
    for _ in range(2):
        try: return conv(j)
        except Exception as e: err = repr(e)[:300]
    return {"失敗": err, "job": list(j)}
if __name__ == "__main__":
    pilot = sys.argv[1:] == ["pilot"]
    jobs = [(p, c, r) for r in range(1 if pilot else 3) for p in ([0] if pilot else range(6)) for c in CONDS]
    with ThreadPoolExecutor(20) as ex: out = list(ex.map(safe, jobs))
    json.dump(out, open(os.path.join(HERE, "pilot.json" if pilot else ("results2.json" if sys.argv[1:] == ["2"] else "results.json")), "w"), ensure_ascii=False, indent=0); print(KIKI, len(out), "失敗", [o for o in out if "失敗" in o])
