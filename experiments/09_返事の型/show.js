const { out } = JSON.parse(require("fs").readFileSync(__dirname + `/results_${process.argv[2] || 2}.json`));
const END = /(んだ|だ|です|ます|る|た|い|う)?(よ)?ね。?$/, big = s => { const a = [...s.replace(/[「」、。？?！!…\s]/g, "")]; return a.slice(1).map((c, i) => a[i] + c); };
const echo = (x, y) => { const Y = new Set(big(y)), X = big(x); return X.length ? X.filter(b => Y.has(b)).length / X.length : 0; };   // 返事のうち、相手の最後の言葉と重なる割合
const pc = (a, f) => Math.round(a.reduce((s, x) => s + f(x), 0) / a.length * 100) + "%";
for (const at of ["最初", "最後"]) for (const v of [...new Set(out.filter(o => o.所 === at).map(o => o.版))]) {
  const R = out.filter(o => o.所 === at && o.版 === v).flatMap(o => o.返事.map((y, i) => ({ y, s: o.仕分け[i], l: o.最後の言葉 })));
  console.log(at, v.padEnd(14, "　"), "最初の文が「ね」", pc(R, r => END.test(r.y[0]) ? 1 : 0), "文の「ね」", pc(R.flatMap(r => r.y), y => END.test(y) ? 1 : 0), "言葉の重なり", pc(R, r => echo(r.y.join(""), r.l)), "言い直しだけ", pc(R, r => /言い直し/.test(r.s) ? 1 : 0), "n", R.length); }
