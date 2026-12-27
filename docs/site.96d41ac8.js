(()=>{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
/* desk */
const strips=$$('.strip'),mix=$('#mix'),call=$('#call'),needle=$('#needle');
function upd(){let s=0,w=0;strips.forEach(st=>{const v=+st.querySelector('input').value/100,p=+st.dataset.p;s+=v*p;w+=v;st.querySelector('.led').classList.toggle('on',v>0.05)});
  const p=w?s/w:0.5;mix.textContent=Math.round(p*100)+'%';call.textContent=p>=0.5?'UP':'DOWN';call.classList.toggle('down',p<0.5);needle.style.setProperty('--a',((p-0.5)*180).toFixed(1)+'deg')}
strips.forEach(st=>st.querySelector('input').addEventListener('input',upd));upd();
function meters(t){strips.forEach((st,i)=>{const v=+st.querySelector('input').value/100,p=+st.dataset.p;const h=RM?p*v:Math.max(.04,p*v*(.82+.18*Math.sin(t*3+i*1.7)+.08*Math.sin(t*11+i)));st.querySelector('.meter i').style.setProperty('--h',(h*100).toFixed(0)+'%')})}
meters(0);let vis=true;new IntersectionObserver(e=>vis=e[0].isIntersecting).observe($('#desk'));
if(!RM){let last=0;const loop=ts=>{if(vis&&!document.hidden&&ts-last>70){last=ts;meters(ts/1000)}requestAnimationFrame(loop)};requestAnimationFrame(loop)}
/* run */
const L=[[0,'$ python apps/ml_engine/main.py'],[0,'  Device=cpu  Seed=42'],[0,'  Downloading 10y of daily prices for AAPL ...'],[1,'  Primary target: 5-day'],[1,'  Features after selection: 60'],[1,'  Single scaler fitted on 60 selected features.'],[2,'  XGBoost (scale_pos_weight=…) ...'],[2,'  LSTM (pos_weight=…) ...'],[2,'  GRU (pos_weight=…) ...'],[2,'  Transformer (pos_weight=…) ...'],[2,'  TCN (pos_weight=…) ...'],[2,'  All checkpoints saved with safe serialization (no pickle).'],[3,'  Walk-forward: fold 1/8 ... 8/8'],[3,'  ✓ All diagnostic checks passed.'],[4,'  SHAP analysis complete → results/shap/'],[5,'  RANKING (5d)  --  5 tickers'],[5,'  Rank   Ticker   Signal   Prob   Strength'],[5,'  done. charts saved to results/charts/']];
const go=$('#go'),log=$('#log'),steps=$$('#stepper li'),sp=$('#stepper');
go.addEventListener('click',()=>{go.disabled=true;sp.classList.add('playing');log.textContent='';steps.forEach(s=>s.className='');let i=0;
  const next=()=>{if(i>=L.length){steps.forEach(s=>s.className='done');go.disabled=false;go.textContent='▶ Play it again';sp.classList.remove('playing');return}
    const [st,line]=L[i++];steps.forEach((s,k)=>s.className=k<st?'done':k===st?'now':'');log.textContent+=(log.textContent?'\n':'')+line;log.scrollTop=log.scrollHeight;setTimeout(next,RM?0:260+Math.random()*320)};next()});
/* config */
const ALL=['AAPL','MSFT','GOOGL','AMZN','NVDA','TSLA','META'],on=new Set(['AAPL','MSFT','GOOGL','AMZN','NVDA']);
const chips=$('#chips');chips.innerHTML=ALL.map(t=>'<button type="button" aria-pressed="'+on.has(t)+'">'+t+'</button>').join('');
const ep=$('#ep'),wf=$('#wf'),sh=$('#shap'),y=$('#yaml');let changed='';
const esc=s=>s.split('&').join('&amp;').split('<').join('&lt;');
function yaml(){const tk=ALL.filter(t=>on.has(t));$('#epv').textContent=ep.value;$('#wfv').textContent=wf.value;
  const rows=[['data:',''],['  ticker: ','"'+(tk[0]||'AAPL')+'"'],['  period: ','"10y"'],['  seq_len: ','50'],['  feature_selection_k: ','60'],['  tickers: ','['+tk.join(', ')+']','tickers'],['model:',''],['  epochs: ',ep.value,'ep'],['  patience: ','15'],['  n_walks: ',wf.value,'wf'],['experiment:',''],['  run_shap: ',String(sh.checked),'shap'],['  run_baseline: ','true']];
  y.innerHTML=rows.map(([k,v,id])=>'<span class="k">'+esc(k)+'</span>'+(v?'<span class="v'+(id&&id===changed?' flash':'')+'">'+esc(v)+'</span>':'')).join('\n')}
chips.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const t=b.textContent;if(on.has(t)){if(on.size>1)on.delete(t)}else on.add(t);chips.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',on.has(x.textContent)));changed='tickers';yaml()});
ep.addEventListener('input',()=>{changed='ep';yaml()});wf.addEventListener('input',()=>{changed='wf';yaml()});sh.addEventListener('change',()=>{changed='shap';yaml()});
yaml();
})();
