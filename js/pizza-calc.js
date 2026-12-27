(function(){
  var G_PER_OZ=28.3495, SALT_G_TSP=6, YEAST_G_TSP=3, OIL_G_TBSP=14, FLOUR_G_CUP=125, ML_CUP=237;
  var FERM={
    same:{label:'Same day',yeast:0.010,time:'2 to 3 hours at room temperature',desc:'Same day, 2 to 3 hour rise'},
    one:{label:'Overnight',yeast:0.004,time:'18 to 24 hours in the fridge',desc:'Overnight cold ferment, 18 to 24 hours'},
    multi:{label:'2 to 4 days',yeast:0.002,time:'2 to 4 days in the fridge',desc:'Cold ferment, 2 to 4 days'}
  };
  var THICK={thin:{f:0.08,n:'Thin'},medium:{f:0.10,n:'Medium'},thick:{f:0.12,n:'Thick'}};
  var PANS={
    '8x10':{n:'8 x 10 inch',g:340,oil:2},'10x14':{n:'10 x 14 inch',g:520,oil:3},
    round8:{n:'8 inch round',g:300,oil:1.5},round10:{n:'10 inch round',g:400,oil:2},round12:{n:'12 inch round',g:560,oil:3}
  };
  function $(id){return document.getElementById(id)}
  function r(n){return Math.round(n)}
  function fr(n,d){return (Math.round(n*Math.pow(10,d))/Math.pow(10,d)).toString()}
  function frac(q,unit){ // quarter/eighth fractions for spoons and cups
    var steps=[[0,''],[0.125,'\u215b'],[0.25,'\u00bc'],[0.333,'\u2153'],[0.5,'\u00bd'],[0.667,'\u2154'],[0.75,'\u00be'],[1,'']];
    var whole=Math.floor(q),rest=q-whole,best=steps[0],bd=9;
    steps.forEach(function(s){var dd=Math.abs(rest-s[0]);if(dd<bd){bd=dd;best=s}});
    if(best[0]===1){whole+=1;best=steps[0]}
    var t=(whole?whole:'')+(best[1]?(whole?' ':'')+best[1]:'');
    if(!t) return 'a pinch';
    return t+' '+unit;
  }
  function clampN(el,max){var v=parseInt(el.value,10);if(!(v>=1))v=1;if(v>max)v=max;el.value=v;return v}
  function compute(o){ // o: ball, count, hyd, salt, yeast, oil
    var total=o.ball*o.count;
    var sum=1+o.hyd+o.salt+o.yeast+o.oil;
    var flour=total/sum;
    return {ball:o.ball,count:o.count,total:total,flour:flour,water:flour*o.hyd,salt:flour*o.salt,yeast:flour*o.yeast,oil:flour*o.oil,
      hyd:o.hyd,saltP:o.salt,yeastP:o.yeast,oilP:o.oil};
  }
  function tile(l,v,u,hero){return '<div class="pc-tile'+(hero?' hero':'')+'"><div class="pc-tl">'+l+'</div><div class="pc-tv">'+v+'</div><div class="pc-tu">'+u+'</div></div>'}
  function pct(p){return fr(p*100,p<0.01?2:1)+'%'}
  function build(c,opt){
    var flourName=opt.gf?'Gluten-free 1:1 flour blend':'Bread flour';
    var tiles=tile('Each dough ball',r(c.ball)+' g',fr(c.ball/G_PER_OZ,1)+' oz',true)
      +tile('Balls',c.count,opt.unitName)
      +tile('Flour',r(c.flour)+' g',fr(c.flour/FLOUR_G_CUP,1)+' cups')
      +tile('Water',r(c.water)+' g',fr(c.water/ML_CUP,2)+' cups')
      +tile('Salt',fr(c.salt,1)+' g',frac(c.salt/SALT_G_TSP,'tsp'))
      +tile('Yeast',fr(c.yeast,1)+' g',frac(c.yeast/YEAST_G_TSP,'tsp instant'));
    if(c.oil>0) tiles+=tile('Olive oil',fr(c.oil,1)+' g',frac(c.oil/OIL_G_TBSP,'tbsp'));
    var rows='<tr><td>'+flourName+'</td><td>'+r(c.flour)+' g</td><td>100%</td></tr>'
      +'<tr><td>Water</td><td>'+r(c.water)+' g</td><td>'+pct(c.hyd)+'</td></tr>'
      +'<tr><td>Salt</td><td>'+fr(c.salt,1)+' g</td><td>'+pct(c.saltP)+'</td></tr>'
      +'<tr><td>Instant yeast</td><td>'+fr(c.yeast,1)+' g</td><td>'+pct(c.yeastP)+'</td></tr>'
      +(c.oil>0?'<tr><td>Olive oil</td><td>'+fr(c.oil,1)+' g</td><td>'+pct(c.oilP)+'</td></tr>':'');
    return '<h3 class="pc-head">'+opt.head+'</h3><p class="pc-sub">'+opt.sub+'</p>'
      +'<div class="pc-tiles">'+tiles+'</div>'
      +'<table class="pc-table"><caption>Baker\u2019s percentages</caption><thead><tr><th>Ingredient</th><th>Amount</th><th>Percent</th></tr></thead><tbody>'+rows+'</tbody></table>'
      +(opt.extra||'')
      +'<ol class="pc-steps">'+opt.steps.map(function(s){return '<li><span>'+s+'</span></li>'}).join('')+'</ol>'
      +(opt.note?'<p class="pc-note">'+opt.note+'</p>':'')
      +'<div class="pc-actions"><button type="button" class="pc-btn" data-copy="'+opt.key+'">Copy recipe</button><span class="pc-fine" id="'+opt.key+'-msg" role="status"></span></div>';
  }
  function copyText(c,opt){
    var L=[opt.head,opt.sub,'',
      c.count+' dough ball'+(c.count>1?'s':'')+' at '+r(c.ball)+' g ('+fr(c.ball/G_PER_OZ,1)+' oz) each','',
      (opt.gf?'Gluten-free 1:1 flour blend: ':'Bread flour: ')+r(c.flour)+' g',
      'Water: '+r(c.water)+' g ('+pct(c.hyd)+')',
      'Salt: '+fr(c.salt,1)+' g ('+frac(c.salt/SALT_G_TSP,'tsp')+')',
      'Instant yeast: '+fr(c.yeast,1)+' g ('+frac(c.yeast/YEAST_G_TSP,'tsp')+')'];
    if(c.oil>0) L.push('Olive oil: '+fr(c.oil,1)+' g ('+frac(c.oil/OIL_G_TBSP,'tbsp')+')');
    L.push('');
    opt.steps.forEach(function(s,i){L.push((i+1)+'. '+s.replace(/<[^>]+>/g,''))});
    L.push('','extraextragarlic.com/pizza-calculator.html');
    return L.join('\n');
  }
  var store={};
  function regular(){
    var size=parseInt($('reg-size').value,10), count=clampN($('reg-count'),20);
    var th=THICK[$('reg-thick').value], fe=FERM[$('reg-ferm').value], gf=$('reg-gf').checked;
    var hyd=parseInt($('reg-hyd').value,10)/100+(gf?0.05:0);
    var area=Math.PI*Math.pow(size/2,2), ball=area*th.f*G_PER_OZ;
    var c=compute({ball:ball,count:count,hyd:hyd,salt:0.022,yeast:fe.yeast,oil:0.02});
    var steps=[
      '<b>Mix.</b> Stir the flour, salt and yeast together. Add the water and oil and mix until no dry flour is left. A wet, shaggy dough is right.',
      '<b>Stretch and fold.</b> Rest 20 minutes, then do 2 to 3 sets of stretch and folds, 30 minutes apart, until smooth and elastic.',
      '<b>Ferment.</b> '+fe.time.charAt(0).toUpperCase()+fe.time.slice(1)+', covered, in a glass or stainless steel container.',
      '<b>Ball up.</b> Divide into '+count+' piece'+(count>1?'s':'')+' of '+r(ball)+' g each and shape into tight balls. Rest, covered, 45 to 60 minutes at room temperature before stretching.',
      '<b>Bake.</b> Preheat the oven as hot as it goes (500\u00b0F or higher) for at least 45 minutes with a steel or stone inside. Top and bake until the crust is deeply golden.'];
    var opt={key:'reg',head:count+' \u00d7 '+size+'\u2033 '+th.n.toLowerCase()+' pizza dough',sub:fe.desc+' \u00b7 '+pct(hyd)+' hydration',steps:steps,gf:gf,unitName:'at '+size+'\u2033',
      note:gf?'Gluten-free dough is stickier and does not stretch like wheat dough. Use a blend that already has xanthan gum, wet your hands, press the dough out instead of tossing it, and treat these amounts as a starting point.':''};
    store.reg=copyText(c,opt);
    $('reg-out').innerHTML=build(c,opt);
  }
  function deep(){
    var pan=PANS[$('dd-pan').value], count=clampN($('dd-count'),10);
    var thick=$('dd-thick').value==='thick'?1.25:1, hyd=parseInt($('dd-hyd').value,10)/100;
    var ball=pan.g*thick;
    var c=compute({ball:ball,count:count,hyd:hyd,salt:0.02,yeast:0.0025,oil:0});
    var panOil=pan.oil*count;
    var steps=[
      '<b>Mix.</b> Stir the flour, salt and yeast, add the water and mix until combined. No kneading.',
      '<b>Stretch and fold.</b> Rest 20 minutes at room temperature, then do 2 to 3 sets of stretch and folds, 30 minutes apart.',
      '<b>Cold ferment.</b> Cover and refrigerate for 24 hours. This builds the flavor.',
      '<b>Pan it.</b> Oil each pan generously, about '+frac(pan.oil,'tbsp')+' per pan ('+frac(panOil,'tbsp')+' in all). That oil is what fries the bottom crisp. Press one '+r(ball)+' g piece into each pan, cover, and rest 30 to 60 minutes so it relaxes into the corners.',
      '<b>Top and bake.</b> Preheat to 500\u00b0F. Push cheese all the way to the edges, add toppings, then stripe the sauce over the top last. Bake until the edges are dark and crisp.'];
    var opt={key:'dd',head:count+' \u00d7 '+pan.n+' pan dough',sub:'Cold ferment, 24 hours \u00b7 '+pct(hyd)+' hydration'+(thick>1?' \u00b7 extra thick':''),steps:steps,gf:false,unitName:'one per pan',
      extra:'<div class="pc-tiles">'+tile('Pan oil',frac(panOil,'tbsp'),r(panOil*OIL_G_TBSP)+' g, for the pans')+'</div>',
      note:'Same method as the Detroit-style pizza recipe. <a class="pc-link" href="DRC_recipes_v13.html#detroit-pizza">Open the Detroit-style pizza recipe</a>.'};
    store.dd=copyText(c,opt)+'\nPan oil: '+frac(panOil,'tbsp')+' (for the pans)';
    $('dd-out').innerHTML=build(c,opt);
  }
  function tabs(){
    var btns=document.querySelectorAll('.pc-tab');
    function show(id){
      btns.forEach(function(b){var on=b.getAttribute('aria-controls')===id;b.setAttribute('aria-selected',on?'true':'false');b.tabIndex=on?0:-1});
      document.querySelectorAll('.pc-panel').forEach(function(p){p.hidden=p.id!==id});
      try{history.replaceState(null,'','#'+id.replace('pc-',''))}catch(e){}
    }
    btns.forEach(function(b,i){
      b.addEventListener('click',function(){show(b.getAttribute('aria-controls'))});
      b.addEventListener('keydown',function(e){
        var n=-1; if(e.key==='ArrowRight')n=(i+1)%btns.length; if(e.key==='ArrowLeft')n=(i+btns.length-1)%btns.length;
        if(n>=0){e.preventDefault();btns[n].focus();show(btns[n].getAttribute('aria-controls'))}
      });
    });
    var h=(location.hash||'').replace('#','');
    show(['regular','deep','freeze'].indexOf(h)>=0?'pc-'+h:'pc-regular');
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('[data-copy]'); if(!b) return;
    var k=b.getAttribute('data-copy'), msg=$(k+'-msg'), txt=store[k]||'';
    function ok(){msg.textContent='Copied.'}
    function fail(){
      var ta=document.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();
      try{document.execCommand('copy')?ok():msg.textContent='Select and copy the recipe by hand.'}catch(x){msg.textContent='Select and copy the recipe by hand.'}
      document.body.removeChild(ta);
    }
    try{navigator.clipboard.writeText(txt).then(ok,fail)}catch(x){fail()}
  });
  document.addEventListener('DOMContentLoaded',function(){
    ['reg-size','reg-count','reg-thick','reg-hyd','reg-ferm','reg-gf'].forEach(function(id){$(id).addEventListener('input',regular);$(id).addEventListener('change',regular)});
    ['dd-pan','dd-count','dd-thick','dd-hyd'].forEach(function(id){$(id).addEventListener('input',deep);$(id).addEventListener('change',deep)});
    tabs(); regular(); deep();
  });
  window.EGG_PIZZA={compute:compute};
})();
