// ⑮の採点だけの試験：同じねらいに、反応だけを変えて返し、点が分かれるかを見る。架空の会話。
// node run.js → results.json
const fs = require("fs"), path = require("path");
require("../../app/mind.js"); const { ask } = require("../../app/try.js");
const C = {
  知る: { 前: "最近、朝に走るのをやめちゃってさ。", AI: "やめたんだね。何かあったのかな。", 高: "実は膝より、一緒に走ってた友達が引っ越したのが大きくて。一人だと寂しいんだよね。", 中: "膝が痛くなった。", 低: "うーん、まあ別に。" },
  支援: { 前: "英語をまた始めたいのに、続かないんだよね。", AI: "続けたいんだね。毎日やるとしたら、どの時間なら無理がないかな。", 高: "通勤の電車なら毎日あるな。明日から10分だけ聞いてみる。", 中: "なんか少し気が楽になったよ。", 低: "いや、やっぱり無理だと思う。もういいや。" },
  正す: { 前: "卵は一日一個までしか食べちゃだめなんだよね。", AI: "健康な人なら、一個までと決まってるわけじゃないらしいよ。", 高: "あ、昔の目安を信じてただけか。じゃあ数より、食事全体で見たほうがいいんだな。", 中: "え、そうなの？どうしてだろう。", 低: "そうだね。" } };
const wait = t => new Promise(r => setTimeout(r, t));
async function one(aim, level) {
  const c = C[aim], ms = [{ who: "me", text: c.前, at: 1 }]; let done = false;
  const stub = { 考え: "まだ決めない", 決め手: "" };
  const M = Mind.create({ log: () => ms, search: async () => ({ text: "{}", sources: [] }), ask: async (p, o) => {
    if (p.includes(`のねらいは「${aim}」だった`)) { const r = await ask(p, o); done = true; return r; }
    if (p.includes('形式：{"ねらい"')) return JSON.stringify({ ねらい: aim, 発話: ["うん"], 裏へ: { 話題: "この件をどうするか", 新しい事実: [], 問い: "" } });
    if (p.includes('形式：{"望み"')) return JSON.stringify({ 望み: "", 仮説: [] });
    return JSON.stringify(stub); } });
  await M.reply(ms); await wait(100); ms.push({ who: "ai", text: c.AI, at: 2 }, { who: "me", text: c[level], at: 3 }); await M.reply(ms);
  for (let i = 0; i < 90 && !(M.S.振り返り || []).length; i++) await wait(500);
  const r = (M.S.振り返り || [])[0]; M.stop(); return { ねらい: aim, 反応: level, 点: r?.点 ?? null, 訳: r?.訳 };
}
(async () => {
  const jobs = Object.keys(C).flatMap(a => ["高", "中", "低"].flatMap(l => [1, 2, 3].map(() => [a, l]))), out = [];
  await Promise.all(Array.from({ length: 9 }, async () => { while (jobs.length) out.push(await one(...jobs.shift())); }));
  fs.writeFileSync(path.join(__dirname, "results.json"), JSON.stringify(out, null, 1));
  for (const a of Object.keys(C)) console.log(a, ["高", "中", "低"].map(l => `${l}:${out.filter(x => x.ねらい === a && x.反応 === l).map(x => x.点)}`).join("  "));
  process.exit(0);
})();
