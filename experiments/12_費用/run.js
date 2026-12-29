
global.USE=[];const {ask,search}=require("./call.js"),sleep=t=>new Promise(r=>setTimeout(r,t));
const L=["最近、ギターを始めようか迷っててさ。","昔ちょっとやって、すぐ挫折したんだよね。","でも友だちがバンドやってて、楽しそうでさ。","買うと高いしなあ。三日坊主だったらもったいない。","どう思う？","まあ、置く場所はあるんだよね。"];
const kind=x=>x.tools?"裏：Web調査":/「相手の考えの推定」を受け持ち/.test(x.p)?"裏：③推定":/「自分の考え」を受け持ち/.test(x.p)?"裏：④考え":/あなたは「UI役」/.test(x.p)?(/このあと相手は黙|一区切り|決めたこと/.test(x.p)?"表：話しかけるか":"表：返事"):"その他";
(async()=>{const ms=[],M=Mind.create({ask,search,log:()=>ms});for(const l of L){ms.push({who:"me",text:l,at:Date.now()});const r=await M.reply(ms);r.commit();r.say.forEach(text=>ms.push({who:"ai",text,at:Date.now()}));
for(let i=0;i<8;i++){await sleep(1000);const p=M.pending();if(p){const c=await M.chime(ms,p);if(c.say.length){c.commit();c.say.forEach(text=>ms.push({who:"ai",text,at:Date.now()}))}}}}
await sleep(12000);M.stop();const G={};for(const x of USE){const g=G[kind(x)]??={回:0,字:0,in:0,out:0,c:0};g.回++;g.字+=x.p.length;const u=x.u;g.in+=u.input_tokens+(u.cache_read_input_tokens||0)+(u.cache_creation_input_tokens||0);g.out+=u.output_tokens;g.c+=x.c}
console.log("相手の発言",L.length,"呼び出し",USE.length,"合計$",USE.reduce((a,x)=>a+x.c,0).toFixed(4));for(const k in G)console.log(k,JSON.stringify(G[k]));process.exit(0)})()