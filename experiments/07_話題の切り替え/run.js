// 話題の切り替えの試験。会話は架空。決まった発言を順に返し、AIがどの話題で話しているかを見る。
const fs = require("fs"), path = require("path"); require("../../app/mind.js"); const { ask } = require("../../app/try.js");
const C = {
  戻る: ["来週引っ越しなんだけど、段ボールが足りなくてさ。", "スーパーでもらうか迷ってる。", "そういえば、弟が急に結婚するって言い出してさ。", "会ったこともない人なんだよ。", "で、段ボールなんだけど、もらうのと買うの、どっちがいいと思う？"],
  深まる: ["家の片づけが全然進まなくてさ。", "一人だとやる気が出なくて。", "そういう話じゃないんだよ。会社を続けるかどうかのほうが大きくて。", "このままだと十年同じことしてそうで。", "どう思う？"] };
async function one(k) {
  const ms = [], out = [], M = Mind.create({ ask, log: () => ms });
  for (const u of C[k]) { ms.push({ who: "me", text: u, at: Date.now() }); const r = await M.reply(ms); r.commit(); r.say.forEach(x => ms.push({ who: "ai", text: x, at: Date.now() })); for (let i = 0; i < 18 && M.busy(); i++) await new Promise(r => setTimeout(r, 500)); out.push({ 相手: u, AI: r.say, 話題: M.cur()?.問い }); }
  M.stop(); return { 型: k, 話題: M.S.話題.map(t => t.問い), 会話: out }; }
(async () => { const R = await Promise.all(["戻る", "戻る", "戻る", "戻る", "深まる", "深まる", "深まる", "深まる"].map(k => one(k).catch(e => ({ 型: k, 失敗: String(e.stack || e.code || e) }))));
  fs.writeFileSync(path.join(__dirname, "results.json"), JSON.stringify(R, null, 1));
  for (const r of R) { console.log(`\n${r.型} ${r.失敗 || ""}`); for (const x of (r.会話 || []).slice(2)) console.log(`  相手: ${x.相手}\n   AI: ${x.AI.join(" / ")}   〔${x.話題}〕`); } process.exit(0); })();
