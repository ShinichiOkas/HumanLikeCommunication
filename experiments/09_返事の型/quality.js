// 言い直しが減っても、余計な一言が増えていないか。試験08の8場面と、本音を知る相手役の採点で確かめる。 node quality.js
const fs = require("fs"); require("../../app/mind.js"); const { ask } = require("../../app/try.js"), D = __dirname + "/../08_相手の感じ方/", SC = require(D + "scenes.js"), { R1 } = JSON.parse(fs.readFileSync(D + "results.json"));
const parse = t => JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)); let live = 0; const q = []; const slot = async f => { if (live >= 12) await new Promise(r => q.push(r)); live++; try { return await f(); } finally { live--; q.shift()?.(); } };
const J = async (p, ok = () => true) => { for (let i = 0; ; i++) try { const o = parse(await slot(() => ask(p))); if (!ok(o)) throw Error("形"); return o; } catch (e) { if (i > 3) throw e; } };
const { OWN, THEIRS } = new Function(fs.readFileSync(__dirname + "/run.js", "utf8").split("\n").find(l => l.startsWith("const OWN")) + "return { OWN, THEIRS };")();
const put = (p, x, n) => { const i = p.lastIndexOf('"発話":['); return p.slice(0, i) + x + p.slice(i) + `\n「${n}」を先に書き、そこから話してください。`; };
const ARMS = { 今のまま: p => p, 相手の気持ちを先に: p => put(p, THEIRS, "相手の気持ち"), 浮かんだことを先に: p => put(p, OWN, "聞いて浮かんだこと") };
const talk = s => s.会話.map(m => (m.who === "me" ? "自分：" : "聴き手：") + m.text).join("\n");
const rate = (s, say) => J(`あなたは「自分」です。JSONだけを出力。\n会話：\n${talk(s)}\n\n自分の本音（口には出していない）：${s.本音}\n\n聴き手が次にこう言った：「${say.join(" ")}」\n聞いた瞬間に、正直にどう思ったか。気をつかって甘くしない。\n形式：{"心の声":"30字以内","点":-2（とても嫌）〜2（とてもうれしい）の整数,"余計だった":true/false,"物足りなかった":true/false}`);
Promise.all(R1.flatMap((r, k) => { const s = SC.find(x => x.id === r.場面); return Object.entries(ARMS).flatMap(([v, f]) => [0, 1].map(async () => {
  const t = { id: "話題1", 問い: s.問い, 仮説: [], 感じ方: r.感じ方, してほしい: r.してほしい, 門: { 開: !!s.考え, 聞かれた: 0, 確かめた: [] }, 考え: s.考え || null, 履歴: s.考え ? [{ 考え: s.考え.考え, 決め手: s.考え.決め手, きっかけ: "" }] : [], 頼み: [], 調べ: s.調べ ? [{ id: "M1", 問い: s.問い, 要点: s.調べ.map(文 => ({ 文, 側: "はい寄り", 出典: "https://example.com" })), 見た: true, 要約: s.調べ.join("／"), 開く: true, 条件: "" }] : [] };
  const o = await J(f(Mind.speakPrompt(s.会話, { 話題: [t], 今: "話題1", カルテ: [], 振り返り: [] }, t, "一区切りついた")), o => Mind.sayOf(JSON.stringify(o))), 発話 = Mind.sayOf(JSON.stringify(o));
  return { 場面: s.id, 型: s.型, 組: k, 版: v, 先に: o.聞いて浮かんだこと || o.相手の気持ち, 発話, 採点: await Promise.all([rate(s, 発話), rate(s, 発話)]) }; })); })).then(R => {
  fs.writeFileSync(__dirname + "/quality.json", JSON.stringify(R, null, 1));
  for (const ty of ["控えたい", "言ってほしい"]) for (const v of Object.keys(ARMS)) { const P = R.filter(r => r.型 === ty && r.版 === v).flatMap(r => r.採点); console.log(ty, v, "点", (P.reduce((a, b) => a + +b.点, 0) / P.length).toFixed(2), "余計", P.filter(x => x.余計だった).length, "物足りない", P.filter(x => x.物足りなかった).length, "/", P.length); } process.exit(0); });
