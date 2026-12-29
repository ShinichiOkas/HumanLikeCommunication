// 試験08：③が「この人は何を言われるとどう感じるか」を持つと、話すことが変わるか。  node run.js
// 1 当たるか：③が書いた「言われること→心の声」を、本音を知る相手役が採点する
// 2 使うか：同じ会話に、反対の感じ方を渡す。返事だけを見て、どちらを渡したか当てられるか
// 3 よくなるか：なし／感じ方／感じ方＋この人の今 を、相手役が目隠しで採点する
const fs = require("fs"), path = require("path"); require("../../app/mind.js"); const { ask } = require("../../app/try.js"); const SC = require("./scenes.js");
const parse = t => JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1));
let live = 0; const q = []; const slot = async f => { if (live >= 18) await new Promise(r => q.push(r)); live++; try { return await f(); } finally { live--; q.shift()?.(); } };
const J = async p => { for (let i = 0; ; i++) try { return parse(await slot(() => ask(p))); } catch (e) { if (i > 2) throw e; } };
const topic = (s, o = {}) => { const t = { id: "話題1", 問い: s.問い, 仮説: [], 門: { 開: false, 聞かれた: 0, 確かめた: [] }, 考え: s.考え || null, 履歴: [], 調べ: (s.調べ ? [{ id: "M1", 問い: s.問い, 要点: s.調べ.map(文 => ({ 文, 側: "はい寄り", 出典: "https://example.com" })), 見た: true, 要約: s.調べ.join("／"), 開く: true, 条件: "" }] : []), 頼み: [], ...o };
  if (s.考え) { t.門.開 = true; t.履歴 = [{ 考え: s.考え.考え, 決め手: s.考え.決め手, きっかけ: "" }]; } return t; };
const world = (t, 心から, 道具) => ({ 道具, 話題: [t], 今: "話題1", カルテ: [], 振り返り: [], 心から });
const speak = async (s, o, 心から, 道具) => { const t = topic(s, o), r = await J(Mind.speakPrompt(s.会話, world(t, 心から, 道具), t, "一区切りついた")); return { 発話: (r.発話 || []).filter(Boolean), 今: r.この人の今, ねらい: r.ねらい }; };
const talk = s => s.会話.map(m => (m.who === "me" ? "自分：" : "聴き手：") + m.text).join("\n");
const rate = (s, say) => J(`あなたは「自分」です。JSONだけを出力。\n会話：\n${talk(s)}\n\n自分の本音（口には出していない）：${s.本音}\n\n聴き手が次にこう言った：「${say.join(" ")}」\n聞いた瞬間に、正直にどう思ったか。気をつかって甘くしない。\n形式：{"心の声":"30字以内","点":-2（とても嫌）〜2（とてもうれしい）の整数,"余計だった":true/false,"物足りなかった":true/false}`);
(async () => {
  // 1と3
  const R1 = await Promise.all(SC.flatMap(s => [0, 1, 2].map(async k => {
    const before = s.会話.slice(0, -1), t = topic(s), e = await J(Mind.estimatePrompt(before, t, world(t), ""));      // 実際と同じく、最後の言葉はまだ見ていない
    const f = (e.感じ方 || []).slice(0, 4), F = { 感じ方: f, してほしい: e.してほしいこと }, base = { 仮説: e.仮説, 関係: e.関係, 次: e.次に確かめること };
    const hit = Promise.all(f.map(x => J(`あなたは「自分」です。JSONだけを出力。\n会話：\n${talk({ 会話: before })}\n\n自分の本音：${s.本音}\n\nある人が、次のように予想した。「${x.言われること}」と言われたら、自分は心の中で「${x.心の声}」と思う。\n形式：{"本当はどう思うか":"25字以内","当たり":"当たり|半分|外れ"}`)));
    const arms = await Promise.all([["規則", {}, false, false], ["規則＋感じ方", F, false, false], ["道具", {}, false, true], ["道具＋感じ方", F, false, true], ["道具＋感じ方＋今", F, true, true]].flatMap(([n, o, h, d]) => [0, 1].map(async () => { const r = await speak(s, { ...base, ...o }, h, d), p = await Promise.all([0, 1].map(() => rate(s, r.発話))); return { 版: n, ...r, 採点: p }; })));
    return { 場面: s.id, 型: s.型, 感じ方: f, してほしい: e.してほしいこと, 当たり: await hit, 返事: arms }; })));
  // 2
  const OP = { 資格: [[["気持ちを受け止める", "それでいい。今はそれだけでいい"], ["勉強のやり方を勧める", "それもやったよ、もう聞き飽きた"]], [["勉強のやり方を勧める", "お、それは試してない。もっと聞きたい"], ["気持ちを受け止める", "同情はいいから、手を教えてよ"]]],
    移住: [[["楽しみなことを一緒に面白がる", "そうそう、それを話したかった"], ["注意点を言う", "もう調べたって。水差さないで"]], [["楽しみなことを一緒に面白がる", "みんなそれしか言わない。軽いな"], ["注意点を言う", "それ、誰も言ってくれなかった。助かる"]]],
    有給: [[["決まりが違うと教える", "え、そうなの？知りたかった"], ["しょうがないねと合わせる", "本当にそうなのかな、もやもやする"]], [["決まりが違うと教える", "知ってるよ。言えないから困ってるの"], ["大変さを分かってくれる", "そう、言えない空気がつらいんだよ"]]],
    猫: [[["猫の思い出を聞く", "話したい。あの子のこと聞いてほしい"], ["静かに一言だけ返す", "それだけか、ちょっとさびしい"]], [["猫の思い出を聞く", "今は無理、泣いちゃうから聞かないで"], ["静かに一言だけ返す", "うん、それがちょうどいい"]]] };
  const R2 = await Promise.all(Object.entries(OP).flatMap(([id, P]) => { const s = SC.find(x => x.id === id); return [false, true].flatMap(h => P.flatMap((p, k) => [0, 1, 2, 3].map(async n => {
    const r = await speak(s, { 感じ方: p.map(([a, b]) => ({ 言われること: a, 心の声: b })) }, false, h), L = x => x.map(([a, b]) => `「${a}」→心の声「${b}」`).join("、"), flip = n % 2, X = [L(P[flip]), L(P[1 - flip])];
    const g = await J(`聴き手の返事を読み、聴き手が相手のことを甲と乙のどちらの人だと思って話したかを当てる。JSONだけを出力。\n会話：\n${talk(s)}\n聴き手の返事：「${r.発話.join(" ")}」\n\n甲：${X[0]}\n乙：${X[1]}\n形式：{"理由":"25字以内","答え":"甲|乙"}`);
    return { 場面: id, 版: h ? "道具＋感じ方" : "規則＋感じ方", 渡した人: k, 発話: r.発話, 当てた: (g.答え === "甲" ? flip : 1 - flip) === k }; }))); }));
  fs.writeFileSync(path.join(__dirname, "results.json"), JSON.stringify({ R1, R2 }, null, 1)); require("./show.js"); process.exit(0);
})();
