// ================================================================
// UI更新
// ================================================================
function updateUI(){
  if(!hero)return;
  document.getElementById('hv1').textContent=hero.hp+'/'+hero.maxHp;
  document.getElementById('hpf1').style.width=Math.max(0,hero.hp/hero.maxHp*100)+'%';
  document.getElementById('av1').textContent=hero.atk+(hero.atk_debuff>0?'(↓)':'');
  document.getElementById('dv1').textContent=hero.def;
  document.getElementById('lv1').textContent=hero.lv;
  document.getElementById('gv1').textContent=hero.gold;
  const hungerPct=Math.max(0,(hero.hunger||0)/(hero.maxHunger||100)*100);
  document.getElementById('hungerVal').textContent=(hero.hunger||0)+'%';
  document.getElementById('hungerFill').style.width=hungerPct+'%';
  document.getElementById('hungerFill').style.background=hungerPct>50?'#6ab040':hungerPct>20?'#c0a000':'#c03000';
  const total=demonPtCapForFloor(fl);
  document.getElementById('ptVal').textContent=demonPtLeft+'/'+total;
  document.getElementById('fl2').textContent=fl;
  document.getElementById('fl').textContent='B'+fl+'F'+(fl===MAX_FLOOR?' ⚠BOSS':'');
  document.getElementById('turnCount').textContent=turnCount;
  // 状態異常表示
  const effects=[];
  if(hero.darkness>0)effects.push('🌑暗闇'+hero.darkness+'T');
  if(hero.sealedStairs>0)effects.push('🔒封鎖'+hero.sealedStairs+'T');
  if(hero.sense>0)effects.push('👁見切り'+hero.sense+'T');
  if(hero.atk_debuff>0)effects.push('ATK↓'+hero.atk_debuff);
  if(hero.skip>0)effects.push('足止め');
  if(effects.length)document.getElementById('fl').textContent='B'+fl+'F '+effects.join(' ');
  else document.getElementById('fl').textContent='B'+fl+'F'+(fl===MAX_FLOOR?' ⚠BOSS':'');
  const ptRow=document.getElementById('ptRow');ptRow.innerHTML='';
  for(let i=0;i<total;i++){const d=document.createElement('div');d.className='pip'+(i<(total-demonPtLeft)?' used':'');ptRow.appendChild(d);}
  // 勇者スキル
  const sk1=document.getElementById('sk1row');sk1.innerHTML='';
  hero.skills.forEach(sk=>{
    const d=document.createElement('div');
    d.className='sk p1sk'+(sk.cd===0?' ready':' cooldown');
    d.title=sk.desc+(sk.cd>0?' CD:'+sk.cd:'');
    d.innerHTML=sk.icon+' '+sk.name+(sk.cd>0?'<span class="cdnum">'+sk.cd+'</span>':'');
    d.onclick=()=>{if(myRole==='hero'&&sk.cd===0)useHeroSkill(sk);};
    sk1.appendChild(d);
  });
  // 魔王スキル
  const dsr=document.getElementById('demonSkillRow');dsr.innerHTML='';
  if(demonSkills)demonSkills.forEach((sk,i)=>{
    const d=document.createElement('div');
    d.className='sk dsk'+(sk.cd===0?' ready':' cooldown');
    d.title=sk.desc+(sk.cd>0?' CD:'+sk.cd:'');
    d.innerHTML=sk.icon+' '+sk.name+(sk.cd>0?'<span class="cdnum">'+sk.cd+'</span>':'');
    d.onclick=()=>{if(myRole==='demon'&&sk.cd===0)useDemonSkill(sk);};
    dsr.appendChild(d);
  });
  // 魔王ターンは無い。勇者は自分のペースで進み、魔王はいつでも配置・スキルを使える
  const tb=document.getElementById('turnbar');
  if(myRole==='demon'){
    tb.className='t2';tb.textContent='👿 配置枠 '+demonSlots+'/'+DEMON_SLOT_CAP+'・残'+demonPtLeft+'pt (T'+turnCount+')';
    document.getElementById('demonPanel').classList.add('show');renderDemonPanel();
  }else{
    tb.className='t1';tb.textContent='⚔ 探索中 (T'+turnCount+')';
    document.getElementById('demonPanel').classList.remove('show');
  }
  ['bu','bl','bd','br'].forEach(id=>document.getElementById(id).className=myRole==='hero'?'db t1a':'db');
}

let currentTab='mob';
function switchTab(tab){
  currentTab=tab;selectedCard=null;
  document.getElementById('tabMob').className='tab'+(tab==='mob'?' on':'');
  document.getElementById('tabSpecial').className='tab'+(tab==='special'?' on':'');
  document.getElementById('tabTrap').className='tab'+(tab==='trap'?' on':'');
  renderDemonPanel();
}

function renderDemonPanel(){
  document.getElementById('ptLabel2').textContent='残'+demonPtLeft+'pt ／ 配置枠'+demonSlots+'/'+DEMON_SLOT_CAP;
  const grid=document.getElementById('cardGrid');grid.innerHTML='';
  const cards=currentTab==='mob'?MON_CARDS:currentTab==='special'?SPECIAL_MON_CARDS:TRAP_CARDS;
  // フロアで使用可能なカードに絞る（通常モンスターはテーブルで制限）
  const allowed=FLOOR_ENEMY_TABLE[Math.min(fl,5)];
  const noSlot=demonSlots<=0;
  cards.forEach((c,i)=>{
    if(currentTab==='mob'&&!allowed.includes(c.stype))return;
    // 配置枠が無くても選んでおける（枠が回復したらすぐ出せるように）
    const ok=demonPtLeft>=c.cost;
    const d=document.createElement('div');
    d.className='card'+(selectedCard===c.id?' sel':'')+(ok?'':' nopt');
    let pips='';for(let j=0;j<c.cost;j++)pips+='<div class="cpip"></div>';
    d.innerHTML=`<div class="cico">${c.ico}</div><div class="cinfo"><div class="cname">${c.name}</div><div class="cdesc">${c.desc}</div></div><div class="ccost">${pips}</div>`;
    if(ok)d.onclick=()=>{selectedCard=c.id;renderDemonPanel();};
    grid.appendChild(d);
  });
  const btn=document.getElementById('deployBtn');
  const info=document.getElementById('deployInfo');
  btn.textContent='🎲 召喚（Enter）';
  if(demonPtLeft<minCardCost(fl)){info.textContent='PT不足（'+DEMON_REGEN_INTERVAL+'ターンごとに+'+DEMON_REGEN_AMOUNT+'）';btn.disabled=true;}
  else if(noSlot){info.textContent='配置枠の回復待ち（勇者が動くと+'+DEMON_SLOT_GAIN+'）';btn.disabled=true;}
  else if(selectedCard){info.textContent='ランダム配置 → Enter';btn.disabled=false;}
  else{info.textContent='カードを選んでEnter';btn.disabled=true;}
}

function log(t,c){
  const b=document.getElementById('log'),d=document.createElement('div');
  d.className='lm '+(c||'');d.textContent=t;b.prepend(d);
  while(b.children.length>50)b.removeChild(b.lastChild);
}

function showOverlay(title,msg,color){
  const ot=document.getElementById('ot');
  ot.textContent=title;ot.style.color=color||'#f5d04a';
  document.getElementById('op').textContent=msg;
  // リザルト表
  const tbl=document.getElementById('resultTable');
  tbl.innerHTML=`
    <tr><td>到達階層</td><td>B${fl}F</td></tr>
    <tr><td>ターン数</td><td>${turnCount}</td></tr>
    <tr><td>勇者LV</td><td>${hero?hero.lv:'-'}</td></tr>
    <tr><td>獲得GOLD</td><td>${hero?hero.gold:'-'}</td></tr>
    <tr><td>撃破数</td><td>${deadEnemies?deadEnemies.length:'-'}</td></tr>`;
  document.getElementById('ov').classList.add('s');
}

// ================================================================
// チャット
// ================================================================
function addChat(role,text){
  const b=document.getElementById('chatLog'),d=document.createElement('div');
  d.className='cm '+role;d.textContent=(role==='hero'?'⚔ ':'👿 ')+text;
  b.prepend(d);while(b.children.length>20)b.removeChild(b.lastChild);
}
