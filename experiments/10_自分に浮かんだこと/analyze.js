// 今のままとの差（場面ごとに引き直した95%の幅）と、具体的に言えたか
const fs = require("fs"), Q = JSON.parse(fs.readFileSync(__dirname + "/quality_2.json")), P = JSON.parse(fs.readFileSync(__dirname + "/../09_返事の型/quality.json")), avg = a => a.reduce((x, y) => x + y, 0) / a.length;
const boot = d => { const B = Array.from({ length: 10000 }, () => avg(d.map(() => d[Math.random() * d.length | 0]))).sort((a, b) => a - b); return `${avg(d).toFixed(2)} [${B[250].toFixed(2)}, ${B[9750].toFixed(2)}]`; };
const S = [...new Set(Q.map(r => r.場面))], m = (R, s, v, h) => avg(R.filter(r => r.場面 === s && r.版 === v).flatMap(r => r.採点.map(h))), V = [...new Set(Q.map(r => r.版))];
for (const v of V) { const n = (s, re) => { const a = Q.filter(r => r.場面 === s && r.版 === v); return a.filter(r => re.test(r.発話.join(""))).length + "/" + a.length; };
  console.log(v, "点の差", boot(S.map(s => m(Q, s, v, x => +x.点) - m(Q, s, "今のまま", x => +x.点))), "余計の差", boot(S.map(s => m(Q, s, v, x => +!!x.余計だった) - m(Q, s, "今のまま", x => +!!x.余計だった))), "｜有給を教えた", n("有給", /原則|理由.{0,3}(なし|なくて)|基本/), "企画の弱点", n("企画", /来ない|案内/), "猫の思い出", n("猫", /どんな(子|猫|ふう|の)/)); }
console.log("同じ版の揺れ（今のまま）", S.map(s => `${s} ${m(P, s, "今のまま", x => +x.点).toFixed(2)}→${m(Q, s, "今のまま", x => +x.点).toFixed(2)}`).join("  "));
const same = Q.flatMap(r => [[+r.採点[0].点, +r.採点[1].点]]); console.log("同じ返事への2回の採点が一致", same.filter(([a, b]) => a === b).length, "2点以上ずれた", same.filter(([a, b]) => Math.abs(a - b) >= 2).length, "/", same.length);
