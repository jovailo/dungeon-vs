// ================================================================
// UI更新
// ================================================================
// スキルボタン・PTのpip・カード一覧を毎回 innerHTML='' で作り直すと、
// 指が触れている間にボタンが差し替わってタップが消える（スマホ）。
// 魔王側は勇者が1歩動くたびに再描画されるので特に起きやすい。
// そのため「中身が変わったときだけ作り直し、あとは class と数字だけ書き換える」。
let builtPtTotal=-1;  // 今 ptRow に作ってある pip の個数
let builtCardKey='';  // カード一覧を作ったときの「タブ/フロア」

// スキルボタンを1度だけ作り、以後は class と残りCDだけ書き換える。
// ボタンの要素そのものは残るので、押している最中に差し替わらない。
function syncSkillRow(rowId,skills,variant,onClickAt){
  const row=document.getElementById(rowId);
  if(row.children.length!==skills.length){
    row.innerHTML='';
    for(let i=0;i<skills.length;i++){
      const d=document.createElement('div');
      d.onclick=()=>onClickAt(i);
      row.appendChild(d);
    }
  }
  skills.forEach((sk,i)=>{
    const d=row.children[i];
    const cls='sk '+variant+(sk.cd===0?' ready':' cooldown');
    if(d.className!==cls)d.className=cls;
    const title=sk.desc+(sk.cd>0?' CD:'+sk.cd:'');
    if(d.title!==title)d.title=title;
    // 中身を書き換えるのはCD（または並び）が変わったときだけ
    if(d._cd!==sk.cd||d._id!==sk.id){
      d._cd=sk.cd;d._id=sk.id;
      // CD欄は数字が無いときも空のまま置いておく（幅を一定に保つため）
      d.innerHTML=sk.icon+' '+sk.name+'<span class="cdnum">'+(sk.cd>0?sk.cd:'')+'</span>';
    }
  });
}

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
  // PTのpip：個数（＝フロアの上限）が変わったときだけ作り直す
  const ptRow=document.getElementById('ptRow');
  if(builtPtTotal!==total||ptRow.children.length!==total){
    builtPtTotal=total;ptRow.innerHTML='';
    for(let i=0;i<total;i++){const d=document.createElement('div');d.className='pip';ptRow.appendChild(d);}
  }
  const usedPips=total-demonPtLeft;
  for(let i=0;i<total;i++){
    const cls='pip'+(i<usedPips?' used':'');
    if(ptRow.children[i].className!==cls)ptRow.children[i].className=cls;
  }
  // 勇者スキル・魔王スキル（ボタンは作り直さない）
  syncSkillRow('sk1row',hero.skills,'p1sk',heroSkillAt);
  syncSkillRow('demonSkillRow',demonSkills||[],'dsk',demonSkillAt);
  // 魔王ターンは無い。勇者は自分のペースで進み、魔王はいつでも配置・スキルを使える
  const tb=document.getElementById('turnbar');
  // どちらを操作しているかをCSSから見えるようにする。
  // スマホでは「相手側のスキル欄」を小さいままにして縦を節約するのに使う
  // （相手のスキルは押せないので、指のサイズに広げる必要がない）。
  document.getElementById('gw').classList.toggle('as-demon',myRole==='demon');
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
  const grid=document.getElementById('cardGrid');
  // フロアで使用可能なカードに絞る（通常モンスターはテーブルで制限）。
  // 数字キーと同じ並びを使うため actions.js の関数から取る
  const cards=demonCardsForCurrentTab();
  const noSlot=demonSlots<=0;
  // 一覧の中身が変わるのはタブかフロアが変わったときだけ。
  // それ以外（PTの増減・選択の変更）は class だけ書き換える。
  const cardKey=currentTab+'/'+fl;
  if(builtCardKey!==cardKey||grid.children.length!==cards.length){
    builtCardKey=cardKey;grid.innerHTML='';
    cards.forEach((c,i)=>{
      const d=document.createElement('div');
      let pips='';for(let j=0;j<c.cost;j++)pips+='<div class="cpip"></div>';
      d.innerHTML=`<div class="cico">${c.ico}</div><div class="cinfo"><div class="cname">${c.name}</div><div class="cdesc">${c.desc}</div></div><div class="ccost">${pips}</div>`;
      // PTが足りないときは .nopt の pointer-events:none で押せない。
      // demonSelectCardAt 側でもコストを見ているので、常に付けておいてよい
      d.onclick=()=>demonSelectCardAt(i);
      grid.appendChild(d);
    });
  }
  cards.forEach((c,i)=>{
    // 配置枠が無くても選んでおける（枠が回復したらすぐ出せるように）
    const ok=demonPtLeft>=c.cost;
    const cls='card'+(selectedCard===c.id?' sel':'')+(ok?'':' nopt');
    const d=grid.children[i];
    if(d.className!==cls)d.className=cls;
  });
  const btn=document.getElementById('deployBtn');
  const info=document.getElementById('deployInfo');
  // 指で操作する端末ではキーの案内を出さない（押せないものを書いても迷うだけ）
  btn.textContent=TOUCH_ONLY?'🎲 召喚':'🎲 召喚（Enter）';
  if(demonPtLeft<minCardCost(fl)){info.textContent='PT不足（'+DEMON_REGEN_INTERVAL+'ターンごとに+'+DEMON_REGEN_AMOUNT+'）';btn.disabled=true;}
  else if(noSlot){info.textContent='配置枠の回復待ち（勇者が動くと+'+DEMON_SLOT_GAIN+'）';btn.disabled=true;}
  else if(selectedCard){info.textContent=TOUCH_ONLY?'ランダムな場所に配置する':'ランダム配置 → Enter';btn.disabled=false;}
  else{info.textContent=TOUCH_ONLY?'カードを選ぶ':'カードを選んでEnter';btn.disabled=true;}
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
    <tr><td>撃破数</td><td>${killCount??'-'}</td></tr>`;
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
