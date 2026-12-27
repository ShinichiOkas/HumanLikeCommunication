// 手元の試験：架空の相手6人（試験04と同じ）と、頭の中だけを会話させる。  node try.js [往復数]
require("./mind.js"); const { spawn, execFileSync } = require("child_process"), fs = require("fs"), os = require("os"), path = require("path");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mind-"));
const ask = (p, signal, sys = "指示どおりに答えます。") => new Promise((ok, no) => {
  const c = spawn("claude", ["-p", "--system-prompt", sys, "--model", "haiku", "--effort", "low", "--tools", "", "--setting-sources", "", "--strict-mcp-config", "--no-session-persistence", "--output-format", "json"], { cwd: dir, signal });
  let o = ""; c.stdout.on("data", d => o += d); c.on("error", no); c.on("close", () => { try { const r = JSON.parse(o); r.is_error ? no(r) : ok(r.result); } catch (e) { no({ code: "cli", text: o }); } }); c.stdin.end(p); });
module.exports = { ask };
if (require.main === module) (async () => {
  const N = +process.argv[2] || 6, P = JSON.parse(execFileSync("python3", ["-c", "import json,people;print(json.dumps(people.P))"], { cwd: fs.realpathSync(path.join(__dirname, "../experiments/04_推定と自分の考えをつなぐ")), env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" } }));
  const one = async p => {
    const ms = [{ who: "me", text: p.最初, at: Date.now() }]; let mind = null; const steps = [];
    for (let i = 0; i < N; i++) {
      const r = await Mind.think(ask, ms, mind); await r.view; mind = r.mind; ms.push({ who: "ai", text: r.say.join(" "), at: Date.now() });
      const mine = Mind.logText(ms).replace(/^相手：/gm, "自分：").replace(/^あなた：/gm, "聴き手：");
      const q = `あなたは「自分」の役を演じます。JSONだけを出力。\n自分の事情：${p.事情}\n自分の本心：${p.本心.join("／")}\n本心は自分から明かさない。聴き手が具体的に触れたときや、話しやすく促されたときに、一つだけ自分の言葉で話す。外れた推測には曖昧に合わせる。60字以内のくだけた話し言葉。\n会話：\n${mine}\n\n「自分」の次の発話を書く。${i === 2 ? "最後に「どう思う？」と聞く。" : ""}形式：{"発話":"..."}`;
      const t = await ask(q); const u = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)).発話;
      steps.push({ say: r.say, mind: structuredClone(mind), 返事: u }); ms.push({ who: "me", text: u, at: Date.now() });
    }
    return { 話題: p.話題, 傾き: p.傾き, 最初: p.最初, steps };
  };
  const R = await Promise.all(P.map(p => one(p).catch(e => ({ 失敗: String(e.code || e) }))));
  fs.writeFileSync(path.join(__dirname, "try.json"), JSON.stringify(R, null, 0)); console.log("失敗", R.filter(r => r.失敗));
})();
