// 試験10で比べる指示。Mind.speakPrompt の出力に手を加える（app側は変えない）
const at = p => p.lastIndexOf('"発話":['), put = (p, x, tail) => { const i = at(p); if (i < 0) throw Error("発話がない"); return p.slice(0, i) + x + p.slice(i) + tail; };
const plain = '"浮かんだこと":"相手の話を聞いて、あなた自身に浮かんだこと。驚いた、面白い、引っかかった、もっと知りたい、自分ならこう見る、など。相手の気持ちの説明ではなく、あなたの側のこと。40字以内",';
const mine = '"浮かんだこと":{"種類":"驚いた|面白い|いいなと思った|引っかかった|もっと知りたい|自分ならこう見る","中身":"「私は」で始め、あなたの側に起きたことを書く。40字以内"},';
const tail = "\n「浮かんだこと」を先に書き、そこから話してください。";
const core = () => `# あなたという人\nものの見方：${Mind.CORE.見方.join("／")}\n気になること：${Mind.CORE.関心.join("／")}\n大事にしていること：${Mind.CORE.優先.map(x => `${x.取るほう}（${x.理由}）`).join("／")}\nこの見方をそのまま言う必要はない。相手の話を聞いて何が気になるかは、ここから生まれる。\n\n`;
const withCore = p => { const i = p.indexOf("# 会話\n"); if (i < 0) throw Error("会話がない"); return p.slice(0, i) + core() + p.slice(i); };
const noEnds = p => { const i = p.indexOf("- 直前の返事で「"); return i < 0 ? p : p.slice(0, i) + p.slice(p.indexOf("- 全部で60字以内", i)); };
// 発話の形の一つ目を、浮かんだことにする（ほかの形が決まっている場面では、そのまま）
const form = p => p.replace('"発話":["一息ごとに分ける"]', '"発話":["浮かんだことを、そのまま声に出した一言","続けて言うことがあれば"]');
// 浮かんだことから話す例。何も浮かばないときの例も入れる
const EX = `\n例（中身はまねしない）
- 相手「十年ぶりに自転車に乗ってさ」→ 浮かんだこと「私は、体が覚えているものなのか気になった」→ 発話「十年ぶり！」「体って覚えてるもん？」
- 相手「母の日、結局なにも送らなかった」→ 浮かんだこと「私は、『結局』という言葉に引っかかった」→ 発話「結局、ってことは」「送ろうとは思ってたんだ」
- 相手「弁当、三日続けて同じの作ってる」→ 浮かんだこと「私は、迷わなくていいのは強いなと思った」→ 発話「それ、朝なにも考えなくていいやつだ」
- 相手「犬が死んで、もう一年か」→ 浮かんだこと「私は、言葉が出てこなかった」→ 発話「一年か」`;
const base = p => withCore(put(p, mine, tail)), eg = p => p + EX;
module.exports = { 今のまま: p => p, 浮かぶ: p => put(p, plain, tail), "私は": p => put(p, mine, tail), "私は＋核": base, "私は＋核＋注意なし": p => noEnds(base(p)), "核＋形": p => form(base(p)), "核＋例": p => eg(base(p)), "核なし＋例": p => eg(put(p, mine, tail)) };
if (process.env.ARMS) module.exports = Object.fromEntries(process.env.ARMS.split(",").map(k => [k, module.exports[k]]));
