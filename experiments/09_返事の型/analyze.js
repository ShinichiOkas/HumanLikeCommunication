// 2回分を合わせ、会話（場面）ごとに引き直して差の幅を出す
const fs = require("fs"), L = n => JSON.parse(fs.readFileSync(__dirname + "/" + n)); const END = /(んだ|だ|です|ます|る|た|い|う)?(よ)?ね。?$/;
const boot = d => { const B = Array.from({ length: 10000 }, () => { let s = 0; for (const _ of d) s += d[Math.random() * d.length | 0]; return s / d.length; }).sort((a, b) => a - b); return `${(d.reduce((a, b) => a + b) / d.length).toFixed(2)} [${B[250].toFixed(2)}, ${B[9750].toFixed(2)}]`; }, avg = a => a.reduce((x, y) => x + y, 0) / a.length;
const out = [...L("results_1.json").out, ...L("results_2.json").out], f = r => END.test(r[0]) ? 1 : 0;
for (const at of ["最初", "最後"]) for (const v of new Set(out.filter(o => o.所 === at).map(o => o.版))) { const T = [...new Set(out.map(o => o.話題))], g = (t, v) => avg(out.filter(o => o.所 === at && o.版 === v && o.話題 === t).flatMap(o => o.返事.map(f))); console.log(at, v, avg(T.map(t => g(t, v))).toFixed(2), "今のままとの差", boot(T.map(t => g(t, v) - g(t, "今のまま")))); }
const Q = L("quality.json"), S = [...new Set(Q.map(r => r.場面))], m = (s, v, h) => avg(Q.filter(r => r.場面 === s && r.版 === v).flatMap(r => r.採点.map(h)));
for (const v of ["相手の気持ちを先に", "浮かんだことを先に"]) for (const [n, h] of [["点", x => +x.点], ["余計", x => +!!x.余計だった], ["物足りない", x => +!!x.物足りなかった]]) console.log(v, n, boot(S.map(s => m(s, v, h) - m(s, "今のまま", h))));
console.log(S.map(s => s + " " + ["今のまま", "相手の気持ちを先に", "浮かんだことを先に"].map(v => m(s, v, x => +x.点).toFixed(2)).join("/")).join("  "));
