let gmap,hero,enemies,items,traps,fl,done,staX,staY,demonPtLeft,demonSlots,selectedCard,activeTab,turnCount;
let demonSkills,deadEnemies; // 魔王スキル状態、倒された敵リスト
let killCount; // 勇者が倒した敵の累計（deadEnemies はフロアごとに消えるので別に持つ）

// ================================================================
// 状態同期
// ================================================================
function getState(){return{gmap,hero,enemies,items,traps,fl,done,staX,staY,demonPtLeft,demonSlots,turnCount,demonSkills,deadEnemies,killCount};}
function applyStateSync(state){
  gmap=state.gmap;hero=state.hero;enemies=state.enemies;items=state.items;
  traps=state.traps;fl=state.fl;done=state.done;staX=state.staX;staY=state.staY;
  demonPtLeft=state.demonPtLeft;demonSlots=state.demonSlots??0;turnCount=state.turnCount||0;
  demonSkills=state.demonSkills||DEMON_SKILLS.map(s=>({...s}));
  deadEnemies=state.deadEnemies||[];
  killCount=state.killCount||0;
  // 勇者が動くたびに同期が届くので、魔王のカード選択は維持する。
  // ただしフロアが変わった・PTが足りなくなった等で使えなくなったら外す
  const sc=selectedCard&&findDemonCard(selectedCard);
  if(!sc||!cardAllowedOnFloor(sc,fl)||demonPtLeft<sc.cost)selectedCard=null;
  if(!hero.rev||hero.rev.length!==ROWS)hero.rev=Array.from({length:ROWS},()=>Array(COLS).fill(false));
  else hero.rev=hero.rev.map(row=>Array.from(row));
  // ここを通るのは魔王側だけ。探索済み（hero.rev）は今受け取った値が正なので、
  // updateExplored() は呼ばない（呼ぶとマスターの値を上書きしてしまう）
  render();
  if(done&&state.endTitle){showOverlay(state.endTitle,state.endMsg,state.endColor);return;}
}

