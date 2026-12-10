// ================================================================
// 魔王AI（vsAIモード）
// ================================================================
function demonAI(){
  // 勇者が1回行動するたびに呼ばれる。配置枠とPTの範囲で置き、時々スキルを使う。
  // AI対戦はローカルが自分自身のマスターなので、意図を介さず直接適用する
  if(done)return;
  const affordable=[...MON_CARDS,...SPECIAL_MON_CARDS,...TRAP_CARDS]
    .filter(c=>c.cost<=demonPtLeft&&cardAllowedOnFloor(c,fl));
  if(affordable.length>0&&demonSlots>0){
    const monCards=affordable.filter(c=>MON_CARDS.includes(c));
    const pick=(monCards.length>0&&rng(0,2)>0)?monCards[rng(0,monCards.length-1)]:affordable[rng(0,affordable.length-1)];
    const tiles=getPlaceableTiles();
    if(tiles.length>0){
      // 勇者から近すぎず遠すぎない位置（距離順で20〜70%の帯）に置く
      tiles.sort((a,b)=>dist(a,hero)-dist(b,hero));
      const lo=Math.floor(tiles.length*0.2);
      const hi=Math.max(lo+1,Math.floor(tiles.length*0.7));
      const range=tiles.slice(lo,hi);
      const out=[];
      applyDemonDeploy(pick,range[rng(0,range.length-1)],out,'[AI] ');
      out.forEach(([t,c])=>log(t,c));updateExplored();render();
    }
  }
  demonSkillAI();
}

function demonSkillAI(){
  if(!demonSkills)return;
  const usable=demonSkills.filter(sk=>sk.cd===0);
  if(!usable.length||rng(0,2)!==0)return;
  const sk=usable[rng(0,usable.length-1)];
  const out=[];
  // 不発（復活対象なし等）の時は何も表示しない
  if(applyDemonSkill(sk,out,'[AI] '))out.forEach(([t,c])=>log(t,c));
  updateExplored();
  render();
}

// ================================================================
// 勇者AI（vsAIモード・魔王プレイ時）
// ================================================================
function heroAI(){
  if(done)return;
  if(hero.skip>0){hero.skip--;log('足止め：AI勇者待機','o');endHeroTurn();return;}
  // HP危機 → バリア
  const barrierSk=hero.skills.find(sk=>sk.id==='barrier'&&sk.cd===0);
  if(barrierSk&&hero.hp<=hero.maxHp*0.35){
    hero.barrier=2;barrierSk.cd=barrierSk.baseCd;
    log('🛡 [AI勇者] バリア！','g');endHeroTurn();return;
  }
  // 罠が近くにある → 見切り
  const senseSk=hero.skills.find(sk=>sk.id==='sense'&&sk.cd===0);
  if(senseSk&&traps.some(t=>!t.triggered&&dist(t,hero)<5)){
    hero.sense=3;senseSk.cd=senseSk.baseCd;
    log('👁 [AI勇者] 見切り！','g');endHeroTurn();return;
  }
  // 隣接敵を攻撃
  const adjIdx=enemies.findIndex(e=>(Math.abs(e.x-hero.x)+Math.abs(e.y-hero.y))===1);
  if(adjIdx>=0){heroAttack(adjIdx);return;}
  // 目標: HP<60%かつ回復アイテムあり → アイテム優先、それ以外は階段
  let tx=staX,ty=staY;
  if(hero.hp<hero.maxHp*0.6&&items.length){
    const healItems=items.filter(i=>i.eff==='heal'||i.eff==='food'||i.eff==='cure');
    if(healItems.length){
      const nearest=healItems.reduce((a,b)=>dist(a,hero)<dist(b,hero)?a:b);
      tx=nearest.x;ty=nearest.y;
    }
  }
  // B5Fでボスが生存中は階段ではなくボスを狙う
  if(fl===MAX_FLOOR&&enemies.some(e=>e.isBoss)){
    const boss=enemies.find(e=>e.isBoss);
    if(boss){tx=boss.x;ty=boss.y;}
  }
  const step=bfsNextStep(hero.x,hero.y,tx,ty,gmap,[]);
  if(step){heroMoveAI(step.dx,step.dy);}
  else{log('[AI勇者] 待機','');endHeroTurn();}
}

function heroMoveAI(dx,dy){
  const nx=hero.x+dx,ny=hero.y+dy;
  if(nx<0||nx>=COLS||ny<0||ny>=ROWS||gmap[ny][nx]===0){endHeroTurn();return;}
  const ei=enemies.findIndex(e=>e.x===nx&&e.y===ny);
  if(ei!==-1){heroAttack(ei);return;}
  hero.x=nx;hero.y=ny;
  checkTrap(nx,ny);if(done)return;
  const ii=items.findIndex(i=>i.x===nx&&i.y===ny);
  if(ii!==-1)pickUp(ii);
  if(nx===staX&&ny===staY){
    if(fl===MAX_FLOOR&&enemies.some(e=>e.isBoss)){endHeroTurn();return;}
    if(hero.sealedStairs>0){log('🔒 封鎖中（AI待機）','r');endHeroTurn();return;}
    log('▼ 階段！B'+(fl+1)+'Fへ','g');
    fl++;demonPtLeft=demonPtStartForFloor(fl);demonSlots=DEMON_SLOT_START;loadFloor();endHeroTurn();return;
  }
  endHeroTurn();
}

