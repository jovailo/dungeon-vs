// 勇者の視野。暗闇中は狭まる（7→4）
// render() と updateExplored() の両方が使うので、範囲はここ1か所で決める
function heroFov(){
  return calcFovRange(hero.x,hero.y,gmap,hero.darkness>0?4:7);
}

// 見えているマスを「探索済み」にする。
// 以前は render() の中で書き換えていたが、描画は状態を変えない方がよい。
// フェーズ3でアニメーションを入れると描画が遅れて走るため、
// 描画が状態を書き換えていると「探索済み」がずれてしまう。
// 呼ぶのはマスター（勇者側。AI対戦では自分自身）だけ。
// 魔王側は hero.rev を state_sync で受け取るので、自分で更新してはいけない。
function updateExplored(){
  const fov=heroFov();
  for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(fov[y][x])hero.rev[y][x]=true;
}

function initGame(){
  fl=1;done=false;turnCount=0;
  demonPtLeft=demonPtStartForFloor(1);demonSlots=DEMON_SLOT_START;selectedCard=null;activeTab='mob';
  demonSkills=DEMON_SKILLS.map(s=>({...s}));
  deadEnemies=[];killCount=0;
  hero={hp:25,maxHp:25,atk:5,def:2,lv:1,exp:0,gold:0,barrier:0,
        atk_debuff:0,skip:0,hunger:100,maxHunger:100,
        darkness:0,sealedStairs:0,sense:0,
        skills:HERO_SKILLS.map(s=>({...s}))};
  document.getElementById('log').innerHTML='';
  loadFloor();
  updateExplored();render();
  log('ゲーム開始！B'+MAX_FLOOR+'Fのボスを倒せ！','b');
  if(!vsAI){setTimeout(()=>syncState(),500);}
  else if(myRole==='demon'){setTimeout(()=>heroAI(),HERO_AI_INTERVAL+200);}
}

function loadFloor(){
  const{m,rooms}=genMap();gmap=m;
  const used=[];
  hero.x=~~(rooms[0].x+rooms[0].w/2);hero.y=~~(rooms[0].y+rooms[0].h/2);
  hero.rev=Array.from({length:ROWS},()=>Array(COLS).fill(false));
  used.push({x:hero.x,y:hero.y});
  const lr=rooms[rooms.length-1];
  staX=~~(lr.x+lr.w/2);staY=~~(lr.y+lr.h/2);used.push({x:staX,y:staY});
  enemies=[];deadEnemies=[];
  // フロアごとの出現テーブルから初期敵を配置
  const table=FLOOR_ENEMY_TABLE[Math.min(fl,5)];
  const initCount=Math.max(1,~~(fl/2));
  for(let i=0;i<initCount;i++){
    const pos=randFloor(m,used);if(!pos)break;used.push(pos);
    const stype=table[rng(0,table.length-1)];
    const base=MON_CARDS.find(c=>c.stype===stype)||MON_CARDS[0];
    const hp=base.hp+fl;
    enemies.push({x:pos.x,y:pos.y,stype,name:base.name,hp,maxHp:hp,atk:base.atk+Math.ceil(fl/2),def:base.def,exp:base.exp,gold:base.gold});
  }
  // B5F：ボス配置
  if(fl===MAX_FLOOR){
    const bpos=randFloor(m,used);
    if(bpos){
      used.push(bpos);
      const bossHp=70+fl*3;
      enemies.push({x:bpos.x,y:bpos.y,stype:'dragon',name:'魔王の使徒',hp:bossHp,maxHp:bossHp,atk:11,def:4,exp:50,gold:30,isBoss:true});
    }
  }
  // アイテム（食料追加）
  items=[];
  const it=[
    {type:'potion',eff:'heal',val:12+fl*2},
    {type:'weapon',eff:'atk',val:1},
    {type:'shield',eff:'def',val:1},
    {type:'food',  eff:'food',val:30, name:'食料'},
    {type:'food',  eff:'food',val:50, name:'大きなおにぎり'},
    {type:'potion',eff:'cure',val:0,  name:'聖水'},
  ];
  for(let i=0;i<3+~~(fl/2);i++){
    const pos=randFloor(m,used);if(!pos)break;used.push(pos);
    // 食料20%・聖水10%・装備70%
    const roll=rng(0,9);
    const pool=roll<2?it[3]:roll<4?it[4]:roll===4?it[5]:it[rng(0,2)];
    items.push({...pos,...pool});
  }
  // 初期罠
  traps=[];
  for(let i=0;i<Math.max(0,fl-1);i++){
    const pos=randFloor(m,used);if(!pos)break;used.push(pos);
    traps.push({...pos,trapType:'dmg',triggered:false});
  }
  if(fl===MAX_FLOOR)log('⚠ ボスが現れた！魔王の使徒を倒せ！','r');
}

// ================================================================
// 勇者アクション
// ================================================================
function heroMove(dx,dy){
  if(done||myRole!=='hero')return;
  // 足止め罠の効果
  if(hero.skip>0){hero.skip--;log('足止め！1ターン行動できない','o');endHeroTurn();return;}
  const nx=hero.x+dx,ny=hero.y+dy;
  if(nx<0||nx>=COLS||ny<0||ny>=ROWS||gmap[ny][nx]===0)return;
  const ei=enemies.findIndex(e=>e.x===nx&&e.y===ny);
  if(ei!==-1){heroAttack(ei);return;}
  hero.x=nx;hero.y=ny;
  checkTrap(nx,ny);if(done)return;
  const ii=items.findIndex(i=>i.x===nx&&i.y===ny);
  if(ii!==-1)pickUp(ii);
  if(nx===staX&&ny===staY){
    if(fl===MAX_FLOOR&&enemies.some(e=>e.isBoss)){log('⚠ ボスを倒すまで進めない！','r');return;}
    if(hero.sealedStairs>0){log('🔒 階段が封鎖されている！（残'+hero.sealedStairs+'T）','r');return;}
    log('▼ 階段！B'+(fl+1)+'Fへ','g');
    fl++;demonPtLeft=demonPtStartForFloor(fl);demonSlots=DEMON_SLOT_START;loadFloor();endHeroTurn();return;
  }
  endHeroTurn();
}

function heroAttack(ei){
  const e=enemies[ei];
  const atkVal=Math.max(1,hero.atk-(hero.atk_debuff||0));
  const dmg=Math.max(1,atkVal-e.def+rng(-1,1));
  e.hp-=dmg;log('⚔ '+e.name+'に'+dmg+'ダメージ！','g');
  if(e.hp<=0){
    log(e.name+'撃破！EXP+'+e.exp,'y');
    hero.exp+=e.exp;hero.gold+=e.gold;
    const wasBoss=e.isBoss;
    const wasZombie=e.stype==='zombie';
    deadEnemies.push({...e});killCount++;
    enemies.splice(ei,1);lvUp();
    // ゾンビ：倒すと2体復活（HPは半分）
    if(wasZombie){
      for(let z=0;z<2;z++){
        const tiles=getPlaceableTiles();
        if(tiles.length){
          const p=tiles[rng(0,tiles.length-1)];
          enemies.push({x:p.x,y:p.y,stype:'slime',name:'ゾンビの欠片',hp:4,maxHp:4,atk:2,def:0,exp:1,gold:0});
        }
      }
      log('🧟 ゾンビが分裂した！','r');
    }
    if(wasBoss&&fl===MAX_FLOOR){endGame('勇者の勝利！','魔王の使徒を討伐！ダンジョン攻略完了！','#6ee7f7');return;}
  }else{
    const edm=Math.max(1,e.atk-hero.def+rng(-1,1));
    if(hero.barrier>0)log(e.name+'の反撃をバリアで無効！','p');
    else{hero.hp-=edm;log(e.name+'反撃 HP-'+edm,'r');if(hero.hp<=0){endGame('魔王の勝利！','勇者が力尽きた…','#d080f0');return;}}
  }
  endHeroTurn();
}

function checkTrap(x,y){
  const ti=traps.findIndex(t=>t.x===x&&t.y===y&&!t.triggered);
  if(ti<0)return;
  const tr=traps[ti];
  // ミミックは発動時に敵として追加
  if(tr.trapType==='mimic'){
    traps.splice(ti,1);
    const hp=15+fl*2;
    enemies.push({x,y,stype:'goblin',name:'ミミック',hp,maxHp:hp,atk:6+fl,def:2,exp:8,gold:5});
    log('📦 ミミックだ！','r');return;
  }
  traps[ti].triggered=true;
  if(tr.trapType==='dmg'){
    if(hero.barrier>0){log('⚠ 罠！バリアで無効','p');return;}
    hero.hp-=7;log('⚠ ダメージ罠！HP-7','r');
    if(hero.hp<=0)endGame('魔王の勝利！','勇者が罠で力尽きた…','#d080f0');
  }else if(tr.trapType==='warp'){
    const pos=randFloor(gmap,[{x:hero.x,y:hero.y},{x:staX,y:staY}]);
    if(pos){hero.x=pos.x;hero.y=pos.y;}
    log('🌀 ワープ罠！転送された','o');
  }else if(tr.trapType==='weak'){
    hero.atk_debuff=(hero.atk_debuff||0)+2;log('🩸 弱体罠！ATK-2（3T）','o');
    // 3ターン後に解除
    hero._weakTimer=(hero._weakTimer||0)+3;
  }else if(tr.trapType==='slow'){
    hero.skip=1;log('🕸 足止め罠！次ターンスキップ','o');
  }else if(tr.trapType==='spike'){
    if(hero.barrier>0){log('🌵 棘の罠！バリアで無効','p');return;}
    hero.hp-=4;log('🌵 棘の罠！HP-4','r');
    if(hero.hp<=0)endGame('魔王の勝利！','勇者が罠で力尽きた…','#d080f0');
  }
}

function pickUp(ii){
  const it=items[ii];
  if(it.eff==='heal'){hero.hp=Math.min(hero.maxHp,hero.hp+it.val);log('💊 HP+'+it.val,'g');}
  else if(it.eff==='atk'){hero.atk+=it.val;log('⚔ 剣装備 ATK+'+it.val,'y');}
  else if(it.eff==='def'){hero.def+=it.val;log('🛡 盾装備 DEF+'+it.val,'y');}
  else if(it.eff==='food'){
    hero.hunger=Math.min(hero.maxHunger,hero.hunger+it.val);
    log('🍙 '+(it.name||'食料')+'！満腹度+'+ it.val+' ('+hero.hunger+'/'+hero.maxHunger+')','g');
  }else if(it.eff==='cure'){
    hero.atk_debuff=0;hero._weakTimer=0;hero.darkness=0;hero.skip=0;
    log('💧 聖水！状態異常がすべて解除された！','b');
  }
  items.splice(ii,1);
}

function lvUp(){
  if(hero.exp>=hero.lv*10){
    hero.exp-=hero.lv*10;hero.lv++;hero.maxHp+=5;hero.hp=hero.maxHp;hero.atk++;
    log('★ LV'+hero.lv+'! HP全回復','y');
  }
}

function useHeroSkill(sk){
  if(done||myRole!=='hero'||sk.cd>0)return;
  if(sk.type==='aoe'){
    let hits=0;
    [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]].forEach(([dy,dx])=>{
      const ei=enemies.findIndex(e=>e.x===hero.x+dx&&e.y===hero.y+dy);
      if(ei<0)return;
      const dmg=Math.max(1,hero.atk-enemies[ei].def+rng(0,2));enemies[ei].hp-=dmg;hits++;
      if(enemies[ei].hp<=0){hero.exp+=enemies[ei].exp;hero.gold+=enemies[ei].gold;deadEnemies.push({...enemies[ei]});killCount++;enemies.splice(ei,1);lvUp();}
    });
    log('⚔ 斬撃！'+(hits?hits+'体ヒット':'空振り'),'y');
  }else if(sk.type==='barrier'){hero.barrier=2;log('🔮 バリア！2T無敵','p');}
  else if(sk.type==='dash'){
    const dx=staX>hero.x?1:-1;
    for(let i=0;i<2;i++){
      const nx=hero.x+dx;if(nx<0||nx>=COLS||gmap[hero.y][nx]===0)break;
      if(enemies.some(e=>e.x===nx&&e.y===hero.y))break;
      hero.x=nx;
    }
    checkTrap(hero.x,hero.y);if(done)return;
    log('💨 突進！','y');
  }else if(sk.type==='sense'){
    hero.sense=3;
    log('👁 見切り！3T罠と敵の位置が分かる！','b');
  }
  sk.cd=sk.baseCd;endHeroTurn();
}

function endHeroTurn(){
  turnCount++;
  // 満腹度を2ターンに1減らす
  if(turnCount%2===0&&hero.hunger>0){
    hero.hunger=Math.max(0,hero.hunger-1);
    if(hero.hunger===0)log('🫙 お腹が空いた！HPが減り始める！','r');
  }
  // 自然回復：満腹度30以上のとき5ターンごとにHP+1
  if(turnCount%5===0&&hero.hp<hero.maxHp){
    if(hero.hunger>=30){
      hero.hp=Math.min(hero.maxHp,hero.hp+1);
      log('💧 自然回復 HP+1（'+hero.hp+'/'+hero.maxHp+'）','g');
    }
  }
  // 飢え：満腹度0のとき3ターンごとにHP-2
  if(hero.hunger===0&&turnCount%3===0){
    hero.hp-=2;
    log('💀 飢えでHP-2！（'+hero.hp+'/'+hero.maxHp+'）','r');
    if(hero.hp<=0){endGame('魔王の勝利！','勇者が飢えで力尽きた…','#d080f0');return;}
  }
  if(hero.barrier>0)hero.barrier--;
  if(hero.darkness>0)hero.darkness--;
  if(hero.sealedStairs>0)hero.sealedStairs--;
  if(hero.sense>0)hero.sense--;
  hero.skills.forEach(sk=>{if(sk.cd>0)sk.cd--;});
  // 弱体タイマー
  if(hero._weakTimer>0){hero._weakTimer--;if(hero._weakTimer===0){hero.atk_debuff=0;log('弱体が解除された','g');}}
  // 魔王スキルのCDを減らす
  if(demonSkills)demonSkills.forEach(sk=>{if(sk.cd>0)sk.cd--;});
  enemyAI();if(done)return;
  // 地震のATK上昇は、敵の行動2回分で元に戻す
  enemies.forEach(e=>{if(e._atkBuffT>0&&--e._atkBuffT===0){e.atk-=e._atkBuff;e._atkBuff=0;}});
  const toDemon=[]; // 魔王側にだけ表示するログ
  // 案B：一定ターンごとに魔王ポイントを少しだけ再生（保有上限まで）
  if(turnCount%DEMON_REGEN_INTERVAL===0){
    const cap=demonPtCapForFloor(fl);
    if(demonPtLeft<cap){
      const gain=Math.min(DEMON_REGEN_AMOUNT,cap-demonPtLeft);
      demonPtLeft+=gain;
      toDemon.push(['⚡ 魔王POWER +'+gain+'（'+demonPtLeft+'/'+cap+'）','p']);
    }
  }
  // 方式A：勇者が1回行動するたびに魔王の配置枠が増える（上限まで貯められる）
  demonSlots=Math.min(DEMON_SLOT_CAP,demonSlots+DEMON_SLOT_GAIN);
  // 魔王ターンは無い。勇者はそのまま次の行動に移れる
  if(vsAI&&myRole==='demon')toDemon.forEach(([t,c])=>log(t,c));
  updateExplored();render();syncState(toDemon);
  if(vsAI&&myRole==='hero')setTimeout(()=>demonAI(),400);
  if(vsAI&&myRole==='demon')setTimeout(()=>heroAI(),HERO_AI_INTERVAL);
}

// ================================================================
// 敵AI（BFS経路探索）
// ================================================================
function enemyAI(){
  for(let i=enemies.length-1;i>=0;i--){
    const e=enemies[i];
    // 視野外（10マス超）はスキップ
    if(dist(e,hero)>10)continue;
    // 他の敵リスト（自分以外）
    const others=enemies.filter((_,j)=>j!==i);
    // BFSで次の1歩を求める
    const step=bfsNextStep(e.x,e.y,hero.x,hero.y,gmap,others);
    if(!step)continue;
    const nx=e.x+step.dx,ny=e.y+step.dy;
    // 勇者に隣接 → 攻撃
    if(nx===hero.x&&ny===hero.y){
      if(hero.barrier>0){
        hero.barrier--;
        log(e.name+'の攻撃をバリアで無効！','p');
        continue;
      }
      const edm=Math.max(1,e.atk-hero.def+rng(-1,1));
      hero.hp-=edm;
      log(e.name+'→勇者 '+edm+'ダメージ！','r');
      if(hero.hp<=0){endGame('魔王の勝利！','勇者がモンスターに倒された…','#d080f0');return;}
    }else{
      // 移動
      e.x=nx;e.y=ny;
    }
  }
  // 蜂の巣：勇者が隣接したら毒（ATK-1）
  enemies.forEach(e=>{
    if(e.stype!=='beehive')return;
    if(dist(e,hero)===1&&!(hero.barrier>0)){
      hero.atk_debuff=(hero.atk_debuff||0)+1;
      hero._weakTimer=(hero._weakTimer||0)+3;
      log('🐝 蜂に刺された！ATK-1（3T）','r');
    }
  });
  // 爆弾岩：勇者が隣接したら爆発（HP-15・自壊）
  for(let i=enemies.length-1;i>=0;i--){
    const e=enemies[i];
    if(e.stype!=='bombrock')continue;
    if(dist(e,hero)<=1){
      enemies.splice(i,1);
      if(hero.barrier>0){log('💥 爆発！バリアで無効！','p');}
      else{
        hero.hp-=10; // 15→10に緩和
        log('💥 爆弾岩が爆発！HP-10','r');
        if(hero.hp<=0){endGame('魔王の勝利！','爆発で倒された…','#d080f0');return;}
      }
    }
  }
}

// ================================================================
// ゲーム終了・リザルト
// ================================================================
function endGame(title,msg,color){
  done=true;
  showOverlay(title,msg,color);
  if(!vsAI)sendWS({type:'state_sync',state:{...getState(),endTitle:title,endMsg:msg,endColor:color}});
}

