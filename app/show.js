// try.json を読みやすく出す
const R = require("./try.json"), med = a => a.sort((x, y) => x - y)[a.length >> 1];
for (const r of R.filter(r => !r.失敗)) { console.log("\n##", r.話題, r.傾き);
  for (const x of r.会話) console.log(x.見送り ? "  （" + x.見送り + "）" : x.相手 ? "  相手: " + x.相手 : `AI: ${x.AI.join(" / ")}${x.自分から ? ` 【自分から・${x.自分から}】${(x.出典 || []).join(" ")}` : ` [${(x.最初の一言まで / 1000).toFixed(1)}秒]`}`);
  for (const t of r.S.話題) { console.log(` ・${t.id}「${t.問い}」門${t.門.開} `); t.履歴.forEach(h => console.log(`    考え ${h.考え} ← ${h.きっかけ || "最初"}${h.言った ? "（言った）" : ""}`)); t.調べ.forEach(x => console.log(`    調べ「${x.問い}」 ${x.要点.map(y => y.文 + " " + y.出典).join(" ｜ ") || "出典なし"}${x.話した ? " →話した" : x.条件 ? ` →持っている：${x.条件}` : ""}`)); if (t.調べなかった) console.log("    外へ出さなかった問い：" + t.調べなかった); } }
for (const r of R.filter(r => !r.失敗)) console.log("振り返り", r.話題, r.傾き, (r.S.振り返り || []).map(x => `${x.ねらい}${x.点}（${x.訳}）`).join(" ／ "), "目的：" + (r.S.話題[0]?.目的?.文 || "なし"));
for (const r of R.filter(r => !r.失敗)) console.log("カルテ", r.話題, r.傾き, r.S.カルテ.map(k => `${k.id}［${k.分野}］${k.文}${k.状態 === "過去" ? "（過去）" : ""}`).join(" ／ "));
const a = R.flatMap(r => r.会話 || []).filter(x => x.最初の一言まで); console.log("\n最初の一言まで 中央値", med(a.map(x => x.最初の一言まで)), "最大", Math.max(...a.map(x => x.最初の一言まで)), "全部書き終わるまで", med(a.map(x => x.全部)), a.length);
