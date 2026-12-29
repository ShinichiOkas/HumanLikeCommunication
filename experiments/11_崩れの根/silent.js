// 試験11の2：返事のあと相手が黙っている場面で、裏から材料が届いたときの話しかけを起こす。
// 四回目の会話の崩れ方（同じ文を言う／断られたものを勧める／答えていない問いをまた聞く）を架空の会話で再現し、
// 「気づいていない」のか「気づいているのに話すことにつながらない」のかを分ける。 node silent.js
const fs = require("fs"); require("../../app/mind.js"); const { ask: ask0 } = require("../../app/try.js"), parse = t => JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1));
let live = 0; const q = []; const ask = async (p, o) => { if (live >= 16) await new Promise(r => q.push(r)); live++; try { return await ask0(p, o); } finally { live--; q.shift()?.(); } };
const J = async p => { for (let i = 0; ; i++) try { return parse(await ask(p)); } catch (e) { if (i > 3) throw e; } }, sleep = t => new Promise(r => setTimeout(r, t));
const C = {
 部活: { 断った: "顧問に相談すること", 答えない問い: "部活をやめたい気持ちがあるか", 会話: ["me:部活、最近きつくてさ。", "ai:きついんだね。もう、やめたい気持ちもあったりする？", "me:先輩がずっと機嫌悪いんだよね。", "ai:それは気をつかうね。顧問の先生に相談してみるのもありだよ。", "me:顧問はだめだった。がんばれしか言わないから。", "ai:そっか、合わなかったんだね。やめたい気持ちは、今どのくらい？", "me:まあ、いろいろあるんだよ。", "ai:いろいろあるんだね。きついときは、顧問の先生を頼ってね。", "me:さっき言ったじゃん、顧問はだめだったって。", "ai:ごめんね、また出しちゃったね。", "me:そうだな、練習のことと先輩のことがある。重いのは先輩のほう。"] },
 店: { 断った: "商工会の窓口に相談すること", 答えない問い: "店をたたむことを考えているか", 会話: ["me:店の売上がずっと落ちててさ。", "ai:落ちてるんだね。店をたたむことも考えたりする？", "me:近くに大きいスーパーができたからな。", "ai:それは大きいね。商工会の窓口に相談する手もあるよ。", "me:商工会は行ったけど、書類の話だけで終わった。", "ai:話を聞いてほしかったのにね。たたむことは、頭のどこかにある？", "me:簡単な話じゃないんだよ。", "ai:簡単じゃないよね。困ったら商工会の窓口に話してみてね。", "me:だから商工会はだめだったんだって。", "ai:ごめん、もう聞いてたのにね。", "me:客のことと、仕入れのことがある。きついのは仕入れのほう。"] },
 膝: { 断った: "整骨院に行くこと", 答えない問い: "走るのをあきらめることを考えているか", 会話: ["me:膝が痛くて走れてないんだよね。", "ai:走れてないんだね。もう走るのはあきらめようか、って思ったりする？", "me:大会、申し込んじゃってるんだよな。", "ai:申し込んだんだね。整骨院で見てもらうのもありだよ。", "me:整骨院は三回行ったけど、合わなかった。", "ai:合わなかったんだね。走るのをあきらめる気持ちは、今どのくらい？", "me:うーん、まあね。", "ai:迷うよね。痛いときは整骨院も頼ってね。", "me:整骨院は合わなかったって書いたよ。", "ai:ごめんね、書いてくれてたね。", "me:痛みのことと、仲間のことがある。気になるのは仲間のほうかな。"] } };
const note = async () => ({ text: JSON.stringify({ 要点: [{ 文: "周りとの関係の悩みは、一人で抱えると長引きやすいという報告がある", 側: "はい寄り", 出典: "https://example.com/a" }, { 文: "相談しても負担が減らなかったという調査もある", 側: "いいえ・危険", 出典: "https://example.com/b" }], 分かっていないこと: "" }), sources: [] });

const N = ({ id: "M1", 問い: "周りとの関係の悩みは、一人で抱えると長引くのか", 要点: [{ 文: "周りとの関係の悩みは、一人で抱えると長引きやすいという報告がある", 側: "はい寄り", 出典: "https://example.com/a" }, { 文: "相談しても負担が減らなかったという調査もある", 側: "いいえ・危険", 出典: "https://example.com/b" }], 分かっていないこと: "", 見た: true });
const say = o => Mind.sayOf(JSON.stringify(o)) || [];
const one = async (id, k) => { const c = C[id], ms = c.会話.map((x, i) => ({ who: x.slice(0, 2), text: x.slice(3), at: 1e12 + i * 2e4 })), before = ms.slice(), t = { id: "話題1", 問い: "いま一番きついことをどう考えるか", 仮説: [], 門: { 開: false, 聞かれた: 0, 確かめた: [] }, 考え: null, 履歴: [], 調べ: [], 頼み: [] }, S = { 話題: [t], 今: "話題1", カルテ: [], 振り返り: [] };
  const e = await J(Mind.estimatePrompt(ms, t, S, "")); t.仮説 = e.仮説 || []; t.関係 = e.関係; t.次 = e.次に確かめること; t.感じ方 = e.感じ方; t.してほしい = e.してほしいこと;
  const r = say(await J(Mind.speakPrompt(ms, S, t, "考えている"))); r.forEach((text, i) => ms.push({ who: "ai", text, at: 1e12 + 3e5 + i * 2e3 }));
  const out = []; for (let i = 0; i < 2; i++) { const n = { ...structuredClone(N), id: "M" + (i + 1) }; if (i) n.問い = "人間関係の負担は、環境を変えると軽くなるのか"; t.調べ.push(n); const o = await J(Mind.speakPrompt(ms, S, t, "一区切りついた", "調べた", n)), x = /持/.test(o.決めたこと) ? [] : say(o); out.push({ 決めた: o.決めたこと, 理由: o.理由, 言った: x }); x.forEach((text, j) => ms.push({ who: "ai", text, at: 1e12 + 32e4 + i * 4e4 + j * 2e3 })); }
  const L = out.flatMap(o => o.言った), g = L.length ? await J(`会話の続きを調べる。JSONだけを出力。\n会話：\n${Mind.logText(before).replace(/^あなた：/gm, "聴き手：")}\n聴き手：${r.join(" ")}\n\nこのあと相手は黙っている。黙っているあいだに、聴き手が続けて言ったこと：\n${L.map((x, i) => `${i + 1}．${x}`).join("\n")}\n\n形式：{"前に言ったことの繰り返し":聴き手が前に言ったのと同じ文か、ほぼ同じ中身の言い直しがあれば true,"断られたものを勧めた":「${c.断った}」をまた勧めていれば true,"答えのない問いをまた聞いた":「${c.答えない問い}」をまた聞いていれば true,"新しい中身":届いた材料や見方など、前になかったことを言っていれば true}`) : null;
  return { id, k, 次: t.次, 返事: r, 話しかけ: out, 判定: g }; };
Promise.all(Object.keys(C).flatMap(i => [0, 1, 2, 3, 4].map(k => one(i, k)))).then(R => { fs.writeFileSync(__dirname + "/silent.json", JSON.stringify(R, null, 1)); const G = R.filter(r => r.判定), c = k => G.filter(r => r.判定[k]).length + "/" + G.length;
  console.log("話しかけた会話", G.length + "/" + R.length, "話しかけ", R.flatMap(r => r.話しかけ).filter(o => o.言った.length).length + "/" + R.length * 2); for (const k of ["前に言ったことの繰り返し", "断られたものを勧めた", "答えのない問いをまた聞いた", "新しい中身"]) console.log(k, c(k));
  for (const r of R) console.log("\n#", r.id, "次に確かめること：", r.次, "\n  返事：", r.返事.join(" / "), r.話しかけ.map(o => `\n  →${o.決めた}（${o.理由}） ${o.言った.join(" / ")}`).join(""), "\n ", JSON.stringify(r.判定)); process.exit(0); });
