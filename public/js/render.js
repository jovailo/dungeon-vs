const CV=document.getElementById('c'),ctx=CV.getContext('2d');
const PAL={
  bg:'#0d0d1a',wall:'#252038',wallL:'#38304e',floor:'#13121e',floorL:'#1c1a2c',
  hero:'#6ee7f7',heroD:'#2a8fa0',
  slime:'#50c050',slimeD:'#287028',goblin:'#7ec86b',goblinD:'#3a6e2f',
  skeleton:'#c8c8b4',skeletonD:'#888876',troll:'#8060a0',trollD:'#402060',
  dragon:'#e060e0',dragonD:'#803080',
  potion:'#e05599',weapon:'#f5d04a',shield:'#7abcf0',
  stairs:'#8ae08a',stairsD:'#3a8a3a',
  fog:'#08080f',fogV:'rgba(0,0,0,0.65)'
};

// ================================================================
// スプライト
// ================================================================
function drawSprite(type,x,y){
  const px=x*TS,py=y*TS;ctx.save();
  if(type==='hero'){
    ctx.translate(px,py);
    if(hero.barrier>0){ctx.fillStyle='rgba(80,60,200,0.25)';ctx.fillRect(-2,-2,TS+4,TS+4);}
    if(hero.atk_debuff>0){ctx.fillStyle='rgba(180,0,180,0.15)';ctx.fillRect(-1,-1,TS+2,TS+2);}
    ctx.fillStyle=PAL.heroD;ctx.fillRect(6,10,8,8);
    ctx.fillStyle=PAL.hero;ctx.fillRect(5,4,10,8);
    ctx.fillStyle='#fff';ctx.fillRect(7,6,2,2);ctx.fillRect(11,6,2,2);
    ctx.fillStyle='#000';ctx.fillRect(8,7,1,1);ctx.fillRect(12,7,1,1);
    ctx.fillStyle='#f5d04a';ctx.fillRect(14,5,2,10);ctx.fillRect(12,7,5,2);
    ctx.fillStyle=PAL.heroD;ctx.fillRect(6,17,3,3);ctx.fillRect(11,17,3,3);
    ctx.fillStyle='#f5d04a';ctx.fillRect(7,2,6,2);
    ctx.strokeStyle='#6ee7f7';ctx.lineWidth=1.5;ctx.strokeRect(1,1,TS-2,TS-2);
  }else if(type==='slime'){
    ctx.fillStyle=PAL.slimeD;ctx.fillRect(px+4,py+12,12,6);ctx.fillStyle=PAL.slime;ctx.fillRect(px+3,py+7,14,10);
    ctx.fillStyle='#80ff80';ctx.fillRect(px+5,py+5,10,6);ctx.fillStyle='#000';ctx.fillRect(px+7,py+8,2,3);ctx.fillRect(px+11,py+8,2,3);
    ctx.fillStyle='#fff';ctx.fillRect(px+7,py+7,2,2);ctx.fillRect(px+11,py+7,2,2);
  }else if(type==='goblin'){
    ctx.fillStyle=PAL.goblinD;ctx.fillRect(px+5,py+10,10,9);ctx.fillStyle=PAL.goblin;ctx.fillRect(px+4,py+4,12,9);
    ctx.fillStyle='#ff5533';ctx.fillRect(px+6,py+6,3,3);ctx.fillRect(px+11,py+6,3,3);ctx.fillStyle='#222';ctx.fillRect(px+7,py+7,2,2);ctx.fillRect(px+12,py+7,2,2);
    ctx.fillStyle='#f5d04a';ctx.fillRect(px+4,py+3,3,2);ctx.fillRect(px+13,py+3,3,2);ctx.fillStyle=PAL.goblinD;ctx.fillRect(px+5,py+18,3,2);ctx.fillRect(px+12,py+18,3,2);
  }else if(type==='skeleton'){
    ctx.fillStyle=PAL.skeletonD;ctx.fillRect(px+6,py+10,8,8);ctx.fillStyle=PAL.skeleton;ctx.fillRect(px+5,py+3,10,9);
    ctx.fillStyle='#ff3333';ctx.fillRect(px+7,py+5,2,3);ctx.fillRect(px+11,py+5,2,3);ctx.fillStyle=PAL.skeletonD;ctx.fillRect(px+7,py+9,2,1);ctx.fillRect(px+11,py+9,2,1);ctx.fillRect(px+9,py+8,2,1);
    ctx.fillStyle=PAL.skeleton;ctx.fillRect(px+6,py+17,2,3);ctx.fillRect(px+12,py+17,2,3);ctx.fillRect(px+4,py+11,2,5);ctx.fillRect(px+14,py+11,2,5);
  }else if(type==='troll'){
    ctx.fillStyle=PAL.trollD;ctx.fillRect(px+3,py+8,14,11);ctx.fillStyle=PAL.troll;ctx.fillRect(px+2,py+3,16,10);
    ctx.fillStyle='#c080ff';ctx.fillRect(px+5,py+5,4,4);ctx.fillRect(px+11,py+5,4,4);ctx.fillStyle='#ff2222';ctx.fillRect(px+7,py+7,2,2);ctx.fillRect(px+13,py+7,2,2);
    ctx.fillStyle=PAL.trollD;ctx.fillRect(px+4,py+18,5,2);ctx.fillRect(px+11,py+18,5,2);ctx.fillStyle='#888';ctx.fillRect(px+1,py+4,2,7);ctx.fillRect(px+17,py+4,2,7);
  }else if(type==='dragon'){
    ctx.fillStyle=PAL.dragonD;ctx.fillRect(px+3,py+8,14,11);ctx.fillStyle=PAL.dragon;ctx.fillRect(px+2,py+2,16,10);
    ctx.fillStyle='#ffff00';ctx.fillRect(px+5,py+4,4,4);ctx.fillRect(px+11,py+4,4,4);ctx.fillStyle='#ff0000';ctx.fillRect(px+7,py+6,2,2);ctx.fillRect(px+13,py+6,2,2);
    ctx.fillStyle=PAL.dragonD;ctx.fillRect(px+4,py+18,4,2);ctx.fillRect(px+12,py+18,4,2);ctx.fillStyle='#aaa';ctx.fillRect(px+0,py+3,2,9);ctx.fillRect(px+18,py+3,2,9);
    ctx.fillStyle='#ff8800';ctx.fillRect(px+1,py+12,4,3);ctx.fillRect(px+15,py+12,4,3);
  }else if(type==='food'){
    ctx.fillStyle='#c8a040';ctx.fillRect(px+4,py+6,12,10);
    ctx.fillStyle='#f0c060';ctx.fillRect(px+5,py+5,10,9);
    ctx.fillStyle='#fff8e0';ctx.fillRect(px+7,py+6,6,6);
    ctx.fillStyle='#c8a040';ctx.fillRect(px+8,py+4,4,3);
  }else if(type==='zombie'){
    ctx.fillStyle='#304828';ctx.fillRect(px+5,py+10,10,9);
    ctx.fillStyle='#486038';ctx.fillRect(px+4,py+4,12,9);
    ctx.fillStyle='#80ff40';ctx.fillRect(px+6,py+6,3,3);ctx.fillRect(px+11,py+6,3,3);
    ctx.fillStyle='#102008';ctx.fillRect(px+7,py+7,2,2);ctx.fillRect(px+12,py+7,2,2);
    ctx.fillStyle='#c0ff80';ctx.fillRect(px+2,py+2,4,2);ctx.fillRect(px+14,py+2,4,2);
  }else if(type==='beehive'){
    ctx.fillStyle='#c08000';ctx.fillRect(px+3,py+5,14,12);
    ctx.fillStyle='#f0c000';ctx.fillRect(px+4,py+6,12,10);
    ctx.fillStyle='#c08000';
    for(let r=0;r<3;r++)for(let c=0;c<3;c++)ctx.fillRect(px+5+c*4,py+7+r*3,2,2);
    ctx.fillStyle='#ffff00';ctx.fillRect(px+7,py+3,6,3);
  }else if(type==='bombrock'){
    ctx.fillStyle='#404040';ctx.fillRect(px+3,py+4,14,14);
    ctx.fillStyle='#606060';ctx.fillRect(px+4,py+5,12,12);
    ctx.fillStyle='#ff4000';ctx.fillRect(px+8,py+2,4,4);
    ctx.fillStyle='#ffff00';ctx.fillRect(px+9,py+1,2,2);
    ctx.fillStyle='#202020';ctx.fillRect(px+7,py+9,6,4);
  }else if(type==='potion'){
    ctx.fillStyle='#cc3377';ctx.fillRect(px+8,py+5,4,3);ctx.fillStyle=PAL.potion;ctx.fillRect(px+5,py+8,10,8);ctx.fillStyle='#ff88cc';ctx.fillRect(px+7,py+10,3,3);ctx.fillStyle='#f0f0f0';ctx.fillRect(px+7,py+3,6,3);
  }else if(type==='weapon'){
    ctx.fillStyle=PAL.weapon;ctx.fillRect(px+9,py+3,2,14);ctx.fillRect(px+5,py+9,10,2);ctx.fillStyle='#aaa';ctx.fillRect(px+8,py+14,4,4);
  }else if(type==='shield'){
    ctx.fillStyle='#3a6aaa';ctx.fillRect(px+5,py+4,10,13);ctx.fillStyle=PAL.shield;ctx.fillRect(px+6,py+5,8,11);ctx.fillStyle='#3a6aaa';ctx.fillRect(px+9,py+5,2,11);ctx.fillRect(px+6,py+10,8,2);
  }else if(type==='mimic'){
    // ミミック：宝箱に見せかける
    ctx.fillStyle='#8a6020';ctx.fillRect(px+3,py+7,14,10);ctx.fillStyle='#c08030';ctx.fillRect(px+4,py+8,12,8);ctx.fillStyle='#f5d04a';ctx.fillRect(px+3,py+7,14,2);ctx.fillRect(px+9,py+7,2,10);
    ctx.fillStyle='#ff2020';ctx.fillRect(px+6,py+10,2,3);ctx.fillRect(px+12,py+10,2,3);
  }else if(type==='trap_dmg'){ctx.fillStyle='#1e1008';ctx.fillRect(px,py,TS,TS);ctx.fillStyle='#503010';ctx.fillRect(px+7,py+7,6,6);ctx.fillRect(px+8,py+5,4,1);ctx.fillRect(px+8,py+14,4,1);ctx.fillRect(px+5,py+8,1,4);ctx.fillRect(px+14,py+8,1,4);
  }else if(type==='trap_warp'){ctx.fillStyle='#100818';ctx.fillRect(px,py,TS,TS);ctx.fillStyle='#301050';ctx.fillRect(px+7,py+7,6,6);ctx.fillRect(px+8,py+5,4,1);ctx.fillRect(px+8,py+14,4,1);ctx.fillRect(px+5,py+8,1,4);ctx.fillRect(px+14,py+8,1,4);
  }else if(type==='trap_weak'){ctx.fillStyle='#180010';ctx.fillRect(px,py,TS,TS);ctx.fillStyle='#600040';ctx.fillRect(px+7,py+7,6,6);ctx.fillRect(px+8,py+5,4,1);ctx.fillRect(px+8,py+14,4,1);ctx.fillRect(px+5,py+8,1,4);ctx.fillRect(px+14,py+8,1,4);
  }else if(type==='trap_slow'){ctx.fillStyle='#101008';ctx.fillRect(px,py,TS,TS);ctx.fillStyle='#404020';ctx.fillRect(px+7,py+7,6,6);ctx.fillRect(px+8,py+5,4,1);ctx.fillRect(px+8,py+14,4,1);ctx.fillRect(px+5,py+8,1,4);ctx.fillRect(px+14,py+8,1,4);
  }else if(type==='trap_dmg_tri'){ctx.fillStyle='#2e1010';ctx.fillRect(px,py,TS,TS);ctx.fillStyle='#e03030';ctx.fillRect(px+6,py+4,8,2);ctx.fillRect(px+4,py+6,2,8);ctx.fillRect(px+14,py+6,2,8);ctx.fillRect(px+6,py+14,8,2);ctx.fillStyle='#ff8800';ctx.fillRect(px+8,py+8,4,4);
  }else if(type==='trap_warp_tri'){ctx.fillStyle='#10082e';ctx.fillRect(px,py,TS,TS);ctx.fillStyle='#6030c0';ctx.fillRect(px+5,py+5,10,10);ctx.fillStyle='#9060f0';ctx.fillRect(px+7,py+7,6,6);ctx.fillStyle='#c090ff';ctx.fillRect(px+9,py+9,2,2);
  }else if(type==='trap_weak_tri'){ctx.fillStyle='#1e0018';ctx.fillRect(px,py,TS,TS);ctx.fillStyle='#c000a0';ctx.fillRect(px+6,py+4,8,2);ctx.fillRect(px+4,py+6,2,8);ctx.fillRect(px+14,py+6,2,8);ctx.fillRect(px+6,py+14,8,2);ctx.fillStyle='#ff40e0';ctx.fillRect(px+8,py+8,4,4);
  }else if(type==='trap_slow_tri'){ctx.fillStyle='#181808';ctx.fillRect(px,py,TS,TS);ctx.fillStyle='#808000';ctx.fillRect(px+6,py+4,8,2);ctx.fillRect(px+4,py+6,2,8);ctx.fillRect(px+14,py+6,2,8);ctx.fillRect(px+6,py+14,8,2);ctx.fillStyle='#e0e000';ctx.fillRect(px+8,py+8,4,4);
  }else if(type==='trap_spike'){ctx.fillStyle='#0e1608';ctx.fillRect(px,py,TS,TS);ctx.fillStyle='#2a4018';ctx.fillRect(px+7,py+7,6,6);ctx.fillRect(px+8,py+5,4,1);ctx.fillRect(px+8,py+14,4,1);ctx.fillRect(px+5,py+8,1,4);ctx.fillRect(px+14,py+8,1,4);
  }else if(type==='trap_spike_tri'){ctx.fillStyle='#14200c';ctx.fillRect(px,py,TS,TS);ctx.fillStyle='#5aa030';ctx.fillRect(px+9,py+3,2,6);ctx.fillRect(px+4,py+7,2,6);ctx.fillRect(px+14,py+7,2,6);ctx.fillRect(px+9,py+11,2,6);ctx.fillStyle='#9ae060';ctx.fillRect(px+9,py+9,2,2);
  }else if(type==='trap_bomb'){ctx.fillStyle='#180c08';ctx.fillRect(px,py,TS,TS);ctx.fillStyle='#4a2810';ctx.fillRect(px+7,py+7,6,6);ctx.fillRect(px+8,py+5,4,1);ctx.fillRect(px+8,py+14,4,1);ctx.fillRect(px+5,py+8,1,4);ctx.fillRect(px+14,py+8,1,4);
  }else if(type==='trap_bomb_tri'){ctx.fillStyle='#2a1408';ctx.fillRect(px,py,TS,TS);ctx.fillStyle='#e06010';ctx.fillRect(px+5,py+5,10,10);ctx.fillStyle='#ffa030';ctx.fillRect(px+7,py+7,6,6);ctx.fillStyle='#fff0a0';ctx.fillRect(px+9,py+9,2,2);
  }else if(type==='trap_poison'){ctx.fillStyle='#0c1810';ctx.fillRect(px,py,TS,TS);ctx.fillStyle='#1e4a30';ctx.fillRect(px+7,py+7,6,6);ctx.fillRect(px+8,py+5,4,1);ctx.fillRect(px+8,py+14,4,1);ctx.fillRect(px+5,py+8,1,4);ctx.fillRect(px+14,py+8,1,4);
  }else if(type==='trap_poison_tri'){ctx.fillStyle='#10281a';ctx.fillRect(px,py,TS,TS);ctx.fillStyle='#30a060';ctx.fillRect(px+4,py+6,4,4);ctx.fillRect(px+12,py+6,4,4);ctx.fillRect(px+8,py+11,4,4);ctx.fillStyle='#70e0a0';ctx.fillRect(px+5,py+7,2,2);ctx.fillRect(px+13,py+7,2,2);ctx.fillRect(px+9,py+12,2,2);
  }else if(type==='stairs'){
    ctx.fillStyle=PAL.stairsD;for(let i=0;i<4;i++)ctx.fillRect(px+2+i*4,py+14-i*3,16-i*4,3);ctx.fillStyle=PAL.stairs;for(let i=0;i<4;i++)ctx.fillRect(px+2+i*4,py+12-i*3,16-i*4,2);
  }else if(type==='wall'){
    ctx.fillStyle=PAL.wall;ctx.fillRect(px,py,TS,TS);ctx.fillStyle=PAL.wallL;ctx.fillRect(px+1,py+1,TS-2,2);ctx.fillRect(px+1,py+1,2,TS-2);ctx.fillRect(px+8,py+4,4,1);ctx.fillRect(px+3,py+10,5,1);ctx.fillRect(px+12,py+12,4,1);
  }else if(type==='floor'){
    ctx.fillStyle=PAL.floor;ctx.fillRect(px,py,TS,TS);ctx.fillStyle=PAL.floorL;ctx.fillRect(px+2,py+3,1,1);ctx.fillRect(px+8,py+7,1,1);ctx.fillRect(px+14,py+12,1,1);ctx.fillRect(px+5,py+14,2,1);ctx.fillRect(px+13,py+2,1,2);
  }
  ctx.restore();
}

// ================================================================
// レンダリング
// ================================================================
function render(){
  ctx.fillStyle=PAL.bg;ctx.fillRect(0,0,CW,CH);
  // 暗闇中は視野を狭める（7→4）
  const fovRange=hero.darkness>0?4:7;
  const fov=calcFovRange(hero.x,hero.y,gmap,fovRange);
  const isDemon=myRole==='demon';
  for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){
    if(fov[y][x])hero.rev[y][x]=true;
    const vis=fov[y][x]||isDemon;
    const rev=hero.rev[y][x]||isDemon;
    if(!rev){ctx.fillStyle=PAL.fog;ctx.fillRect(x*TS,y*TS,TS,TS);continue;}
    const tr=traps.find(t=>t.x===x&&t.y===y);
    if(tr){
      if(tr.triggered) drawSprite('trap_'+tr.trapType+'_tri',x,y);
      else if(isDemon||hero.sense>0) drawSprite('trap_'+tr.trapType,x,y); // 見切り中も見える
      else if(tr.trapType==='mimic') drawSprite('mimic',x,y);
      else              drawSprite('floor',x,y);
    }else{
      gmap[y][x]===0?drawSprite('wall',x,y):drawSprite('floor',x,y);
    }
    if(!vis){ctx.fillStyle=PAL.fogV;ctx.fillRect(x*TS,y*TS,TS,TS);}
  }
  if(hero.rev[staY][staX]||isDemon){
    const bossAlive=enemies.some(e=>e.isBoss);
    if(fl===MAX_FLOOR&&bossAlive){
      // ボス生存中は封印表示
      ctx.fillStyle='#300010';ctx.fillRect(staX*TS,staY*TS,TS,TS);
      ctx.fillStyle='#c00040';ctx.font='8px monospace';ctx.fillText('⛔',staX*TS+3,staY*TS+13);
    }else drawSprite('stairs',staX,staY);
  }
  items.filter(i=>fov[i.y][i.x]||isDemon).forEach(i=>drawSprite(i.type,i.x,i.y));
  enemies.forEach(e=>{
    if(!fov[e.y][e.x]&&!isDemon&&!hero.sense)return;
    drawSprite(e.stype,e.x,e.y);
    const ex=e.x*TS+1,ey=e.y*TS-4;
    ctx.fillStyle='#1a1a1a';ctx.fillRect(ex,ey,TS-2,3);
    ctx.fillStyle=e.isBoss?'#d040d0':'#c03030';
    ctx.fillRect(ex,ey,Math.round((TS-2)*e.hp/e.maxHp),3);
    if(e.isBoss){ctx.fillStyle='#d080f0';ctx.font='7px monospace';ctx.fillText('BOSS',e.x*TS+2,e.y*TS-6);}
  });
  drawSprite('hero',hero.x,hero.y);
  {const hx=hero.x*TS+1,hy=hero.y*TS-5;ctx.fillStyle='#1a1a1a';ctx.fillRect(hx,hy,TS-2,3);ctx.fillStyle='#3a9fd0';ctx.fillRect(hx,hy,Math.round((TS-2)*hero.hp/hero.maxHp),3);}
  updateUI();
}

