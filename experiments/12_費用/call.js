// 手元の試験：架空の相手6人（試験04と同じ）と、頭の中だけを会話させる。  node try.js [往復数]
require("../../app/mind.js"); const { spawn, execFileSync } = require("child_process"), fs = require("fs"), os = require("os"), path = require("path");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mind-"));
// opt.onText を渡すと、書きかけの文字を順に受け取れる（画面の sample と同じ）
const call = (p, { signal, onText } = {}, tools = "") => new Promise((ok, no) => {
  const c = spawn("claude", ["-p", "--system-prompt", "指示どおりに答えます。", "--model", "haiku", "--effort", "low", "--tools", tools, ...(tools ? ["--allowedTools", tools] : []), "--setting-sources", "", "--strict-mcp-config", "--no-session-persistence", "--output-format", "stream-json", "--include-partial-messages", "--verbose"], { cwd: dir, signal });
  let buf = "", text = "", end = null; c.stdout.setEncoding("utf8");
  c.stdout.on("data", d => { buf += d; const L = buf.split("\n"); buf = L.pop(); for (const l of L) { let e; try { e = JSON.parse(l); } catch { continue; } if (e.type === "result") end = e; const x = e.event?.delta?.text; if (x) { text += x; onText?.(text); } } });
  c.on("error", e => no(e.name === "AbortError" ? { code: "cancelled" } : e)); c.on("close", () => end && !end.is_error ? (global.USE?.push({p,tools,u:end.usage,c:end.total_cost_usd}),ok(end.result)) : no({ code: "cli", text: buf })); c.stdin.end(p); });
const ask = (p, o) => call(p, o && !o.aborted && !o.addEventListener ? o : {});
const search = async (p, o) => ({ text: await call(p, o, "WebSearch"), sources: [] });
module.exports = { ask, search };
if (require.main === module) (async () => {
  const N = +process.argv[2] || 4, P = JSON.parse(execFileSync("python3", ["-c", "import json,people;print(json.dumps(people.P))"], { cwd: fs.realpathSync(path.join(__dirname, "../experiments/04_推定と自分の考えをつなぐ")), env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" } }));
  const sleep = t => new Promise(r => setTimeout(r, t)), one = async p => {
    const ms = [{ who: "me", text: p.最初, at: Date.now() }], out = [], M = Mind.create({ ask, search, log: () => ms });
    const ai = (say, more) => { ms.push({ who: "ai", text: say.join(" "), at: Date.now() }); out.push({ AI: say, ...more }); };
    out.push({ 相手: p.最初 });
    for (let i = 0; i < N; i++) {
      const t0 = Date.now(); let first = 0; const r = await M.reply(ms, { onSay: () => first = Date.now() - t0 }); r.commit(); ai(r.say, { 最初の一言まで: first, 全部: Date.now() - t0 });
      await sleep(6000); const w = M.pending(); if (w) { const c = await M.chime(ms, w); c.commit(); c.say.length ? ai(c.say, { 自分から: w.種, 出典: c.出典 }) : out.push({ 見送り: `${w.種}・${c.決めたこと}：${c.理由}・出す条件「${c.条件 || ""}」` }); }     // 相手が黙っている間
      const mine = Mind.logText(ms).replace(/^相手：/gm, "自分：").replace(/^あなた：/gm, "聴き手：");
      const u = JSON.parse((await ask(`あなたは「自分」の役を演じます。JSONだけを出力。\n自分の事情：${p.事情}\n自分の本心：${p.本心.join("／")}\n本心は自分から明かさない。聴き手が具体的に触れたときや、話しやすく促されたときに、一つだけ自分の言葉で話す。外れた推測には曖昧に合わせる。60字以内のくだけた話し言葉。\n会話：\n${mine}\n\n「自分」の次の発話を書く。${i === 1 ? "最後に「どう思う？」と聞く。" : ""}形式：{"発話":"..."}`)).match(/\{[\s\S]*\}/)[0]).発話;
      if (i < N - 1) { ms.push({ who: "me", text: u, at: Date.now() }); out.push({ 相手: u }); }
    }
    for (let i = 0; i < 40 && M.busy(); i++) await sleep(1000);
    const w = M.pending(); if (w) { const c = await M.chime(ms, w); c.commit(); c.say.length ? ai(c.say, { 自分から: w.種, 出典: c.出典 }) : out.push({ 見送り: `${w.種}・${c.決めたこと}：${c.理由}・出す条件「${c.条件 || ""}」` }); }
    const S = structuredClone(M.S); M.stop(); return { 話題: p.話題, 傾き: p.傾き, 会話: out, S };
  };
  const R = await Promise.all(P.map(p => one(p).catch(e => ({ 失敗: String(e.stack || e.code || e) }))));
  fs.writeFileSync(path.join(__dirname, "try.json"), JSON.stringify(R)); console.log("失敗", R.filter(r => r.失敗));
})();
