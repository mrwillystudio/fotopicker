function app(d){
'use strict';
const q=s=>document.querySelector(s), main=q('#content'), format=n=>n.toLocaleString('zh-TW'), pct=(v,n,k=1)=>(100*v/n).toFixed(k)+'%', date=s=>s.replaceAll('-','.'), arrow='<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 9h13m-5-5 5 5-5 5"/></svg>', tick='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m3 10 5 5L17 5"/></svg>';
const join=(ar,fn)=>ar.map(fn).join(''), tag=(s,c='')=>`<span class="tag ${c}">${s}</span>`, link=(s,url,style='more')=>`<a href="${url}" class="${style}">${s} ${arrow}</a>`, head=(t,l='')=>`<div class="aside"><h2>${t}</h2>${l}</div>`, intro=(t,p)=>`<div class="intro"><div class="kicker">SafeCull 智慧選片</div><h1>${t}</h1><p>${p}</p></div>`;
const filters={kind:'全部',topic:'全部',order:'new',text:''};
let sample=0, scoring=1, page='';
const names=['home','compare','trials','rules','plan'];
const seg=(id,labels,val,title)=>`<div class="segment" role="group" aria-label="${title}">${join(labels,(t,i)=>`<button data-${id}="${i}" aria-pressed="${val===i}">${t}</button>`)}</div>`;
function chart(i,quick) {
 const a=d.samples[i], nums=scoring?a.swap:a.exact, gain=nums[2]-nums[1], delta=(gain*100/a.n).toFixed(1);
 const bars=[a.method,'只看清晰度','固定挑最後一張'];
 return `<div class="aside">${quick?`<h3>早期回測</h3>${seg('sample',d.samples.map(s=>s.label),sample,'測試範圍')}`:`<h3>${a.label}</h3>${tag('同批 '+a.n+' 段','blue')}`}</div>
 <div class="highlight"><span class="num">+${delta}</span><b>個百分點</b><small>比清晰度多對 ${gain} 段</small></div>
 ${join(bars,(t,j)=>{const n=nums[2-j];return n===null?'':`<div class="barname"><span>${t}</span><span><small>${n} / ${a.n}</small><b class="${j?'':'accent'}">${pct(n,a.n)}</b></span></div><div class="bar" aria-hidden="true"><i class="${j?'':'best'}" style="width:${pct(n,a.n)}"></i></div>`})}
 <p class="fine note">${quick?`只看最後留一張的 ${a.n} 段，${scoring?'接受可互換的照片':'只算完全相同的原照'}。`:a.scope}</p>`;
}
function road(){
 return `<div class="box road">${head('整體進度',`<span class="subtle">第 <strong>${d.current}</strong> / ${d.steps.length} 階段</span>`)}
 <ol class="track">${join(d.steps,([name],i)=>`<li class="${i+1<d.current?'past':i+1===d.current?'now':'future'}"><a href="#step-${i}"><span class="dot">${i+1<d.current?tick:i+1}</span>${name}</a></li>`)}</ol>
 <div class="explain"><b>下一步　</b>${d.steps[d.current-1][4]}</div></div>`
}
function historyList(){
 return `<section class="block">${head('進度時間軸',link('看全部 '+d.trials.length+' 筆紀錄','#trials'))}<div class="list box">${join(d.editions,([when,title,change,gap])=>`<div class="history"><time>${date(when)}</time><div><h3>${change}</h3><p>${gap}</p></div>${tag(title,title==='早期回測'?'green':'')}</div>`)}</div><p class="fine under">日期取自文件與工具修訂日。方法修訂不代表當天已做完測試。</p></section>`
}
function home(){
 return `<div class="hero"><div class="lead"><div class="kicker">SafeCull 智慧選片　<span class="fine">更新於 ${date(d.updated)}</span></div>
 <h1>${d.headline[0]}<br><span class="accent">${d.headline[1]}</span></h1><p>${d.summary}</p>
 <div class="actions">${link('看實測比較','#compare','primary')}${link('下一步怎麼驗證','#plan')}</div></div>
 <section id="chart" aria-live="polite" class="box metric">${chart(sample,true)}</section></div>${road()}
 <section class="block">${head('最近推進了什麼？',`<small>研究資料截至 ${date(d.asOf)}</small>`)}
 <div class="grid">${join(d.changes,([s,t,p,l,url],i)=>`<article class="box">${tag(s,['green','blue','amber'][i])}<h3>${t}</h3><p>${p}</p>${link(l,url)}</article>`)}</div></section>${historyList()}`
}
function table(labels,rows){
 return `<div class="box tablebox"><table><thead><tr>${join(labels,h=>`<th scope="col">${h}</th>`)}</tr></thead><tbody>${join(rows,row=>`<tr>${join(row,(v,i)=>`<td${i?` data-label="${labels[i]}"`:''}>${v}</td>`)}</tr>`)}</tbody></table></div>`
}
function latest(){
 if(!d.reviews.length)return `<div class="notice warn"><b>新版還缺整場對照。</b> 有了新規則，但目前找不到同一批婚禮、同樣複查量下的新舊成績。救回幾張、改壞幾張、還漏幾張都未知，不能填成零。</div>`;
 return join([...d.reviews].reverse(),r=>`<article class="box space"><h3>${r.label} · ${date(r.date)}</h3><p>${r.scope}</p>${table(['項目','舊版','新版','變化'],r.rows)}<p>${r.verdict}</p></article>`)
}
function compare(){
 const rows=d.budgets.map(([l,n,exact,swaps,lost,left])=>[l,`${format(n)} 張<br><small>占 ${pct(n,5248,2)}</small>`,`<b>${pct(exact,n,2)}</b><small>${format(exact)} 張</small>`,`<b>${pct(exact+swaps,n,2)}</b><small>加計 ${swaps} 張</small>`,`<b>${lost} 串</b><small>接受換張後 ${left} 串</small>`]);
 return `${intro('模型有變準嗎？','先看最新版有沒有公平的對照，再看早期測試能回答哪些問題。以下數字都是模擬選片，沒有實際刪除照片。')}${latest()}
 <section class="block">${head('早期測試一　挑哪張當代表？',seg('score',['只算原照','接受換張'],scoring,'代表照判分方式'))}
 <div id="samples" class="cols" aria-live="polite">${join(d.samples,(_,i)=>`<div class="box metric flat">${chart(i,false)}</div>`)}</div>
 <p class="fine under">「只算原照」必須和攝影師選中同一張。「接受換張」也承認當時判為可互換的相似照。早期配對已沒有逐筆紀錄可以重查。</p></section>
 <section class="block"><h2>早期測試二　可以放心交給它淘汰嗎？</h2>
 <p>還不行。兩場共 5,248 張，固定挑三成時，建議淘汰的 1,576 張中，有 <strong>723 張</strong>是攝影師原本會保留的。這和上面「知道只留一張，選哪張」是兩個問題。</p>
 ${table(['提案方式','建議淘汰','只算原照','接受換張','漏掉唯一原照'],rows)}
 <div class="notice"><b>為什麼 90.52% 看起來這麼高？</b>　嚴選只涵蓋 116 張，完全選對 63 張，加上 42 次換張才到 105 張。只要少認一次，就剩 89.66%。原本唯一要留的照片仍有 30 串被提議淘汰。</div>
 <p class="fine under">資料來自 2026.12.21 的匿名研究彙總。兩場做法有調整，表中合計只能描述當時結果，各列樣本有重疊。X 指攝影師的淘汰標記。唯一原照漏選指一串原本只留一張，卻建議把那張淘汰。</p></section>
 <section class="block"><h2>改對一邊，另一邊有沒有變差？</h2>
 <div class="cols"><div class="box stack">${tag('有代價','amber')}<h3>多保護照片，卻又要湊滿淘汰數</h3><p>同樣提 864 張，完整連拍的唯一漏選從 75 串降到 66 串，但接受換張的命中從 494 張掉到 477 張。</p>${link('看這次取捨','#trial-t11')}</div>
 <div class="box stack">${tag('出現退步','red')}<h3>看到後面重拍，就放棄前面那張</h3><p>同一場提 712 張，加入跨組比較後，命中從 398 降到 396。194 對相似畫面中，有 48 對其實兩張都留。</p>${link('看停用原因','#trial-t09')}</div></div></section>
 <div class="actions">${link('看新版怎麼驗收','#plan','primary')}${link('查看試錯紀錄','#trials')}</div>`
}

const kindNames=['全部','改善','退步','取捨','發現','方法','規則'];
const kindLabels=['全部','有改善','有退步','有取捨','有發現','研究方法','規則修訂'];
function trial(t) {
 const j=kindNames.indexOf(t.kind), rule=d.rules.findIndex(r=>r[0]===t.rule);
 return `<details class="record" id="trial-${t.id}"><summary><time class="label" datetime="${t.date}">${t.date.startsWith(d.updated.slice(0,4))?t.date.slice(5).replace('-','/'):date(t.date)}</time>
 ${tag(kindLabels[j],['','green','red','amber','blue','','blue'][j])}
 <span class="subject"><strong>${t.title}</strong><small>${t.result}</small></span></summary>
 <div class="entry"><dl>${join([['遇到什麼',t.problem],['怎麼試',t.tried],['結果',t.result],['接下來',t.next]],([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`)}</dl>
 <div class="links"><small>${date(t.date)}　${t.source}</small><a href="#rule-${rule}">相關規則 · ${t.rule} ↗</a><a href="#trial-${t.id}">連到這一筆 ↗</a></div></div></details>`
}
function trials(){
 return `${intro('試錯紀錄',`共 ${d.trials.length} 筆可追溯的嘗試與修訂。日期是文件或工具的修訂日，舊紀錄未保留的單次測試無法還原。點開一筆看問題、做法、結果和下一步。`)}
 <div class="filters" role="group" aria-label="依結果篩選">${join(kindNames,(v,i)=>`<button data-kind="${v}" aria-pressed="${filters.kind===v}">${kindLabels[i]}</button>`)}</div>
 <div class="tools searchrow"><input id="search" type="search" placeholder="搜尋眨眼、漏選、重拍…" aria-label="搜尋試錯紀錄">
 <select id="topic" aria-label="選擇主題">${join(['全部',...new Set(d.trials.map(t=>t.topic))],t=>`<option value="${t}">${t==='全部'?'所有主題':t}</option>`)}</select><select id="order" aria-label="排列順序"><option value="new">最新在前</option><option value="old">最早在前</option></select></div>
 <div class="aside"><span id="count" class="subtle" aria-live="polite"></span><div class="tools"><button id="clear" class="textlink">清除篩選</button><button id="expand" class="textlink">全部展開</button></div></div>
 <div class="list box" id="records"></div>`
}
function selectRows(){
 const f=filters, ar=d.trials.filter(t=>(f.kind==='全部'||t.kind===f.kind)&&(f.topic==='全部'||t.topic===f.topic)&&Object.values(t).join(' ').toLowerCase().includes(f.text.toLowerCase().trim()));
 q('#count').textContent=`顯示 ${ar.length} / ${d.trials.length} 筆`;
 q('#records').innerHTML=ar.length?join(f.order==='new'?ar.reverse():ar,trial):'<p class="empty">沒有符合的紀錄，請換個詞或清除篩選。</p>';
 q('#expand').hidden=!ar.length;
 document.querySelectorAll('[data-kind]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.kind===f.kind));
 expandLabel()
}
function expandLabel(){q('#expand').textContent=q('.record:not([open])')?'全部展開':'全部收合'}
function bindRows(){
 for(const [s,k] of [['search','text'],['topic','topic'],['order','order']]){
  const input=q('#'+s);
  input.value=filters[k];
  input.oninput=()=>{filters[k]=input.value;selectRows()};
 }
 q('#clear').onclick=()=>{clear();bindRows()};
 q('#expand').onclick=()=>{const open=!!q('.record:not([open])');document.querySelectorAll('.record').forEach(e=>e.open=open);expandLabel()};
 q('#records').addEventListener('toggle',expandLabel,true);
 selectRows()
}
function clear(){Object.assign(filters,{kind:'全部',text:'',topic:'全部',order:'new'})}
function rules(){
 return `${intro('選片規則','哪些一定要保護、哪些可以比較、什麼時候交回攝影師。展開規則可以回頭看相關試錯。')}
 <div class="box list">${join(d.rules,([k,t,p,eg],i)=>`<details class="rule" id="rule-${i}" ${i===0?'open':''}><summary>${tag(k,'green')}<b>${t}</b></summary><div class="entry"><p>${p}</p><div class="notice"><b>舉例　</b>${eg}</div><div class="links">${join(d.trials.filter(z=>z.rule===k),z=>`<a href="#trial-${z.id}">${z.title} ↗</a>`)}</div></div></details>`)}</div>
 <section class="block"><h2>${d.scenes.length} 種婚禮情境</h2><p>場景只提醒要看什麼。照片能不能互換，仍要回到當下的人物與動作。</p><div class="grid scenes under">${join(d.scenes,([k,t])=>`<article class="box scene"><h3>${k}</h3><p>${t}</p></article>`)}</div></section>`
}
function plan(){
 return `${intro('後續規劃','先拿同一批照片比新舊方法，再用沒參與過調整的整場婚禮驗收。階段表示工作順序，不能換算成準確率或完成百分比。')}
 ${join(d.steps,([name,s,title,p,n],i)=>`<article id="step-${i}" class="box plan ${i+1===d.current?'now':i+1<d.current?'past':'future'}"><span class="dot">${i+1<d.current?tick:i+1}</span><div><div class="aside"><b>${name}</b>${tag(s,i+1===d.current?'amber':i+1<d.current?'green':'')}</div><h3>${title}</h3><p>${p}</p><div class="explain">${n}</div></div></article>`)}
 <section class="block"><h2>什麼時候才算穩定？</h2><p>至少三場全新的婚禮，每場都得同時過四關。不能用平均掩蓋其中一場的漏選。</p>
 <div class="cols space">${join(d.metrics,([title,target,p])=>`<article class="box"><h3>${title}</h3><div class="measure">${target}</div><p>${p}</p></article>`)}</div>${latest()}</section><div class="actions">${link('查看實測比較','#compare','primary')}${link('回到總覽','#home')}</div>`
}
function render(){
 const hash=location.hash.slice(1);
 if(hash==='content'&&page){main.focus();return}
 const target=/^(trial-t\d+|rule-\d+|step-\d+)$/.test(hash)?hash:'';
 page=names.includes(hash)?hash:({trial:'trials',rule:'rules',step:'plan'}[target.split('-')[0]]||'home');
 const index=names.indexOf(page);
 document.querySelectorAll('nav a').forEach((el,i)=>{if(i===index){el.setAttribute('aria-current','page');document.title=`${el.textContent} · fotopicker ／ SafeCull`}else el.removeAttribute('aria-current')});
 if(target)clear();
 main.innerHTML=[home,compare,trials,rules,plan][index]();
 if(page==='trials')bindRows();
 main.focus({preventScroll:true});
 const el=document.getElementById(target);
 if(el){if(el.tagName==='DETAILS')el.open=true;el.scrollIntoView({block:'start'});el.querySelector('summary')?.focus({preventScroll:true})}
 else window.scrollTo(0,0);
}
main.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.sample!=null){sample=+b.dataset.sample;q('#chart').innerHTML=chart(sample,true);q(`[data-sample="${sample}"]`).focus({preventScroll:true})}
 if(b.dataset.score!=null){scoring=+b.dataset.score;document.querySelectorAll('[data-score]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.score===scoring));q('#samples').innerHTML=join(d.samples,(_,i)=>`<div class="box metric flat">${chart(i,false)}</div>`)}
 if(b.dataset.kind){filters.kind=b.dataset.kind;selectRows()}
});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.hash===location.hash&&a.hash!=='#content'){e.preventDefault();if(a.hash==='#trials')clear();render()}});
window.addEventListener('hashchange',render);render()
}

function start(data) {
  // Treat all progress fields as text. No HTML or external URLs in the data.
  const safe=JSON.parse(JSON.stringify(data),(_,v)=>typeof v==='string'?v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'):v);
  if(!safe.changes.every(a=>/^#[a-z0-9-]+$/.test(a[4])))throw Error('Invalid link');
  app(safe)
}
// Anonymous progress is pulled at page load. Keep the deployed edition offline from GitHub as a fallback.
const feed='https://raw.githubusercontent.com/mrwillystudio/fotopicker/main/public/progress.json';
const remote=location.protocol==='https:' && location.hostname.endsWith('.workers.dev');
async function readData(live){
 const path=live?feed+'?v='+Math.floor(Date.now()/60000):'progress.json';
 const r=await fetch(path,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(6500)});
 if(!r.ok)throw Error();
 const data=await r.json();
 if(!Array.isArray(data.trials)||!data.trials.length||!data.steps?.[data.current-1]||!Array.isArray(data.rules)||!Array.isArray(data.reviews)||!/^\d{4}-\d{2}-\d{2}$/.test(data.updated))throw Error();
 return data;
}
function banner(text){
 const notice=document.createElement('div');
 notice.className='sync';
 const b=document.createElement('button');
 b.className='textlink';
 b.textContent='重新載入';
 b.onclick=()=>location.reload();
 notice.append(text+'　',b);
 document.querySelector('header').after(notice);
}
async function boot(){
 let data;
 if(remote){
  try{data=await readData(true)}
  catch{
   data=await readData(false);
   banner('暫時無法連上 GitHub，目前顯示 '+data.updated+' 的上線備份。')
  }
 }else data=await readData(false);
 start(data);
 if(remote&&!document.querySelector('.sync')){
   let minute=Math.floor(Date.now()/60000);
   async function refresh(){
     const m=Math.floor(Date.now()/60000);
     if(document.hidden||minute===m||document.querySelector('.sync'))return;
     minute=m;
     try{
       const next=await readData(true);
       if(JSON.stringify(next)!==JSON.stringify(data))banner('GitHub 已有新的選片紀錄。')
     }catch{ /* retain the last successfully loaded report */ }
   }
   document.addEventListener('visibilitychange',refresh);
   setInterval(refresh,60000)
 }
}
boot().catch(()=>{
 document.querySelector('main').innerHTML='<div class="notice warn">暫時讀不到進度紀錄。<button class="textlink">重新載入</button></div>';
 document.querySelector('main button').onclick=()=>location.reload()
});
