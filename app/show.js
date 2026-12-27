const R=require("./try.json");const T={"③":[],"④":[],"⑤":[]};
for(const r of R){if(r.失敗)continue;console.log("\n##",r.話題,r.傾き,"|",r.最初);for(const s of r.steps){const m=s.mind;for(const k in T)if(m.時間[k])T[k].push(m.時間[k]);console.log(" A:",s.say.join(" / "),"|",m.発話.技法,"| 門",m.門.開,m.門.訳||"",m.門.理由,m.門.広げた,"意見",m.発話.意見を言った,"| 考え:",m.考え?.考え,m.考え?.効いた核,"| 間:",m.発話.間が空いたら,"\n  P:",s.返事)}const e=r.steps.at(-1).mind;console.log(" 渡した",e.渡した事実.join("、"),"止めた",e.止めた事実.join("、"))}
for(const k in T){T[k].sort((a,b)=>a-b);console.log(k,"中央値",T[k][T[k].length>>1],"最大",T[k].at(-1),T[k].length)}
