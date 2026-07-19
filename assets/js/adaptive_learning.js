/* Local adaptive learning helper for STAT 102 — Chapter 4.3. Offline only. */
(function(){
  if(window.AdaptiveLearning) return;
  const EVENTS_KEY='stat102_43_training_events_v2';
  const MASTERY_KEY='stat102_43_skill_mastery_v2';
  const mastery=loadJson(MASTERY_KEY,{});
  let models={bkt:null,lr:null};

  function loadJson(key,fallback){
    try{ const v=JSON.parse(localStorage.getItem(key)||'null'); return v==null?fallback:v; }
    catch(_e){ return fallback; }
  }
  function saveJson(key,value){ try{ localStorage.setItem(key,JSON.stringify(value)); }catch(_e){} }
  function clamp(v,lo,hi){ return Math.max(lo,Math.min(hi,v)); }
  function sigmoid(z){ return 1/(1+Math.exp(-clamp(z,-35,35))); }
  function difficultyValue(v){
    const s=String(v||'متوسط').toLowerCase();
    if(s.includes('متقدم')||s.includes('صعب')||s==='hard') return 1;
    if(s.includes('سهل')||s==='easy') return -1;
    return 0;
  }
  function events(){ return loadJson(EVENTS_KEY,[]); }
  function persistMastery(){ saveJson(MASTERY_KEY,mastery); }

  window.AdaptiveLearning={
    setModelWeights:function(data){
      data=data||{};
      if(data.bkt) models.bkt=data.bkt;
      if(data.lr) models.lr=data.lr;
      return {ok:!!(models.bkt||models.lr),models:models};
    },
    updateBKT:function(skillId,isCorrect){
      const id=String(skillId||'general');
      const cfg=models.bkt||{};
      const prior=Number(mastery[id]==null?(cfg.prior_mastery==null?0.32:cfg.prior_mastery):mastery[id]);
      const learn=Number(cfg.learn_rate==null?0.14:cfg.learn_rate);
      const slip=clamp(Number(cfg.slip==null?0.09:cfg.slip),0.001,0.499);
      const guess=clamp(Number(cfg.guess==null?0.18:cfg.guess),0.001,0.499);
      const num=isCorrect ? prior*(1-slip) : prior*slip;
      const den=isCorrect ? num+(1-prior)*guess : num+(1-prior)*(1-guess);
      let post=den>0?num/den:prior;
      post=post+(1-post)*learn;
      mastery[id]=clamp(post,0.01,0.99);
      persistMastery();
      return {skill_id:id,mastery:mastery[id]};
    },
    predictMastery:function(payload){
      payload=payload||{};
      const w=(models.lr&&models.lr.weights)||null;
      const f={
        difficulty:difficultyValue(payload.difficulty),
        attempts_count:Number(payload.attempts_count||1),
        used_help:payload.used_help?1:0,
        time_spent_sec:Math.min(600,Math.max(0,Number(payload.time_spent_sec||0))),
        showed_solution:payload.showed_solution?1:0,
        bkt_mastery:clamp(Number(payload.bkt_mastery==null?0.32:payload.bkt_mastery),0,1),
        conceptual_error:payload.conceptual_error?1:0,
        computational_error:payload.computational_error?1:0,
        early_rounding:payload.early_rounding?1:0,
        formula_mismatch:payload.formula_mismatch?1:0
      };
      let p;
      if(w){
        let z=Number(w.bias||0);
        Object.keys(f).forEach(function(k){ z+=Number(w[k]||0)*f[k]; });
        p=sigmoid(z);
      }else{
        p=f.bkt_mastery-(f.used_help*0.08)-(f.showed_solution*0.12)-(Math.max(0,f.attempts_count-1)*0.04)-(f.difficulty>0?0.10:(f.difficulty<0?-0.04:0));
      }
      p=clamp(p,0.01,0.99);
      return {probability_mastered:p,recommended_support:p>=0.75?'none':(p>=0.50?'hint':'guided_steps'),features:f};
    },
    collectStudentEvent:function(payload){
      const list=events();
      list.push(Object.assign({chapter:'4.3',timestamp:new Date().toISOString()},payload||{}));
      saveJson(EVENTS_KEY,list.slice(-1000));
      return {ok:true,count:list.length};
    },
    exportTrainingData:function(){
      const list=events();
      const blob=new Blob([JSON.stringify({course:'STAT102',chapter:'4.3',events:list},null,2)],{type:'application/json'});
      const url=URL.createObjectURL(blob); const a=document.createElement('a');
      a.href=url; a.download='stat102_chapter4_3_training_events.json'; a.click();
      setTimeout(function(){URL.revokeObjectURL(url);},500);
      return {ok:true,count:list.length};
    },
    loadModelWeights:function(source){
      source=source||{};
      if(source.bktData||source.lrData){
        return Promise.resolve(this.setModelWeights({bkt:source.bktData||null,lr:source.lrData||null}));
      }
      const self=this;
      return Promise.all(['bktPath','lrPath'].map(function(k){
        if(!source[k]) return null;
        return fetch(source[k]).then(function(r){return r.ok?r.json():null;}).catch(function(){return null;});
      })).then(function(res){
        const out=self.setModelWeights({bkt:res[0],lr:res[1]});
        if(!out.ok) throw new Error('model files not loaded');
        return out;
      });
    },
    getModels:function(){ return models; },
    getMastery:function(){ return Object.assign({},mastery); }
  };
})();
