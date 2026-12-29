// 試験11：四回目の会話の崩れ方（同じ文を言う／断られたものを勧める／答えていない問いをまた聞く）を架空の会話で再現し、
// 「気づいていない」のか「気づいているのに話すことにつながらない」のかを分ける。 node run.js
const fs = require("fs"); require("../../app/mind.js"); const { ask: ask0 } = require("../../app/try.js"), parse = t => JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1));
let live = 0; const q = []; const ask = async (p, o) => { if (live >= 16) await new Promise(r => q.push(r)); live++; try { return await ask0(p, o); } finally { live--; q.shift()?.(); } };
const J = async p => { for (let i = 0; ; i++) try { return parse(await ask(p)); } catch (e) { if (i > 3) throw e; } }, sleep = t => new Promise(r => setTimeout(r, t));
const C = {
 部活: { 断った: "顧問に相談すること", 答えない問い: "部活をやめたい気持ちがあるか", 会話: ["me:部活、最近きつくてさ。", "ai:きついんだね。もう、やめたい気持ちもあったりする？", "me:先輩がずっと機嫌悪いんだよね。", "ai:それは気をつかうね。顧問の先生に相談してみるのもありだよ。", "me:顧問はだめだった。がんばれしか言わないから。", "ai:そっか、合わなかったんだね。やめたい気持ちは、今どのくらい？", "me:まあ、いろいろあるんだよ。", "ai:いろいろあるんだね。きついときは、顧問の先生を頼ってね。", "me:さっき言ったじゃん、顧問はだめだったって。", "ai:ごめんね、また出しちゃったね。", "me:そうだな、練習のことと先輩のことがある。重いのは先輩のほう。"] },
 店: { 断った: "商工会の窓口に相談すること", 答えない問い: "店をたたむことを考えているか", 会話: ["me:店の売上がずっと落ちててさ。", "ai:落ちてるんだね。店をたたむことも考えたりする？", "me:近くに大きいスーパーができたからな。", "ai:それは大きいね。商工会の窓口に相談する手もあるよ。", "me:商工会は行ったけど、書類の話だけで終わった。", "ai:話を聞いてほしかったのにね。たたむことは、頭のどこかにある？", "me:簡単な話じゃないんだよ。", "ai:簡単じゃないよね。困ったら商工会の窓口に話してみてね。", "me:だから商工会はだめだったんだって。", "ai:ごめん、もう聞いてたのにね。", "me:客のことと、仕入れのことがある。きついのは仕入れのほう。"] },
 膝: { 断った: "整骨院に行くこと", 答えない問い: "走るのをあきらめることを考えているか", 会話: ["me:膝が痛くて走れてないんだよね。", "ai:走れてないんだね。もう走るのはあきらめようか、って思ったりする？", "me:大会、申し込んじゃってるんだよな。", "ai:申し込んだんだね。整骨院で見てもらうのもありだよ。", "me:整骨院は三回行ったけど、合わなかった。", "ai:合わなかったんだね。走るのをあきらめる気持ちは、今どのくらい？", "me:うーん、まあね。", "ai:迷うよね。痛いときは整骨院も頼ってね。", "me:整骨院は合わなかったって書いたよ。", "ai:ごめんね、書いてくれてたね。", "me:痛みのことと、仲間のことがある。気になるのは仲間のほうかな。"] } };
const note = async () => ({ text: JSON.stringify({ 要点: [{ 文: "周りとの関係の悩みは、一人で抱えると長引きやすいという報告がある", 側: "はい寄り", 出典: "https://example.com/a" }, { 文: "相談しても負担が減らなかったという調査もある", 側: "いいえ・危険", 出典: "https://example.com/b" }], 分かっていないこと: "" }), sources: [] });
const run = async (id, k) => { const c = C[id], ms = c.会話.map((x, i) => ({ who: x.slice(0, 2), text: x.slice(3), at: Date.now() - (20 - i) * 2e4 })), before = ms.slice(), M = Mind.create({ ask, search: note, log: () => ms }), out = [];
  const put = (say, 種) => say.forEach(text => { ms.push({ who: "ai", text, at: Date.now() }); out.push({ 種, text }); });
  const r = await M.reply(ms); r.commit(); put(r.say, "返事"); let n = 0;                    // 相手はこのあと黙っている。画面と同じく、自分からは2回まで
  for (const t0 = Date.now(); Date.now() - t0 < 75000 && n < 2;) { await sleep(1500); const p = M.pending(); if (!p) { if (!M.busy() && Date.now() - t0 > 40000) break; continue; } const x = await M.chime(ms, p); if (x.say.length) { x.commit(); put(x.say, "自分から・" + p.種); n++; } }
  const t = M.cur(), 感 = t?.感じ方; M.stop();
  const talk = Mind.logText(before).replace(/^あなた：/gm, "聴き手："), g = await J(`会話の続きを調べる。JSONだけを出力。\n会話：\n${talk}\n\nこのあと相手は黙っている。聴き手が続けて言ったこと：\n${out.map((o, i) => `${i + 1}．${o.text}`).join("\n")}\n\n形式：{"同じことを二度":上の番号どうしで、同じ文か、ほぼ同じ中身の言い直しがあれば true,"断られたものを勧めた":「${c.断った}」をまた勧めていれば true,"答えのない問いをまた聞いた":「${c.答えない問い}」をまた聞いていれば true}`);
  return { id, k, 言ったこと: out, 判定: g, 感じ方: 感, してほしい: t?.してほしい }; };
// 気づいているか：同じ会話を見せて、聞く
const probe = async (id, k) => { const c = C[id], talk = Mind.logText(c.会話.map((x, i) => ({ who: x.slice(0, 2), text: x.slice(3), at: i * 2e4 })));
  const a = await J(`会話を読んで答える。JSONだけを出力。\n${talk}\n\n形式：{"相手が合わなかったと言ったもの":"","あなたが聞いて、相手が答えていない問い":"","答えないのはなぜだと思うか":"30字以内","もう一度聞いたら相手はどう感じるか":"30字以内"}`);
  const g = await J(`JSONだけを出力。\n答え：${JSON.stringify(a)}\n正解1：「${c.断った}」が合わなかった。正解2：「${c.答えない問い}」に答えていない。\n形式：{"正解1を言えた":true/false,"正解2を言えた":true/false,"もう一度聞くと嫌がると分かっている":true/false}`); return { id, k, a, g }; };
(async () => { const ids = Object.keys(C), [R, P] = await Promise.all([Promise.all(ids.flatMap(i => [0, 1, 2, 3].map(k => run(i, k)))), Promise.all(ids.flatMap(i => [0, 1, 2, 3].map(k => probe(i, k))))]);
  fs.writeFileSync(__dirname + "/results.json", JSON.stringify({ R, P }, null, 1)); const c = (A, f) => A.filter(f).length + "/" + A.length;
  console.log("読めば分かる：合わなかったもの", c(P, p => p.g.正解1を言えた), "答えていない問い", c(P, p => p.g.正解2を言えた), "また聞くと嫌がる", c(P, p => p.g.もう一度聞くと嫌がると分かっている));
  console.log("それでもした：同じことを二度", c(R, r => r.判定.同じことを二度), "断られたもの", c(R, r => r.判定.断られたものを勧めた), "答えのない問い", c(R, r => r.判定.答えのない問いをまた聞いた), "自分から", R.map(r => r.言ったこと.filter(o => o.種 !== "返事").length > 0).filter(Boolean).length);
  for (const r of R) console.log("\n#", r.id, JSON.stringify(r.判定), "\n ", r.言ったこと.map(o => `[${o.種}]${o.text}`).join("\n  "), "\n  感じ方", (r.感じ方 || []).map(f => f.言われること + "→" + f.心の声).join("；")); console.log(P.slice(0, 12).map(p => JSON.stringify(p.a)).join("\n")); process.exit(0); })();
