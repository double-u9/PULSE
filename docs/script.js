(function(){
  // Decorative oscilloscope trace. Not market data.
  var c=document.getElementById('scope'),x=c.getContext('2d'),t=0,dpr=Math.min(window.devicePixelRatio||1,2);
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function size(){c.width=c.clientWidth*dpr;c.height=c.clientHeight*dpr}
  size();window.addEventListener('resize',size);
  function draw(){
    var w=c.width,h=c.height;x.clearRect(0,0,w,h);
    x.strokeStyle='rgba(255,179,71,.08)';x.lineWidth=1;
    for(var gx=0;gx<w;gx+=w/10){x.beginPath();x.moveTo(gx,0);x.lineTo(gx,h);x.stroke()}
    for(var gy=0;gy<h;gy+=h/8){x.beginPath();x.moveTo(0,gy);x.lineTo(w,gy);x.stroke()}
    [[.62,1,.9],[.78,.4,.35]].forEach(function(o,k){
      x.beginPath();
      for(var i=0;i<=w;i+=3*dpr){
        var u=i/w*Math.PI*2;
        var y=h*o[0]+Math.sin(u*3+t*o[1])*h*.06+Math.sin(u*7.3-t*1.7)*h*.025+Math.sin(u*17+t*3)*h*.008;
        var beat=Math.exp(-Math.pow((u*3+t*.6)%(Math.PI*2)-Math.PI,2)*14)*h*.18;
        y-=k===0?beat:0;
        i?x.lineTo(i,y):x.moveTo(i,y);
      }
      x.strokeStyle=k===0?'rgba(255,179,71,.85)':'rgba(155,227,138,.35)';
      x.lineWidth=(k===0?2:1.2)*dpr;x.shadowColor='rgba(255,179,71,.6)';x.shadowBlur=k===0?12*dpr:0;x.stroke();x.shadowBlur=0;
    });
    t+=.02;if(!reduce)requestAnimationFrame(draw);
  }
  draw();

  // Stage-header replay, using the headers printed by apps/ml_engine/main.py.
  var heads=[
    'STEP 1 / 10  --  Data & Feature Engineering (Leakage-Free)',
    'STEP 2 / 10  --  Class Imbalance & Weights',
    'STEP 3 / 10  --  Walk-Forward Validation (Purged)',
    'STEP 4 / 10  --  Feature Selection (MI + XGB) + Single Scaler',
    'STEP 5 / 10  --  Scaling & Sequence Generation',
    'STEP 6 / 10  --  Training Models',
    'STEP 7 / 10  --  Ensemble',
    'STEP 8 / 10  --  SHAP Explainability',
    'STEP 9 / 10  --  Prediction',
    'STEP 10 / 10  --  Saving Results'
  ];
  var notes=[
    ['  fetching price history with yfinance','  building indicators without looking ahead'],
    ['  computing class weights for the up/down target'],
    ['  splitting into purged folds with an embargo'],
    ['  ranking features, fitting one scaler'],
    ['  turning rows into 50-day sequences'],
    ['  LSTM ...','  GRU ...','  Transformer ...','  TCN ...','  XGBoost ...'],
    ['  combining the trained models'],
    ['  writing SHAP charts to results/shap/'],
    ['  scoring the latest window for each ticker'],
    ['  checkpoints saved with safe serialization (no pickle)']
  ];
  var li=document.querySelectorAll('#stepper li'),out=document.getElementById('out'),btn=document.getElementById('exec');
  var bar='='.repeat(56);
  function add(txt,cls){var s=document.createElement('span');if(cls)s.className=cls;s.textContent=txt+'\n';out.appendChild(s);out.scrollTop=out.scrollHeight}
  btn.addEventListener('click',function(){
    btn.disabled=true;out.textContent='';
    [].forEach.call(li,function(l){l.className=''});
    var i=0;
    (function step(){
      if(i>0)li[i-1].className='done';
      if(i===heads.length){add('\n  run complete → results/','h');btn.disabled=false;btn.textContent='↻ Replay';return}
      li[i].className='now';
      add('\n'+bar,'h');add('  '+heads[i],'h');add(bar,'h');
      var n=0,lines=notes[i];
      (function line(){
        if(n<lines.length){add(lines[n++]);setTimeout(line,reduce?0:260)}
        else{i++;setTimeout(step,reduce?0:380)}
      })();
    })();
  });

  // config.yaml explainer
  var info={
    tickers:'The five tickers used in multi-ticker mode. A single-ticker run uses ticker: AAPL.',
    period:'How much daily history yfinance downloads: ten years.',
    seq:'Each deep model sees the previous 50 trading days at a time.',
    purge:'Five days are left out between training and test folds so nothing leaks across.',
    epochs:'Upper limit on training passes for each deep model.',
    patience:'Training stops early after 15 epochs with no improvement on validation.',
    walks:'Number of walk-forward folds used to check the models over time.',
    costs:'Trading costs in basis points that the backtest subtracts.',
    kelly:'The backtest sizes positions with a fraction of the Kelly bet.',
    stop:'The backtest exits a position after a 5% loss.',
    shap:'Turns SHAP explainability charts on or off for the run.'
  };
  var spans=document.querySelectorAll('#yaml span'),ex=document.getElementById('explain');
  [].forEach.call(spans,function(s){
    s.tabIndex=0;
    function pick(){[].forEach.call(spans,function(o){o.classList.toggle('on',o===s)});ex.textContent=info[s.getAttribute('data-k')]}
    s.addEventListener('mouseenter',pick);s.addEventListener('focus',pick);s.addEventListener('click',pick);
  });
})();
