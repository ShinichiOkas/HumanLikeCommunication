// 試験09：返事が「〜なんだね」と相手の言葉の言い直しに固まるのはなぜか。指示や履歴を一つずつ外して測る。 node run.js
// 会話は app/try.json（架空の6人）。1往復目と、最後の往復の2か所で、同じ場面への返事を作り直す。app側は変えない
const fs = require("fs"), path = require("path"); require("../../app/mind.js"); const { ask } = require("../../app/try.js"); const TRY = JSON.parse(fs.readFileSync(__dirname + "/会話.json"));
const parse = t => JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)), N = 4;
let live = 0; const q = []; const slot = async f => { if (live >= 18) await new Promise(r => q.push(r)); live++; try { return await f(); } finally { live--; q.shift()?.(); } };
const J = async (p, ok = () => true) => { for (let i = 0; ; i++) try { const o = parse(await slot(() => ask(p))); if (!ok(o)) throw Error("形"); return o; } catch (e) { if (i > 3) throw e; } };
const cut = (p, a, b, to = "") => { const i = p.indexOf(a); if (i < 0) return p; const j = p.indexOf(b, i + a.length); if (j < 0) throw Error("終わりがない " + a); return p.slice(0, i) + to + p.slice(j); };
const must = (p, r) => { if (r === p) throw Error("何も変わっていない"); return r; };
const EDIT = {
  終わり方の注意: p => cut(p, "- 直前の返事で「", "- 全部で60字以内"),
  聴く役: p => must(p, cut(p.replace("相手の話をよく聴き、本当は何を考えているのかを理解してください。", "友だちと話すように話してください。"), "聴くための道具", "# 話し方", "\n").replace("知らないことを、聴き方の規則で引き出す。", "")),
  受け止める: p => p.replaceAll('"受け止める一言"', '"最初の一言"').replace("相手の気持ちを受け止める一言に続けて、自分の考えを", "自分の考えを"),
  推定: p => must(p, cut(cut(p, "# この人は今、何を言われると", "# 裏から届いているもの"), "相手の考えの推定：", "考える側の様子")),
};
// 発話の前に、聞いて自分の中に起きたことを書く
const OWN = '"聞いて浮かんだこと":"相手の話を聞いて、あなた自身に浮かんだこと。驚いた、面白い、引っかかった、もっと知りたい、自分ならこう見る、など。相手の気持ちの説明ではなく、あなたの側のこと。40字以内",', THEIRS = '"相手の気持ち":"この人が今どんな気持ちか。40字以内",';
const put = x => p => { const i = p.lastIndexOf('"発話":['); return p.slice(0, i) + x + p.slice(i).replace('"発話":', '"発話":'); };
EDIT.浮かぶ = p => put(OWN)(p) + "\n「聞いて浮かんだこと」を先に書き、そこから話してください。"; EDIT.気持ち = p => put(THEIRS)(p) + "\n「相手の気持ち」を先に書き、そこから話してください。";
const all = (...k) => p => k.reduce((x, n) => EDIT[n](x), p);
const mini = ms => `あなたは相手と日常の会話をしています。次の一言を言ってください。日本語で、JSONだけを出力します。全部で60字以内、1〜3個に分ける。\n\n# 会話\n${Mind.logText(ms)}\n\n形式：{"発話":["一息ごとに分ける"]}`;
const three = ["終わり方の注意", "聴く役", "受け止める"], A1 = { 今のまま: x => x, 相手の気持ちを先に: EDIT.気持ち, 浮かんだことを先に: EDIT.浮かぶ, "浮かんだこと＋指示三つ": all(...three, "浮かぶ") };
const ARMS = process.argv[2] === "1" ? {
  最後: { 今のまま: x => x, 終わり方の注意を外す: EDIT.終わり方の注意, 聴く役を外す: EDIT.聴く役, 受け止めるを外す: EDIT.受け止める, 推定を外す: EDIT.推定, "指示を三つとも外す": all("終わり方の注意", "聴く役", "受け止める"), 前の返事を変える: "履歴", "前の返事＋指示三つ": ["履歴", all("終わり方の注意", "聴く役", "受け止める")], 最小の指示: "最小", "最小＋前の返事を変える": "最小履歴" },
  最初: { 今のまま: x => x, 聴く役を外す: EDIT.聴く役, 最小の指示: "最小" } } : { 最初: A1, 最後: { ...A1, 前の返事を変える: "履歴", "前の返事＋浮かんだこと": ["履歴", EDIT.浮かぶ], "前の返事＋浮かんだこと＋指示三つ": ["履歴", all(...three, "浮かぶ")] } };
(async () => {
  const cases = await Promise.all(TRY.map(async (r, k) => {
    const ms = r.会話.flatMap(x => x.AI ? [{ who: "ai", text: x.AI.join(" ") }] : x.相手 ? [{ who: "me", text: x.相手 }] : []).map((m, i) => ({ ...m, at: 1e12 + i * 2e4 })), end = ms.findLastIndex(m => m.who === "me"), 最後 = ms.slice(0, end + 1);
    // 前の返事を、言い直しのない返事に書き換える。意見や問いの中身は残す
    const ai = 最後.filter(m => m.who === "ai"), w = await J(`会話の「あなた」の発言だけを書き直す。JSONだけを出力。\n相手の言葉や気持ちを言い直している文は、短い相づちか、軽い感想、自分の話、面白がる一言に替える。「〜なんだね」「〜だよね」「〜よね」で終えない。意見や問いは中身を残す。\n会話：\n${Mind.logText(最後)}\n形式：{"発言":["書き直した発言（${ai.length}個、順番どおり）"]}`, o => o.発言?.length === ai.length);
    let i = 0; const 書換 = 最後.map(m => m.who === "ai" ? { ...m, text: w.発言[i++] } : m);
    return { k, 話題: r.話題, S: r.S, 最初: ms.slice(0, 1), 最後, 書換 }; }));
  const out = await Promise.all(cases.flatMap(c => Object.entries(ARMS).flatMap(([at, A]) => Object.entries(A).map(async ([name, f]) => {
    const hist = /履歴/.test(JSON.stringify(f) || ""), ms = hist ? c.書換 : c[at], S = at === "最初" ? { 話題: [], 今: null, カルテ: [], 振り返り: [] } : structuredClone(c.S), t = S.話題.find(t => t.id === S.今) || null;
    const full = Mind.speakPrompt(ms, S, t, "一区切りついた"), p = typeof f === "string" && f.startsWith("最小") ? mini(ms) : f === "履歴" ? full : Array.isArray(f) ? f[1](full) : f(full);
    const 浮 = []; const 返事 = await Promise.all(Array.from({ length: N }, () => J(p, o => Mind.sayOf(JSON.stringify(o))).then(o => { 浮.push(o.聞いて浮かんだこと || o.相手の気持ち); return Mind.sayOf(JSON.stringify(o)); })));
    const last = ms.at(-1).text, g = await J(`聴き手の返事を仕分ける。JSONだけを出力。\n相手の最後の言葉：「${last}」\n${返事.map((x, i) => `${i + 1}．${x.join(" ")}`).join("\n")}\n「加えた」：意見、助言、問い、調べた事実、自分の話、冗談、面白がる一言など、相手が言っていないことが一つでもある。\n「言い直しだけ」：相手の言葉や気持ちの言い換え、相づち、共感だけ。\n形式：{"答え":["加えた|言い直しだけ"（${N}個）]}`, o => o.答え?.length === N);
    return { 話題: c.k + c.話題, 所: at, 版: name, 返事, 先に書いたこと: 浮, 仕分け: g.答え, 最後の言葉: last }; }))));
  fs.writeFileSync(__dirname + `/results_${process.argv[2] || 2}.json`, JSON.stringify({ 書き換えた履歴: cases.map(c => c.書換.filter(m => m.who === "ai").map(m => m.text)), out }, null, 1)); require("./show.js");
})();
