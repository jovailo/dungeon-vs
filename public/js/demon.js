// ================================================================
// 魔王アクション
// ================================================================
function getPlaceableTiles(){
  return floorTiles(gmap,[]).filter(t=>
    !enemies.find(e=>e.x===t.x&&e.y===t.y)&&
    !(hero.x===t.x&&hero.y===t.y)&&
    !(staX===t.x&&staY===t.y)&&
    !traps.find(tr=>tr.x===t.x&&tr.y===t.y)&&
    dist(t,hero)>=4);
}

// ================================================================
// 魔王の行動：意図送信 → マスター適用
// 魔王クライアントは状態を直接書き換えず「やりたいこと（意図）」だけを送る。
// 勇者側（マスター）が検証・適用し、state_sync で全体に配信する。
// 両者が同時に状態を書き換えて上書きし合う事故を防ぐための仕組み。
// ================================================================
// ---- 魔王側の操作（意図を送るだけで、状態は書き換えない）----
function sendDemonIntent(intent){
  if(vsAI){ // AI対戦では自分自身がマスター
    applyDemonIntent(intent).forEach(([t,c])=>log(t,c));
    updateExplored();
    render();
    return;
  }
  sendWS({type:'demon_intent',intent});
}

// 魔王はいつでも操作できる（魔王ターンは無い）
function deploySelected(){
  if(done||myRole!=='demon')return;
  if(!selectedCard){log('カードを選んでください','o');return;}
  if(demonSlots<=0){log('配置枠がない（勇者が動くと回復）','o');return;}
  const c=findDemonCard(selectedCard);
  if(!c||demonPtLeft<c.cost){log('ポイントが足りない！','o');return;}
  sendDemonIntent({action:'deploy',cardId:c.id});
  selectedCard=null;renderDemonPanel();
}

function useDemonSkill(sk){
  if(done||myRole!=='demon'||sk.cd>0)return;
  sendDemonIntent({action:'skill',skillId:sk.id});
}

// ---- マスター側の適用（勇者クライアント、またはAI対戦のローカル）----
// 届いた時点で状況が変わっている可能性があるので、必ずここで検証し直す。
// 戻り値は魔王側に表示するログ [[本文,色クラス],...]
function applyDemonIntent(intent){
  const out=[];
  if(done||!intent)return out;
  if(intent.action==='deploy'){
    const c=findDemonCard(intent.cardId);
    // 選んだ後に勇者が階段を下りていた場合など、フロア制限に引っかかることがある
    if(!c||!cardAllowedOnFloor(c,fl)){out.push(['このフロアでは使えないカード','o']);return out;}
    // 魔王が連打して、同期が届く前に枠以上の意図を送ってきた場合もここで弾く
    if(demonSlots<=0){out.push(['配置枠がない（勇者が動くと回復）','o']);return out;}
    if(demonPtLeft<c.cost){out.push(['ポイントが足りない！','o']);return out;}
    const tiles=getPlaceableTiles();
    if(!tiles.length){out.push(['配置できる場所がない','o']);return out;}
    applyDemonDeploy(c,tiles[rng(0,tiles.length-1)],out,'');
  }else if(intent.action==='skill'){
    const sk=demonSkills&&demonSkills.find(s=>s.id===intent.skillId);
    if(!sk||sk.cd>0)return out;
    applyDemonSkill(sk,out,'');
  }
  return out;
}

function applyDemonDeploy(c,pos,out,tag){
  demonPtLeft-=c.cost;
  demonSlots--;
  const rest='（残'+demonPtLeft+'pt・配置枠'+demonSlots+'）';
  if(c.stype){
    const hp=c.hp+fl;
    enemies.push({x:pos.x,y:pos.y,stype:c.stype,name:c.name,hp,maxHp:hp,atk:c.atk+Math.ceil(fl/2),def:c.def,exp:c.exp,gold:c.gold});
    out.push(['👿 '+tag+c.name+'召喚！'+rest,'p']);
  }else{
    traps.push({x:pos.x,y:pos.y,trapType:c.trapType,triggered:false});
    out.push(['👿 '+tag+c.name+'設置！'+rest,'p']);
  }
}

// スキル効果の本体（人間の魔王・AI魔王で共通）。
// 発動できなかった場合は false を返し、CDも消費しない
function applyDemonSkill(sk,out,tag){
  if(sk.type==='quake'){
    // 2T後に endHeroTurn で元に戻す
    enemies.forEach(e=>{e.atk+=2;e._atkBuff=(e._atkBuff||0)+2;e._atkBuffT=2;});
    out.push(['🌋 '+tag+'地震！全モンスターATK+2（2T）','p']);
  }else if(sk.type==='curse'){
    hero.atk_debuff=(hero.atk_debuff||0)+1;hero._weakTimer=(hero._weakTimer||0)+3; // -1に緩和
    out.push(['💜 '+tag+'呪い！勇者のATK-1（3T）','p']);
  }else if(sk.type==='revive'){
    if(!deadEnemies.length){out.push(['復活できる敵がいない','o']);return false;}
    const tiles=getPlaceableTiles();if(!tiles.length){out.push(['配置場所なし','o']);return false;}
    const base=deadEnemies[deadEnemies.length-1];
    const pos=tiles[rng(0,tiles.length-1)];
    const hp=Math.ceil(base.maxHp/2);
    enemies.push({...base,x:pos.x,y:pos.y,hp,maxHp:hp});
    deadEnemies.pop();
    out.push(['💀 '+tag+base.name+'を復活！（HP半分）','p']);
  }else if(sk.type==='veil'){
    traps.forEach(t=>{t.triggered=false;});
    out.push(['🌫 '+tag+'隠蔽！全罠をリセット！','p']);
  }else if(sk.type==='darkness'){
    hero.darkness=2; // 2Tに緩和
    out.push(['🌑 '+tag+'暗闇！勇者の視野が2T狭まった！','p']);
  }else if(sk.type==='seal'){
    hero.sealedStairs=2; // 2Tに短縮
    out.push(['🔒 '+tag+'封鎖！階段が2T使えない！','p']);
  }else if(sk.type==='plunder'){
    const stolen=Math.floor((hero.gold||0)/3); // 1/3に緩和
    hero.gold=Math.max(0,(hero.gold||0)-stolen);
    out.push(['💰 '+tag+'略奪！勇者のGOLD-'+stolen,'p']);
  }else if(sk.type==='magnet'){
    // 5マス以上離れた敵のみ移動（隣接・近接は動かない）
    const tiles=floorTiles(gmap,[]).filter(t=>
      dist(t,hero)>=2&&dist(t,hero)<=4&&
      !enemies.find(en=>en.x===t.x&&en.y===t.y)&&
      !(hero.x===t.x&&hero.y===t.y));
    let moved=0;
    enemies.forEach(e=>{
      if(e.isBoss||dist(e,hero)<5)return; // 近くの敵は動かない
      if(tiles.length){const p=tiles[rng(0,tiles.length-1)];e.x=p.x;e.y=p.y;moved++;}
    });
    out.push(['🧲 '+tag+'引き寄せ！'+moved+'体が接近した！','p']);
  }
  sk.cd=sk.baseCd;
  return true;
}

